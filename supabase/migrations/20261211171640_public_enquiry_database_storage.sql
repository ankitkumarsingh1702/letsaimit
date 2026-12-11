-- Adult school/society enquiries are public submissions, separate from parent
-- registrations, Google identity, billing and notification delivery.
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique,
  form_type text not null check (form_type in ('school','society')),
  organization_name text not null check (char_length(organization_name) between 1 and 120),
  locality text not null check (char_length(locality) between 1 and 120),
  contact_name text not null check (char_length(contact_name) between 1 and 80),
  phone text not null check (phone ~ '^\+?[0-9]{8,15}$'),
  data jsonb not null check (jsonb_typeof(data)='object'),
  consent_version text not null check (consent_version='2026-12-11'),
  consent_recorded_at timestamptz not null default clock_timestamp(),
  payload_fingerprint text not null check (payload_fingerprint ~ '^[a-f0-9]{64}$'),
  created_at timestamptz not null default clock_timestamp()
);
create index enquiries_form_phone_created_idx on public.enquiries(form_type,(regexp_replace(phone,'[^0-9]','','g')),created_at desc);
create index enquiries_created_idx on public.enquiries(created_at desc,id);
alter table public.enquiries enable row level security;
-- Existing Supabase defaults can grant table access automatically. The only
-- public write route is the bounded RPC below, never a direct table mutation.
revoke all on public.enquiries from public,anon,authenticated,service_role;
grant select on public.enquiries to authenticated,service_role;
create policy enquiries_approved_admin_read on public.enquiries
  for select to authenticated using ((select private.is_allowed_admin()));

create function private.enquiry_text(p_source jsonb,p_field text,p_limit integer,p_required boolean default true,p_multiline boolean default false)
returns text language plpgsql immutable set search_path='' as $$
declare value text;
begin
  if p_source->p_field is null or p_source->p_field='null'::jsonb then
    if p_required then raise exception using errcode='22023',message='Please complete this field.',detail=p_field;end if;
    return '';
  end if;
  if jsonb_typeof(p_source->p_field)<>'string' then
    raise exception using errcode='22023',message='Please check this field.',detail=p_field;
  end if;
  value:=btrim(p_source->>p_field,E' \n\r\t');
  if p_required and value='' then raise exception using errcode='22023',message='Please complete this field.',detail=p_field;end if;
  if char_length(value)>p_limit then raise exception using errcode='22023',message='Please shorten this answer.',detail=p_field;end if;
  if (case when p_multiline then regexp_replace(value,E'[\n\r\t]','','g') else value end) ~ '[[:cntrl:]]' then
    raise exception using errcode='22023',message='Please check this field.',detail=p_field;
  end if;
  return value;
end;
$$;
revoke all on function private.enquiry_text(jsonb,text,integer,boolean,boolean) from public,anon,authenticated,service_role;

