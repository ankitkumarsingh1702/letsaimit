-- Aggregate-only cloud monitoring; no browser collection, customer records or credentials.
create table private.analytics_monitor_settings (
  id boolean primary key default true check(id),
  enabled boolean not null default false,
  delivery_enabled boolean not null default false,
  target_origin text not null default 'https://uat.letsaimit.com' check(target_origin in ('https://uat.letsaimit.com','https://letsaimit.com')),
  monitor_start date not null default date '2026-12-19' check(monitor_start=date '2026-12-19'),
  monitor_end date not null default date '2027-01-01' check(monitor_end=date '2027-01-01'),
  hard_stop date not null default date '2027-01-05' check(hard_stop=date '2027-01-05')
);
insert into private.analytics_monitor_settings(id) values(true);
create table private.analytics_monitor_runs (
  id uuid primary key default gen_random_uuid(), logical_date date not null unique,
  target_origin text not null check(target_origin in ('https://uat.letsaimit.com','https://letsaimit.com')),
  state text not null default 'processing' check(state in ('processing','succeeded','failed')),
  attempts smallint not null default 1 check(attempts between 1 and 3),
  lease_token uuid, lease_until timestamptz, next_attempt_at timestamptz not null default now(),
  created_at timestamptz not null default now(), started_at timestamptz not null default now(), completed_at timestamptz,
  failure_code text not null default '' check(failure_code in ('','not_configured','request_failed','provider_unauthorized','provider_forbidden','provider_throttled','provider_unavailable','invalid_response','result_limit','response_limit','data_loss','thresholded','sampled','worker_unavailable','google_not_configured','google_auth_unavailable','lease_expired'))
);
create table private.analytics_monitor_snapshots (
  run_id uuid primary key references private.analytics_monitor_runs(id) on delete cascade,
  logical_date date not null unique, content jsonb not null check(jsonb_typeof(content)='object' and octet_length(content::text)<=32768),
  created_at timestamptz not null default now()
);
create table private.analytics_monitor_reports (
  id uuid primary key default gen_random_uuid(),
  report_key text not null check(report_key in ('weekly-2026-12-26','weekly-2027-01-02','final-2027-01-01')),
  report_date date not null,
  target_origin text not null check(target_origin in ('https://uat.letsaimit.com','https://letsaimit.com')),
  source_run_id uuid references private.analytics_monitor_runs(id) on delete set null,
  content jsonb not null check(jsonb_typeof(content)='object' and octet_length(content::text)<=65536),
  recipient_email text not null check(char_length(recipient_email)<=254 and recipient_email=lower(recipient_email) and recipient_email~'^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
  unique(report_key,recipient_email),
  state text not null default 'pending' check(state in ('pending','processing','sending','sent','failed','cancelled','unconfirmed')),
  attempts smallint not null default 0 check(attempts between 0 and 3),
  lease_token uuid, lease_until timestamptz, next_attempt_at timestamptz not null default now(),
  created_at timestamptz not null default now(), sent_at timestamptz,
  failure_code text not null default '' check(failure_code in ('','transport_failure','delivery_unconfirmed','recipient_revoked','delivery_paused','lease_expired','not_configured'))
);
create index analytics_monitor_reports_due_idx on private.analytics_monitor_reports(next_attempt_at,report_date) where state in ('pending','processing','sending');
alter table private.analytics_monitor_settings enable row level security;
alter table private.analytics_monitor_runs enable row level security;
alter table private.analytics_monitor_snapshots enable row level security;
alter table private.analytics_monitor_reports enable row level security;
revoke all on private.analytics_monitor_settings,private.analytics_monitor_runs,private.analytics_monitor_snapshots,private.analytics_monitor_reports from public,anon,authenticated;

create function private.analytics_monitor_now() returns timestamptz language sql volatile set search_path='' as $$select clock_timestamp()$$;
create function private.analytics_monitor_keys(v jsonb,required text[],optional text[] default '{}') returns boolean language sql immutable set search_path='' as $$
 select case when jsonb_typeof(v)='object' then v ?& required and not exists(select 1 from jsonb_object_keys(v) k where not k=any(required||optional)) else false end
$$;
create function private.analytics_monitor_date(v jsonb,nullable boolean default false) returns boolean language plpgsql immutable set search_path='' as $$
declare t text:=v#>>'{}';d date;
begin
 if v is null then return false;end if;
 if v='null'::jsonb then return nullable;end if;
 if jsonb_typeof(v)<>'string' or t!~'^20[0-9]{2}-[0-9]{2}-[0-9]{2}$' then return false;end if;
 d:=t::date;return d between date '2026-11-01' and date '2027-01-05' and d::text=t;
exception when others then return false;end;
$$;
create function private.analytics_monitor_number(v jsonb,maximum numeric default 1000000000,integer_only boolean default false,nullable boolean default false) returns boolean language plpgsql immutable set search_path='' as $$
declare n numeric;
begin
 if v is null then return false;end if;
 if v='null'::jsonb then return nullable;end if;
 if jsonb_typeof(v)<>'number' then return false;end if;n:=(v#>>'{}')::numeric;
 return coalesce(n>=0 and n<=maximum and (not integer_only or n=trunc(n)),false);
exception when others then return false;end;
$$;
create function private.analytics_monitor_issues(v jsonb) returns boolean language plpgsql immutable set search_path='' as $$
declare x jsonb;
begin
 if v is null or jsonb_typeof(v)<>'array' or jsonb_array_length(v)>16 then return false;end if;
 for x in select value from jsonb_array_elements(v) loop
  if jsonb_typeof(x)<>'string' or x#>>'{}' not in ('gsc_unavailable','ga4_unavailable','gsc_no_final_data','gsc_post_window_incomplete','gsc_low_volume','ga4_no_observations','ga4_data_quality','ga4_unattributed_sessions','ga4_lagged_provisional','public_health_unavailable','public_contract_mismatch') then return false;end if;
 end loop;return true;
end;
$$;
create function private.analytics_monitor_period(v jsonb) returns boolean language plpgsql immutable set search_path='' as $$
begin
 if v is null then return false;end if;
 if v='null'::jsonb then return true;end if;
 if not private.analytics_monitor_keys(v,array['start','end','through','complete','coveredDays','expectedDays','clicks','impressions','ctr','position','zeroDays']) then return false;end if;
 if not private.analytics_monitor_date(v->'start') or not private.analytics_monitor_date(v->'end') or not private.analytics_monitor_date(v->'through',true) or jsonb_typeof(v->'complete')<>'boolean' then return false;end if;
 if not private.analytics_monitor_number(v->'coveredDays',60,true) or not private.analytics_monitor_number(v->'expectedDays',60,true) or not private.analytics_monitor_number(v->'zeroDays',60,true)
  or not private.analytics_monitor_number(v->'clicks',1000000000,true) or not private.analytics_monitor_number(v->'impressions',1000000000,true)
  or not private.analytics_monitor_number(v->'ctr',1,false,true) or not private.analytics_monitor_number(v->'position',1000000000,false,true) then return false;end if;
 return (v->>'start')<=(v->>'end') and (v->>'coveredDays')::int<=(v->>'expectedDays')::int and (v->>'zeroDays')::int<=(v->>'coveredDays')::int;
exception when others then return false;end;
$$;
create function private.analytics_monitor_snapshot_valid(v jsonb,p_day date) returns boolean language plpgsql stable set search_path='' as $$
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
   or jsonb_typeof(r->'source')<>'string' or jsonb_typeof(r->'medium')<>'string' or jsonb_typeof(r->'campaign')<>'string' or r->>'source' not in ('google','bing','duckduckgo','yahoo','brave','facebook','instagram','youtube','linkedin','chatgpt','perplexity','claude','gemini','copilot','whatsapp','newsletter','letsaimit','(direct)','(not set)','other')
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
create function private.analytics_monitor_report_valid(v jsonb) returns boolean language plpgsql immutable set search_path='' as $$
declare s jsonb;g jsonb;a jsonb;
begin
 if v is null or octet_length(v::text)>65536 or not private.analytics_monitor_keys(v,array['subject','text','html','kind','complete','coverageEnd','issues','summary']) then return false;end if;
 if jsonb_typeof(v->'subject')<>'string' or char_length(v->>'subject')>200 or v->>'subject'~'[\r\n]' or jsonb_typeof(v->'text')<>'string' or char_length(v->>'text')>20000 or jsonb_typeof(v->'html')<>'string' or char_length(v->>'html')>40000
  or jsonb_typeof(v->'kind')<>'string' or v->>'kind' not in ('weekly','final') or jsonb_typeof(v->'complete')<>'boolean' or not private.analytics_monitor_date(v->'coverageEnd',true) or not private.analytics_monitor_issues(v->'issues') then return false;end if;
 s:=v->'summary';g:=s->'gsc';a:=s->'ga4';
 if not private.analytics_monitor_keys(s,array['schemaVersion','reportDate','kind','complete','coverageEnd','gsc','ga4','issues'],array['health']) or s->'schemaVersion'<>'1'::jsonb
  or not private.analytics_monitor_date(s->'reportDate') or s->>'kind'<>v->>'kind' or s->'complete'<>v->'complete' or s->'coverageEnd'<>v->'coverageEnd' or s->'issues'<>v->'issues'
  or not private.analytics_monitor_keys(g,array['baseline','observation','comparableBaseline']) or not private.analytics_monitor_period(g->'baseline') or not private.analytics_monitor_period(g->'observation') or not private.analytics_monitor_period(g->'comparableBaseline')
  or not private.analytics_monitor_keys(a,array['nonQaSessions','qaSessions','latestObservedDate','provisional'],array['queryStart','queryEnd','timezone','usersAreLowerBound']) or not private.analytics_monitor_number(a->'nonQaSessions',1000000000,true) or not private.analytics_monitor_number(a->'qaSessions',1000000000,true) or not private.analytics_monitor_date(a->'latestObservedDate',true) or a->'provisional'<>'true'::jsonb then return false;end if;
 if s ? 'health' and (not private.analytics_monitor_keys(s->'health',array['status','code','basketballStatus','canonicalMatches','robotsAllowed','sitemapContains']) or jsonb_typeof(s->'health'->'status')<>'string' or jsonb_typeof(s->'health'->'code')<>'string' or s->'health'->>'status' not in ('ok','error') or s->'health'->>'code' not in ('ok','public_health_unavailable','public_contract_mismatch') or not private.analytics_monitor_number(s->'health'->'basketballStatus',599,true) or jsonb_typeof(s->'health'->'canonicalMatches')<>'boolean' or jsonb_typeof(s->'health'->'robotsAllowed')<>'boolean' or jsonb_typeof(s->'health'->'sitemapContains')<>'boolean') then return false;end if;
 if a ? 'queryStart' and not private.analytics_monitor_date(a->'queryStart') then return false;end if;
 if a ? 'queryEnd' and not private.analytics_monitor_date(a->'queryEnd') then return false;end if;
 if a ? 'timezone' and a->'timezone'<>'null'::jsonb and not exists(select 1 from pg_timezone_names where name=a->>'timezone') then return false;end if;
 if a ? 'usersAreLowerBound' and a->'usersAreLowerBound'<>'true'::jsonb then return false;end if;
 return true;
exception when others then return false;end;
$$;

create function public.claim_analytics_monitor() returns jsonb language plpgsql security definer set search_path='' as $$
declare s private.analytics_monitor_settings%rowtype;r private.analytics_monitor_runs%rowtype;at_time timestamptz:=private.analytics_monitor_now();day date:=(at_time at time zone 'Asia/Kolkata')::date;token uuid:=gen_random_uuid();
begin
 select * into s from private.analytics_monitor_settings where id for update;
 if not s.enabled or day<s.monitor_start or day>s.hard_stop then return null;end if;
 update private.analytics_monitor_runs set state='failed',lease_token=null,lease_until=null,failure_code='lease_expired' where state='processing' and lease_until<=at_time;
 select * into r from private.analytics_monitor_runs where logical_date=day for update;
 if found then
  if r.state in ('succeeded','processing') or r.attempts>=3 or r.next_attempt_at>at_time then return null;end if;
  update private.analytics_monitor_runs set state='processing',target_origin=s.target_origin,attempts=attempts+1,lease_token=token,lease_until=at_time+interval '5 minutes',started_at=at_time,completed_at=null,failure_code='' where id=r.id returning * into r;
 else
  insert into private.analytics_monitor_runs(logical_date,target_origin,lease_token,lease_until,created_at,started_at,next_attempt_at) values(day,s.target_origin,token,at_time+interval '5 minutes',at_time,at_time,at_time) returning * into r;
 end if;
 return jsonb_build_object('id',r.id,'leaseToken',r.lease_token,'attempt',r.attempts,'logicalDate',r.logical_date,'settings',jsonb_build_object('targetOrigin',s.target_origin,'monitorStart',s.monitor_start,'monitorEnd',s.monitor_end,'hardStop',s.hard_stop,'deliveryEnabled',s.delivery_enabled));
end;
$$;
create function public.finish_analytics_monitor(p_id uuid,p_lease_token uuid,p_snapshot jsonb default null,p_reports jsonb default '[]',p_failure_code text default '') returns boolean language plpgsql security definer set search_path='' as $$
declare s private.analytics_monitor_settings%rowtype;r private.analytics_monitor_runs%rowtype;item jsonb;key text;rd date;at_time timestamptz:=private.analytics_monitor_now();
begin
 select * into s from private.analytics_monitor_settings where id for share;
 select * into r from private.analytics_monitor_runs where id=p_id and state='processing' and lease_token=p_lease_token and lease_until>at_time for update;
 if not found then return false;end if;
 if p_failure_code is null or p_failure_code not in ('','not_configured','request_failed','provider_unauthorized','provider_forbidden','provider_throttled','provider_unavailable','invalid_response','result_limit','response_limit','data_loss','thresholded','sampled','worker_unavailable','google_not_configured','google_auth_unavailable') then raise exception using errcode='22023',message='Invalid analytics monitor outcome.';end if;
 if p_failure_code<>'' and (p_snapshot is null or p_snapshot='null'::jsonb) then
  if p_reports is null or p_reports<>'[]'::jsonb then raise exception using errcode='22023',message='Invalid analytics monitor payload.';end if;
  update private.analytics_monitor_runs set state='failed',lease_token=null,lease_until=null,failure_code=p_failure_code,completed_at=at_time,next_attempt_at=at_time+interval '15 minutes' where id=r.id;return true;
 end if;
 if not s.enabled or s.target_origin<>r.target_origin or (at_time at time zone 'Asia/Kolkata')::date>s.hard_stop then return false;end if;
 if not private.analytics_monitor_snapshot_valid(p_snapshot,r.logical_date) or p_reports is null or jsonb_typeof(p_reports)<>'array' or jsonb_array_length(p_reports)>3 then raise exception using errcode='22023',message='Invalid analytics monitor payload.';end if;
 for item in select value from jsonb_array_elements(p_reports) loop
  if not private.analytics_monitor_keys(item,array['reportKey','reportDate','content']) or not private.analytics_monitor_date(item->'reportDate') or not private.analytics_monitor_report_valid(item->'content') or item->'reportDate'<>item->'content'->'summary'->'reportDate' then raise exception using errcode='22023',message='Invalid analytics monitor report.';end if;
  key:=item->>'reportKey';rd:=(item->>'reportDate')::date;
  if rd>r.logical_date or not ((key='weekly-2026-12-26' and rd=date '2026-12-26' and item->'content'->>'kind'='weekly') or (key='weekly-2027-01-02' and rd=date '2027-01-02' and item->'content'->>'kind'='weekly') or (key='final-2027-01-01' and rd between date '2027-01-02' and s.hard_stop and item->'content'->>'kind'='final' and ((item->'content'->>'complete')::boolean or r.logical_date=s.hard_stop))) then raise exception using errcode='22023',message='Invalid analytics monitor report schedule.';end if;
  insert into private.analytics_monitor_reports(report_key,report_date,target_origin,source_run_id,content,recipient_email,created_at,next_attempt_at) select key,rd,r.target_origin,r.id,item->'content',a.email,at_time,at_time from public.allowed_admins a on conflict(report_key,recipient_email) do nothing;
 end loop;
 insert into private.analytics_monitor_snapshots(run_id,logical_date,content,created_at) values(r.id,r.logical_date,p_snapshot,at_time) on conflict(run_id) do update set content=excluded.content,created_at=excluded.created_at;
 update private.analytics_monitor_runs set state=case when p_failure_code='' then 'succeeded' else 'failed' end,lease_token=null,lease_until=null,failure_code=p_failure_code,completed_at=at_time,next_attempt_at=at_time+interval '15 minutes' where id=r.id;
 if exists(select 1 from jsonb_array_elements(p_reports) v where v->>'reportKey'='final-2027-01-01') then update private.analytics_monitor_settings set enabled=false where id;end if;
 return true;
end;
$$;
create function public.claim_analytics_monitor_report() returns jsonb language plpgsql security definer set search_path='' as $$
declare s private.analytics_monitor_settings%rowtype;r private.analytics_monitor_reports%rowtype;token uuid:=gen_random_uuid();at_time timestamptz:=private.analytics_monitor_now();
begin
 select * into s from private.analytics_monitor_settings where id for update;
 update private.analytics_monitor_reports set state='unconfirmed',failure_code='lease_expired',lease_token=null,lease_until=null where state in ('processing','sending') and lease_until<=at_time;
 if not s.delivery_enabled then return null;end if;
 update private.analytics_monitor_reports set state='cancelled',failure_code='recipient_revoked' where state='pending' and (target_origin<>s.target_origin or not exists(select 1 from public.allowed_admins a where a.email=recipient_email));
 select * into r from private.analytics_monitor_reports where state='pending' and target_origin=s.target_origin and attempts<3 and next_attempt_at<=at_time order by report_date,created_at for update skip locked limit 1;
 if not found then return null;end if;
 update private.analytics_monitor_reports set state='processing',attempts=attempts+1,lease_token=token,lease_until=at_time+interval '2 minutes',failure_code='' where id=r.id returning * into r;
 return jsonb_build_object('id',r.id,'leaseToken',r.lease_token,'reportKey',r.report_key,'attempt',r.attempts);
end;
$$;
create function public.prepare_analytics_monitor_report(p_id uuid,p_lease_token uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare s private.analytics_monitor_settings%rowtype;r private.analytics_monitor_reports%rowtype;at_time timestamptz:=private.analytics_monitor_now();
begin
 select * into s from private.analytics_monitor_settings where id for share;
 select * into r from private.analytics_monitor_reports where id=p_id and state='processing' and lease_token=p_lease_token and lease_until>at_time for update;
 if not found then return null;end if;
 if r.target_origin<>s.target_origin or not exists(select 1 from public.allowed_admins where email=r.recipient_email) then update private.analytics_monitor_reports set state='cancelled',failure_code='recipient_revoked',lease_token=null,lease_until=null where id=r.id;return null;end if;
 if not s.delivery_enabled then update private.analytics_monitor_reports set state='pending',failure_code='delivery_paused',lease_token=null,lease_until=null where id=r.id;return null;end if;
 return jsonb_build_object('recipientEmail',r.recipient_email,'reportKey',r.report_key,'content',r.content);
end;
$$;
create function public.begin_analytics_monitor_report_send(p_id uuid,p_lease_token uuid) returns boolean language plpgsql security definer set search_path='' as $$
declare prepared jsonb;
begin
 prepared:=public.prepare_analytics_monitor_report(p_id,p_lease_token);if prepared is null then return false;end if;
 update private.analytics_monitor_reports set state='sending' where id=p_id and state='processing' and lease_token=p_lease_token and lease_until>private.analytics_monitor_now();return found;
end;
$$;
create function public.finish_analytics_monitor_report(p_id uuid,p_lease_token uuid,p_outcome text,p_failure_code text default '') returns boolean language plpgsql security definer set search_path='' as $$
declare r private.analytics_monitor_reports%rowtype;at_time timestamptz:=private.analytics_monitor_now();
begin
 if p_outcome is null or p_failure_code is null or p_outcome not in ('sent','not_sent','unconfirmed') or p_failure_code not in ('','transport_failure','delivery_unconfirmed','not_configured') then raise exception using errcode='22023',message='Invalid analytics monitor delivery outcome.';end if;
 select * into r from private.analytics_monitor_reports where id=p_id and state in ('processing','sending') and lease_token=p_lease_token and lease_until>at_time for update;
 if not found then return false;end if;
 if p_outcome='sent' and r.state<>'sending' then return false;end if;
 update private.analytics_monitor_reports set state=case when p_outcome='sent' then 'sent' when p_outcome='unconfirmed' then 'unconfirmed' when attempts>=3 then 'failed' else 'pending' end,
  sent_at=case when p_outcome='sent' then at_time else null end,failure_code=case when p_outcome='sent' then '' when p_outcome='unconfirmed' then 'delivery_unconfirmed' else case when p_failure_code='' then 'transport_failure' else p_failure_code end end,
  next_attempt_at=at_time+interval '15 minutes',lease_token=null,lease_until=null where id=r.id;return true;
end;
$$;
create function public.list_analytics_monitor_reports() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not private.is_allowed_admin() or not exists(select 1 from public.allowed_admins where email=lower(coalesce(auth.jwt()->>'email','')) and is_owner) then raise exception using errcode='42501',message='Owner access is required.';end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'reportKey',r.report_key,'reportDate',r.report_date,'createdAt',r.created_at,'content',r.content,'deliveryState',r.state,'sentAt',r.sent_at) order by r.report_date desc) from(select * from private.analytics_monitor_reports order by report_date desc,created_at desc limit 12)r),'[]'::jsonb);
end;
$$;

