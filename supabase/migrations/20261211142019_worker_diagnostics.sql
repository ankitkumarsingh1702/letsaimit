-- Fixed, non-identifying traces for existing asynchronous wakes. No queue,
-- delivery gate, recipient, retry budget or credential is changed.
create function private.log_worker_wake(p_stage text,p_correlation uuid,p_outcome text,p_reason text,p_request_id bigint,p_started timestamptz)
returns void language plpgsql security invoker set search_path='' as $$
begin
  if p_stage not in ('notification_scheduler','billing_scheduler','coaching_scheduler')
    or p_outcome not in ('queued','unavailable')
    or p_reason not in ('','scheduler_not_configured','worker_not_configured','wake_failed') then return; end if;
  raise log '%',jsonb_build_object('stage',p_stage,'correlation',p_correlation,'outcome',p_outcome,
    'reason',p_reason,'requestId',p_request_id,
    'elapsedMs',greatest(0,least(1000000,floor(extract(epoch from clock_timestamp()-p_started)*1000))));
exception when others then return;
end;
$$;
revoke all on function private.log_worker_wake(text,uuid,text,text,bigint,timestamptz) from public,anon,authenticated;

create or replace function private.wake_notification_worker()
returns void language plpgsql security definer set search_path='' as $$
declare worker_url text;worker_secret text;correlation uuid:=gen_random_uuid();request_id bigint;started timestamptz:=clock_timestamp();
begin
  if not (select dispatch_enabled from private.notification_settings where id) then return;end if;
  if to_regnamespace('net') is null or to_regclass('vault.decrypted_secrets') is null then
    perform private.log_worker_wake('notification_scheduler',correlation,'unavailable','scheduler_not_configured',null,started);return;end if;
  execute 'select decrypted_secret from vault.decrypted_secrets where name=$1 limit 1' into worker_url using 'letsaimit_notification_worker_url';
  execute 'select decrypted_secret from vault.decrypted_secrets where name=$1 limit 1' into worker_secret using 'letsaimit_notification_worker_secret';
  if worker_url is null or worker_url!~'^https://[a-z0-9]+[.]supabase[.]co/functions/v1/admin-notifications$' or char_length(coalesce(worker_secret,''))<32 then
    perform private.log_worker_wake('notification_scheduler',correlation,'unavailable','worker_not_configured',null,started);return;end if;
  select net.http_post(url:=worker_url,headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||worker_secret,'X-LetsAimIt-Correlation',correlation::text),body:='{}'::jsonb,timeout_milliseconds:=145000) into request_id;
  perform private.log_worker_wake('notification_scheduler',correlation,'queued','',request_id,started);
exception when others then
  perform private.log_worker_wake('notification_scheduler',correlation,'unavailable','wake_failed',null,started);return;
end;
$$;
revoke all on function private.wake_notification_worker() from public,anon,authenticated;

create or replace function private.wake_billing_worker()
returns void language plpgsql security definer set search_path='' as $$
declare worker_url text;worker_secret text;correlation uuid:=gen_random_uuid();request_id bigint;started timestamptz:=clock_timestamp();
begin
  if not (select enabled from private.billing_settings where id) then perform private.enqueue_archived_billing_work(now());end if;
  if not (select enabled from private.billing_settings where id) and not exists(
    select 1 from private.billing_jobs j join private.billing_invoices i on i.id=j.invoice_id
      join private.billing_accounts a on a.id=i.account_id join public.registrations r on r.id=a.registration_id
    where j.state in ('pending','processing')
      and (j.kind='cancel_invoice' or (r.deleted_at is not null and j.kind='reconcile_invoice'))
  ) then return;end if;
  if to_regnamespace('net') is null or to_regclass('vault.decrypted_secrets') is null then
    perform private.log_worker_wake('billing_scheduler',correlation,'unavailable','scheduler_not_configured',null,started);return;end if;
  execute 'select decrypted_secret from vault.decrypted_secrets where name=$1 limit 1' into worker_url using 'letsaimit_billing_worker_url';
  execute 'select decrypted_secret from vault.decrypted_secrets where name=$1 limit 1' into worker_secret using 'letsaimit_notification_worker_secret';
  if worker_url is null or worker_url!~'^https://[a-z0-9]+[.]supabase[.]co/functions/v1/billing-worker$' or char_length(coalesce(worker_secret,''))<32 then
    perform private.log_worker_wake('billing_scheduler',correlation,'unavailable','worker_not_configured',null,started);return;end if;
  select net.http_post(url:=worker_url,headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||worker_secret,'X-LetsAimIt-Correlation',correlation::text),body:='{}'::jsonb,timeout_milliseconds:=145000) into request_id;
  perform private.log_worker_wake('billing_scheduler',correlation,'queued','',request_id,started);
exception when others then
  perform private.log_worker_wake('billing_scheduler',correlation,'unavailable','wake_failed',null,started);return;
end;
$$;
revoke all on function private.wake_billing_worker() from public,anon,authenticated;

create or replace function private.wake_coaching_worker()
returns void language plpgsql security definer set search_path='' as $$
declare worker_url text;worker_secret text;correlation uuid:=gen_random_uuid();request_id bigint;started timestamptz:=clock_timestamp();
begin
  perform private.enqueue_coaching_attendance_at(now());
  if to_regnamespace('net') is null or to_regclass('vault.decrypted_secrets') is null then
    perform private.log_worker_wake('coaching_scheduler',correlation,'unavailable','scheduler_not_configured',null,started);return;end if;
  if not exists(
      select 1 from private.coaching_email_tickets
      where expires_at>now() and private.coaching_email_mode_enabled(delivery_mode)
        and ((state='pending' and next_attempt_at<=now()) or (state='processing' and lease_until<=now()))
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
revoke all on function private.wake_coaching_worker() from public,anon,authenticated;
