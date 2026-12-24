-- Standalone legacy-family staging. No Auth/user, registration, consent, billing,
-- admission, attribution, scheduled mail or admin-membership backfill.
create table private.parent_profile_settings (
  id boolean primary key default true check(id), dispatch_enabled boolean not null default false
);
insert into private.parent_profile_settings(id) values(true);
create table private.parent_profile_families (
  id uuid primary key default gen_random_uuid(), import_key text not null unique,
  import_fingerprint text not null check(import_fingerprint ~ '^[0-9a-f]{64}$'),
  source jsonb not null check(jsonb_typeof(source)='object'),
  email text not null unique, parent_name text not null default '', phone text not null default '',
  phone_country text not null default '', community text not null default '', address text not null default '',
  eligible boolean not null default false, hold_reason text not null default '',
  owner_user_id uuid references auth.users(id) on delete set null,
  claimed_at timestamptz, consent jsonb, revision bigint not null default 1 check(revision>0),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), deleted_at timestamptz,
  check(email=lower(email) and length(email)<=254),
  check((claimed_at is null)=(consent is null))
);
create index parent_profiles_owner_idx on private.parent_profile_families(owner_user_id) where deleted_at is null;
create table private.parent_profile_children (
  id uuid primary key default gen_random_uuid(), family_id uuid not null references private.parent_profile_families(id) on delete cascade,
  position integer not null check(position between 1 and 10), child_name text not null default '', age text not null default '',
  school text not null default '', sport text not null default '', community text not null default '',
  linked_registration_id uuid unique references public.registrations(id) on delete set null,
  unique(family_id,position)
);
create table private.parent_profile_allowlist (
  email text primary key, family_id uuid not null unique references private.parent_profile_families(id) on delete cascade,
  enabled boolean not null default false, created_at timestamptz not null default now()
);
create table private.parent_profile_invitations (
  id uuid primary key default gen_random_uuid(), family_id uuid not null references private.parent_profile_families(id) on delete cascade,
  recipient_email text not null, token_hash text unique check(token_hash is null or token_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz not null, consumed_at timestamptz, consumed_by uuid references auth.users(id) on delete set null,
  claim_request_fingerprint text check(claim_request_fingerprint is null or claim_request_fingerprint ~ '^[0-9a-f]{64}$'),
  revoked_at timestamptz, state text not null default 'pending' check(state in ('pending','processing','sending','sent','failed','cancelled','unconfirmed')),
  attempts integer not null default 0 check(attempts between 0 and 5), next_attempt_at timestamptz not null default now(),
  lease_token uuid, lease_until timestamptz, send_started_at timestamptz, sent_at timestamptz,
  failure_code text not null default '' check(failure_code in ('','transport_failure','configuration_error','delivery_unconfirmed','recipient_revoked','expired')),
  created_at timestamptz not null default now()
);
create index parent_claim_due_idx on private.parent_profile_invitations(next_attempt_at,created_at) where state='pending';
create unique index parent_claim_active_family_idx on private.parent_profile_invitations(family_id) where revoked_at is null and consumed_at is null and state in ('pending','processing','sending','sent','unconfirmed');
alter table private.parent_profile_settings enable row level security;
alter table private.parent_profile_families enable row level security;
alter table private.parent_profile_children enable row level security;
alter table private.parent_profile_allowlist enable row level security;
alter table private.parent_profile_invitations enable row level security;
revoke all on private.parent_profile_settings,private.parent_profile_families,private.parent_profile_children,private.parent_profile_allowlist,private.parent_profile_invitations from public,anon,authenticated,service_role;

create function private.parent_profile_text(p_value jsonb,p_max integer,p_optional boolean default true)
returns text language plpgsql immutable set search_path='' as $$
declare v text;
begin
  if p_value is null or p_value='null'::jsonb then
    if p_optional then return '';end if;
    raise exception using errcode='22023',message='Check the profile details.';
  end if;
  if jsonb_typeof(p_value)<>'string' then raise exception using errcode='22023',message='Check the profile details.';end if;
  v:=btrim(p_value#>>'{}');
  if length(v)>p_max or v ~ '[[:cntrl:]]' or (not p_optional and v='') then raise exception using errcode='22023',message='Check the profile details.';end if;
  return v;
end;
$$;

create function private.parent_profile_normalize(p_profile jsonb,p_staging boolean default false)
returns jsonb language plpgsql immutable set search_path='' as $$
declare result jsonb;children jsonb:='[]'; c jsonb; normalized jsonb; age_text text; phone_text text; country text;
begin
  if p_profile is null or jsonb_typeof(p_profile)<>'object' or octet_length(p_profile::text)>24000
    or exists(select 1 from jsonb_object_keys(p_profile) k where k not in ('parentName','phone','phoneCountry','community','address','children'))
    or jsonb_typeof(p_profile->'children') is distinct from 'array' or jsonb_array_length(p_profile->'children') not between 1 and 10 then
    raise exception using errcode='22023',message='Check the profile details.';end if;
  phone_text:=private.parent_profile_text(p_profile->'phone',16);country:=private.parent_profile_text(p_profile->'phoneCountry',2);
  if phone_text<>'' and phone_text !~ '^\+[1-9][0-9]{6,14}$' or country<>'' and country !~ '^[A-Z]{2}$'
    or country='IN' and phone_text<>'' and phone_text !~ '^\+91[0-9]{10}$' then raise exception using errcode='22023',message='Check the profile details.';end if;
  result:=jsonb_build_object('parentName',private.parent_profile_text(p_profile->'parentName',120),'phone',phone_text,'phoneCountry',country,
    'community',private.parent_profile_text(p_profile->'community',160),'address',private.parent_profile_text(p_profile->'address',500));
  for c in select value from jsonb_array_elements(p_profile->'children') loop
    if jsonb_typeof(c)<>'object' or exists(select 1 from jsonb_object_keys(c) k where k not in ('id','childName','age','school','sport','community','linkedRegistrationId'))
      or (not p_staging and (coalesce(c->>'id','') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' or c?'linkedRegistrationId'))
      or (p_staging and c?'id') then raise exception using errcode='22023',message='Check the profile details.';end if;
    age_text:=private.parent_profile_text(c->'age',2);
    if age_text<>'' and age_text !~ '^([1-9]|1[0-7])$' then raise exception using errcode='22023',message='Check the profile details.';end if;
    normalized:=jsonb_build_object('childName',private.parent_profile_text(c->'childName',120),'age',age_text,
      'school',private.parent_profile_text(c->'school',160),'sport',private.parent_profile_text(c->'sport',80),'community',private.parent_profile_text(c->'community',160));
    if p_staging then
      if c->>'linkedRegistrationId' is not null and c->>'linkedRegistrationId' !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then raise exception using errcode='22023',message='Check the reviewed registration mapping.';end if;
      normalized:=normalized||jsonb_build_object('linkedRegistrationId',nullif(c->>'linkedRegistrationId','')::uuid);
    else normalized:=normalized||jsonb_build_object('id',(c->>'id')::uuid);end if;
    children:=children||jsonb_build_array(normalized);
  end loop;
  if not p_staging and (select count(distinct value->>'id') from jsonb_array_elements(children))<>jsonb_array_length(children) then raise exception using errcode='22023',message='Check the profile children.';end if;
  if not p_staging and (result->>'parentName'='' or result->>'phone'='' or exists(select 1 from jsonb_array_elements(children) v where v->>'childName'='' or v->>'age'='')) then
    raise exception using errcode='22023',message='Add the parent name, phone and each child name and age.';end if;
  return result||jsonb_build_object('children',children);
end;
$$;

create function private.parent_profile_projection(p_id uuid)
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('id',f.id,'revision',f.revision,'parentName',f.parent_name,'email',f.email,'phone',f.phone,
    'phoneCountry',f.phone_country,'community',f.community,'address',f.address,'claimedAt',f.claimed_at,
    'children',coalesce((select jsonb_agg(jsonb_build_object('id',c.id,
      'childName',case when f.claimed_at is null then coalesce(nullif(c.child_name,''),r.metadata->>'childName','') else c.child_name end,
      'age',case when f.claimed_at is null then coalesce(nullif(c.age,''),r.metadata->>'age','') else c.age end,
      'school',case when f.claimed_at is null then coalesce(nullif(c.school,''),r.metadata->>'school','') else c.school end,
      'sport',case when f.claimed_at is null then coalesce(nullif(c.sport,''),r.metadata->>'sport','') else c.sport end,
      'community',case when f.claimed_at is null then coalesce(nullif(c.community,''),r.metadata->>'community','') else c.community end,
      'linkedRegistrationId',c.linked_registration_id) order by c.position)
      from private.parent_profile_children c left join public.registrations r on r.id=c.linked_registration_id and r.deleted_at is null where c.family_id=f.id),'[]'::jsonb),
    'profileComplete',f.parent_name<>'' and f.phone<>'' and not exists(select 1 from private.parent_profile_children c left join public.registrations r on r.id=c.linked_registration_id and r.deleted_at is null
      where c.family_id=f.id and ((case when f.claimed_at is null then coalesce(nullif(c.child_name,''),r.metadata->>'childName','') else c.child_name end)=''
        or (case when f.claimed_at is null then coalesce(nullif(c.age,''),r.metadata->>'age','') else c.age end)='')))
  from private.parent_profile_families f where f.id=p_id and f.deleted_at is null;
$$;

create function public.stage_parent_profile_family(p_payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare email_text text;key_text text;src jsonb;profile jsonb;canonical jsonb;fp text;f private.parent_profile_families%rowtype;c jsonb;idx integer:=0;enabled boolean;
begin
  if p_payload is null or jsonb_typeof(p_payload)<>'object' or octet_length(p_payload::text)>30000
    or exists(select 1 from jsonb_object_keys(p_payload) k where k not in ('importKey','source','email','parentName','phone','phoneCountry','community','address','eligible','holdReason','children'))
    or jsonb_typeof(p_payload->'eligible') is distinct from 'boolean' then raise exception using errcode='22023',message='Check the staged profile.';end if;
  key_text:=private.parent_profile_text(p_payload->'importKey',200,false);email_text:=lower(private.parent_profile_text(p_payload->'email',254,false));src:=p_payload->'source';
  if email_text !~ '^[a-z0-9.!#$%&''*+/=?^_`{|}~-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$'
    or jsonb_typeof(src) is distinct from 'object' or exists(select 1 from jsonb_object_keys(src) k where k not in ('spreadsheetId','sheetId','rowNumber'))
    or coalesce(src->>'spreadsheetId','') !~ '^[a-zA-Z0-9_-]{10,200}$' or coalesce(src->>'sheetId','') !~ '^[0-9]{1,10}$'
    or coalesce(src->>'rowNumber','') !~ '^[0-9]{1,7}$' or (src->>'rowNumber')::bigint not between 2 and 1000000 then raise exception using errcode='22023',message='Check the source and recipient.';end if;
  profile:=private.parent_profile_normalize(p_payload-array['importKey','source','email','eligible','holdReason'],true);enabled:=(p_payload->>'eligible')::boolean;
  if enabled and (profile->>'parentName'='' or profile->>'phone'='' or exists(select 1 from jsonb_array_elements(profile->'children') v where v->>'childName'='')) then raise exception using errcode='22023',message='Eligible profiles need verified parent, phone and child names.';end if;
  canonical:=profile||jsonb_build_object('importKey',key_text,'email',email_text,'source',src,'eligible',enabled,'holdReason',private.parent_profile_text(p_payload->'holdReason',200));
  fp:=encode(sha256(convert_to(canonical::text,'UTF8')),'hex');
  perform pg_advisory_xact_lock(hashtext('letsaimit.parent-profile:'||key_text));
  select * into f from private.parent_profile_families where import_key=key_text for update;
  if found then
    if f.deleted_at is not null or f.import_fingerprint<>fp then raise exception using errcode='PT409',message='The staged source changed; explicit review is required.';end if;
    return jsonb_build_object('ok',true,'family',private.parent_profile_projection(f.id),'duplicate',true);
  end if;
  if exists(select 1 from private.parent_profile_families where email=email_text) then raise exception using errcode='PT409',message='This recipient already has a staged family; review siblings explicitly.';end if;
  for c in select value from jsonb_array_elements(profile->'children') loop
    if c->>'linkedRegistrationId' is not null and not exists(select 1 from public.registrations r join auth.users u on u.id=r.parent_user_id
      where r.id=(c->>'linkedRegistrationId')::uuid and r.deleted_at is null and private.parent_profile_live_google_email(u.id)=email_text
        and not exists(select 1 from private.account_deletions d where d.old_auth_user_id=u.id)) then raise exception using errcode='PT409',message='The reviewed registration owner could not be confirmed.';end if;
  end loop;
  insert into private.parent_profile_families(import_key,import_fingerprint,source,email,parent_name,phone,phone_country,community,address,eligible,hold_reason)
    values(key_text,fp,src,email_text,profile->>'parentName',profile->>'phone',profile->>'phoneCountry',profile->>'community',profile->>'address',enabled,canonical->>'holdReason') returning * into f;
  for c in select value from jsonb_array_elements(profile->'children') loop
    idx:=idx+1;
    insert into private.parent_profile_children(family_id,position,child_name,age,school,sport,community,linked_registration_id)
      values(f.id,idx,c->>'childName',c->>'age',c->>'school',c->>'sport',c->>'community',(c->>'linkedRegistrationId')::uuid);
  end loop;
  insert into private.parent_profile_allowlist(email,family_id,enabled) values(email_text,f.id,enabled);
  return jsonb_build_object('ok',true,'family',private.parent_profile_projection(f.id),'duplicate',false);
end;
$$;

create function private.parent_profile_available(p_family_id uuid)
returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from private.parent_profile_families f join private.parent_profile_allowlist a on a.family_id=f.id and a.email=f.email
    where f.id=p_family_id and f.eligible and a.enabled and f.deleted_at is null and f.claimed_at is null);
$$;
create function private.parent_profile_live_google_email(p_user_id uuid)
returns text language plpgsql stable security definer set search_path='' as $$
declare u jsonb;email_text text;identity_verified boolean;
begin
  select to_jsonb(users) into u from auth.users where id=p_user_id;
  email_text:=lower(coalesce(u->>'email',''));
  if u is null or email_text='' or u->>'email_confirmed_at' is null
    or u->'raw_app_meta_data'->>'provider' is distinct from 'google'
    or to_regclass('auth.identities') is null then return null;end if;
  execute 'select exists(select 1 from auth.identities where user_id=$1 and provider=''google'' and lower(coalesce(identity_data->>''email'',''''))=$2 and identity_data->''email_verified''=''true''::jsonb)'
    into identity_verified using p_user_id,email_text;
  if not identity_verified then return null;end if;
  return email_text;
end;
$$;
create function private.parent_profile_actor_email()
returns text language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=private.require_google_user();email_text text:=private.parent_profile_live_google_email(actor);
begin
  if email_text is null or email_text<>lower(coalesce(auth.jwt()->>'email','')) then raise exception using errcode='42501',message='Verify the current Google identity.';end if;
  return email_text;
end;
$$;

create function public.preview_parent_profile_claim(p_token text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=private.require_google_user();email_text text:=private.parent_profile_actor_email();i private.parent_profile_invitations%rowtype;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then raise exception using errcode='PT410',message='This invitation is unavailable for this account.';end if;
  select * into i from private.parent_profile_invitations where token_hash=encode(sha256(convert_to(p_token,'UTF8')),'hex');
  if i.id is null or i.recipient_email<>email_text or i.expires_at<=now() or i.revoked_at is not null or i.consumed_at is not null
    or i.send_started_at is null or i.state not in ('sending','sent','unconfirmed') or not private.parent_profile_available(i.family_id)
    or exists(select 1 from private.parent_profile_children c join public.registrations r on r.id=c.linked_registration_id
      where c.family_id=i.family_id and (r.parent_user_id is distinct from actor or r.deleted_at is not null)) then raise exception using errcode='PT410',message='This invitation is unavailable for this account.';end if;
  return jsonb_build_object('family',private.parent_profile_projection(i.family_id),'expiresAt',i.expires_at,'consentVersion','2026-12-24','termsVersion','2026-11-05','claimed',false);
end;
$$;

create function private.apply_parent_profile_corrections(p_family_id uuid,p_profile jsonb)
returns void language plpgsql security definer set search_path='' as $$
declare canonical jsonb:=private.parent_profile_normalize(p_profile,false);c jsonb;
begin
  if (select count(*) from private.parent_profile_children where family_id=p_family_id)<>jsonb_array_length(canonical->'children')
    or exists(select 1 from jsonb_array_elements(canonical->'children') v where not exists(select 1 from private.parent_profile_children c where c.family_id=p_family_id and c.id=(v->>'id')::uuid)) then raise exception using errcode='22023',message='Check the profile children.';end if;
  update private.parent_profile_families set parent_name=canonical->>'parentName',phone=canonical->>'phone',phone_country=canonical->>'phoneCountry',community=canonical->>'community',address=canonical->>'address' where id=p_family_id;
  for c in select value from jsonb_array_elements(canonical->'children') loop
    update private.parent_profile_children set child_name=c->>'childName',age=c->>'age',school=c->>'school',sport=c->>'sport',community=c->>'community' where family_id=p_family_id and id=(c->>'id')::uuid;
  end loop;
end;
$$;

create function public.confirm_parent_profile_claim(p_token text,p_expected_revision bigint,p_consent jsonb,p_profile jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=private.lock_google_registration_user();email_text text:=private.parent_profile_actor_email();i private.parent_profile_invitations%rowtype;f private.parent_profile_families%rowtype;target uuid;request_fp text;reviewed jsonb;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then raise exception using errcode='PT410',message='This invitation is unavailable for this account.';end if;
  select family_id into target from private.parent_profile_invitations where token_hash=encode(sha256(convert_to(p_token,'UTF8')),'hex');
  select * into f from private.parent_profile_families where id=target for update;
  select * into i from private.parent_profile_invitations where family_id=target and token_hash=encode(sha256(convert_to(p_token,'UTF8')),'hex') for update;
  if i.id is null or f.deleted_at is not null or i.recipient_email<>email_text or f.email<>email_text or i.expires_at<=now() or i.revoked_at is not null
    or i.send_started_at is null or i.state not in ('sending','sent','unconfirmed') then raise exception using errcode='PT410',message='This invitation is unavailable for this account.';end if;
  if p_consent is distinct from jsonb_build_object('guardianConsent',true,'termsAccepted',true,'consentVersion','2026-12-24','termsVersion','2026-11-05') then raise exception using errcode='22023',message='Confirm the current guardian and terms notices.';end if;
  request_fp:=encode(sha256(convert_to(jsonb_build_object('consent',p_consent,'profile',p_profile,'expectedRevision',p_expected_revision)::text,'UTF8')),'hex');
  if i.consumed_at is not null then
    if i.consumed_by=actor and f.owner_user_id=actor then
      if i.claim_request_fingerprint is distinct from request_fp then raise exception using errcode='PT409',message='These claim details changed. Open your saved profile.';end if;
      return jsonb_build_object('ok',true,'family',private.parent_profile_projection(f.id),'claimedAt',f.claimed_at,'duplicate',true);
    end if;
    raise exception using errcode='PT410',message='This invitation is unavailable for this account.';
  end if;
  if not private.parent_profile_available(f.id) or exists(select 1 from private.parent_profile_children c join public.registrations r on r.id=c.linked_registration_id
    where c.family_id=f.id and (r.parent_user_id is distinct from actor or r.deleted_at is not null)) then raise exception using errcode='PT410',message='This invitation is unavailable for this account.';end if;
  if p_expected_revision is distinct from f.revision then raise exception using errcode='PT409',message='This profile changed. Reload before confirming.';end if;
  -- Materialize the reviewed legacy projection before marking claimed, so a
  -- null correction payload retains reviewed fields. Afterwards explicit empty
  -- optional values are authoritative and must never revive legacy values.
  reviewed:=private.parent_profile_projection(f.id);
  reviewed:=(reviewed-array['id','revision','email','claimedAt','profileComplete'])||jsonb_build_object('children',
    (select jsonb_agg(v.value-'linkedRegistrationId' order by v.position) from jsonb_array_elements(reviewed->'children')with ordinality v(value,position)));
  perform private.apply_parent_profile_corrections(f.id,coalesce(p_profile,reviewed));
  if (private.parent_profile_projection(f.id)->>'profileComplete') is distinct from 'true' then raise exception using errcode='22023',message='Add the parent name, phone and each child name and age.';end if;
  update private.parent_profile_families set owner_user_id=actor,claimed_at=now(),consent=p_consent,revision=revision+1,updated_at=now() where id=f.id returning * into f;
  update private.parent_profile_invitations set consumed_at=now(),consumed_by=actor,claim_request_fingerprint=request_fp where id=i.id;
  return jsonb_build_object('ok',true,'family',private.parent_profile_projection(f.id),'claimedAt',f.claimed_at,'duplicate',false);
end;
$$;

create function public.list_my_parent_profiles()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=private.require_google_user();
begin
  perform private.parent_profile_actor_email();
  return jsonb_build_object('families',(select coalesce(jsonb_agg(private.parent_profile_projection(f.id) order by f.created_at,f.id),'[]'::jsonb)
    from private.parent_profile_families f where f.owner_user_id=actor and f.claimed_at is not null and f.deleted_at is null));
end;
$$;
create function public.save_my_parent_profile(p_family_id uuid,p_expected_revision bigint,p_profile jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=private.lock_google_registration_user();f private.parent_profile_families%rowtype;
begin
  perform private.parent_profile_actor_email();
  select * into f from private.parent_profile_families where id=p_family_id and owner_user_id=actor and claimed_at is not null and deleted_at is null for update;
  if not found then raise exception using errcode='42501',message='This profile is unavailable for this account.';end if;
  if p_expected_revision is distinct from f.revision then raise exception using errcode='PT409',message='This profile changed. Reload before saving.';end if;
  perform private.apply_parent_profile_corrections(f.id,p_profile);
  update private.parent_profile_families set revision=revision+1,updated_at=now() where id=f.id;
  return jsonb_build_object('ok',true,'family',private.parent_profile_projection(f.id));
end;
$$;

create function private.parent_profile_operator()
returns boolean language sql stable security definer set search_path='' as $$
  select coalesce(current_setting('role',true),'')='service_role' or private.is_allowed_admin();
$$;
create function private.parent_profile_invitation_projection(p_id uuid)
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('id',i.id,'state',i.state,'expiresAt',i.expires_at,'sentAt',i.sent_at,'attempts',i.attempts,'failureCode',i.failure_code)
  from private.parent_profile_invitations i where i.id=p_id;
$$;
create function public.list_parent_profile_onboarding()
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  if not private.parent_profile_operator() then raise exception using errcode='42501',message='Admin access is required.';end if;
  return jsonb_build_object('dispatchEnabled',(select dispatch_enabled from private.parent_profile_settings where id),
    'families',(select coalesce(jsonb_agg(private.parent_profile_projection(f.id)||jsonb_build_object('state',case when f.claimed_at is not null then 'claimed' when not f.eligible then 'held' else 'unclaimed' end,
      'eligible',f.eligible,'holdReason',f.hold_reason,'source',f.source,
      'readinessIssues',to_jsonb(array_remove(array[case when not f.eligible then 'held' end,case when f.parent_name='' then 'parent_name_missing' end,case when f.phone='' then 'phone_missing' end,
        case when exists(select 1 from private.parent_profile_children c where c.family_id=f.id and c.child_name='') then 'child_name_missing' end,
        case when exists(select 1 from private.parent_profile_children c where c.family_id=f.id and c.age='') then 'child_age_missing' end,
        case when exists(select 1 from private.parent_profile_children c where c.family_id=f.id and c.sport='') then 'programme_pending' end],null)),
      'invitation',(select private.parent_profile_invitation_projection(i.id) from private.parent_profile_invitations i where i.family_id=f.id order by i.created_at desc,i.id desc limit 1)) order by f.created_at,f.id),'[]'::jsonb)
      from private.parent_profile_families f where f.deleted_at is null));
end;
$$;
create function public.create_parent_profile_invitation(p_family_id uuid,p_expected_revision bigint,p_expires_at timestamptz)
returns jsonb language plpgsql security definer set search_path='' as $$
declare f private.parent_profile_families%rowtype;i private.parent_profile_invitations%rowtype;
begin
  if not private.parent_profile_operator() then raise exception using errcode='42501',message='Admin access is required.';end if;
  select * into f from private.parent_profile_families where id=p_family_id and deleted_at is null for update;
  if not found or not private.parent_profile_available(p_family_id) then raise exception using errcode='PT410',message='This profile is not eligible for an invitation.';end if;
  if p_expected_revision is distinct from f.revision then raise exception using errcode='PT409',message='This profile changed. Reload before inviting.';end if;
  if p_expires_at is null or p_expires_at<now()+interval '10 minutes' or p_expires_at>now()+interval '7 days' then raise exception using errcode='22023',message='Choose an invitation expiry within seven days.';end if;
  select * into i from private.parent_profile_invitations where family_id=f.id and revoked_at is null and consumed_at is null and state in ('pending','processing','sending','sent','unconfirmed') order by created_at desc limit 1 for update;
  if i.id is not null then
    if i.expires_at>now() or i.state in ('processing','sending','unconfirmed') then return jsonb_build_object('ok',true,'family',private.parent_profile_projection(f.id),'invitation',private.parent_profile_invitation_projection(i.id),'duplicate',true);end if;
    update private.parent_profile_invitations set revoked_at=now(),state='cancelled',token_hash=null,failure_code='expired',lease_token=null,lease_until=null where id=i.id;
  end if;
  insert into private.parent_profile_invitations(family_id,recipient_email,expires_at) values(f.id,f.email,p_expires_at) returning * into i;
  update private.parent_profile_families set revision=revision+1,updated_at=now() where id=f.id;
  return jsonb_build_object('ok',true,'family',private.parent_profile_projection(f.id),'invitation',private.parent_profile_invitation_projection(i.id),'duplicate',false);
end;
$$;
create function public.cancel_parent_profile_invitation(p_family_id uuid,p_expected_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare f private.parent_profile_families%rowtype;
begin
  if not private.parent_profile_operator() then raise exception using errcode='42501',message='Admin access is required.';end if;
  select * into f from private.parent_profile_families where id=p_family_id and deleted_at is null for update;
  if not found then raise exception using errcode='PT410',message='This profile is unavailable.';end if;
  if p_expected_revision is distinct from f.revision then raise exception using errcode='PT409',message='This profile changed. Reload before cancelling.';end if;
  update private.parent_profile_invitations set revoked_at=coalesce(revoked_at,now()),token_hash=null,
    state=case when state in ('sending','unconfirmed') then 'unconfirmed' when state='sent' then 'sent' else 'cancelled' end,
    failure_code=case when state in ('sending','unconfirmed') then 'delivery_unconfirmed' else failure_code end,lease_token=null,lease_until=null
    where family_id=f.id and consumed_at is null and revoked_at is null;
  update private.parent_profile_families set revision=revision+1,updated_at=now() where id=f.id;
  return jsonb_build_object('ok',true,'family',private.parent_profile_projection(f.id));
end;
$$;
create function public.set_parent_profile_dispatch(p_enabled boolean)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  if p_enabled is null then raise exception using errcode='22023',message='Choose a dispatch state.';end if;
  update private.parent_profile_settings set dispatch_enabled=p_enabled where id;
  return p_enabled;
end;
$$;

create function public.claim_parent_claim_email()
returns jsonb language plpgsql security definer set search_path='' as $$
declare i private.parent_profile_invitations%rowtype;
begin
  update private.parent_profile_invitations set state='unconfirmed',failure_code='delivery_unconfirmed',lease_token=null,lease_until=null
    where state in ('processing','sending') and lease_until<=now();
  if not (select dispatch_enabled from private.parent_profile_settings where id) then return null;end if;
  update private.parent_profile_invitations set state='cancelled',failure_code='expired',revoked_at=now(),token_hash=null where state='pending' and expires_at<=now();
  select * into i from private.parent_profile_invitations where state='pending' and attempts<5 and next_attempt_at<=now() and expires_at>now()
    and revoked_at is null and consumed_at is null order by next_attempt_at,created_at,id limit 1 for update skip locked;
  if not found then return null;end if;
  update private.parent_profile_invitations set state='processing',attempts=attempts+1,lease_token=gen_random_uuid(),lease_until=now()+interval '2 minutes',token_hash=null,send_started_at=null where id=i.id returning * into i;
  return jsonb_build_object('id',i.id,'leaseToken',i.lease_token,'attempt',i.attempts);
end;
$$;
create function public.prepare_parent_claim_email(p_id uuid,p_lease_token uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare i private.parent_profile_invitations%rowtype;f private.parent_profile_families%rowtype;target uuid;
begin
  select family_id into target from private.parent_profile_invitations where id=p_id;
  select * into f from private.parent_profile_families where id=target for update;
  select * into i from private.parent_profile_invitations where id=p_id and state='processing' and lease_token=p_lease_token and lease_until>now() for update;
  if not found then return null;end if;
  if not (select dispatch_enabled from private.parent_profile_settings where id) or not private.parent_profile_available(f.id)
    or i.recipient_email<>f.email or i.expires_at<=now() or i.revoked_at is not null or i.consumed_at is not null then
    update private.parent_profile_invitations set state='cancelled',failure_code='recipient_revoked',revoked_at=now(),token_hash=null,lease_token=null,lease_until=null where id=i.id;
    return null;
  end if;
  return jsonb_build_object('id',i.id,'recipientEmail',i.recipient_email,'invitation',jsonb_build_object('parentName',f.parent_name,'expiresAt',i.expires_at));
end;
$$;
create function public.set_parent_claim_email_token(p_id uuid,p_lease_token uuid,p_token_hash text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  if p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then raise exception using errcode='22023',message='Invalid invitation digest.';end if;
  if public.prepare_parent_claim_email(p_id,p_lease_token) is null then return false;end if;
  update private.parent_profile_invitations set token_hash=p_token_hash where id=p_id and lease_token=p_lease_token and state='processing' and lease_until>now();
  return found;
end;
$$;
create function public.begin_parent_claim_email_send(p_id uuid,p_lease_token uuid,p_expected_recipient_email text)
returns boolean language plpgsql security definer set search_path='' as $$
declare prepared jsonb;
begin
  prepared:=public.prepare_parent_claim_email(p_id,p_lease_token);
  if prepared is null or prepared->>'recipientEmail' is distinct from p_expected_recipient_email then return false;end if;
  update private.parent_profile_invitations set state='sending',send_started_at=now() where id=p_id and lease_token=p_lease_token and state='processing' and token_hash is not null and lease_until>now();
  return found;
end;
$$;
create function public.finish_parent_claim_email(p_id uuid,p_lease_token uuid,p_outcome text,p_failure_code text default '')
returns boolean language plpgsql security definer set search_path='' as $$
declare i private.parent_profile_invitations%rowtype;
begin
  if p_outcome is null or p_outcome not in ('sent','not_sent','unconfirmed') or p_failure_code is null or p_failure_code not in ('','transport_failure','configuration_error','delivery_unconfirmed') then raise exception using errcode='22023',message='Invalid invitation delivery result.';end if;
  select * into i from private.parent_profile_invitations where id=p_id and state in ('processing','sending') and lease_token=p_lease_token and lease_until>now() for update;
  if not found then return false;end if;
  if p_outcome='sent' and i.state<>'sending' then raise exception using errcode='22023',message='The invitation send boundary was not crossed.';end if;
  update private.parent_profile_invitations set state=case when p_outcome='sent' then 'sent' when p_outcome='unconfirmed' then 'unconfirmed' when attempts>=5 then 'failed' else 'pending' end,
    token_hash=case when p_outcome='not_sent' then null else token_hash end,
    send_started_at=case when p_outcome='not_sent' then null else send_started_at end,
    sent_at=case when p_outcome='sent' then now() else sent_at end,
    failure_code=case when p_outcome='unconfirmed' then 'delivery_unconfirmed' else p_failure_code end,
    next_attempt_at=case when p_outcome='not_sent' then now()+make_interval(secs=>least(7200,30*power(4,greatest(attempts-1,0)))::integer) else next_attempt_at end,
    lease_token=null,lease_until=null where id=i.id;
  return true;
end;
$$;

-- Scrub imported personal data at real account-deletion preparation and as a
-- fallback before an actual Auth delete. Never resurrect staged consent/access.
create function private.erase_parent_profile_identity(p_user_id uuid)
returns void language plpgsql security definer set search_path='' as $$
declare f private.parent_profile_families%rowtype;email_text text;
begin
  select lower(to_jsonb(u)->>'email') into email_text from auth.users u where u.id=p_user_id;
  for f in select * from private.parent_profile_families where (owner_user_id=p_user_id or owner_user_id is null and email=email_text) and deleted_at is null order by id for update loop
    delete from private.parent_profile_allowlist where family_id=f.id;
    update private.parent_profile_children set child_name='',age='',school='',sport='',community='',linked_registration_id=null where family_id=f.id;
    update private.parent_profile_invitations set recipient_email='deleted+'||f.id||'@example.invalid',token_hash=null,revoked_at=coalesce(revoked_at,now()),
      state=case when state in ('sending','unconfirmed') then 'unconfirmed' when state='sent' then 'sent' else 'cancelled' end,
      failure_code=case when state in ('sending','unconfirmed') then 'delivery_unconfirmed' else 'recipient_revoked' end,lease_token=null,lease_until=null where family_id=f.id;
    update private.parent_profile_families set email='deleted+'||id||'@example.invalid',parent_name='',phone='',phone_country='',community='',address='',source='{}',eligible=false,hold_reason='account_deleted',
      owner_user_id=null,consent=null,claimed_at=null,deleted_at=now(),updated_at=now(),revision=revision+1 where id=f.id;
  end loop;
end;
$$;
create function private.erase_parent_profile_on_deletion()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  perform private.erase_parent_profile_identity(case when tg_table_schema='auth' then (to_jsonb(old)->>'id')::uuid else (to_jsonb(new)->>'old_auth_user_id')::uuid end);
  if tg_table_schema='auth' then return old;end if;
  return new;
end;
$$;
create trigger parent_profile_deletion_preparation after insert on private.account_deletions for each row execute function private.erase_parent_profile_on_deletion();
create trigger parent_profile_auth_deletion before delete on auth.users for each row execute function private.erase_parent_profile_on_deletion();

-- All table access is private; callable surfaces are narrowly granted below.
revoke all on function private.parent_profile_text(jsonb,integer,boolean),private.parent_profile_normalize(jsonb,boolean),private.parent_profile_projection(uuid),private.parent_profile_available(uuid),private.parent_profile_actor_email(),private.parent_profile_live_google_email(uuid),private.apply_parent_profile_corrections(uuid,jsonb),private.parent_profile_operator(),private.parent_profile_invitation_projection(uuid),private.erase_parent_profile_identity(uuid),private.erase_parent_profile_on_deletion() from public,anon,authenticated,service_role;
revoke all on function public.stage_parent_profile_family(jsonb),public.preview_parent_profile_claim(text),public.confirm_parent_profile_claim(text,bigint,jsonb,jsonb),public.list_my_parent_profiles(),public.save_my_parent_profile(uuid,bigint,jsonb),public.list_parent_profile_onboarding(),public.create_parent_profile_invitation(uuid,bigint,timestamptz),public.cancel_parent_profile_invitation(uuid,bigint),public.set_parent_profile_dispatch(boolean),public.claim_parent_claim_email(),public.prepare_parent_claim_email(uuid,uuid),public.set_parent_claim_email_token(uuid,uuid,text),public.begin_parent_claim_email_send(uuid,uuid,text),public.finish_parent_claim_email(uuid,uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function public.preview_parent_profile_claim(text),public.confirm_parent_profile_claim(text,bigint,jsonb,jsonb),public.list_my_parent_profiles(),public.save_my_parent_profile(uuid,bigint,jsonb),public.list_parent_profile_onboarding(),public.create_parent_profile_invitation(uuid,bigint,timestamptz),public.cancel_parent_profile_invitation(uuid,bigint) to authenticated;
grant execute on function public.stage_parent_profile_family(jsonb),public.list_parent_profile_onboarding(),public.create_parent_profile_invitation(uuid,bigint,timestamptz),public.cancel_parent_profile_invitation(uuid,bigint),public.set_parent_profile_dispatch(boolean),public.claim_parent_claim_email(),public.prepare_parent_claim_email(uuid,uuid),public.set_parent_claim_email_token(uuid,uuid,text),public.begin_parent_claim_email_send(uuid,uuid,text),public.finish_parent_claim_email(uuid,uuid,text,text) to service_role;