create function private.prune_analytics_monitor() returns void language plpgsql security definer set search_path='' as $$
begin
 delete from private.analytics_monitor_reports where created_at<private.analytics_monitor_now()-interval '90 days';
 delete from private.analytics_monitor_runs where created_at<private.analytics_monitor_now()-interval '90 days';
end;
$$;
create function private.log_analytics_monitor_wake(p_correlation uuid,p_outcome text,p_reason text,p_request_id bigint,p_started timestamptz) returns void language plpgsql security invoker set search_path='' as $$
begin
 if p_outcome not in ('queued','unavailable') or p_reason not in ('','scheduler_not_configured','worker_not_configured','wake_failed') then return;end if;
 raise log '%',jsonb_build_object('stage','analytics_monitor_scheduler','correlation',p_correlation,'outcome',p_outcome,'reason',p_reason,'requestId',p_request_id,'elapsedMs',greatest(0,least(1000000,floor(extract(epoch from clock_timestamp()-p_started)*1000))));
exception when others then return;end;
$$;
create function private.wake_analytics_monitor_worker() returns void language plpgsql security definer set search_path='' as $$
declare s private.analytics_monitor_settings%rowtype;r private.analytics_monitor_runs%rowtype;worker_url text;worker_secret text;expected_url text;correlation uuid:=gen_random_uuid();request_id bigint;started timestamptz:=clock_timestamp();at_time timestamptz:=private.analytics_monitor_now();day date:=(at_time at time zone 'Asia/Kolkata')::date;
begin
 select * into s from private.analytics_monitor_settings where id;
 if day<s.monitor_start or day>s.hard_stop then return;end if;
 select * into r from private.analytics_monitor_runs where logical_date=day;
 if not (s.enabled and (r.id is null or (r.state<>'succeeded' and r.attempts<3 and (r.state<>'processing' or r.lease_until<=at_time) and r.next_attempt_at<=at_time)))
  and not (s.delivery_enabled and exists(select 1 from private.analytics_monitor_reports where state in ('pending','processing','sending') and next_attempt_at<=at_time)) then return;end if;
 if to_regnamespace('net') is null or to_regclass('vault.decrypted_secrets') is null then perform private.log_analytics_monitor_wake(correlation,'unavailable','scheduler_not_configured',null,started);return;end if;
 execute 'select decrypted_secret from vault.decrypted_secrets where name=$1 limit 1' into worker_url using 'letsaimit_analytics_monitor_url';
 execute 'select decrypted_secret from vault.decrypted_secrets where name=$1 limit 1' into worker_secret using 'letsaimit_analytics_monitor_secret';
 expected_url:=case when s.target_origin='https://letsaimit.com' then 'https://ktsrkjfysdqxangssrbf.supabase.co/functions/v1/analytics-monitor' else 'https://nlgfcmywgwibvmbsgkox.supabase.co/functions/v1/analytics-monitor' end;
 if worker_url is distinct from expected_url or char_length(coalesce(worker_secret,''))<32 then perform private.log_analytics_monitor_wake(correlation,'unavailable','worker_not_configured',null,started);return;end if;
 select net.http_post(url:=worker_url,headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||worker_secret,'X-LetsAimIt-Correlation',correlation::text),body:='{}'::jsonb,timeout_milliseconds:=120000) into request_id;
 perform private.log_analytics_monitor_wake(correlation,'queued','',request_id,started);
