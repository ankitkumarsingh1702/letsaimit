-- Extend the existing private weekly report with native follow-up stock and
-- first verified monthly-payment outcomes. No new job, sender, identity match,
-- parent row, attribution backfill or payment action is introduced.
-- Deploy the backward-compatible worker before this forward RPC extension;
-- old snapshots without operations remain valid, but old worker parsers do not
-- understand the optional extension. Apply only while no older collector is active.

create or replace function public.get_blog_growth_enquiry_metrics(p_begin timestamptz,p_end timestamptz) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;operations jsonb;at_time timestamptz:=private.blog_growth_monitor_now();
begin
 if p_begin is null or p_end is null or p_begin<timestamptz '2026-12-22T18:30:00Z' or p_end<=p_begin or p_end>at_time+interval '5 minutes' or p_end-p_begin>interval '7 days' then raise exception using errcode='22023',message='Invalid growth reporting window.';end if;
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
 -- Only this aggregate is new; original period-based request/review counts above stay unchanged.
 with eligible as (
  select r.id,r.created,r.status,r.assignee,r.review_decision,r.metadata->>'formType' form_kind,
   case when r.metadata->'acquisitionConsent'='true'::jsonb and r.metadata->'blogAttribution'->>'consentVersion'='2026-12-23' and private.analytics_monitor_keys(r.metadata->'blogAttribution',array['path','consentVersion']) and r.metadata->'blogAttribution'->>'path'=any(private.blog_growth_monitor_paths()) then r.metadata->'blogAttribution'->>'path' else null end path,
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
   union all select null::text,11::bigint) p
  left join candidates e on e.path is not distinct from p.path group by p.path,p.ordinality
 )
 select jsonb_build_object('version',1,'checkedAt',to_char(at_time at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
  'rows',(select jsonb_agg(jsonb_build_object('path',path)||item order by ordinality) from buckets where ordinality<=10),
  'unattributed',(select item from buckets where ordinality=11),
  'knownQaExcluded',(select count(distinct id) from candidates where qa and (is_open or paid_in_window))) into operations;
 return result||jsonb_build_object('operations',operations);
end;
$$;

create function private.blog_growth_monitor_operations_valid(v jsonb,p_checked timestamptz) returns boolean language plpgsql stable set search_path='' as $$
declare item jsonb;name text;position integer:=0;observed timestamptz;
 names text[]:=array['newRequests','contactedRequests','unassignedRequests','pendingReviewRequests','olderNewRequests','firstPaidEnrolments','firstPaidFullyRefundedEnrolments','firstPaidPartiallyRefundedEnrolments'];
begin
 if p_checked is null or not private.analytics_monitor_keys(v,array['version','checkedAt','rows','unattributed','knownQaExcluded'])
  or v->'version'<>'1'::jsonb or not private.blog_index_monitor_instant(v->'checkedAt')
  or jsonb_typeof(v->'rows')<>'array' or jsonb_array_length(v->'rows')<>10
  or not private.analytics_monitor_number(v->'knownQaExcluded',1000000000,true) then return false;end if;
 observed:=(v->>'checkedAt')::timestamptz;
 if observed<p_checked-interval '5 minutes' or observed>p_checked+interval '5 minutes' then return false;end if;
 for item in select value from jsonb_array_elements(v->'rows') union all select v->'unattributed' loop
  position:=position+1;
  if not private.analytics_monitor_keys(item,case when position<=10 then array['path']||names else names end)
   or (position<=10 and item->>'path' is distinct from (private.blog_growth_monitor_paths())[position]) then return false;end if;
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
declare item jsonb;name text;position integer:=0;begin_at timestamptz;end_at timestamptz;
begin
 if v='null'::jsonb then return true;end if;
 if not private.analytics_monitor_keys(v,array['status','window','rows','unattributed','knownQaExcluded'],array['operations']) or v->>'status' is distinct from 'ok' or not private.analytics_monitor_keys(v->'window',array['begin','end']) or not private.blog_index_monitor_instant(v->'window'->'begin') or not private.blog_index_monitor_instant(v->'window'->'end') or jsonb_typeof(v->'rows')<>'array' or jsonb_array_length(v->'rows')<>10 or not private.analytics_monitor_number(v->'knownQaExcluded',1000000000,true) then return false;end if;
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
 if v?'operations' and not private.blog_growth_monitor_operations_valid(v->'operations',p_checked) then return false;end if;
 return true;
exception when others then return false;end;
$$;

revoke all on function private.blog_growth_monitor_operations_valid(jsonb,timestamptz),private.blog_growth_monitor_business_valid(jsonb,timestamptz) from public,anon,authenticated,service_role;
revoke all on function public.get_blog_growth_enquiry_metrics(timestamptz,timestamptz) from public,anon,authenticated,service_role;
grant execute on function public.get_blog_growth_enquiry_metrics(timestamptz,timestamptz) to service_role;
comment on function public.get_blog_growth_enquiry_metrics(timestamptz,timestamptz) is 'Service-only fixed-cohort aggregate: original saved/review events, current follow-up stock and first verified monthly-payment events. Counts are requests, not unique parents, answered calls or completed admissions.';
