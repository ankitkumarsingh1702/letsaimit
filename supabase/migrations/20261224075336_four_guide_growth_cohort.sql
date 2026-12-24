-- Extend ongoing growth reporting to the four refreshed guides. The original
-- ten-guide indexed-version cohort, completion and delivery receipts are unchanged.
-- Deploy the compatible worker first: old claims omit cohortVersion (v1/ten),
-- new claims return cohortVersion2 (v2/fourteen). Apply only with no older
-- collection/report lease processing. No settings, business rows, old snapshots,
-- mail/outbox rows, watermarks, schedules or migration history are rewritten.
-- Original path/consent pairs remain valid; only the four appended guides use
-- 2026-12-24 source consent. Provider coverage before their refresh is unavailable.

create function private.blog_growth_monitor_legacy_paths() returns text[] language sql immutable set search_path='' as $$select array[
 '/blogs/balance-coordination-games-kids/','/blogs/running-stopping-games-for-kids/',
 '/blogs/outdoor-fitness-games-kids-little-equipment/','/blogs/movement-games-siblings-different-ages/',
 '/blogs/football-games-five-year-olds-at-home/','/blogs/catching-throwing-games-for-kids/',
 '/blogs/watching-kids-sports-trial-parent-checklist/','/blogs/asking-coach-one-practice-goal/',
 '/blogs/football-turn-taking-games-five-year-olds/','/blogs/checking-kids-football-coach-certificates/']::text[]$$;

create or replace function private.blog_growth_monitor_paths() returns text[] language sql immutable set search_path='' as $$select private.blog_growth_monitor_legacy_paths()||array[
 '/blogs/how-to-learn-basketball-for-beginners-and-kids-bangalore/',
 '/blogs/choosing-basketball-coaching-bengaluru/',
 '/blogs/football-coaching-by-age-5-to-14-bangalore/',
 '/blogs/kids-fitness-programmes-bangalore/']::text[]$$;

create function private.blog_growth_monitor_attribution_valid(v jsonb) returns boolean language sql immutable set search_path='' as $$
 select coalesce(jsonb_typeof(v)='object' and octet_length(v::text)<=512
  and private.analytics_monitor_keys(v,array['path','consentVersion'])
  and ((v->>'consentVersion'='2026-12-23' and v->>'path'=any(private.blog_growth_monitor_legacy_paths()))
   or (v->>'consentVersion'='2026-12-24' and v->>'path'=any((private.blog_growth_monitor_paths())[11:14]))),false)
$$;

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

