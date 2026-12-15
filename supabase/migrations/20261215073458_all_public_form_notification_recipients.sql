-- Extend the existing email-only setting to every saved public form intake.
-- Keep dashboard membership, periodic digests, historical jobs, dispatch and
-- all provider credentials unchanged. No configuration is seeded or copied.
comment on table private.enquiry_notification_recipients is
  'Operator-managed email-only recipients for newly saved trial, enrolment, school, society and consulting forms. No dashboard access, periodic digests or historical backfill.';

create or replace function private.enqueue_registration_notification()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into private.notification_activity(registration_id,kind,occurred_at)
    values(new.id,'new_'||(new.metadata->>'formType'),new.created);
  insert into private.admin_notification_outbox(kind,registration_id,recipient_email)
    select 'new_request',new.id,recipients.email from (
      select email from public.allowed_admins
      union
      select email from private.enquiry_notification_recipients where enabled
    ) recipients on conflict do nothing;
  perform private.wake_notification_worker();
  return new;
end;
$$;
revoke all on function private.enqueue_registration_notification() from public,anon,authenticated,service_role;

create or replace function private.enqueue_consulting_enquiry_notification()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into private.admin_notification_outbox(kind,consulting_enquiry_id,recipient_email)
    select 'consulting_enquiry',new.id,recipients.email from (
      select email from public.allowed_admins
      union
      select email from private.enquiry_notification_recipients where enabled
    ) recipients on conflict do nothing;
  perform private.wake_notification_worker();
  return new;
end;
$$;
revoke all on function private.enqueue_consulting_enquiry_notification() from public,anon,authenticated,service_role;

-- The existing begin-send RPC calls prepare again immediately before SMTP.
-- Extra recipients are eligible only for intake kinds, never periodic digests.
create or replace function public.prepare_admin_notification(p_id uuid,p_lease_token uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare job private.admin_notification_outbox%rowtype; r public.registrations%rowtype;
  e public.enquiries%rowtype; c public.consulting_enquiries%rowtype; content jsonb;
begin
  select * into job from private.admin_notification_outbox
    where id=p_id and state='processing' and lease_token=p_lease_token and lease_until>now() for update;
  if not found or not (select dispatch_enabled from private.notification_settings where id) then return null;end if;
  if not exists(select 1 from public.allowed_admins where email=job.recipient_email)
    and not (job.kind in ('new_request','new_enquiry','consulting_enquiry') and exists(
      select 1 from private.enquiry_notification_recipients
      where email=job.recipient_email and enabled
    )) then
    update private.admin_notification_outbox set state='cancelled',failure_code='recipient_revoked',lease_token=null,lease_until=null
      where id=job.id;
    return null;
  end if;
  if job.kind='new_request' then
    select * into r from public.registrations where id=job.registration_id;
    if not found then return null;end if;
    content:=jsonb_build_object('id',r.id,'formType',r.metadata->>'formType','parentName',r.full_name,
      'childName',r.metadata->>'childName','sport',r.metadata->>'sport','community',r.metadata->>'community','submittedAt',r.created);
  elsif job.kind='new_enquiry' then
    select * into e from public.enquiries where id=job.enquiry_id;
    if not found then return null;end if;
    content:=jsonb_build_object('id',e.id,'formType',e.form_type,'organizationName',e.organization_name,
      'contactName',e.contact_name,'phone',e.phone,'locality',e.locality,'data',e.data,'submittedAt',e.created_at);
  elsif job.kind='consulting_enquiry' then
    select * into c from public.consulting_enquiries where id=job.consulting_enquiry_id;
    if not found then return null;end if;
    content:=jsonb_build_object('id',c.id,'name',c.name,'company',c.company,
      'email',c.email,'message',c.message,'submittedAt',c.created_at);
  elsif job.kind='digest' then
    select summary into content from private.notification_digest_windows where window_end=job.window_end;
  else
    return null;
  end if;
  return jsonb_build_object('id',job.id,'kind',job.kind,'recipientEmail',job.recipient_email,'content',content);
end;
$$;
revoke all on function public.prepare_admin_notification(uuid,uuid) from public,anon,authenticated;
grant execute on function public.prepare_admin_notification(uuid,uuid) to service_role;
