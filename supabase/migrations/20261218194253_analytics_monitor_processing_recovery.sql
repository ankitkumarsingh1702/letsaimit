-- A processing lease has not authorized SMTP. Recover that unsent work;
-- a sending lease can have reached the provider and remains quarantined.
-- CREATE OR REPLACE preserves the existing service-role-only EXECUTE grants.
create or replace function public.claim_analytics_monitor_report() returns jsonb language plpgsql security definer set search_path='' as $$
declare s private.analytics_monitor_settings%rowtype;r private.analytics_monitor_reports%rowtype;token uuid:=gen_random_uuid();at_time timestamptz:=private.analytics_monitor_now();
begin
 select * into s from private.analytics_monitor_settings where id for update;
 update private.analytics_monitor_reports set state='unconfirmed',failure_code='lease_expired',lease_token=null,lease_until=null where state='sending' and lease_until<=at_time;
 update private.analytics_monitor_reports set state=case when attempts<3 then 'pending' else 'failed' end,failure_code='lease_expired',lease_token=null,lease_until=null,next_attempt_at=least(next_attempt_at,at_time) where state='processing' and lease_until<=at_time;
 if not s.delivery_enabled then return null;end if;
 update private.analytics_monitor_reports set state='cancelled',failure_code='recipient_revoked' where state='pending' and (target_origin<>s.target_origin or not exists(select 1 from public.allowed_admins a where a.email=recipient_email));
 select * into r from private.analytics_monitor_reports where state='pending' and target_origin=s.target_origin and attempts<3 and next_attempt_at<=at_time order by report_date,created_at for update skip locked limit 1;
 if not found then return null;end if;
 update private.analytics_monitor_reports set state='processing',attempts=attempts+1,lease_token=token,lease_until=at_time+interval '2 minutes',failure_code='' where id=r.id returning * into r;
 return jsonb_build_object('id',r.id,'leaseToken',r.lease_token,'reportKey',r.report_key,'attempt',r.attempts);
end;
$$;
