-- Add finite Reddit attribution to the existing consented request and aggregate contracts.
-- CREATE OR REPLACE preserves each existing function owner and ACL. No rows,
-- schedules, delivery settings, credentials or public function grants are changed.
begin;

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
  blog_attribution jsonb;
  blog_candidate jsonb;
begin
  if jsonb_typeof(payload) is distinct from 'object'
    or octet_length((((payload #- '{metadata,acquisition}') #- '{metadata,acquisitionConsent}') #- '{metadata,blogAttribution}')::text) > 16000 then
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
        ('reddit','social'),('reddit','referral'),('newsletter','email'),('letsaimit','referral'))
      and candidate ->> 'campaign' in ('basketball-free-trial','football-free-trial','parent-onboarding',
        'society-coaching','school-coaching','seo-attribution-check') then
      acquisition := jsonb_build_object('source',candidate ->> 'source','medium',candidate ->> 'medium',
        'campaign',candidate ->> 'campaign','consentVersion','2026-12-20');
    end if;
  end if;
  blog_candidate := meta -> 'blogAttribution';
  if meta -> 'acquisitionConsent' = 'true'::jsonb and private.blog_growth_monitor_attribution_valid(blog_candidate) then
    blog_attribution := jsonb_build_object('path',blog_candidate ->> 'path','consentVersion',blog_candidate ->> 'consentVersion');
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
    ) || case when acquisition is not null or blog_attribution is not null then jsonb_build_object('acquisitionConsent',true) else '{}'::jsonb end
      || case when acquisition is not null then jsonb_build_object('acquisition',acquisition) else '{}'::jsonb end
      || case when blog_attribution is not null then jsonb_build_object('blogAttribution',blog_attribution) else '{}'::jsonb end
  );
end;
$$;

create or replace function private.analytics_monitor_snapshot_valid(v jsonb,p_day date) returns boolean language plpgsql stable set search_path='' as $$
declare g jsonb;a jsonb;r jsonb;h jsonb;stamp timestamptz;
begin
 if v is null or octet_length(v::text)>32768 or not private.analytics_monitor_keys(v,array['schemaVersion','observedAt','observationDate','gsc','ga4','issues'],array['health']) or v->'schemaVersion'<>'1'::jsonb then return false;end if;
 if not private.analytics_monitor_date(v->'observationDate') or v->>'observationDate'<>p_day::text or jsonb_typeof(v->'observedAt')<>'string' or v->>'observedAt'!~'^20[0-9]{2}-[0-9]{2}-[0-9]{2}T[0-9:.]+(Z|[+-][0-9]{2}:[0-9]{2})$' then return false;end if;
 stamp:=(v->>'observedAt')::timestamptz;
 if stamp<private.analytics_monitor_now()-interval '15 minutes' or stamp>private.analytics_monitor_now()+interval '5 minutes' or not private.analytics_monitor_issues(v->'issues') then return false;end if;
 g:=v->'gsc';a:=v->'ga4';
 if not private.analytics_monitor_keys(g,array['status','code','queryStart','queryEnd','timezone','finalizedThrough','latestObservedDate','firstIncompleteDate','propertyLatestObservedDate','rows','baseline','observation'])
  or not private.analytics_monitor_keys(a,array['status','code','queryStart','queryEnd','timezone','lagPolicy','provisional','rows','nonQaSessions','qaSessions','latestObservedDate'],array['usersAreLowerBound']) then return false;end if;
 if g->'timezone'<>to_jsonb('America/Los_Angeles'::text) or a->'lagPolicy'<>to_jsonb('conservative_48h_buffer'::text) or a->'provisional'<>'true'::jsonb then return false;end if;
 if a->'timezone'<>'null'::jsonb and (jsonb_typeof(a->'timezone')<>'string' or not exists(select 1 from pg_timezone_names where name=a->>'timezone')) then return false;end if;
 for r in select value from jsonb_each(jsonb_build_object('g',g,'a',a)) loop
  if jsonb_typeof(r->'status')<>'string' or jsonb_typeof(r->'code')<>'string' or r->>'status' not in ('ok','unavailable','not_configured','outside_window') or r->>'code' not in ('ok','not_configured','outside_window','request_failed','provider_unauthorized','provider_forbidden','provider_throttled','provider_unavailable','invalid_response','result_limit','response_limit','data_loss','thresholded','sampled')
   or not private.analytics_monitor_date(r->'queryStart') or not private.analytics_monitor_date(r->'queryEnd') or not private.analytics_monitor_date(r->'latestObservedDate',true) or jsonb_typeof(r->'rows')<>'array' then return false;end if;
 end loop;
 if not private.analytics_monitor_date(g->'finalizedThrough',true) or not private.analytics_monitor_date(g->'firstIncompleteDate',true) or not private.analytics_monitor_date(g->'propertyLatestObservedDate',true)
  or not private.analytics_monitor_period(g->'baseline') or not private.analytics_monitor_period(g->'observation') or jsonb_array_length(g->'rows')>29 or jsonb_array_length(a->'rows')>200
  or not private.analytics_monitor_number(a->'nonQaSessions',1000000000,true) or not private.analytics_monitor_number(a->'qaSessions',1000000000,true) then return false;end if;
 for r in select value from jsonb_array_elements(g->'rows') loop
  if not private.analytics_monitor_keys(r,array['date','clicks','impressions','position','final']) or not private.analytics_monitor_date(r->'date') or jsonb_typeof(r->'final')<>'boolean'
   or not private.analytics_monitor_number(r->'clicks',1000000000,true) or not private.analytics_monitor_number(r->'impressions',1000000000,true) or not private.analytics_monitor_number(r->'position',1000000000,false,true) then return false;end if;
 end loop;
 for r in select value from jsonb_array_elements(a->'rows') loop
  if not private.analytics_monitor_keys(r,array['date','source','medium','campaign','sessions','users']) or not private.analytics_monitor_date(r->'date')
   or jsonb_typeof(r->'source')<>'string' or jsonb_typeof(r->'medium')<>'string' or jsonb_typeof(r->'campaign')<>'string' or r->>'source' not in ('google','bing','duckduckgo','yahoo','brave','facebook','instagram','youtube','linkedin','chatgpt','perplexity','claude','gemini','copilot','whatsapp','reddit','newsletter','letsaimit','(direct)','(not set)','other')
   or r->>'medium' not in ('organic','cpc','social','paid_social','referral','email','(none)','(not set)','other')
   or r->>'campaign' not in ('basketball-free-trial','football-free-trial','parent-onboarding','society-coaching','school-coaching','seo-attribution-check','(direct)','(organic)','(referral)','(not set)','(none)','other')
   or not private.analytics_monitor_number(r->'sessions',1000000000,true) or not private.analytics_monitor_number(r->'users',1000000000,true) then return false;end if;
 end loop;
 if a ? 'usersAreLowerBound' and a->'usersAreLowerBound'<>'true'::jsonb then return false;end if;
 if v ? 'health' then
  h:=v->'health';
  if not private.analytics_monitor_keys(h,array['status','code','basketballStatus','canonicalMatches','robotsAllowed','sitemapContains']) or (jsonb_typeof(h->'status')<>'string' or h->>'status' not in ('ok','error'))
   or (jsonb_typeof(h->'code')<>'string' or h->>'code' not in ('ok','public_health_unavailable','public_contract_mismatch'))
   or not private.analytics_monitor_number(h->'basketballStatus',599,true) or jsonb_typeof(h->'canonicalMatches')<>'boolean' or jsonb_typeof(h->'robotsAllowed')<>'boolean' or jsonb_typeof(h->'sitemapContains')<>'boolean' then return false;end if;
 end if;
 return true;
exception when others then return false;end;
$$;

commit;
