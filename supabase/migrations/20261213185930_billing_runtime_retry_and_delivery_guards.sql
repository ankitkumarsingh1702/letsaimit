-- Operational retry state is separate from checked_at: failure is never a verified snapshot.
alter table private.billing_invoices
  add column reconcile_failures smallint not null default 0 check(reconcile_failures between 0 and 4),
  add column reconcile_retry_after timestamptz;

create function private.reset_billing_reconciliation_backoff()
returns trigger language plpgsql set search_path='' as $$
begin
  -- Only the existing service-owned binding/snapshot paths can update these private fields.
  if new.provider_invoice_id is distinct from old.provider_invoice_id
    or (new.checked_at is not null and new.checked_at is distinct from old.checked_at) then
    new.reconcile_failures:=0;new.reconcile_retry_after:=null;
  end if;
  return new;
end;
$$;
create trigger reset_billing_reconciliation_backoff before update on private.billing_invoices
for each row execute function private.reset_billing_reconciliation_backoff();
revoke all on function private.reset_billing_reconciliation_backoff() from public,anon,authenticated;

create function private.billing_provider_retry_ready(p_invoice_id uuid,p_at timestamptz)
returns boolean language sql stable set search_path='' as $$
  select coalesce((select reconcile_retry_after is null or reconcile_retry_after<=p_at
    from private.billing_invoices where id=p_invoice_id),false);
$$;
create function private.billing_job_retry_ready(p_invoice_id uuid,p_kind text,p_at timestamptz)
returns boolean language sql stable set search_path='' as $$
  select case when p_kind in ('reconcile_invoice','send_invoice') then private.billing_provider_retry_ready(p_invoice_id,p_at)
    when p_kind='send_reminder' then not exists(
      select 1 from private.billing_invoices blocked join private.billing_accounts a on a.id=blocked.account_id
      where a.parent_user_id=(select owner.parent_user_id from private.billing_invoices anchor
        join private.billing_accounts owner on owner.id=anchor.account_id where anchor.id=p_invoice_id)
        and blocked.kind in ('monthly','one_off') and blocked.status='pending' and blocked.paid_paise<blocked.amount_paise
        and not private.billing_invoice_collection_on_hold(blocked.id)
        and blocked.provider_invoice_id is not null and blocked.payment_url<>'' and blocked.reconcile_retry_after>p_at)
    else true end;
$$;
revoke all on function private.billing_provider_retry_ready(uuid,timestamptz),private.billing_job_retry_ready(uuid,text,timestamptz) from public,anon,authenticated;

create or replace function private.enqueue_billing_work_at(p_at timestamptz)
returns integer language plpgsql security definer set search_path='' as $$
declare settings private.billing_settings%rowtype; local_today date; month_start date; next_month date; slot text;
  n integer:=0; added integer; summary jsonb;
