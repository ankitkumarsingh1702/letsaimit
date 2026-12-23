-- Ongoing fixed-cohort growth reports and optional first-save blog attribution.
-- No backfill, financial workflow change or raw customer data leaves the database.
create function private.blog_growth_monitor_paths() returns text[] language sql immutable set search_path='' as $$select array[
 '/blogs/balance-coordination-games-kids/','/blogs/running-stopping-games-for-kids/',
 '/blogs/outdoor-fitness-games-kids-little-equipment/','/blogs/movement-games-siblings-different-ages/',
 '/blogs/football-games-five-year-olds-at-home/','/blogs/catching-throwing-games-for-kids/',
 '/blogs/watching-kids-sports-trial-parent-checklist/','/blogs/asking-coach-one-practice-goal/',
 '/blogs/football-turn-taking-games-five-year-olds/','/blogs/checking-kids-football-coach-certificates/']::text[]$$;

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
        ('newsletter','email'),('letsaimit','referral'))
      and candidate ->> 'campaign' in ('basketball-free-trial','football-free-trial','parent-onboarding',
        'society-coaching','school-coaching','seo-attribution-check') then
      acquisition := jsonb_build_object('source',candidate ->> 'source','medium',candidate ->> 'medium',
        'campaign',candidate ->> 'campaign','consentVersion','2026-12-20');
    end if;
  end if;
  blog_candidate := meta -> 'blogAttribution';
  if meta -> 'acquisitionConsent' = 'true'::jsonb and jsonb_typeof(blog_candidate) = 'object'
    and octet_length(blog_candidate::text) <= 512
    and private.analytics_monitor_keys(blog_candidate,array['path','consentVersion'])
    and blog_candidate ->> 'consentVersion' = '2026-12-23'
    and blog_candidate ->> 'path' = any(private.blog_growth_monitor_paths()) then
    blog_attribution := jsonb_build_object('path',blog_candidate ->> 'path','consentVersion','2026-12-23');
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
    normalized:=jsonb_set(normalized,'{metadata}',((normalized->'metadata')-array['acquisition','acquisitionConsent','blogAttribution'])
      ||case when saved.metadata->'acquisitionConsent'='true'::jsonb and (saved.metadata?'acquisition' or saved.metadata?'blogAttribution')
        then jsonb_build_object('acquisitionConsent',true)
          ||case when saved.metadata?'acquisition' then jsonb_build_object('acquisition',saved.metadata->'acquisition') else '{}'::jsonb end
          ||case when saved.metadata?'blogAttribution' then jsonb_build_object('blogAttribution',saved.metadata->'blogAttribution') else '{}'::jsonb end
        else '{}'::jsonb end);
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
    normalized:=jsonb_set(normalized,'{metadata}',((normalized->'metadata')-array['acquisition','acquisitionConsent','blogAttribution'])
      ||case when saved.metadata->'acquisitionConsent'='true'::jsonb and (saved.metadata?'acquisition' or saved.metadata?'blogAttribution')
        then jsonb_build_object('acquisitionConsent',true)
          ||case when saved.metadata?'acquisition' then jsonb_build_object('acquisition',saved.metadata->'acquisition') else '{}'::jsonb end
          ||case when saved.metadata?'blogAttribution' then jsonb_build_object('blogAttribution',saved.metadata->'blogAttribution') else '{}'::jsonb end
        else '{}'::jsonb end);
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