create or replace function public.get_blog_growth_enquiry_metrics(p_begin timestamptz,p_end timestamptz) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;operations jsonb;at_time timestamptz:=private.blog_growth_monitor_now();
begin
 if p_begin is null or p_end is null or p_begin<timestamptz '2026-12-22T18:30:00Z' or p_end<=p_begin or p_end>at_time+interval '5 minutes' or p_end-p_begin>interval '7 days' then raise exception using errcode='22023',message='Invalid growth reporting window.';end if;
 with eligible as (
  select r.id,r.created,r.reviewed_at,r.review_decision,r.metadata->>'formType' form_kind,
   case when r.metadata->'acquisitionConsent'='true'::jsonb and private.blog_growth_monitor_attribution_valid(r.metadata->'blogAttribution') and (r.metadata->'blogAttribution'->>'path'=any(private.blog_growth_monitor_legacy_paths()) or r.created>=timestamptz '2026-12-23T18:30:00Z') then r.metadata->'blogAttribution'->>'path' else null end path,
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
 -- Only this aggregate is new; original period-based request/review counts above stay unchanged.
 with eligible as (
  select r.id,r.created,r.status,r.assignee,r.review_decision,r.metadata->>'formType' form_kind,
   case when r.metadata->'acquisitionConsent'='true'::jsonb and private.blog_growth_monitor_attribution_valid(r.metadata->'blogAttribution') and (r.metadata->'blogAttribution'->>'path'=any(private.blog_growth_monitor_legacy_paths()) or r.created>=timestamptz '2026-12-23T18:30:00Z') then r.metadata->'blogAttribution'->>'path' else null end path,
   coalesce(r.metadata->'acquisitionConsent'='true'::jsonb and r.metadata->'acquisition'->>'campaign'='seo-attribution-check',false) or coalesce(a.team_testing,false) qa
  from public.registrations r left join private.billing_accounts a on a.registration_id=r.id
  where r.parent_user_id is not null and r.deleted_at is null and r.created<=at_time and r.metadata->>'formType' in ('trial','enrol')
 ), captured_monthly as (
  -- Exact native IDs only. The append-only ledger is written solely by the verified
  -- provider reconciliation path; client status/amount claims do not establish capture.
  select a.registration_id,i.id,i.paid_at,i.amount_paise,
   coalesce((select max(l.cumulative_paise) from private.billing_ledger l
    where l.invoice_id=i.id and l.kind='refund' and l.created_at<=at_time and l.cumulative_paise<=i.paid_paise),0) refunded_paise
  from private.billing_accounts a join private.billing_invoices i on i.account_id=a.id
  where i.kind='monthly' and i.amount_paise>0 and i.paid_paise=i.amount_paise
   and i.provider_invoice_id is not null and i.provider_payment_id is not null
   and i.paid_at is not null and i.paid_at<=at_time
   and exists(select 1 from private.billing_ledger l where l.invoice_id=i.id and l.kind='capture'
    and l.cumulative_paise=i.amount_paise and l.created_at<=at_time)
 ), first_monthly as (
  -- Find the first verified monthly capture over all history BEFORE applying the
  -- requested window. A later renewal never becomes a new paid enrolment.
  select distinct on(registration_id) registration_id,id,paid_at,amount_paise,refunded_paise
  from captured_monthly order by registration_id,paid_at,id
 ), candidates as (
  select e.*,e.status in ('new','contacted') and e.review_decision<>'declined' is_open,
   e.form_kind='enrol' and f.paid_at>=p_begin and f.paid_at<p_end paid_in_window,
   f.amount_paise,f.refunded_paise
  from eligible e left join first_monthly f on f.registration_id=e.id
 ), buckets as (
  select p.path,p.ordinality,jsonb_build_object(
   'newRequests',count(distinct e.id) filter(where not e.qa and e.is_open and e.status='new'),
   'contactedRequests',count(distinct e.id) filter(where not e.qa and e.is_open and e.status='contacted'),
   'unassignedRequests',count(distinct e.id) filter(where not e.qa and e.is_open and btrim(e.assignee)=''),
   'pendingReviewRequests',count(distinct e.id) filter(where not e.qa and e.is_open and e.review_decision='pending'),
   'olderNewRequests',count(distinct e.id) filter(where not e.qa and e.is_open and e.status='new' and e.created<at_time-interval '24 hours'),
   'firstPaidEnrolments',count(distinct e.id) filter(where not e.qa and e.paid_in_window),
   'firstPaidFullyRefundedEnrolments',count(distinct e.id) filter(where not e.qa and e.paid_in_window and e.refunded_paise=e.amount_paise),
   'firstPaidPartiallyRefundedEnrolments',count(distinct e.id) filter(where not e.qa and e.paid_in_window and e.refunded_paise>0 and e.refunded_paise<e.amount_paise)) item
  from (select path,ordinality from unnest(private.blog_growth_monitor_paths()) with ordinality p(path,ordinality)
   union all select null::text,15::bigint) p
  left join candidates e on e.path is not distinct from p.path group by p.path,p.ordinality
 )
 select jsonb_build_object('version',2,'checkedAt',to_char(at_time at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
  'rows',(select jsonb_agg(jsonb_build_object('path',path)||item order by ordinality) from buckets where ordinality<=14),
  'unattributed',(select item from buckets where ordinality=15),
  'knownQaExcluded',(select count(distinct id) from candidates where qa and (is_open or paid_in_window))) into operations;
 return result||jsonb_build_object('operations',operations);
end;
$$;

create or replace function private.blog_growth_monitor_period_valid(v jsonb,p_kind text) returns boolean language plpgsql immutable set search_path='' as $$
declare item jsonb;position integer:=0;name text;row_count integer;paths text[];expected_start date;coverage jsonb;names text[];
begin
 if v='null'::jsonb then return true;end if;
 if not private.analytics_monitor_keys(v,array['start','end','days','pages']) or not private.blog_growth_monitor_date(v->'start') or not private.blog_growth_monitor_date(v->'end') or (v->>'start')::date<date '2026-12-23' or not private.analytics_monitor_number(v->'days',7,true) or (v->>'days')::integer<1 or (v->>'end')::date-(v->>'start')::date+1<>(v->>'days')::integer or jsonb_typeof(v->'pages')<>'array' then return false;end if;
 row_count:=jsonb_array_length(v->'pages');
 if row_count=10 then paths:=private.blog_growth_monitor_legacy_paths();elsif row_count=14 then paths:=private.blog_growth_monitor_paths();else return false;end if;
 for item in select value from jsonb_array_elements(v->'pages') loop
  position:=position+1;
  if item->>'path' is distinct from paths[position] then return false;end if;
  if p_kind='gsc' then names:=array['path','clicks','impressions','ctr','position'];
  elsif p_kind='ga4' then names:=array['path','pageViews','enrolClicks','callClicks','whatsappClicks','trialClicks','leadSaved'];else return false;end if;
  if row_count=14 then
   names:=names||array['coverageStart'];
   expected_start:=greatest((v->>'start')::date,case when position<=10 then date '2026-12-23' else date '2026-12-24' end);
   coverage:=case when expected_start>(v->>'end')::date then 'null'::jsonb else to_jsonb(expected_start::text) end;
   if item->'coverageStart' is distinct from coverage then return false;end if;
  end if;
  if not private.analytics_monitor_keys(item,names) then return false;end if;
  if p_kind='gsc' then
   if not private.analytics_monitor_number(item->'clicks',1000000000,true) or not private.analytics_monitor_number(item->'impressions',1000000000,true) or not private.analytics_monitor_number(item->'ctr',1,false,true) or not private.analytics_monitor_number(item->'position',1000000000,false,true) then return false;end if;
   if (item->>'clicks')::numeric>(item->>'impressions')::numeric then return false;end if;
   if (item->>'impressions')::numeric=0 then
    if item->'ctr'<>'null'::jsonb or item->'position'<>'null'::jsonb then return false;end if;
   elsif item->'ctr'='null'::jsonb or item->'position'='null'::jsonb or abs((item->>'ctr')::numeric-(item->>'clicks')::numeric/(item->>'impressions')::numeric)>0.000000000001 then return false;end if;
   if row_count=14 and coverage='null'::jsonb and (item->'clicks'<>'0'::jsonb or item->'impressions'<>'0'::jsonb) then return false;end if;
  else
   foreach name in array array['pageViews','enrolClicks','callClicks','whatsappClicks','trialClicks','leadSaved'] loop
    if not private.analytics_monitor_number(item->name,1000000000,true) or (row_count=14 and coverage='null'::jsonb and item->name<>'0'::jsonb) then return false;end if;
   end loop;
  end if;
 end loop;
 return true;
exception when others then return false;end;
$$;

create or replace function private.blog_growth_monitor_operations_valid(v jsonb,p_checked timestamptz) returns boolean language plpgsql stable set search_path='' as $$
declare item jsonb;name text;position integer:=0;observed timestamptz;row_count integer;paths text[];
 names text[]:=array['newRequests','contactedRequests','unassignedRequests','pendingReviewRequests','olderNewRequests','firstPaidEnrolments','firstPaidFullyRefundedEnrolments','firstPaidPartiallyRefundedEnrolments'];
begin
 if p_checked is null or not private.analytics_monitor_keys(v,array['version','checkedAt','rows','unattributed','knownQaExcluded'])
  or v->'version' not in ('1'::jsonb,'2'::jsonb) or not private.blog_index_monitor_instant(v->'checkedAt')
  or jsonb_typeof(v->'rows')<>'array'
  or not private.analytics_monitor_number(v->'knownQaExcluded',1000000000,true) then return false;end if;
 row_count:=case when v->'version'='1'::jsonb then 10 else 14 end;
 paths:=case when row_count=10 then private.blog_growth_monitor_legacy_paths() else private.blog_growth_monitor_paths() end;
 if jsonb_array_length(v->'rows')<>row_count then return false;end if;
 observed:=(v->>'checkedAt')::timestamptz;
 if observed<p_checked-interval '5 minutes' or observed>p_checked+interval '5 minutes' then return false;end if;
 for item in select value from jsonb_array_elements(v->'rows') union all select v->'unattributed' loop
  position:=position+1;
  if not private.analytics_monitor_keys(item,case when position<=row_count then array['path']||names else names end)
   or (position<=row_count and item->>'path' is distinct from paths[position]) then return false;end if;
  foreach name in array names loop if not private.analytics_monitor_number(item->name,1000000000,true) then return false;end if;end loop;
  if (item->>'olderNewRequests')::numeric>(item->>'newRequests')::numeric
   or (item->>'unassignedRequests')::numeric>(item->>'newRequests')::numeric+(item->>'contactedRequests')::numeric
   or (item->>'pendingReviewRequests')::numeric>(item->>'newRequests')::numeric+(item->>'contactedRequests')::numeric
   or (item->>'firstPaidFullyRefundedEnrolments')::numeric+(item->>'firstPaidPartiallyRefundedEnrolments')::numeric>(item->>'firstPaidEnrolments')::numeric then return false;end if;
 end loop;
 return true;
exception when others then return false;end;
$$;

create or replace function private.blog_growth_monitor_business_valid(v jsonb,p_checked timestamptz) returns boolean language plpgsql stable set search_path='' as $$
declare item jsonb;name text;position integer:=0;begin_at timestamptz;end_at timestamptz;row_count integer;paths text[];
begin
 if v='null'::jsonb then return true;end if;
 if not private.analytics_monitor_keys(v,array['status','window','rows','unattributed','knownQaExcluded'],array['operations']) or v->>'status' is distinct from 'ok' or not private.analytics_monitor_keys(v->'window',array['begin','end']) or not private.blog_index_monitor_instant(v->'window'->'begin') or not private.blog_index_monitor_instant(v->'window'->'end') or jsonb_typeof(v->'rows')<>'array' or not private.analytics_monitor_number(v->'knownQaExcluded',1000000000,true) then return false;end if;
 row_count:=jsonb_array_length(v->'rows');
 if row_count=10 then paths:=private.blog_growth_monitor_legacy_paths();elsif row_count=14 then paths:=private.blog_growth_monitor_paths();else return false;end if;
 if row_count=14 and not(v?'operations') then return false;end if;
 begin_at:=(v->'window'->>'begin')::timestamptz;end_at:=(v->'window'->>'end')::timestamptz;
 if begin_at<timestamptz '2026-12-22T18:30:00Z' or end_at<=begin_at or end_at>p_checked+interval '5 minutes' or end_at-begin_at>interval '7 days' then return false;end if;
 for item in select value from jsonb_array_elements(v->'rows') loop
  position:=position+1;
  if not private.analytics_monitor_keys(item,array['path','savedTrialRequests','savedEnrolRequests','acceptedTrials','acceptedEnrolments','knownQaExcluded']) or item->>'path' is distinct from paths[position] then return false;end if;
  foreach name in array array['savedTrialRequests','savedEnrolRequests','acceptedTrials','acceptedEnrolments','knownQaExcluded'] loop
   if not private.analytics_monitor_number(item->name,1000000000,true) or (row_count=14 and position>10 and end_at<=timestamptz '2026-12-23T18:30:00Z' and item->name<>'0'::jsonb) then return false;end if;
  end loop;
 end loop;
 item:=v->'unattributed';
 if not private.analytics_monitor_keys(item,array['savedTrialRequests','savedEnrolRequests','acceptedTrials','acceptedEnrolments','knownQaExcluded']) then return false;end if;
 foreach name in array array['savedTrialRequests','savedEnrolRequests','acceptedTrials','acceptedEnrolments','knownQaExcluded'] loop if not private.analytics_monitor_number(item->name,1000000000,true) then return false;end if;end loop;
 if v?'operations' then
  if not private.blog_growth_monitor_operations_valid(v->'operations',p_checked) or v->'operations'->'version' is distinct from to_jsonb(case when row_count=10 then 1 else 2 end) then return false;end if;
  if row_count=14 and end_at<=timestamptz '2026-12-23T18:30:00Z' then
   for item in select value from jsonb_array_elements(v->'operations'->'rows') with ordinality p(value,ordinality) where ordinality>10 loop
    foreach name in array array['firstPaidEnrolments','firstPaidFullyRefundedEnrolments','firstPaidPartiallyRefundedEnrolments'] loop if item->name<>'0'::jsonb then return false;end if;end loop;
   end loop;
  end if;
 end if;
 return true;
exception when others then return false;end;
$$;

create or replace function private.blog_growth_monitor_snapshot_valid(v jsonb,p_day date) returns boolean language plpgsql stable set search_path='' as $$
declare observed timestamptz;provider jsonb;name text;row_count integer;
begin
 if not private.analytics_monitor_keys(v,array['version','checkedAt','retryAfterAt','gsc','ga4','business']) or octet_length(v::text)>32768 or v->'version' not in ('1'::jsonb,'2'::jsonb) or not private.blog_index_monitor_instant(v->'checkedAt') or not private.blog_index_monitor_instant(v->'retryAfterAt',true) then return false;end if;
 row_count:=case when v->'version'='1'::jsonb then 10 else 14 end;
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
   if jsonb_array_length(provider->'current'->'pages')<>row_count or (provider->'previous'<>'null'::jsonb and jsonb_array_length(provider->'previous'->'pages')<>row_count) then return false;end if;
   if provider->'previous'<>'null'::jsonb and ((provider->'previous'->>'days')::integer<>7 or (provider->'previous'->>'start')::date<(provider->>'queryStart')::date or (provider->'previous'->>'end')::date+1<>(provider->'current'->>'start')::date) then return false;end if;
  end if;
  if provider->>'status'='ok' and provider->'current'='null'::jsonb then return false;end if;
  if name='gsc' then
   if provider->>'timezone' is distinct from 'America/Los_Angeles' or not private.blog_growth_monitor_date(provider->'finalizedThrough',true) or (provider->>'status'='ok' and provider->'finalizedThrough' is distinct from provider->'current'->'end') or (provider->>'status'<>'ok' and provider->'finalizedThrough'<>'null'::jsonb) then return false;end if;
  elsif provider->'provisional'<>'true'::jsonb or provider->'qaExcluded'<>'true'::jsonb or not (case when provider->>'status'='ok' then exists(select 1 from pg_timezone_names z where z.name=provider->>'timezone') else provider->'timezone'='null'::jsonb end) then return false;end if;
 end loop;
 if not private.blog_growth_monitor_business_valid(v->'business',observed) then return false;end if;
 if v->'business'<>'null'::jsonb and jsonb_array_length(v->'business'->'rows')<>row_count then return false;end if;
 return true;
exception when others then return false;end;
$$;

create or replace function public.claim_blog_growth_monitor() returns jsonb language plpgsql security definer set search_path='' as $$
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
 return jsonb_build_object('id',r.id,'leaseToken',r.lease_token,'attempt',r.attempts,'logicalDate',r.logical_date,'settings',jsonb_build_object('targetOrigin',s.target_origin,'weeklyReportDate',weekly,'cohortVersion',2),'indexing',indexing);
end;
$$;

create or replace function public.finish_blog_growth_monitor(p_id uuid,p_lease_token uuid,p_snapshot jsonb,p_weekly_content jsonb,p_failure_code text default '')returns jsonb language plpgsql security definer set search_path='' as $$
declare s private.blog_growth_monitor_settings%rowtype;r private.blog_growth_monitor_runs%rowtype;at_time timestamptz:=private.blog_growth_monitor_now();day date:=(at_time at time zone 'Asia/Kolkata')::date;weekly date;queued integer:=0;
begin
 select * into s from private.blog_growth_monitor_settings where id for update;
 select * into r from private.blog_growth_monitor_runs where id=p_id and state='processing' and lease_token=p_lease_token and lease_until>at_time for update;
 if not found or not s.enabled or r.target_origin<>s.target_origin or r.logical_date<>day then return jsonb_build_object('saved',false,'reportsQueued',0);end if;
 if p_failure_code is null or p_failure_code not in ('','not_configured','google_auth_unavailable','provider_unauthorized','provider_forbidden','provider_throttled','request_failed','provider_unavailable','invalid_response','response_limit','result_limit','data_loss','thresholded','sampled','deadline_exceeded','business_unavailable') then raise exception using errcode='22023',message='Invalid blog growth monitor outcome.';end if;
 if p_snapshot is null or p_snapshot='null'::jsonb then
  if p_failure_code='' then raise exception using errcode='22023',message='Invalid blog growth monitor payload.';end if;
 elsif p_snapshot->'version' is distinct from '2'::jsonb or not private.blog_growth_monitor_snapshot_valid(p_snapshot,r.logical_date) then raise exception using errcode='22023',message='Invalid blog growth monitor payload.';end if;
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

revoke all on function private.blog_growth_monitor_legacy_paths(),private.blog_growth_monitor_attribution_valid(jsonb),private.blog_growth_monitor_paths(),private.registration_fields_without_billing(jsonb),private.blog_growth_monitor_period_valid(jsonb,text),private.blog_growth_monitor_operations_valid(jsonb,timestamptz),private.blog_growth_monitor_business_valid(jsonb,timestamptz),private.blog_growth_monitor_snapshot_valid(jsonb,date) from public,anon,authenticated,service_role;
revoke all on function public.get_blog_growth_enquiry_metrics(timestamptz,timestamptz),public.claim_blog_growth_monitor(),public.finish_blog_growth_monitor(uuid,uuid,jsonb,jsonb,text) from public,anon,authenticated,service_role;
grant execute on function public.get_blog_growth_enquiry_metrics(timestamptz,timestamptz),public.claim_blog_growth_monitor(),public.finish_blog_growth_monitor(uuid,uuid,jsonb,jsonb,text) to service_role;
comment on function public.get_blog_growth_enquiry_metrics(timestamptz,timestamptz) is 'Service-only fourteen-guide aggregate: consented saved/review events, current follow-up stock and first verified monthly captures. Requests and contact/payment intent are not unique parents, answered calls or completed admissions.';
