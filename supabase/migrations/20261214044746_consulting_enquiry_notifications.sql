-- Consulting intake stays separate from school/society and parent-registration
-- contracts. The public RPC returns only a durable receipt; SMTP remains an
-- independently tracked delivery through the existing approved-admin outbox.
create table public.consulting_enquiries (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique,
  name text not null check (char_length(name) between 1 and 100),
  company text not null default '' check (char_length(company)<=140),
  email text not null check (char_length(email) between 3 and 200),
  message text not null check (char_length(message) between 1 and 5000),
  consent_version text not null check (consent_version='2026-12-14'),
  consent_recorded_at timestamptz not null default clock_timestamp(),
  payload_fingerprint text not null check (payload_fingerprint ~ '^[a-f0-9]{64}$'),
  created_at timestamptz not null default clock_timestamp()
);
create index consulting_enquiries_email_created_idx on public.consulting_enquiries(email,created_at desc);
alter table public.consulting_enquiries enable row level security;
revoke all on public.consulting_enquiries from public,anon,authenticated,service_role;

alter table private.admin_notification_outbox add column consulting_enquiry_id uuid
  references public.consulting_enquiries(id) on delete cascade;
alter table private.admin_notification_outbox drop constraint admin_notification_outbox_kind_check;
alter table private.admin_notification_outbox drop constraint admin_notification_outbox_check;
alter table private.admin_notification_outbox add constraint admin_notification_outbox_kind_check
  check(kind in ('new_request','digest','consulting_enquiry'));
alter table private.admin_notification_outbox add constraint admin_notification_outbox_check check(
  (kind='new_request' and registration_id is not null and window_end is null and consulting_enquiry_id is null)
  or (kind='digest' and registration_id is null and window_end is not null and consulting_enquiry_id is null)
  or (kind='consulting_enquiry' and registration_id is null and window_end is null and consulting_enquiry_id is not null)
);
create unique index notification_consulting_dedupe on private.admin_notification_outbox(consulting_enquiry_id,recipient_email)
  where consulting_enquiry_id is not null;

create function private.enqueue_consulting_enquiry_notification()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into private.admin_notification_outbox(kind,consulting_enquiry_id,recipient_email)
    select 'consulting_enquiry',new.id,a.email from public.allowed_admins a on conflict do nothing;
  perform private.wake_notification_worker();
  return new;
end;
$$;
revoke all on function private.enqueue_consulting_enquiry_notification() from public,anon,authenticated,service_role;
create trigger enqueue_consulting_enquiry_notification after insert on public.consulting_enquiries
  for each row execute function private.enqueue_consulting_enquiry_notification();