exception when others then perform private.log_analytics_monitor_wake(correlation,'unavailable','wake_failed',null,started);return;end;
$$;
-- No public role can call private helpers or invoke/write worker contracts.
revoke all on function private.analytics_monitor_now(),private.analytics_monitor_keys(jsonb,text[],text[]),private.analytics_monitor_date(jsonb,boolean),private.analytics_monitor_number(jsonb,numeric,boolean,boolean),private.analytics_monitor_issues(jsonb),private.analytics_monitor_period(jsonb),private.analytics_monitor_snapshot_valid(jsonb,date),private.analytics_monitor_report_valid(jsonb),private.prune_analytics_monitor(),private.log_analytics_monitor_wake(uuid,text,text,bigint,timestamptz),private.wake_analytics_monitor_worker() from public,anon,authenticated;
revoke all on function public.claim_analytics_monitor(),public.finish_analytics_monitor(uuid,uuid,jsonb,jsonb,text),public.claim_analytics_monitor_report(),public.prepare_analytics_monitor_report(uuid,uuid),public.begin_analytics_monitor_report_send(uuid,uuid),public.finish_analytics_monitor_report(uuid,uuid,text,text),public.list_analytics_monitor_reports() from public,anon,authenticated;
grant execute on function public.claim_analytics_monitor(),public.finish_analytics_monitor(uuid,uuid,jsonb,jsonb,text),public.claim_analytics_monitor_report(),public.prepare_analytics_monitor_report(uuid,uuid),public.begin_analytics_monitor_report_send(uuid,uuid),public.finish_analytics_monitor_report(uuid,uuid,text,text) to service_role;
grant execute on function public.list_analytics_monitor_reports() to authenticated;
-- Hosted public-schema default ACLs may explicitly include service_role.
revoke all on function public.list_analytics_monitor_reports() from service_role;
do $$begin
 if to_regnamespace('cron') is not null then
  perform cron.schedule('letsaimit-analytics-monitor','30 3,5,7 * * *','select private.wake_analytics_monitor_worker();');
  perform cron.schedule('letsaimit-analytics-monitor-retention','0 4 * * *','select private.prune_analytics_monitor();');
 end if;
end$$;
