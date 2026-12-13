-- SMTP is not transactional with PostgreSQL. Persist an at-most-one automatic
-- send boundary; unknown acceptance/acknowledgement is terminal, never success.
-- Legacy workers do not call begin, so expired processing leases and legacy
-- retry results are uncertain too. Only explicit not_sent can retry.
alter table private.admin_notification_outbox drop constraint admin_notification_outbox_state_check;
alter table private.admin_notification_outbox add constraint admin_notification_outbox_state_check check(state in ('pending','processing','sending','sent','failed','cancelled','unconfirmed'));
alter table private.admin_notification_outbox drop constraint admin_notification_outbox_failure_code_check;
alter table private.admin_notification_outbox add constraint admin_notification_outbox_failure_code_check check(failure_code in ('','transport_failure','configuration_error','recipient_revoked','request_missing','lease_expired','delivery_unconfirmed'));
alter table private.coaching_email_tickets drop constraint coaching_email_tickets_state_check;
alter table private.coaching_email_tickets add constraint coaching_email_tickets_state_check check(state in ('pending','processing','sending','sent','failed','cancelled','unconfirmed'));
alter table private.coaching_email_tickets drop constraint coaching_email_tickets_error_code_check;
alter table private.coaching_email_tickets add constraint coaching_email_tickets_error_code_check check(error_code in ('','transport_failure','configuration_error','recipient_revoked','roster_changed','lease_expired','delivery_unconfirmed'));
create index notification_sending_expiry_idx on private.admin_notification_outbox(lease_until) where state='sending';
create index coaching_email_sending_expiry_idx on private.coaching_email_tickets(lease_until) where state='sending';

create or replace function public.claim_admin_notification()
returns jsonb language plpgsql security definer set search_path='' as $$
declare job private.admin_notification_outbox%rowtype;
begin
  update private.admin_notification_outbox set state='unconfirmed',failure_code='delivery_unconfirmed',lease_token=null,lease_until=null
    where state in ('processing','sending') and lease_until<=now();
  if not (select dispatch_enabled from private.notification_settings where id) then return null;end if;
  select * into job from private.admin_notification_outbox where state='pending' and attempts<5 and next_attempt_at<=now()
    order by next_attempt_at,created_at,id for update skip locked limit 1;
  if not found then return null;end if;
  update private.admin_notification_outbox set state='processing',attempts=attempts+1,lease_token=gen_random_uuid(),lease_until=now()+interval '2 minutes'
    where id=job.id returning * into job;
  return jsonb_build_object('id',job.id,'leaseToken',job.lease_token,'attempt',job.attempts);
end;
$$;

