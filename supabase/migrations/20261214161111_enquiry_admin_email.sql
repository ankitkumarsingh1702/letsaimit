-- Reuse the approved-admin outbox and its existing SMTP uncertainty boundary.
-- Deploy the compatible notification worker before enabling this new job kind.
-- Only new enquiries enqueue here; historical rows and follow-up edits are not
-- replayed, and parent registration, activity digests and billing stay separate.
alter table private.admin_notification_outbox
  add column enquiry_id uuid references public.enquiries(id) on delete cascade;
alter table private.admin_notification_outbox drop constraint admin_notification_outbox_kind_check;
alter table private.admin_notification_outbox add constraint admin_notification_outbox_kind_check
  check(kind in ('new_request','digest','new_enquiry'));
alter table private.admin_notification_outbox drop constraint admin_notification_outbox_check;
alter table private.admin_notification_outbox add constraint notification_outbox_source_check check(
  (kind='new_request' and registration_id is not null and window_end is null and enquiry_id is null)
  or (kind='digest' and registration_id is null and window_end is not null and enquiry_id is null)
  or (kind='new_enquiry' and registration_id is null and window_end is null and enquiry_id is not null)
);
create unique index notification_new_enquiry_dedupe
  on private.admin_notification_outbox(enquiry_id,recipient_email) where kind='new_enquiry';
create index notification_enquiry_idx
  on private.admin_notification_outbox(enquiry_id) where enquiry_id is not null;

create function private.enqueue_enquiry_notification()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into private.admin_notification_outbox(kind,enquiry_id,recipient_email)
    select 'new_enquiry',new.id,a.email from public.allowed_admins a on conflict do nothing;
  -- This existing wake function catches network failures. The durable jobs are
  -- recovered by normal minute cron; no SMTP request runs in the save path.
  perform private.wake_notification_worker();
  return new;
end;
$$;
revoke all on function private.enqueue_enquiry_notification() from public,anon,authenticated,service_role;
create trigger enqueue_enquiry_notification after insert on public.enquiries
  for each row execute function private.enqueue_enquiry_notification();

create or replace function public.prepare_admin_notification(p_id uuid,p_lease_token uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare job private.admin_notification_outbox%rowtype; r public.registrations%rowtype;
  e public.enquiries%rowtype; content jsonb;
begin
  select * into job from private.admin_notification_outbox
    where id=p_id and state='processing' and lease_token=p_lease_token and lease_until>now() for update;
  if not found or not (select dispatch_enabled from private.notification_settings where id) then return null;end if;
  if not exists(select 1 from public.allowed_admins where email=job.recipient_email) then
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

comment on table public.enquiries is 'Private adult school/society contact enquiries. Consent-bound public saves enqueue approved-admin alerts; reads and follow-up require current Google admin access.';
comment on function public.submit_enquiry(jsonb) is 'Validated consent-bound enquiry save with durable idempotent receipt and transactionally deduped approved-admin notification jobs. No parent registration or billing side effects.';