create table private.blog_growth_monitor_settings (
 id boolean primary key default true check(id),enabled boolean not null default false,
 target_origin text not null default 'https://uat.letsaimit.com' check(target_origin in ('https://uat.letsaimit.com','https://letsaimit.com')),
 start_date date not null default date '2026-12-23' check(start_date=date '2026-12-23'),
 last_weekly_date date check(last_weekly_date>=date '2026-12-26' and extract(isodow from last_weekly_date)=6)
);
insert into private.blog_growth_monitor_settings(id) values(true);
create table private.blog_growth_monitor_runs (
 id uuid primary key default gen_random_uuid(),logical_date date not null unique,
 target_origin text not null check(target_origin in ('https://uat.letsaimit.com','https://letsaimit.com')),
 state text not null default 'processing' check(state in ('processing','succeeded','failed')),
 attempts smallint not null default 1 check(attempts between 1 and 3),lease_token uuid,lease_until timestamptz,
 next_attempt_at timestamptz not null default now(),retry_after_at timestamptz,
 created_at timestamptz not null default now(),started_at timestamptz not null default now(),completed_at timestamptz,
 failure_code text not null default '' check(failure_code in ('','not_configured','google_auth_unavailable','provider_unauthorized','provider_forbidden','provider_throttled','request_failed','provider_unavailable','invalid_response','response_limit','result_limit','data_loss','thresholded','sampled','deadline_exceeded','business_unavailable','lease_expired'))
);
create table private.blog_growth_monitor_snapshots (
 run_id uuid primary key references private.blog_growth_monitor_runs(id) on delete cascade,logical_date date not null unique,
 content jsonb not null check(jsonb_typeof(content)='object' and octet_length(content::text)<=65536),created_at timestamptz not null default now()
);
alter table private.blog_growth_monitor_settings enable row level security;
alter table private.blog_growth_monitor_runs enable row level security;
alter table private.blog_growth_monitor_snapshots enable row level security;
revoke all on private.blog_growth_monitor_settings,private.blog_growth_monitor_runs,private.blog_growth_monitor_snapshots from public,anon,authenticated,service_role;
alter table private.blog_index_monitor_reports add column growth_run_id uuid references private.blog_growth_monitor_runs(id) on delete set null;
-- Existing ON DELETE SET NULL receipts may outlive their source run. New enqueue
-- RPCs always select exactly one source; both source IDs can never coexist.
alter table private.blog_index_monitor_reports add constraint blog_reports_single_source check(not(source_run_id is not null and growth_run_id is not null));
create function private.blog_growth_monitor_now() returns timestamptz language sql volatile set search_path='' as $$select clock_timestamp()$$;