-- SECURITY DEFINER is the intentional anonymous, consent-bound write boundary.
-- No caller may choose recipients, change sender settings or read saved intake.
create function public.submit_consulting_enquiry(payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  request_id uuid;source jsonb;normalized jsonb;fingerprint text;
  person text;company_value text;mailbox text;message_value text;local_part text;domain_part text;
  saved public.consulting_enquiries%rowtype;duplicate boolean:=false;recent integer;
  correlation uuid:=gen_random_uuid();started timestamptz:=clock_timestamp();failure text;
begin
  if payload is null or jsonb_typeof(payload)<>'object' or octet_length(payload::text)>32768 then
    raise exception using errcode='22023',message='Please complete the enquiry form.',detail='data';
  end if;
  if jsonb_typeof(payload->'submissionId') is distinct from 'string'
    or (payload->>'submissionId') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then
    raise exception using errcode='22023',message='Please start a new enquiry.',detail='submissionId';
  end if;
  request_id:=(payload->>'submissionId')::uuid;
  if jsonb_typeof(payload->'consent') is distinct from 'object'
    or payload->'consent'->'agreed' is distinct from 'true'::jsonb
    or payload->'consent'->>'version' is distinct from '2026-12-14' then
    raise exception using errcode='22023',message='Please agree to use of your details to answer this enquiry.',detail='consent';
  end if;
  source:=payload->'data';
  if jsonb_typeof(source) is distinct from 'object' then
    raise exception using errcode='22023',message='Please complete the enquiry form.',detail='data';
  end if;
  person:=private.enquiry_text(source,'name',100);
  company_value:=private.enquiry_text(source,'company',140,false);
  mailbox:=lower(private.enquiry_text(source,'email',200));
  message_value:=private.enquiry_text(source,'message',5000,true,true);
  local_part:=split_part(mailbox,'@',1);domain_part:=split_part(mailbox,'@',2);
  if mailbox !~ '^[a-z0-9.!#$%&''*+/=?^_`{|}~-]+@[a-z0-9.-]+$'
    or char_length(local_part)>64 or local_part like '.%' or local_part like '%.' or local_part like '%..%'
    or domain_part !~ '^([a-z0-9]([a-z0-9-]*[a-z0-9])?[.])+[a-z]{2,}$' then
    raise exception using errcode='22023',message='Enter a valid email address.',detail='email';
  end if;
  normalized:=jsonb_build_object('name',person,'company',company_value,'email',mailbox,'message',message_value);
  fingerprint:=encode(sha256(convert_to(jsonb_build_object('consentVersion','2026-12-14','data',normalized)::text,'UTF8')),'hex');
  -- Exact submission replay is checked before the fixed email quota. Lost
  -- acknowledgements never enqueue another alert or consume the new-save quota.
  perform pg_advisory_xact_lock(hashtextextended('letsaimit.consulting.submission:'||request_id::text,0));
  select * into saved from public.consulting_enquiries where submission_id=request_id;
  if found then
    if saved.payload_fingerprint<>fingerprint then
      raise exception using errcode='PT409',message='These details changed. Start a new enquiry.',detail='submissionId';
    end if;
    duplicate:=true;
  else
    perform pg_advisory_xact_lock(hashtextextended('letsaimit.consulting.email:'||mailbox,0));
    select count(*)::integer into recent from (
      select 1 from public.consulting_enquiries where email=mailbox
        and created_at>=clock_timestamp()-interval '15 minutes' limit 5
    ) as recent_enquiries;
    if recent>=5 then
      raise exception using errcode='PT429',message='Too many enquiries. Please wait before sending another request.',detail='rate_limit';
    end if;
    insert into public.consulting_enquiries(submission_id,name,company,email,message,consent_version,payload_fingerprint)
      values(request_id,person,company_value,mailbox,message_value,'2026-12-14',fingerprint) returning * into saved;
  end if;
  raise log '%',jsonb_build_object('stage','consulting_enquiry_submit','correlation',correlation,
    'outcome',case when duplicate then 'duplicate' else 'saved' end,'count',1,
    'elapsedMs',greatest(0,least(1000000,floor(extract(epoch from clock_timestamp()-started)*1000))));
  return jsonb_build_object('ok',true,'id',saved.id,'submissionId',saved.submission_id,'savedAt',saved.created_at,'duplicate',duplicate);
exception when others then
  failure:=case sqlstate when '22023' then 'validation' when 'PT409' then 'conflict' when 'PT429' then 'rate_limit' else 'unavailable' end;
  raise log '%',jsonb_build_object('stage','consulting_enquiry_submit','correlation',correlation,'outcome','rejected','reason',failure,'count',0,
    'elapsedMs',greatest(0,least(1000000,floor(extract(epoch from clock_timestamp()-started)*1000))));
  raise;
end;
$$;
revoke all on function public.submit_consulting_enquiry(jsonb) from public,anon,authenticated,service_role;
grant execute on function public.submit_consulting_enquiry(jsonb) to anon,authenticated,service_role;

-- Preserve the existing live lease/current-member checks and the Dec 13
-- begin-send / delivery-unconfirmed contract; only add the new content branch.
create or replace function public.prepare_admin_notification(p_id uuid,p_lease_token uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare job private.admin_notification_outbox%rowtype;r public.registrations%rowtype;c public.consulting_enquiries%rowtype;content jsonb;
begin
  select * into job from private.admin_notification_outbox where id=p_id and state='processing' and lease_token=p_lease_token and lease_until>now() for update;
  if not found or not (select dispatch_enabled from private.notification_settings where id) then return null;end if;
  if not exists(select 1 from public.allowed_admins where email=job.recipient_email) then
    update private.admin_notification_outbox set state='cancelled',failure_code='recipient_revoked',lease_token=null,lease_until=null where id=job.id;
    return null;
  end if;
  if job.kind='new_request' then
    select * into r from public.registrations where id=job.registration_id;
    if not found then return null;end if;
    content:=jsonb_build_object('id',r.id,'formType',r.metadata->>'formType','parentName',r.full_name,'childName',r.metadata->>'childName','sport',r.metadata->>'sport','community',r.metadata->>'community','submittedAt',r.created);
  elsif job.kind='consulting_enquiry' then
    select * into c from public.consulting_enquiries where id=job.consulting_enquiry_id;
    if not found then return null;end if;
    content:=jsonb_build_object('id',c.id,'name',c.name,'company',c.company,'email',c.email,'message',c.message,'submittedAt',c.created_at);
  else
    select summary into content from private.notification_digest_windows where window_end=job.window_end;
  end if;
  return jsonb_build_object('id',job.id,'kind',job.kind,'recipientEmail',job.recipient_email,'content',content);
end;
$$;
revoke all on function public.prepare_admin_notification(uuid,uuid) from public,anon,authenticated;
grant execute on function public.prepare_admin_notification(uuid,uuid) to service_role;

comment on table public.consulting_enquiries is 'Private contact enquiries from the consulting site. Only submit_consulting_enquiry writes; approved admins receive individually queued alerts.';
comment on function public.submit_consulting_enquiry(jsonb) is 'Consent-bound anonymous consulting contact save with exact-retry receipt and atomic approved-admin notification jobs; no parent, billing or school/society changes.';