create function public.begin_admin_notification_send(p_id uuid,p_lease_token uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  -- prepare locks the live lease and checks current dispatch/membership/content.
  if public.prepare_admin_notification(p_id,p_lease_token) is null then return false;end if;
  update private.admin_notification_outbox set state='sending'
    where id=p_id and state='processing' and lease_token=p_lease_token and lease_until>now();
  return found;
end;
$$;
revoke all on function public.begin_admin_notification_send(uuid,uuid) from public,anon,authenticated;
grant execute on function public.begin_admin_notification_send(uuid,uuid) to service_role;

create or replace function public.finish_admin_notification(p_id uuid,p_lease_token uuid,p_outcome text,p_failure_code text default '')
returns boolean language plpgsql security definer set search_path='' as $$
declare job private.admin_notification_outbox%rowtype; uncertain boolean;
begin
  if p_outcome is null or p_outcome not in ('sent','retry','not_sent','unconfirmed','cancelled') or p_failure_code is null or p_failure_code not in ('','transport_failure','configuration_error','recipient_revoked','request_missing','delivery_unconfirmed') then
    raise exception using errcode='22023',message='Invalid notification result.';end if;
  select * into job from private.admin_notification_outbox where id=p_id and state in ('processing','sending') and lease_token=p_lease_token and lease_until>now() for update;
  if not found then return false;end if;
  uncertain:=p_outcome in ('retry','unconfirmed');
  update private.admin_notification_outbox set
    state=case when uncertain then 'unconfirmed' when p_outcome='sent' then 'sent' when p_outcome='cancelled' then 'cancelled' when attempts>=5 then 'failed' else 'pending' end,
    sent_at=case when p_outcome='sent' then now() else sent_at end,
    failure_code=case when uncertain then 'delivery_unconfirmed' else p_failure_code end,lease_token=null,lease_until=null,
    next_attempt_at=case when p_outcome='not_sent' then now()+make_interval(secs=>least(7200,30*power(4,greatest(attempts-1,0)))::integer) else next_attempt_at end where id=job.id;
  return true;
end;
$$;

create or replace function public.claim_coaching_email_for_modes(p_modes text[])
returns jsonb language plpgsql security definer set search_path='' as $$
declare job private.coaching_email_tickets%rowtype;
begin
  update private.coaching_email_tickets set state='unconfirmed',error_code='delivery_unconfirmed',lease_token=null,lease_until=null
    where state in ('processing','sending') and lease_until<=now() and delivery_mode=any(p_modes);
  select * into job from private.coaching_email_tickets where delivery_mode=any(p_modes) and private.coaching_email_mode_enabled(delivery_mode)
    and expires_at>now() and attempts<5 and state='pending' and next_attempt_at<=now()
    order by next_attempt_at,created_at,id limit 1 for update skip locked;
  if not found then return null;end if;
  update private.coaching_email_tickets set state='processing',attempts=attempts+1,lease_token=gen_random_uuid(),lease_until=now()+interval '2 minutes' where id=job.id returning * into job;
  return jsonb_build_object('id',job.id,'leaseToken',job.lease_token,'recipientEmail',job.recipient_email,'sessionDate',job.session_date,'expiresAt',job.expires_at,'deliveryMode',job.delivery_mode);
end;
$$;

create function public.begin_coaching_email_send(p_id uuid,p_lease_token uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  if public.prepare_coaching_email(p_id,p_lease_token) is null then return false;end if;
  update private.coaching_email_tickets set state='sending'
    where id=p_id and state='processing' and lease_token=p_lease_token and lease_until>now();
  return found;
end;
$$;
revoke all on function public.begin_coaching_email_send(uuid,uuid) from public,anon,authenticated;
grant execute on function public.begin_coaching_email_send(uuid,uuid) to service_role;

create or replace function public.finish_coaching_email(p_id uuid,p_lease_token uuid,p_outcome text,p_error_code text default '')
returns boolean language plpgsql security definer set search_path='' as $$
declare job private.coaching_email_tickets%rowtype;uncertain boolean;
begin
  if p_outcome is null or p_outcome not in ('sent','retry','not_sent','unconfirmed') or p_error_code is null or p_error_code not in ('','transport_failure','configuration_error','delivery_unconfirmed') then
    raise exception using errcode='22023',message='Invalid attendance email result.';end if;
  select * into job from private.coaching_email_tickets where id=p_id and state in ('processing','sending') and lease_token=p_lease_token and lease_until>now() for update;
  if not found then return false;end if;
  uncertain:=p_outcome in ('retry','unconfirmed');
  update private.coaching_email_tickets set
    state=case when uncertain then 'unconfirmed' when not private.coaching_ticket_access(job) then 'cancelled' when p_outcome='sent' then 'sent' when attempts>=5 then 'failed' else 'pending' end,
    sent_at=case when p_outcome='sent' then now() else sent_at end,
    error_code=case when uncertain then 'delivery_unconfirmed' else p_error_code end,lease_token=null,lease_until=null,
    next_attempt_at=case when p_outcome='not_sent' then now()+make_interval(secs=>least(7200,30*power(4,greatest(attempts-1,0)))::integer) else next_attempt_at end where id=job.id;
  return true;
end;
$$;

create or replace function private.coaching_attendance_email_status_for_day(p_day date)
returns jsonb language sql stable set search_path='' as $$
  select jsonb_build_object(
    'sessionDate', p_day,
    'emailEnabled', settings.manual_enabled or settings.scheduled_enabled,
    'scheduledEnabled', settings.scheduled_enabled,
    'deliveryMode', case when settings.scheduled_enabled then 'interactive' when settings.manual_enabled then 'link' end,
    'queued', 0,
    'pending', delivery.pending,
    'sent', delivery.sent,
    'failed', delivery.failed,
    'unconfirmed', delivery.unconfirmed
  )
  from (select
    private.coaching_email_mode_enabled('link') as manual_enabled,
    private.coaching_email_mode_enabled('interactive') as scheduled_enabled
  ) settings
  cross join lateral (
    select
      count(*) filter (where ticket.expires_at>now() and (ticket.state='pending' or (ticket.state in ('processing','sending') and ticket.lease_until>now()))) as pending,
      count(*) filter (where ticket.state = 'sent' and ticket.sent_at is not null) as sent,
      count(*) filter (where ticket.state in ('failed', 'cancelled')
        or (ticket.state='pending' and ticket.expires_at<=now())) as failed,
      count(*) filter (where ticket.state='unconfirmed' or (ticket.state in ('processing','sending') and (ticket.lease_until<=now() or ticket.expires_at<=now()))) as unconfirmed
    from public.allowed_admins admin
    join private.coaching_email_tickets ticket on ticket.recipient_email = admin.email and ticket.session_date = p_day
    where settings.manual_enabled or settings.scheduled_enabled
  ) delivery;
$$;

create or replace function private.wake_coaching_worker()
returns void language plpgsql security definer set search_path='' as $$
declare worker_url text;worker_secret text;correlation uuid:=gen_random_uuid();request_id bigint;started timestamptz:=clock_timestamp();
begin
  perform private.enqueue_coaching_attendance_at(now());
  if to_regnamespace('net') is null or to_regclass('vault.decrypted_secrets') is null then
    perform private.log_worker_wake('coaching_scheduler',correlation,'unavailable','scheduler_not_configured',null,started);return;end if;
  if not exists(
      select 1 from private.coaching_email_tickets
      where private.coaching_email_mode_enabled(delivery_mode)
        and ((state='pending' and next_attempt_at<=now() and expires_at>now()) or (state in ('processing','sending') and lease_until<=now()))
    ) and not (
      (select parent_attendance_email_enabled from private.coaching_settings where id) and exists(
        select 1 from private.parent_attendance_email_outbox
        where state='pending' or (state='sending' and sending_at<=now()-interval '2 minutes')
      )
    ) then return;end if;
  execute 'select decrypted_secret from vault.decrypted_secrets where name=$1 limit 1' into worker_url using 'letsaimit_notification_worker_url';
  execute 'select decrypted_secret from vault.decrypted_secrets where name=$1 limit 1' into worker_secret using 'letsaimit_notification_worker_secret';
  if worker_url is null or worker_url!~'^https://[a-z0-9]+[.]supabase[.]co/functions/v1/admin-notifications$' or char_length(coalesce(worker_secret,''))<32 then
    perform private.log_worker_wake('coaching_scheduler',correlation,'unavailable','worker_not_configured',null,started);return;end if;
  worker_url:=replace(worker_url,'/admin-notifications','/coaching-worker');
  select net.http_post(url:=worker_url,headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||worker_secret,'X-LetsAimIt-Correlation',correlation::text),body:='{}'::jsonb,timeout_milliseconds:=145000) into request_id;
  perform private.log_worker_wake('coaching_scheduler',correlation,'queued','',request_id,started);
exception when others then
  perform private.log_worker_wake('coaching_scheduler',correlation,'unavailable','wake_failed',null,started);return;
end;
$$;