begin
  select * into settings from private.billing_settings where id and enabled for update;
  if not found then return 0; end if;
  local_today:=(p_at at time zone 'Asia/Kolkata')::date;month_start:=date_trunc('month',local_today)::date;
  next_month:=(month_start+interval '1 month')::date;slot:=private.billing_reminder_slot(p_at);
  with missing as (
    select a.id,cycle::date period from private.billing_accounts a
    cross join lateral generate_series(a.start_month+interval '1 month',month_start,interval '1 month') cycle
    where a.status='active' and a.parent_user_id is not null
      and not exists(select 1 from private.billing_invoices i where i.account_id=a.id and i.kind='monthly' and i.period_start=cycle::date)
    order by cycle,a.id limit 100
  ), inserted as (
    insert into private.billing_invoices(account_id,period_start,due_date,base_amount_paise,created_at)
      select id,period,(period+4+time '23:59:59') at time zone 'Asia/Kolkata',private.billing_amount_for_month(id,period),p_at from missing
      on conflict do nothing returning id
  ) insert into private.billing_jobs(invoice_id,kind,dedupe_key) select id,'create_invoice','create:'||id from inserted on conflict do nothing;
  get diagnostics added=row_count;n:=n+added;
  update private.billing_jobs set state='ambiguous',failure_code='creation_ambiguous',lease_token=null,lease_until=null
    where kind='create_invoice' and state='processing' and lease_until<=p_at;
  insert into private.billing_jobs(invoice_id,kind,dedupe_key)
    select i.id,'reconcile_invoice','reconcile:'||i.id||':'||date_bin(interval '5 minutes',p_at,timestamptz '1970-01-01')::text from private.billing_invoices i
    where ((i.status='creating' and exists(select 1 from private.billing_jobs j where j.invoice_id=i.id and j.kind='create_invoice' and j.state='ambiguous'))
      or (i.provider_invoice_id is not null and (i.checked_at is null or i.checked_at<p_at-case when i.status in ('pending','creating') then interval '5 minutes' else interval '1 day' end)))
      and private.billing_provider_retry_ready(i.id,p_at)
      and not exists(select 1 from private.billing_jobs j where j.invoice_id=i.id and j.kind='reconcile_invoice' and j.state in ('pending','processing'))
    order by i.checked_at nulls first limit 100 on conflict do nothing;
  get diagnostics added=row_count;n:=n+added;
  update private.billing_webhook_events e set invoice_id=i.id from private.billing_invoices i where e.invoice_id is null
    and (e.provider_invoice_id=i.provider_invoice_id or e.provider_payment_id=i.provider_payment_id);
  insert into private.billing_jobs(invoice_id,kind,dedupe_key)
    select invoice_id,'reconcile_invoice','event:'||event_id from private.billing_webhook_events where invoice_id is not null and applied_at is null on conflict do nothing;
  get diagnostics added=row_count;n:=n+added;

  -- One current-slot job per verified parent, across every child and payable bill.
  if slot is not null then
    insert into private.billing_jobs(invoice_id,kind,dedupe_key,created_at)
      select anchor.id,'send_reminder','reminder:'||parents.parent_user_id||':'||local_today||':'||slot,p_at
      from (select distinct a.parent_user_id from private.billing_accounts a where a.parent_user_id is not null) parents
      cross join lateral (
        select i.id from private.billing_invoices i join private.billing_accounts a on a.id=i.account_id
        where a.parent_user_id=parents.parent_user_id and i.kind in ('monthly','one_off') and i.status='pending'
        and not private.billing_invoice_collection_on_hold(i.id) and i.paid_paise<i.amount_paise
          and i.provider_invoice_id is not null and i.payment_url<>''
          and private.billing_job_retry_ready(i.id,'send_reminder',p_at) order by i.created_at,i.id limit 1
      ) anchor on conflict do nothing;
    get diagnostics added=row_count;n:=n+added;
  end if;
  -- Snapshot once on the last local calendar day, from 18:00. No empty daily email.
  if local_today=next_month-1 and extract(hour from p_at at time zone 'Asia/Kolkata')>=18 then
    summary:=private.billing_upcoming_month(next_month,p_at,null);
    insert into private.billing_month_summaries(month,generated_at,summary) values(next_month,p_at,summary) on conflict do nothing;
    insert into private.billing_jobs(kind,summary_month,recipient_email,dedupe_key,created_at)
      select 'send_month_summary',next_month,a.email,'month-summary:'||next_month||':'||a.email,p_at from public.allowed_admins a on conflict do nothing;
    get diagnostics added=row_count;n:=n+added;
  end if;
  return n;
end;
$$;

-- A durable sending boundary prevents an uncertain SMTP acknowledgement from becoming another send.
alter table private.billing_jobs drop constraint billing_jobs_state_check;
alter table private.billing_jobs add constraint billing_jobs_state_check
  check(state in ('pending','processing','sending','unconfirmed','done','failed','cancelled','ambiguous'));
alter table private.billing_jobs drop constraint billing_jobs_failure_code_check;
alter table private.billing_jobs add constraint billing_jobs_failure_code_check
  check(failure_code in ('','provider_unavailable','configuration_error','send_failure','invoice_missing','provider_mismatch','creation_ambiguous','lease_expired','delivery_unconfirmed'));

-- Old workers have no durable send marker. Never replay an in-flight legacy email after rollout.
update private.billing_jobs set state='unconfirmed',failure_code='delivery_unconfirmed',finished_at=now(),lease_token=null,lease_until=null
where state='processing' and kind in ('send_invoice','send_reminder','send_receipt','send_refund','send_fee_change','send_month_summary');