create function public.get_blog_growth_enquiry_metrics(p_begin timestamptz,p_end timestamptz) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if p_begin is null or p_end is null or p_begin<timestamptz '2026-12-22T18:30:00Z' or p_end<=p_begin or p_end>private.blog_growth_monitor_now()+interval '5 minutes' or p_end-p_begin>interval '7 days' then raise exception using errcode='22023',message='Invalid growth reporting window.';end if;
 with eligible as (
  select r.id,r.created,r.reviewed_at,r.review_decision,r.metadata->>'formType' form_kind,
   case when r.metadata->'acquisitionConsent'='true'::jsonb and r.metadata->'blogAttribution'->>'consentVersion'='2026-12-23' and private.analytics_monitor_keys(r.metadata->'blogAttribution',array['path','consentVersion']) and r.metadata->'blogAttribution'->>'path'=any(private.blog_growth_monitor_paths()) then r.metadata->'blogAttribution'->>'path' else null end path,
   coalesce(r.metadata->'acquisitionConsent'='true'::jsonb and r.metadata->'acquisition'->>'campaign'='seo-attribution-check',false) qa
  from public.registrations r where r.parent_user_id is not null and r.metadata->>'formType' in ('trial','enrol')
 ), bucket_rows as (
  select paths.path,paths.ordinality,
   jsonb_build_object('path',paths.path,
    'savedTrialRequests',count(distinct e.id) filter(where not e.qa and e.form_kind='trial' and e.created>=p_begin and e.created<p_end),
    'savedEnrolRequests',count(distinct e.id) filter(where not e.qa and e.form_kind='enrol' and e.created>=p_begin and e.created<p_end),
    'acceptedTrials',count(distinct e.id) filter(where not e.qa and e.form_kind='trial' and e.review_decision='accepted' and e.reviewed_at>=p_begin and e.reviewed_at<p_end),
    'acceptedEnrolments',count(distinct e.id) filter(where not e.qa and e.form_kind='enrol' and e.review_decision='accepted' and e.reviewed_at>=p_begin and e.reviewed_at<p_end),
    'knownQaExcluded',count(distinct e.id) filter(where e.qa and ((e.created>=p_begin and e.created<p_end) or (e.review_decision='accepted' and e.reviewed_at>=p_begin and e.reviewed_at<p_end)))) item
  from unnest(private.blog_growth_monitor_paths()) with ordinality paths(path,ordinality) left join eligible e on e.path=paths.path group by paths.path,paths.ordinality
 ), unattributed as (
  select jsonb_build_object(
   'savedTrialRequests',count(distinct id) filter(where not qa and form_kind='trial' and created>=p_begin and created<p_end),
   'savedEnrolRequests',count(distinct id) filter(where not qa and form_kind='enrol' and created>=p_begin and created<p_end),
   'acceptedTrials',count(distinct id) filter(where not qa and form_kind='trial' and review_decision='accepted' and reviewed_at>=p_begin and reviewed_at<p_end),
   'acceptedEnrolments',count(distinct id) filter(where not qa and form_kind='enrol' and review_decision='accepted' and reviewed_at>=p_begin and reviewed_at<p_end),
   'knownQaExcluded',count(distinct id) filter(where qa and ((created>=p_begin and created<p_end) or (review_decision='accepted' and reviewed_at>=p_begin and reviewed_at<p_end)))) item from eligible where path is null
 )
 select jsonb_build_object('status','ok','window',jsonb_build_object('begin',to_char(p_begin at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),'end',to_char(p_end at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')),
  'rows',(select jsonb_agg(item order by ordinality) from bucket_rows),'unattributed',(select item from unattributed),
  'knownQaExcluded',(select count(distinct id) from eligible where qa and ((created>=p_begin and created<p_end) or (review_decision='accepted' and reviewed_at>=p_begin and reviewed_at<p_end)))) into result;
 return result;
end;
$$;
create function private.blog_growth_monitor_date(v jsonb,nullable boolean default false) returns boolean language plpgsql immutable set search_path='' as $$
declare value text:=v#>>'{}';day date;
begin
 if v is null then return false;end if;if v='null'::jsonb then return nullable;end if;
 if jsonb_typeof(v)<>'string' or value!~'^20[0-9]{2}-[0-9]{2}-[0-9]{2}$' then return false;end if;
 day:=value::date;return day::text=value;
exception when others then return false;end;
$$;
create function private.blog_growth_monitor_period_valid(v jsonb,p_kind text) returns boolean language plpgsql immutable set search_path='' as $$
declare item jsonb;position integer:=0;name text;
begin
 if v='null'::jsonb then return true;end if;
 if not private.analytics_monitor_keys(v,array['start','end','days','pages']) or not private.blog_growth_monitor_date(v->'start') or not private.blog_growth_monitor_date(v->'end') or (v->>'start')::date<date '2026-12-23' or not private.analytics_monitor_number(v->'days',7,true) or (v->>'days')::integer<1 or (v->>'end')::date-(v->>'start')::date+1<>(v->>'days')::integer or jsonb_typeof(v->'pages')<>'array' or jsonb_array_length(v->'pages')<>10 then return false;end if;
 for item in select value from jsonb_array_elements(v->'pages') loop
  position:=position+1;
  if item->>'path' is distinct from (private.blog_growth_monitor_paths())[position] then return false;end if;
  if p_kind='gsc' then
   if not private.analytics_monitor_keys(item,array['path','clicks','impressions','ctr','position']) or not private.analytics_monitor_number(item->'clicks',1000000000,true) or not private.analytics_monitor_number(item->'impressions',1000000000,true) or not private.analytics_monitor_number(item->'ctr',1,false,true) or not private.analytics_monitor_number(item->'position',1000000000,false,true) then return false;end if;
   if (item->>'clicks')::numeric>(item->>'impressions')::numeric then return false;end if;
   if (item->>'impressions')::numeric=0 then
    if item->'ctr'<>'null'::jsonb or item->'position'<>'null'::jsonb then return false;end if;
   elsif item->'ctr'='null'::jsonb or item->'position'='null'::jsonb or abs((item->>'ctr')::numeric-(item->>'clicks')::numeric/(item->>'impressions')::numeric)>0.000000000001 then return false;end if;
  elsif p_kind='ga4' then
   if not private.analytics_monitor_keys(item,array['path','pageViews','enrolClicks','callClicks','whatsappClicks','trialClicks','leadSaved']) then return false;end if;
   foreach name in array array['pageViews','enrolClicks','callClicks','whatsappClicks','trialClicks','leadSaved'] loop if not private.analytics_monitor_number(item->name,1000000000,true) then return false;end if;end loop;
  else return false;end if;
 end loop;
 return true;
exception when others then return false;end;
$$;
create function private.blog_growth_monitor_business_valid(v jsonb,p_checked timestamptz) returns boolean language plpgsql stable set search_path='' as $$
declare item jsonb;name text;position integer:=0;begin_at timestamptz;end_at timestamptz;
begin
 if v='null'::jsonb then return true;end if;
 if not private.analytics_monitor_keys(v,array['status','window','rows','unattributed','knownQaExcluded']) or v->>'status' is distinct from 'ok' or not private.analytics_monitor_keys(v->'window',array['begin','end']) or not private.blog_index_monitor_instant(v->'window'->'begin') or not private.blog_index_monitor_instant(v->'window'->'end') or jsonb_typeof(v->'rows')<>'array' or jsonb_array_length(v->'rows')<>10 or not private.analytics_monitor_number(v->'knownQaExcluded',1000000000,true) then return false;end if;
 begin_at:=(v->'window'->>'begin')::timestamptz;end_at:=(v->'window'->>'end')::timestamptz;
 if begin_at<timestamptz '2026-12-22T18:30:00Z' or end_at<=begin_at or end_at>p_checked+interval '5 minutes' or end_at-begin_at>interval '7 days' then return false;end if;
 for item in select value from jsonb_array_elements(v->'rows') loop
  position:=position+1;
  if not private.analytics_monitor_keys(item,array['path','savedTrialRequests','savedEnrolRequests','acceptedTrials','acceptedEnrolments','knownQaExcluded']) or item->>'path' is distinct from (private.blog_growth_monitor_paths())[position] then return false;end if;
  foreach name in array array['savedTrialRequests','savedEnrolRequests','acceptedTrials','acceptedEnrolments','knownQaExcluded'] loop if not private.analytics_monitor_number(item->name,1000000000,true) then return false;end if;end loop;
 end loop;
 item:=v->'unattributed';
 if not private.analytics_monitor_keys(item,array['savedTrialRequests','savedEnrolRequests','acceptedTrials','acceptedEnrolments','knownQaExcluded']) then return false;end if;
 foreach name in array array['savedTrialRequests','savedEnrolRequests','acceptedTrials','acceptedEnrolments','knownQaExcluded'] loop if not private.analytics_monitor_number(item->name,1000000000,true) then return false;end if;end loop;
 return true;
exception when others then return false;end;
$$;
create function private.blog_growth_monitor_snapshot_valid(v jsonb,p_day date) returns boolean language plpgsql stable set search_path='' as $$
declare observed timestamptz;provider jsonb;name text;
begin
 if not private.analytics_monitor_keys(v,array['version','checkedAt','retryAfterAt','gsc','ga4','business']) or octet_length(v::text)>32768 or v->'version'<>'1'::jsonb or not private.blog_index_monitor_instant(v->'checkedAt') or not private.blog_index_monitor_instant(v->'retryAfterAt',true) then return false;end if;
 observed:=(v->>'checkedAt')::timestamptz;
 if (observed at time zone 'Asia/Kolkata')::date<>p_day or observed>private.blog_growth_monitor_now()+interval '5 minutes' then return false;end if;
 if v->'retryAfterAt'<>'null'::jsonb and ((v->>'retryAfterAt')::timestamptz<observed or (v->>'retryAfterAt')::timestamptz>observed+interval '24 hours') then return false;end if;
 foreach name in array array['gsc','ga4'] loop
  provider:=v->name;
  if not private.analytics_monitor_keys(provider,case when name='gsc' then array['status','code','timezone','queryStart','queryEnd','finalizedThrough','current','previous'] else array['status','code','queryStart','queryEnd','timezone','provisional','qaExcluded','current','previous'] end)
   or not coalesce(provider->>'status'=any(array['ok','unavailable','not_ready']),false)
   or not coalesce(provider->>'code'=any(array['ok','not_ready','google_auth_unavailable','provider_unauthorized','provider_forbidden','provider_throttled','request_failed','provider_unavailable','invalid_response','response_limit','result_limit','data_loss','thresholded','sampled','deadline_exceeded']),false)
   or not private.blog_growth_monitor_date(provider->'queryStart') or not private.blog_growth_monitor_date(provider->'queryEnd')
   or (provider->>'queryStart')::date>(provider->>'queryEnd')::date and provider->>'status'<>'not_ready'
   or not private.blog_growth_monitor_period_valid(provider->'current',name) or not private.blog_growth_monitor_period_valid(provider->'previous',name) then return false;end if;
  if (provider->>'queryStart')::date<date '2026-12-23' then return false;end if;
  if provider->>'status'<>'ok' then
   if provider->'current'<>'null'::jsonb or provider->'previous'<>'null'::jsonb or (provider->>'status'='not_ready' and provider->>'code'<>'not_ready') or (provider->>'status'='unavailable' and provider->>'code' in ('ok','not_ready')) then return false;end if;
  else
   if provider->>'code'<>'ok' or provider->'current'='null'::jsonb or (provider->'current'->>'start')::date<(provider->>'queryStart')::date or (provider->'current'->>'end')::date>(provider->>'queryEnd')::date then return false;end if;
   if provider->'previous'<>'null'::jsonb and ((provider->'previous'->>'days')::integer<>7 or (provider->'previous'->>'start')::date<(provider->>'queryStart')::date or (provider->'previous'->>'end')::date+1<>(provider->'current'->>'start')::date) then return false;end if;
  end if;
  if provider->>'status'='ok' and provider->'current'='null'::jsonb then return false;end if;
  if name='gsc' then
   if provider->>'timezone' is distinct from 'America/Los_Angeles' or not private.blog_growth_monitor_date(provider->'finalizedThrough',true) or (provider->>'status'='ok' and provider->'finalizedThrough' is distinct from provider->'current'->'end') or (provider->>'status'<>'ok' and provider->'finalizedThrough'<>'null'::jsonb) then return false;end if;
  elsif provider->'provisional'<>'true'::jsonb or provider->'qaExcluded'<>'true'::jsonb or not (case when provider->>'status'='ok' then exists(select 1 from pg_timezone_names z where z.name=provider->>'timezone') else provider->'timezone'='null'::jsonb end) then return false;end if;
 end loop;
 return private.blog_growth_monitor_business_valid(v->'business',observed);
exception when others then return false;end;
$$;
create function public.claim_blog_growth_monitor() returns jsonb language plpgsql security definer set search_path='' as $$
declare s private.blog_growth_monitor_settings%rowtype;r private.blog_growth_monitor_runs%rowtype;at_time timestamptz:=private.blog_growth_monitor_now();
 day date:=(at_time at time zone 'Asia/Kolkata')::date;token uuid:=gen_random_uuid();weekly date;indexing jsonb;
begin
 select * into s from private.blog_growth_monitor_settings where id for update;
 if not s.enabled or day<s.start_date then return null;end if;
 if exists(select 1 from private.blog_growth_monitor_runs where target_origin=s.target_origin and retry_after_at>at_time) then return null;end if;
 update private.blog_growth_monitor_runs set state='failed',lease_token=null,lease_until=null,failure_code='lease_expired' where state='processing' and lease_until<=at_time;
 select * into r from private.blog_growth_monitor_runs where logical_date=day for update;
 if found then
  if r.state in ('succeeded','processing') or r.attempts>=3 or r.next_attempt_at>at_time then return null;end if;
  update private.blog_growth_monitor_runs set state='processing',target_origin=s.target_origin,attempts=attempts+1,lease_token=token,lease_until=at_time+interval '5 minutes',started_at=at_time,completed_at=null,failure_code='' where id=r.id returning * into r;
 else
  insert into private.blog_growth_monitor_runs(logical_date,target_origin,lease_token,lease_until,created_at,started_at,next_attempt_at)values(day,s.target_origin,token,at_time+interval '5 minutes',at_time,at_time,at_time)returning * into r;
 end if;
 weekly:=private.blog_index_monitor_weekly_date(day);if s.last_weekly_date>=weekly then weekly:=null;end if;
 select jsonb_build_object('checkedAt',snap.content->'checkedAt','summary',private.blog_index_monitor_summary(snap.content)) into indexing from private.blog_index_monitor_snapshots snap join private.blog_index_monitor_runs source on source.id=snap.run_id where source.target_origin=s.target_origin and snap.logical_date<=day order by snap.logical_date desc limit 1;
 return jsonb_build_object('id',r.id,'leaseToken',r.lease_token,'attempt',r.attempts,'logicalDate',r.logical_date,'settings',jsonb_build_object('targetOrigin',s.target_origin,'weeklyReportDate',weekly),'indexing',indexing);
end;
$$;
create function public.finish_blog_growth_monitor(p_id uuid,p_lease_token uuid,p_snapshot jsonb,p_weekly_content jsonb,p_failure_code text default '')returns jsonb language plpgsql security definer set search_path='' as $$
declare s private.blog_growth_monitor_settings%rowtype;r private.blog_growth_monitor_runs%rowtype;at_time timestamptz:=private.blog_growth_monitor_now();day date:=(at_time at time zone 'Asia/Kolkata')::date;weekly date;queued integer:=0;
begin
 select * into s from private.blog_growth_monitor_settings where id for update;
 select * into r from private.blog_growth_monitor_runs where id=p_id and state='processing' and lease_token=p_lease_token and lease_until>at_time for update;
 if not found or not s.enabled or r.target_origin<>s.target_origin or r.logical_date<>day then return jsonb_build_object('saved',false,'reportsQueued',0);end if;
 if p_failure_code is null or p_failure_code not in ('','not_configured','google_auth_unavailable','provider_unauthorized','provider_forbidden','provider_throttled','request_failed','provider_unavailable','invalid_response','response_limit','result_limit','data_loss','thresholded','sampled','deadline_exceeded','business_unavailable') then raise exception using errcode='22023',message='Invalid blog growth monitor outcome.';end if;
 if p_snapshot is null or p_snapshot='null'::jsonb then
  if p_failure_code='' then raise exception using errcode='22023',message='Invalid blog growth monitor payload.';end if;
 elsif not private.blog_growth_monitor_snapshot_valid(p_snapshot,r.logical_date) then raise exception using errcode='22023',message='Invalid blog growth monitor payload.';end if;
 if p_weekly_content is not null and p_weekly_content<>'null'::jsonb and not private.blog_index_monitor_content_valid(p_weekly_content) then raise exception using errcode='22023',message='Invalid blog growth monitor report.';end if;
 weekly:=private.blog_index_monitor_weekly_date(day);if s.last_weekly_date>=weekly then weekly:=null;end if;
 if weekly is not null then
  if not private.blog_index_monitor_content_valid(p_weekly_content) then raise exception using errcode='22023',message='Invalid blog growth monitor report.';end if;
  insert into private.blog_index_monitor_reports(report_key,kind,report_date,target_origin,source_run_id,growth_run_id,content,recipient_email,created_at,next_attempt_at)
   select 'weekly-'||weekly::text,'weekly',weekly,r.target_origin,null,r.id,p_weekly_content,a.email,at_time,at_time from public.allowed_admins a on conflict(report_key,recipient_email)do update set source_run_id=null,growth_run_id=excluded.growth_run_id,content=excluded.content,state='pending',attempts=0,lease_token=null,lease_until=null,next_attempt_at=excluded.next_attempt_at,failure_code=''
    where private.blog_index_monitor_reports.kind='weekly' and ((private.blog_index_monitor_reports.state='pending' and private.blog_index_monitor_reports.attempts=0) or (private.blog_index_monitor_reports.state='cancelled' and private.blog_index_monitor_reports.failure_code='superseded_by_completion')) and private.blog_index_monitor_reports.source_run_id is not null and private.blog_index_monitor_reports.growth_run_id is null and private.blog_index_monitor_reports.target_origin=excluded.target_origin;
  get diagnostics queued=row_count;
 end if;
 if p_snapshot is not null and p_snapshot<>'null'::jsonb then insert into private.blog_growth_monitor_snapshots(run_id,logical_date,content,created_at)values(r.id,r.logical_date,p_snapshot,at_time)on conflict(run_id)do update set content=excluded.content,created_at=excluded.created_at;end if;
 update private.blog_growth_monitor_runs set state=case when p_failure_code='' then 'succeeded' else 'failed' end,lease_token=null,lease_until=null,failure_code=p_failure_code,completed_at=at_time,
  retry_after_at=case when p_snapshot is null or p_snapshot->'retryAfterAt'='null'::jsonb then null else(p_snapshot->>'retryAfterAt')::timestamptz end,
  next_attempt_at=greatest(at_time+interval '15 minutes',coalesce((p_snapshot->>'retryAfterAt')::timestamptz,at_time))where id=r.id;
 update private.blog_growth_monitor_settings set last_weekly_date=coalesce(weekly,last_weekly_date)where id;
 return jsonb_build_object('saved',true,'reportsQueued',queued);
end;
$$;

-- The ongoing growth report owns the single Saturday message while enabled.
create or replace function public.finish_blog_index_monitor(p_id uuid,p_lease_token uuid,p_snapshot jsonb,p_weekly_content jsonb,p_completion_content jsonb,p_failure_code text default '') returns jsonb language plpgsql security definer set search_path='' as $$
declare s private.blog_index_monitor_settings%rowtype;r private.blog_index_monitor_runs%rowtype;at_time timestamptz:=private.blog_index_monitor_now();
 day date:=(at_time at time zone 'Asia/Kolkata')::date;weekly date;complete boolean:=false;queued integer:=0;key text;report_kind text;report_day date;content jsonb;
begin
 select * into s from private.blog_index_monitor_settings where id for update;
 select * into r from private.blog_index_monitor_runs where id=p_id and state='processing' and lease_token=p_lease_token and lease_until>at_time for update;
 if not found or not s.enabled or s.completed_at is not null or r.target_origin<>s.target_origin or r.logical_date<>day then return jsonb_build_object('saved',false,'reportsQueued',0,'completed',false);end if;
 if p_failure_code is null or p_failure_code not in ('','not_configured','google_auth_unavailable','provider_throttled','provider_unauthorized','provider_forbidden','provider_unavailable','request_failed','invalid_response','response_limit','deadline_exceeded','public_health_unavailable') then raise exception using errcode='22023',message='Invalid blog indexing monitor outcome.';end if;
 if p_snapshot is null or p_snapshot='null'::jsonb then
  if p_failure_code='' then raise exception using errcode='22023',message='Invalid blog indexing monitor payload.';end if;
 else
  if not private.blog_index_monitor_snapshot_valid(p_snapshot,r.logical_date) then raise exception using errcode='22023',message='Invalid blog indexing monitor payload.';end if;
  complete:=(private.blog_index_monitor_summary(p_snapshot)->>'complete')::boolean;
 end if;
 if p_weekly_content is not null and p_weekly_content<>'null'::jsonb and not private.blog_index_monitor_content_valid(p_weekly_content) or p_completion_content is not null and p_completion_content<>'null'::jsonb and not private.blog_index_monitor_content_valid(p_completion_content) then raise exception using errcode='22023',message='Invalid blog indexing monitor report.';end if;
 weekly:=private.blog_index_monitor_weekly_date(day);
 if s.last_weekly_date>=weekly then weekly:=null;end if;
 if exists(select 1 from private.blog_growth_monitor_settings g where g.id and g.enabled and g.target_origin=s.target_origin) then weekly:=null;end if;
 if complete then
  if not private.blog_index_monitor_content_valid(p_completion_content) then raise exception using errcode='22023',message='Invalid blog indexing monitor report.';end if;
  key:='complete-2026-12-23-blogs';report_kind:='complete';report_day:=day;content:=p_completion_content;
  -- A still-unsent progress message is superseded; an authorized/uncertain send is a receipt.
  update private.blog_index_monitor_reports set state='cancelled',failure_code='superseded_by_completion',lease_token=null,lease_until=null where kind='weekly' and source_run_id is not null and target_origin=s.target_origin and state in ('pending','processing');
 elsif weekly is not null then
  if not private.blog_index_monitor_content_valid(p_weekly_content) then raise exception using errcode='22023',message='Invalid blog indexing monitor report.';end if;
  key:='weekly-'||weekly::text;report_kind:='weekly';report_day:=weekly;content:=p_weekly_content;
 end if;
 if key is not null then
  insert into private.blog_index_monitor_reports(report_key,kind,report_date,target_origin,source_run_id,content,recipient_email,created_at,next_attempt_at)
   select key,report_kind,report_day,r.target_origin,r.id,content,a.email,at_time,at_time from public.allowed_admins a on conflict(report_key,recipient_email) do nothing;
  get diagnostics queued=row_count;
 end if;
 if p_snapshot is not null and p_snapshot<>'null'::jsonb then
  insert into private.blog_index_monitor_snapshots(run_id,logical_date,content,created_at) values(r.id,r.logical_date,p_snapshot,at_time) on conflict(run_id) do update set content=excluded.content,created_at=excluded.created_at;
 end if;
 update private.blog_index_monitor_runs set state=case when p_failure_code='' then 'succeeded' else 'failed' end,
  lease_token=null,lease_until=null,failure_code=p_failure_code,completed_at=at_time,
  retry_after_at=case when p_snapshot is null or p_snapshot->'retryAfterAt'='null'::jsonb then null else (p_snapshot->>'retryAfterAt')::timestamptz end,
  next_attempt_at=greatest(at_time+interval '15 minutes',coalesce((p_snapshot->>'retryAfterAt')::timestamptz,at_time)) where id=r.id;
 update private.blog_index_monitor_settings set last_weekly_date=coalesce(weekly,last_weekly_date),completed_at=case when complete then at_time else completed_at end,enabled=case when complete then false else enabled end where id;
 return jsonb_build_object('saved',true,'reportsQueued',queued,'completed',complete);
end;
$$;

create or replace function private.wake_analytics_monitor_worker() returns void language plpgsql security definer set search_path='' as $$
declare s private.analytics_monitor_settings%rowtype;b private.blog_index_monitor_settings%rowtype;r private.analytics_monitor_runs%rowtype;br private.blog_index_monitor_runs%rowtype;g private.blog_growth_monitor_settings%rowtype;gr private.blog_growth_monitor_runs%rowtype;
 worker_url text;worker_secret text;expected_url text;correlation uuid:=gen_random_uuid();request_id bigint;started timestamptz:=clock_timestamp();at_time timestamptz:=private.analytics_monitor_now();
 day date:=(at_time at time zone 'Asia/Kolkata')::date;blog_time timestamptz:=private.blog_index_monitor_now();blog_day date:=(blog_time at time zone 'Asia/Kolkata')::date;old_due boolean:=false;blog_due boolean:=false;growth_due boolean:=false;growth_time timestamptz:=private.blog_growth_monitor_now();growth_day date:=(growth_time at time zone 'Asia/Kolkata')::date;
begin
 select * into s from private.analytics_monitor_settings where id;
 select * into b from private.blog_index_monitor_settings where id;
 select * into g from private.blog_growth_monitor_settings where id;
 if day between s.monitor_start and s.hard_stop then
  select * into r from private.analytics_monitor_runs where logical_date=day;
  old_due:=(s.enabled and (r.id is null or (r.state<>'succeeded' and r.attempts<3 and (r.state<>'processing' or r.lease_until<=at_time) and r.next_attempt_at<=at_time)))
   or (s.delivery_enabled and exists(select 1 from private.analytics_monitor_reports where state in ('pending','processing','sending') and next_attempt_at<=at_time));
 end if;
 if b.target_origin=s.target_origin then
  if b.enabled and b.completed_at is null and blog_day>=b.start_date and not exists(select 1 from private.blog_index_monitor_runs where target_origin=b.target_origin and retry_after_at>blog_time) then
   select * into br from private.blog_index_monitor_runs where logical_date=blog_day;
   blog_due:=br.id is null or (br.state<>'succeeded' and br.attempts<3 and (br.state<>'processing' or br.lease_until<=blog_time) and br.next_attempt_at<=blog_time);
  end if;
  blog_due:=blog_due or (b.delivery_enabled and exists(select 1 from private.blog_index_monitor_reports where target_origin=b.target_origin and ((state='pending' and attempts<3 and next_attempt_at<=blog_time) or (state in ('processing','sending') and lease_until<=blog_time))));
 end if;
 if g.enabled and g.target_origin=s.target_origin and growth_day>=g.start_date and not exists(select 1 from private.blog_growth_monitor_runs where target_origin=g.target_origin and retry_after_at>growth_time) then
  select * into gr from private.blog_growth_monitor_runs where logical_date=growth_day;
  growth_due:=gr.id is null or(gr.state<>'succeeded' and gr.attempts<3 and(gr.state<>'processing' or gr.lease_until<=growth_time)and gr.next_attempt_at<=growth_time);
 end if;
 if not coalesce(old_due,false) and not coalesce(blog_due,false) and not coalesce(growth_due,false) then return;end if;
 if to_regnamespace('net') is null or to_regclass('vault.decrypted_secrets') is null then perform private.log_analytics_monitor_wake(correlation,'unavailable','scheduler_not_configured',null,started);return;end if;
 execute 'select decrypted_secret from vault.decrypted_secrets where name=$1 limit 1' into worker_url using 'letsaimit_analytics_monitor_url';
 execute 'select decrypted_secret from vault.decrypted_secrets where name=$1 limit 1' into worker_secret using 'letsaimit_analytics_monitor_secret';
 expected_url:=case when s.target_origin='https://letsaimit.com' then 'https://ktsrkjfysdqxangssrbf.supabase.co/functions/v1/analytics-monitor' else 'https://nlgfcmywgwibvmbsgkox.supabase.co/functions/v1/analytics-monitor' end;
 if worker_url is distinct from expected_url or char_length(coalesce(worker_secret,''))<32 then perform private.log_analytics_monitor_wake(correlation,'unavailable','worker_not_configured',null,started);return;end if;
 select net.http_post(url:=worker_url,headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||worker_secret,'X-LetsAimIt-Correlation',correlation::text),body:='{}'::jsonb,timeout_milliseconds:=120000) into request_id;
 perform private.log_analytics_monitor_wake(correlation,'queued','',request_id,started);
exception when others then perform private.log_analytics_monitor_wake(correlation,'unavailable','wake_failed',null,started);return;end;
$$;

create or replace function private.prune_analytics_monitor() returns void language plpgsql security definer set search_path='' as $$
begin
 delete from private.analytics_monitor_reports where created_at<private.analytics_monitor_now()-interval '90 days';
 delete from private.analytics_monitor_runs where created_at<private.analytics_monitor_now()-interval '90 days';
 delete from private.blog_index_monitor_reports where created_at<private.blog_index_monitor_now()-interval '90 days';
 delete from private.blog_index_monitor_runs where created_at<private.blog_index_monitor_now()-interval '90 days';
 delete from private.blog_growth_monitor_snapshots where created_at<private.blog_growth_monitor_now()-interval '90 days';
 delete from private.blog_growth_monitor_runs where created_at<private.blog_growth_monitor_now()-interval '90 days';
 -- Permanent cohort completion/weekly watermarks deliberately survive pruning.
end;
$$;
revoke all on function private.blog_growth_monitor_paths(),private.blog_growth_monitor_now(),private.blog_growth_monitor_date(jsonb,boolean),private.blog_growth_monitor_period_valid(jsonb,text),private.blog_growth_monitor_business_valid(jsonb,timestamptz),private.blog_growth_monitor_snapshot_valid(jsonb,date) from public,anon,authenticated,service_role;
revoke all on function public.get_blog_growth_enquiry_metrics(timestamptz,timestamptz),public.claim_blog_growth_monitor(),public.finish_blog_growth_monitor(uuid,uuid,jsonb,jsonb,text) from public,anon,authenticated,service_role;
grant execute on function public.get_blog_growth_enquiry_metrics(timestamptz,timestamptz),public.claim_blog_growth_monitor(),public.finish_blog_growth_monitor(uuid,uuid,jsonb,jsonb,text) to service_role;
