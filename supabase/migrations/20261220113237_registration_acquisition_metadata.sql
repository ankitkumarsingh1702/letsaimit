-- Optional consented acquisition labels on NEW Google-owned registrations only.
-- No table, historical update, provider call, notification enqueue or billing change.
-- Existing callers: billing-normalization wrapper; INSERT guard (including deletion
-- identity lock); submit_registration initial, duplicate and conflict-race paths.
-- Canonical metadata retains the affirmative optional consent marker so the INSERT
-- guard's second normalization preserves this same four-label snapshot.
create or replace function private.registration_fields_without_billing(payload jsonb)
returns jsonb
language plpgsql immutable set search_path = ''
as $$
declare
  meta jsonb;
  form_kind text;
  request_id text;
  age_value text;
  sport_value text;
  email_value text;
  phone_value text;
  country_value text;
  acquisition jsonb;
  candidate jsonb;
begin
  if jsonb_typeof(payload) is distinct from 'object'
    or octet_length(((payload #- '{metadata,acquisition}') #- '{metadata,acquisitionConsent}')::text) > 16000 then
    raise exception using errcode = '22023', message = 'Please submit the registration form again.';
  end if;
  meta := payload -> 'metadata';
  if jsonb_typeof(meta) is distinct from 'object' then
    raise exception using errcode = '22023', message = 'Please complete the registration form.', detail = 'metadata';
  end if;
  request_id := lower(private.registration_text(meta -> 'submissionId', 'submissionId', 36));
  if request_id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then
    raise exception using errcode = '22023', message = 'Please start a new registration.', detail = 'submissionId';
  end if;
  form_kind := private.registration_text(meta -> 'formType', 'formType', 10);
  if form_kind not in ('trial', 'enrol') then
    raise exception using errcode = '22023', message = 'Choose a trial or registration.', detail = 'formType';
  end if;
  if meta -> 'guardianConsent' is distinct from 'true'::jsonb or meta ->> 'consentVersion' is distinct from '2026-11-09' then
    raise exception using errcode = '22023', message = 'A parent or guardian must accept the current privacy notice.', detail = 'guardianConsent';
  end if;
  if form_kind = 'enrol' and (meta -> 'termsAccepted' is distinct from 'true'::jsonb or meta ->> 'termsVersion' is distinct from '2026-11-05') then
    raise exception using errcode = '22023', message = 'Please accept the programme terms and cancellation policy.', detail = 'termsAccepted';
  end if;
  age_value := private.registration_text(meta -> 'age', 'age', 5);
  if age_value !~ '^([5-9]|1[0-4])$' and not (form_kind = 'trial' and age_value = 'other') then
    raise exception using errcode = '22023', message = 'Choose an age from 5 to 14.', detail = 'age';
  end if;
  sport_value := private.registration_text(meta -> 'sport', 'sport', 30);
  if sport_value not in ('Football', 'Basketball', 'Not sure') then
    raise exception using errcode = '22023', message = 'Choose a sport.', detail = 'sport';
  end if;
  email_value := lower(private.registration_text(payload -> 'email', 'email', 254));
  if email_value !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise exception using errcode = '22023', message = 'Enter a valid email address.', detail = 'email';
  end if;
  phone_value := private.registration_text(payload -> 'phone', 'phone', 16);
  country_value := private.registration_text(meta -> 'phoneCountry', 'phoneCountry', 2);
  if phone_value !~ '^\+[1-9][0-9]{7,14}$' or country_value !~ '^[A-Z]{2}$'
    or (country_value = 'IN' and phone_value !~ '^\+91[0-9]{10}$') then
    raise exception using errcode = '22023', message = 'Enter a valid phone number for the selected country.', detail = 'phone';
  end if;
  -- Optional analytics labels never gate a genuine registration. The separate
  -- source-with-request consent must be explicit; raw values/extra keys are omitted.
  candidate := meta -> 'acquisition';
  if meta -> 'acquisitionConsent' = 'true'::jsonb and jsonb_typeof(candidate) = 'object' then
    if octet_length(candidate::text) <= 512 and candidate ?& array['source','medium','campaign','consentVersion']
      and not exists(select 1 from jsonb_object_keys(candidate) k where k <> all(array['source','medium','campaign','consentVersion']))
      and candidate ->> 'consentVersion' = '2026-12-20'
      and (candidate ->> 'source',candidate ->> 'medium') in (
        ('google','organic'),('google','cpc'),('bing','organic'),('bing','cpc'),
        ('facebook','social'),('facebook','paid_social'),('instagram','social'),('instagram','paid_social'),
        ('youtube','social'),('youtube','referral'),('whatsapp','social'),('whatsapp','referral'),
        ('newsletter','email'),('letsaimit','referral'))
      and candidate ->> 'campaign' in ('basketball-free-trial','football-free-trial','parent-onboarding',
        'society-coaching','school-coaching','seo-attribution-check') then
      acquisition := jsonb_build_object('source',candidate ->> 'source','medium',candidate ->> 'medium',
        'campaign',candidate ->> 'campaign','consentVersion','2026-12-20');
    end if;
  end if;
  return jsonb_build_object(
    'full_name', private.registration_text(payload -> 'full_name', 'parentName', 80),
    'email', email_value,
    'phone', phone_value,
    'metadata', jsonb_build_object(
      'submissionId', request_id, 'formType', form_kind,
      'childName', case when form_kind = 'enrol' then private.registration_text(meta -> 'childName', 'childName', 80) else '' end,
      'age', age_value, 'community', private.registration_text(meta -> 'community', 'community', 120),
      'sport', sport_value, 'phoneCountry', country_value,
      'address', case when form_kind = 'enrol' then private.registration_text(meta -> 'address', 'address', 500) else '' end,
      'note', case when form_kind = 'enrol' then private.registration_text(meta -> 'note', 'note', 500, true) else '' end,
      'guardianConsent', true, 'termsAccepted', form_kind = 'enrol',
      'consentVersion', '2026-11-09', 'termsVersion', case when form_kind = 'enrol' then '2026-11-05' else '' end
    ) || case when acquisition is not null then jsonb_build_object('acquisitionConsent',true,'acquisition',acquisition) else '{}'::jsonb end
  );
end;
$$;
create or replace function public.submit_registration(payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare normalized jsonb; saved public.registrations%rowtype; owner_id uuid; request_id uuid; expected_fingerprint text; duplicate boolean:=false;
begin
  owner_id:=private.require_google_user(); normalized:=private.registration_fields_without_billing(payload);
  request_id:=(normalized->'metadata'->>'submissionId')::uuid;
  select * into saved from public.registrations where submission_id=request_id;
  if found then
    if saved.parent_user_id is distinct from owner_id then raise exception using errcode='PT409',message='These details have changed. Start a new registration.'; end if;
    -- Receipt retries retain the first successful save's optional labels, even
    -- after browser expiry, changed campaign or withdrawal of this optional input.
    normalized:=jsonb_set(normalized,'{metadata}',((normalized->'metadata')-array['acquisition','acquisitionConsent'])
      ||case when saved.metadata->'acquisitionConsent'='true'::jsonb and saved.metadata?'acquisition'
        then jsonb_build_object('acquisitionConsent',true,'acquisition',saved.metadata->'acquisition') else '{}'::jsonb end);
    if saved.metadata->'billingConsent'='true'::jsonb then
      if payload->'metadata'->'billingConsent' is distinct from 'true'::jsonb
        or payload->'metadata'->>'billingTermsVersion' is distinct from saved.metadata->>'billingTermsVersion'
        or payload->'metadata'->>'billingPricingMode' is distinct from saved.metadata->>'billingPricingMode' then
        raise exception using errcode='PT409',message='These billing terms have changed. Start a new registration.';
      end if;
      normalized:=jsonb_set(normalized,'{metadata}',normalized->'metadata'||jsonb_build_object('billingConsent',true,'billingTermsVersion',saved.metadata->>'billingTermsVersion','billingTerms',saved.metadata->'billingTerms')
        ||case when saved.metadata?'billingPricingMode' then jsonb_build_object('billingPricingMode',saved.metadata->>'billingPricingMode') else '{}'::jsonb end);
    end if;
    if saved.fingerprint<>encode(sha256(convert_to(normalized::text,'UTF8')),'hex') then raise exception using errcode='PT409',message='These details have changed. Start a new registration.'; end if;
    return jsonb_build_object('ok',true,'submissionId',saved.submission_id,'savedAt',saved.created,'duplicate',true,'id',saved.id);
  end if;
  normalized:=private.normalized_registration(payload); expected_fingerprint:=encode(sha256(convert_to(normalized::text,'UTF8')),'hex');
  insert into public.registrations(full_name,email,phone,metadata) values(normalized->>'full_name',normalized->>'email',normalized->>'phone',normalized->'metadata')
    on conflict(submission_id) do nothing returning * into saved;
  if not found then
    select * into strict saved from public.registrations where submission_id=request_id;
    if saved.parent_user_id is distinct from owner_id then raise exception using errcode='PT409',message='These details have changed. Start a new registration.'; end if;
    -- Receipt retries retain the first successful save's optional labels, even
    -- after browser expiry, changed campaign or withdrawal of this optional input.
    normalized:=jsonb_set(normalized,'{metadata}',((normalized->'metadata')-array['acquisition','acquisitionConsent'])
      ||case when saved.metadata->'acquisitionConsent'='true'::jsonb and saved.metadata?'acquisition'
        then jsonb_build_object('acquisitionConsent',true,'acquisition',saved.metadata->'acquisition') else '{}'::jsonb end);
    expected_fingerprint:=encode(sha256(convert_to(normalized::text,'UTF8')),'hex');
    if saved.fingerprint<>expected_fingerprint then raise exception using errcode='PT409',message='These details have changed. Start a new registration.'; end if;
    duplicate:=true;
  end if;
  return jsonb_build_object('ok',true,'submissionId',saved.submission_id,'savedAt',saved.created,'duplicate',duplicate,'id',saved.id);
end;
$$;

revoke all on function private.registration_fields_without_billing(jsonb) from public,anon,authenticated,service_role;
revoke all on function public.submit_registration(jsonb) from public,anon,authenticated,service_role;
grant execute on function public.submit_registration(jsonb) to authenticated;