create or replace function public.claim_billing_job()
returns jsonb language plpgsql security definer set search_path='' as $$
declare job private.billing_jobs%rowtype;enabled boolean;
begin
  select s.enabled into enabled from private.billing_settings s where id;
  update private.billing_jobs set state='unconfirmed',failure_code='delivery_unconfirmed',finished_at=now(),lease_token=null,lease_until=null
    where (state='sending' or (state='processing' and kind in ('send_invoice','send_reminder','send_receipt','send_refund','send_fee_change','send_month_summary'))) and lease_until<=now();
  update private.billing_jobs set state='ambiguous',failure_code='creation_ambiguous',lease_token=null,lease_until=null where kind='create_invoice' and state='processing' and lease_until<=now();
  with exhausted as (
    update private.billing_jobs set state='failed',failure_code='lease_expired',finished_at=now(),lease_token=null,lease_until=null
      where kind<>'create_invoice' and state='processing' and lease_until<=now() and attempts>=8 returning invoice_id,kind
  ) update private.billing_invoices i set reconcile_failures=least(4,i.reconcile_failures+1),
      reconcile_retry_after=now()+case i.reconcile_failures when 0 then interval '15 minutes' when 1 then interval '1 hour'
        when 2 then interval '6 hours' else interval '1 day' end
    from exhausted e where i.id=e.invoice_id and e.kind='reconcile_invoice';
  select j.* into job from private.billing_jobs j where attempts<8 and
    ((state='pending' and next_attempt_at<=now()) or (kind<>'create_invoice' and state='processing' and lease_until<=now()))
    -- New verified provider events have their own unique identity and may recover a changed payment promptly.
    and (j.dedupe_key like 'event:%' or private.billing_job_retry_ready(j.invoice_id,j.kind,now()))
    and (enabled or j.kind='cancel_invoice' or (j.kind='reconcile_invoice' and exists(select 1 from private.billing_invoices i join private.billing_accounts a on a.id=i.account_id join public.registrations r on r.id=a.registration_id where i.id=j.invoice_id and r.deleted_at is not null)))
    order by next_attempt_at,created_at,id for update skip locked limit 1;
  if not found then return null;end if;
  update private.billing_jobs set state='processing',attempts=attempts+1,lease_token=gen_random_uuid(),lease_until=now()+interval '2 minutes' where id=job.id returning * into job;
  return jsonb_build_object('id',job.id,'leaseToken',job.lease_token,'kind',job.kind,'attempt',job.attempts);
end;
$$;

create function public.begin_billing_email_send(p_id uuid,p_lease_token uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare prepared jsonb;
begin
  prepared:=private.prepare_billing_job_at(p_id,p_lease_token,now());
  if prepared is null or prepared->>'kind' not in ('send_invoice','send_reminder','send_receipt','send_refund','send_fee_change','send_month_summary') then return false;end if;
  update private.billing_jobs set state='sending' where id=p_id and state='processing' and lease_token=p_lease_token and lease_until>now();
  return found;
end;
$$;
revoke all on function public.begin_billing_email_send(uuid,uuid) from public,anon,authenticated;
grant execute on function public.begin_billing_email_send(uuid,uuid) to service_role;

create or replace function public.finish_billing_job(p_id uuid,p_lease_token uuid,p_outcome text,p_failure_code text default '')
returns boolean language plpgsql security definer set search_path='' as $$
declare job private.billing_jobs%rowtype;outcome text;terminal boolean;
begin
  if p_outcome is null or p_outcome not in ('done','retry','not_sent','unconfirmed','ambiguous','cancelled','failed') or p_failure_code is null
    or p_failure_code not in ('','provider_unavailable','configuration_error','send_failure','invoice_missing','provider_mismatch','creation_ambiguous','delivery_unconfirmed') then raise exception using errcode='22023',message='Invalid billing job outcome.';end if;
  select * into job from private.billing_jobs where id=p_id and state in ('processing','sending') and lease_token=p_lease_token and lease_until>now() for update;
  if not found then return false;end if;
  -- A legacy retry after entering SMTP cannot assert that no message was accepted.
  outcome:=case when job.state='sending' and p_outcome not in ('done','not_sent','unconfirmed') then 'unconfirmed'
    when job.state='processing' and job.kind in ('send_invoice','send_reminder','send_receipt','send_refund','send_fee_change','send_month_summary') and p_outcome='retry' and p_failure_code='send_failure' then 'unconfirmed'
    when p_outcome='not_sent' then 'retry' else p_outcome end;
  terminal:=outcome in ('done','cancelled','ambiguous','failed','unconfirmed') or job.attempts>=8;
  update private.billing_jobs set state=case when outcome='retry' and attempts<8 then 'pending' when outcome='retry' then 'failed' else outcome end,
    failure_code=case when outcome='unconfirmed' then 'delivery_unconfirmed' else p_failure_code end,lease_token=null,lease_until=null,
    next_attempt_at=now()+make_interval(secs=>least(3600,30*power(2,attempts-1)::integer)),
    finished_at=case when terminal then now() else null end where id=job.id;
  if terminal and outcome<>'unconfirmed' and (outcome='failed' or (outcome='retry' and job.attempts>=8))
    and p_failure_code in ('provider_mismatch','provider_unavailable','invoice_missing')
    and job.kind in ('reconcile_invoice','send_invoice','send_reminder') then
    update private.billing_invoices set reconcile_failures=least(4,reconcile_failures+1),
      reconcile_retry_after=now()+case reconcile_failures when 0 then interval '15 minutes' when 1 then interval '1 hour'
        when 2 then interval '6 hours' else interval '1 day' end where id=job.invoice_id;
  end if;
  if outcome='done' and job.kind='reconcile_invoice' and job.dedupe_key like 'event:%' then
    update private.billing_webhook_events set applied_at=now() where event_id=substring(job.dedupe_key from 7) and invoice_id=job.invoice_id;
  end if;
  return true;
end;
$$;