-- SECURITY DEFINER intentionally permits an adult visitor without a Google
-- account to submit only the allowlisted enquiry fields after explicit consent.
-- It returns a receipt, not a stored contact or an enquiry listing.
create function public.submit_enquiry(payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  kind text;request_id uuid;source jsonb;normalized jsonb;fingerprint text;
  phone_value text;digits text;children text;organization text;place text;contact text;
  saved public.enquiries%rowtype;duplicate boolean:=false;recent integer;
  correlation uuid:=gen_random_uuid();started timestamptz:=clock_timestamp();failure text;
begin
  if payload is null or jsonb_typeof(payload)<>'object' or octet_length(payload::text)>8192 then
    raise exception using errcode='22023',message='Please complete the enquiry form.',detail='data';
  end if;
  kind:=payload->>'formType';
  if kind is null or kind not in ('school','society') then
    raise exception using errcode='22023',message='Choose a valid enquiry form.',detail='formType';
  end if;
  if jsonb_typeof(payload->'submissionId') is distinct from 'string'
    or (payload->>'submissionId') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then
    raise exception using errcode='22023',message='Please start a new enquiry.',detail='submissionId';
  end if;
  request_id:=(payload->>'submissionId')::uuid;
  if jsonb_typeof(payload->'consent') is distinct from 'object'
    or payload->'consent'->'agreed' is distinct from 'true'::jsonb
    or payload->'consent'->>'version' is distinct from '2026-12-11' then
    raise exception using errcode='22023',message='Please read and accept the current privacy notice.',detail='consent';
  end if;
  source:=payload->'data';
  if jsonb_typeof(source) is distinct from 'object' then
    raise exception using errcode='22023',message='Please complete the enquiry form.',detail='data';
  end if;
  contact:=private.enquiry_text(source,'contactName',80);
  phone_value:=private.enquiry_text(source,'phone',24);
  digits:=regexp_replace(phone_value,'[^0-9]','','g');
  if phone_value !~ '^\+?[0-9 ()-]+$' or char_length(digits) not between 8 and 15 then
    raise exception using errcode='22023',message='Enter a valid phone number.',detail='phone';
  end if;
  phone_value:=case when left(phone_value,1)='+' then '+' else '' end||digits;
  if kind='school' then
    organization:=private.enquiry_text(source,'schoolName',120);
    place:=private.enquiry_text(source,'city',100);
    normalized:=jsonb_build_object('schoolName',organization,'city',place,'contactName',contact,'phone',phone_value,
      'role',private.enquiry_text(source,'role',80,false),'needs',private.enquiry_text(source,'needs',500,false,true));
  else
    organization:=private.enquiry_text(source,'societyName',120);
    place:=private.enquiry_text(source,'locality',120);
    children:=private.enquiry_text(source,'childrenCount',20);
    if lower(children)='not sure' then children:='Not sure';
    elsif children !~ '^[1-9][0-9]{0,3}$' then
      raise exception using errcode='22023',message='Use a number of children, or Not sure.',detail='childrenCount';
    end if;
    normalized:=jsonb_build_object('societyName',organization,'locality',place,'contactName',contact,'phone',phone_value,
      'role',private.enquiry_text(source,'role',80),'childrenCount',children,'space',private.enquiry_text(source,'space',120),
      'message',private.enquiry_text(source,'message',500,false,true));
  end if;
  fingerprint:=encode(sha256(convert_to(jsonb_build_object('formType',kind,'consentVersion','2026-12-11','data',normalized)::text,'UTF8')),'hex');
  -- Lock order is always submission then kind/phone. Replays are checked before
  -- the quota, so a lost receipt can still be recovered after five submissions.
  perform pg_advisory_xact_lock(hashtextextended('letsaimit.enquiry.submission:'||request_id::text,0));
  select * into saved from public.enquiries where submission_id=request_id;
  if found then
    if saved.form_type<>kind or saved.payload_fingerprint<>fingerprint then
      raise exception using errcode='PT409',message='These details changed. Start a new enquiry.',detail='submissionId';
    end if;
    duplicate:=true;
  else
    perform pg_advisory_xact_lock(hashtextextended('letsaimit.enquiry.phone:'||kind||':'||digits,0));
    select count(*)::integer into recent from (
      select 1 from public.enquiries where form_type=kind and regexp_replace(phone,'[^0-9]','','g')=digits
        and created_at>=clock_timestamp()-interval '15 minutes' limit 5
    ) as recent_enquiries;
    if recent>=5 then
      raise exception using errcode='PT429',message='Too many enquiries. Please wait before sending another request.',detail='rate_limit';
    end if;
    insert into public.enquiries(submission_id,form_type,organization_name,locality,contact_name,phone,data,consent_version,payload_fingerprint)
      values(request_id,kind,organization,place,contact,phone_value,normalized,'2026-12-11',fingerprint) returning * into saved;
  end if;
  raise log '%',jsonb_build_object('stage','public_enquiry_submit','correlation',correlation,'kind',kind,
    'outcome',case when duplicate then 'duplicate' else 'saved' end,'count',1,
    'elapsedMs',greatest(0,least(1000000,floor(extract(epoch from clock_timestamp()-started)*1000))));
  return jsonb_build_object('ok',true,'id',saved.id,'submissionId',saved.submission_id,'formType',saved.form_type,
    'savedAt',saved.created_at,'duplicate',duplicate);
exception when others then
  failure:=case sqlstate when '22023' then 'validation' when 'PT409' then 'conflict' when 'PT429' then 'rate_limit' else 'unavailable' end;
  raise log '%',jsonb_build_object('stage','public_enquiry_submit','correlation',correlation,
    'kind',case when kind in ('school','society') then kind else 'unknown' end,
    'outcome','rejected','reason',failure,'count',0,
    'elapsedMs',greatest(0,least(1000000,floor(extract(epoch from clock_timestamp()-started)*1000))));
  raise;
end;
$$;
revoke all on function public.submit_enquiry(jsonb) from public,anon,authenticated,service_role;
grant execute on function public.submit_enquiry(jsonb) to anon,authenticated,service_role;

comment on table public.enquiries is 'Private adult school/society contact enquiries. Public writes require submit_enquiry; approved Google admins may read.';
comment on function public.submit_enquiry(jsonb) is 'Validated consent-bound public enquiry save with durable idempotent receipts; no registration, billing or notification side effects.';
