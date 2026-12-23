-- A fixed public ten-blog cohort; independent of the basketball observation window.
-- Provider credentials, visitor data and customer records never enter these tables.
create table private.blog_index_monitor_settings (
  id boolean primary key default true check(id),
  enabled boolean not null default false,
  delivery_enabled boolean not null default false,
  target_origin text not null default 'https://uat.letsaimit.com' check(target_origin in ('https://uat.letsaimit.com','https://letsaimit.com')),
  start_date date not null default date '2026-12-23' check(start_date=date '2026-12-23'),
  last_weekly_date date check(last_weekly_date>=date '2026-12-26' and extract(isodow from last_weekly_date)=6),
  completed_at timestamptz
);
insert into private.blog_index_monitor_settings(id) values(true);
create table private.blog_index_monitor_runs (
  id uuid primary key default gen_random_uuid(), logical_date date not null unique,
  target_origin text not null check(target_origin in ('https://uat.letsaimit.com','https://letsaimit.com')),
  state text not null default 'processing' check(state in ('processing','succeeded','failed')),
  attempts smallint not null default 1 check(attempts between 1 and 3),
  lease_token uuid, lease_until timestamptz, next_attempt_at timestamptz not null default now(), retry_after_at timestamptz,
  created_at timestamptz not null default now(), started_at timestamptz not null default now(), completed_at timestamptz,
  failure_code text not null default '' check(failure_code in ('','not_configured','google_auth_unavailable','provider_throttled','provider_unauthorized','provider_forbidden','provider_unavailable','request_failed','invalid_response','response_limit','deadline_exceeded','public_health_unavailable','lease_expired'))
);
create table private.blog_index_monitor_snapshots (
  run_id uuid primary key references private.blog_index_monitor_runs(id) on delete cascade,
  logical_date date not null unique,
  content jsonb not null check(jsonb_typeof(content)='object' and octet_length(content::text)<=32768),
  created_at timestamptz not null default now()
);
create table private.blog_index_monitor_reports (
  id uuid primary key default gen_random_uuid(),
  report_key text not null,
  kind text not null check(kind in ('weekly','complete')),
  report_date date not null,
  target_origin text not null check(target_origin in ('https://uat.letsaimit.com','https://letsaimit.com')),
  source_run_id uuid references private.blog_index_monitor_runs(id) on delete set null,
  content jsonb not null check(jsonb_typeof(content)='object' and octet_length(content::text)<=65536),
  recipient_email text not null check(char_length(recipient_email)<=254 and recipient_email=lower(recipient_email) and recipient_email~'^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
  unique(report_key,recipient_email),
  check((kind='weekly' and report_key='weekly-'||report_date::text and report_date>=date '2026-12-26' and extract(isodow from report_date)=6) or (kind='complete' and report_key='complete-2026-12-23-blogs')),
  state text not null default 'pending' check(state in ('pending','processing','sending','sent','failed','cancelled','unconfirmed')),
  attempts smallint not null default 0 check(attempts between 0 and 3),
  lease_token uuid, lease_until timestamptz, next_attempt_at timestamptz not null default now(),
  created_at timestamptz not null default now(), sent_at timestamptz,
  failure_code text not null default '' check(failure_code in ('','transport_failure','delivery_unconfirmed','recipient_revoked','delivery_paused','lease_expired','not_configured','superseded_by_completion'))
);
create index blog_index_monitor_reports_due_idx on private.blog_index_monitor_reports(next_attempt_at,report_date) where state in ('pending','processing','sending');
alter table private.blog_index_monitor_settings enable row level security;
alter table private.blog_index_monitor_runs enable row level security;
alter table private.blog_index_monitor_snapshots enable row level security;
alter table private.blog_index_monitor_reports enable row level security;
revoke all on private.blog_index_monitor_settings,private.blog_index_monitor_runs,private.blog_index_monitor_snapshots,private.blog_index_monitor_reports from public,anon,authenticated,service_role;

create function private.blog_index_monitor_now() returns timestamptz language sql volatile set search_path='' as $$select clock_timestamp()$$;
create function private.blog_index_monitor_weekly_date(p_day date) returns date language sql immutable set search_path='' as $$
 select case when p_day>=date '2026-12-26' then p_day-((extract(dow from p_day)::integer+1)%7) else null end
$$;
create function private.blog_index_monitor_instant(v jsonb,nullable boolean default false) returns boolean language plpgsql immutable set search_path='' as $$
declare value text:=v#>>'{}';instant timestamptz;
begin
 if v is null then return false;end if;
 if v='null'::jsonb then return nullable;end if;
 if jsonb_typeof(v)<>'string' or value!~'^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}[.][0-9]{3}Z$' then return false;end if;
 instant:=value::timestamptz;
 return to_char(instant at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')=value;
exception when others then return false;end;
$$;
create function private.blog_index_monitor_snapshot_valid(v jsonb,p_day date) returns boolean language plpgsql stable set search_path='' as $$
declare paths text[]:=array[
 '/blogs/balance-coordination-games-kids/','/blogs/running-stopping-games-for-kids/',
 '/blogs/outdoor-fitness-games-kids-little-equipment/','/blogs/movement-games-siblings-different-ages/',
 '/blogs/football-games-five-year-olds-at-home/','/blogs/catching-throwing-games-for-kids/',
 '/blogs/watching-kids-sports-trial-parent-checklist/','/blogs/asking-coach-one-practice-goal/',
 '/blogs/football-turn-taking-games-five-year-olds/','/blogs/checking-kids-football-coach-certificates/'];
 page jsonb;name text;observed timestamptz;retry_at timestamptz;expected boolean;position integer:=0;
begin
 if not private.analytics_monitor_keys(v,array['version','checkedAt','retryAfterAt','pages']) or octet_length(v::text)>32768 or v->'version'<>'1'::jsonb or not private.blog_index_monitor_instant(v->'checkedAt') or not private.blog_index_monitor_instant(v->'retryAfterAt',true) or jsonb_typeof(v->'pages')<>'array' or jsonb_array_length(v->'pages')<>10 then return false;end if;
 observed:=(v->>'checkedAt')::timestamptz;
 if (observed at time zone 'Asia/Kolkata')::date<>p_day or observed>private.blog_index_monitor_now()+interval '5 minutes' then return false;end if;
 if v->'retryAfterAt'<>'null'::jsonb then
  retry_at:=(v->>'retryAfterAt')::timestamptz;
  if retry_at<observed or retry_at>observed+interval '24 hours' then return false;end if;
 end if;
 for page in select value from jsonb_array_elements(v->'pages') loop
  position:=position+1;
  if not private.analytics_monitor_keys(page,array['path','inspectionCode','verdict','coverage','googleCanonical','userCanonical','lastCrawlTime','liveCode','httpStatus','canonicalMatches','indexingAllowed','robotsAllowed','sitemapContains','indexed']) or page->>'path' is distinct from paths[position] then return false;end if;
  foreach name in array array['inspectionCode','verdict','coverage','googleCanonical','userCanonical','liveCode'] loop
   if jsonb_typeof(page->name)<>'string' then return false;end if;
  end loop;
  if not coalesce(page->>'inspectionCode'=any(array['ok','google_auth_unavailable','provider_unauthorized','provider_forbidden','provider_throttled','request_failed','provider_unavailable','invalid_response','response_limit','deadline_exceeded']),false)
   or not coalesce(page->>'verdict'=any(array['PASS','NEUTRAL','FAIL','VERDICT_UNSPECIFIED','UNAVAILABLE']),false)
   or not coalesce(page->>'coverage'=any(array['indexed','discovered','crawled','unknown','blocked_robots','blocked_noindex','not_found','redirect','alternate_canonical','server_error','other','unavailable']),false)
   or not coalesce(page->>'googleCanonical'=any(array['expected','different','missing']),false)
   or not coalesce(page->>'userCanonical'=any(array['expected','different','missing']),false)
   or not coalesce(page->>'liveCode'=any(array['ok','http_unavailable','http_error','redirect','canonical_mismatch','noindex','robots_unavailable','robots_blocked','sitemap_unavailable','sitemap_missing','invalid_html','response_limit','deadline_exceeded']),false)
   or not private.blog_index_monitor_instant(page->'lastCrawlTime',true)
   or not private.analytics_monitor_number(page->'httpStatus',599,true) then return false;end if;
  if page->'lastCrawlTime'<>'null'::jsonb and (page->>'lastCrawlTime')::timestamptz>observed+interval '5 minutes' then return false;end if;
  foreach name in array array['canonicalMatches','indexingAllowed','robotsAllowed','sitemapContains','indexed'] loop
   if jsonb_typeof(page->name)<>'boolean' then return false;end if;
  end loop;
  expected:=page->>'inspectionCode'='ok' and page->>'verdict'='PASS' and page->>'googleCanonical'='expected' and page->>'userCanonical'='expected' and page->>'liveCode'='ok' and page->'httpStatus'='200'::jsonb and (page->>'canonicalMatches')::boolean and (page->>'indexingAllowed')::boolean and (page->>'robotsAllowed')::boolean and (page->>'sitemapContains')::boolean;
  if (page->>'indexed')::boolean is distinct from expected then return false;end if;
 end loop;
 return true;
exception when others then return false;end;
$$;
create function private.blog_index_monitor_content_valid(v jsonb) returns boolean language sql immutable set search_path='' as $$
 select coalesce(private.analytics_monitor_keys(v,array['subject','text','html']) and octet_length(v::text)<=65536
  and jsonb_typeof(v->'subject')='string' and char_length(v->>'subject') between 1 and 240 and v->>'subject'!~'[[:cntrl:]]'
  and jsonb_typeof(v->'text')='string' and char_length(v->>'text') between 1 and 24000
  and jsonb_typeof(v->'html')='string' and char_length(v->>'html') between 1 and 48000,false)
$$;
create function private.blog_index_monitor_summary(v jsonb) returns jsonb language sql immutable set search_path='' as $$
 select jsonb_build_object('total',10,'inspected',count(*) filter(where p->>'inspectionCode'='ok'),
  'indexed',count(*) filter(where p->'indexed'='true'::jsonb),
  'unavailable',count(*) filter(where p->>'inspectionCode'<>'ok'),
  'discovered',count(*) filter(where p->>'inspectionCode'='ok' and p->>'coverage'='discovered'),
  'unknown',count(*) filter(where p->>'inspectionCode'='ok' and p->>'coverage'='unknown'),
  'liveIssues',count(*) filter(where p->>'liveCode'<>'ok'),
  'complete',count(*)=10 and count(*) filter(where p->'indexed'='true'::jsonb)=10)
 from jsonb_array_elements(v->'pages') p
$$;
create function public.claim_blog_index_monitor() returns jsonb language plpgsql security definer set search_path='' as $$
declare s private.blog_index_monitor_settings%rowtype;r private.blog_index_monitor_runs%rowtype;
 at_time timestamptz:=private.blog_index_monitor_now();day date:=(at_time at time zone 'Asia/Kolkata')::date;token uuid:=gen_random_uuid();weekly date;history jsonb;
begin
 select * into s from private.blog_index_monitor_settings where id for update;
 if not s.enabled or s.completed_at is not null or day<s.start_date then return null;end if;
 if exists(select 1 from private.blog_index_monitor_runs where target_origin=s.target_origin and retry_after_at>at_time) then return null;end if;
 update private.blog_index_monitor_runs set state='failed',lease_token=null,lease_until=null,failure_code='lease_expired' where state='processing' and lease_until<=at_time;
 select * into r from private.blog_index_monitor_runs where logical_date=day for update;
 if found then
  if r.state in ('succeeded','processing') or r.attempts>=3 or r.next_attempt_at>at_time then return null;end if;
  update private.blog_index_monitor_runs set state='processing',target_origin=s.target_origin,attempts=attempts+1,lease_token=token,lease_until=at_time+interval '5 minutes',started_at=at_time,completed_at=null,failure_code='' where id=r.id returning * into r;
 else
  insert into private.blog_index_monitor_runs(logical_date,target_origin,lease_token,lease_until,created_at,started_at,next_attempt_at) values(day,s.target_origin,token,at_time+interval '5 minutes',at_time,at_time,at_time) returning * into r;
 end if;
 weekly:=private.blog_index_monitor_weekly_date(day);
 if s.last_weekly_date>=weekly then weekly:=null;end if;
 select coalesce(jsonb_agg(item order by logical_date),'[]'::jsonb) into history from (
  select logical_date,private.blog_index_monitor_summary(content)||jsonb_build_object('date',logical_date,'checkedAt',content->'checkedAt') item from private.blog_index_monitor_snapshots where logical_date<day order by logical_date desc limit 7
 ) prior;
 return jsonb_build_object('id',r.id,'leaseToken',r.lease_token,'attempt',r.attempts,'logicalDate',r.logical_date,'settings',jsonb_build_object('targetOrigin',s.target_origin,'weeklyReportDate',weekly),'history',history);
end;
$$;
create function public.finish_blog_index_monitor(p_id uuid,p_lease_token uuid,p_snapshot jsonb,p_weekly_content jsonb,p_completion_content jsonb,p_failure_code text default '') returns jsonb language plpgsql security definer set search_path='' as $$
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
 if complete then
  if not private.blog_index_monitor_content_valid(p_completion_content) then raise exception using errcode='22023',message='Invalid blog indexing monitor report.';end if;
  key:='complete-2026-12-23-blogs';report_kind:='complete';report_day:=day;content:=p_completion_content;
  -- A still-unsent progress message is superseded; an authorized/uncertain send is a receipt.
  update private.blog_index_monitor_reports set state='cancelled',failure_code='superseded_by_completion',lease_token=null,lease_until=null where kind='weekly' and target_origin=s.target_origin and state in ('pending','processing');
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
create function public.claim_blog_index_monitor_report() returns jsonb language plpgsql security definer set search_path='' as $$
declare s private.blog_index_monitor_settings%rowtype;r private.blog_index_monitor_reports%rowtype;token uuid:=gen_random_uuid();at_time timestamptz:=private.blog_index_monitor_now();
begin
 select * into s from private.blog_index_monitor_settings where id for update;
 update private.blog_index_monitor_reports set state='unconfirmed',failure_code='lease_expired',lease_token=null,lease_until=null where state='sending' and lease_until<=at_time;
 update private.blog_index_monitor_reports set state=case when attempts<3 then 'pending' else 'failed' end,failure_code='lease_expired',lease_token=null,lease_until=null,next_attempt_at=least(next_attempt_at,at_time) where state='processing' and lease_until<=at_time;
 if not s.delivery_enabled then return null;end if;
 update private.blog_index_monitor_reports set state='cancelled',failure_code='recipient_revoked' where state='pending' and (target_origin<>s.target_origin or not exists(select 1 from public.allowed_admins a where a.email=recipient_email));
 select * into r from private.blog_index_monitor_reports where state='pending' and target_origin=s.target_origin and attempts<3 and next_attempt_at<=at_time order by case when kind='complete' then 0 else 1 end,report_date,created_at for update skip locked limit 1;
 if not found then return null;end if;
 update private.blog_index_monitor_reports set state='processing',attempts=attempts+1,lease_token=token,lease_until=at_time+interval '2 minutes',failure_code='' where id=r.id returning * into r;
 return jsonb_build_object('id',r.id,'leaseToken',r.lease_token,'reportKey',r.report_key,'attempt',r.attempts);
end;
$$;
create function public.prepare_blog_index_monitor_report(p_id uuid,p_lease_token uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare s private.blog_index_monitor_settings%rowtype;r private.blog_index_monitor_reports%rowtype;at_time timestamptz:=private.blog_index_monitor_now();
begin
 select * into s from private.blog_index_monitor_settings where id for share;
 select * into r from private.blog_index_monitor_reports where id=p_id and state='processing' and lease_token=p_lease_token and lease_until>at_time for update;
 if not found then return null;end if;
 if r.target_origin<>s.target_origin or not exists(select 1 from public.allowed_admins where email=r.recipient_email) then update private.blog_index_monitor_reports set state='cancelled',failure_code='recipient_revoked',lease_token=null,lease_until=null where id=r.id;return null;end if;
 if not s.delivery_enabled then update private.blog_index_monitor_reports set state='pending',failure_code='delivery_paused',lease_token=null,lease_until=null where id=r.id;return null;end if;
 return jsonb_build_object('recipientEmail',r.recipient_email,'content',r.content);
end;
$$;
create function public.begin_blog_index_monitor_report_send(p_id uuid,p_lease_token uuid) returns boolean language plpgsql security definer set search_path='' as $$
declare prepared jsonb;
begin
 prepared:=public.prepare_blog_index_monitor_report(p_id,p_lease_token);if prepared is null then return false;end if;
 update private.blog_index_monitor_reports set state='sending' where id=p_id and state='processing' and lease_token=p_lease_token and lease_until>private.blog_index_monitor_now();return found;
end;
$$;
create function public.finish_blog_index_monitor_report(p_id uuid,p_lease_token uuid,p_outcome text,p_failure_code text default '') returns boolean language plpgsql security definer set search_path='' as $$
declare r private.blog_index_monitor_reports%rowtype;at_time timestamptz:=private.blog_index_monitor_now();
begin
 if p_outcome is null or p_failure_code is null or p_outcome not in ('sent','not_sent','unconfirmed') or p_failure_code not in ('','transport_failure','delivery_unconfirmed','not_configured') then raise exception using errcode='22023',message='Invalid blog indexing monitor delivery outcome.';end if;
 select * into r from private.blog_index_monitor_reports where id=p_id and state in ('processing','sending') and lease_token=p_lease_token and lease_until>at_time for update;
 if not found then return false;end if;
 if p_outcome='sent' and r.state<>'sending' then return false;end if;
 update private.blog_index_monitor_reports set state=case when p_outcome='sent' then 'sent' when p_outcome='unconfirmed' then 'unconfirmed' when attempts>=3 then 'failed' else 'pending' end,
  sent_at=case when p_outcome='sent' then at_time else null end,failure_code=case when p_outcome='sent' then '' when p_outcome='unconfirmed' then 'delivery_unconfirmed' else case when p_failure_code='' then 'transport_failure' else p_failure_code end end,
  next_attempt_at=at_time+interval '15 minutes',lease_token=null,lease_until=null where id=r.id;return true;
end;
$$;

-- Keep the existing Cron/endpoint/Vault contract. Only due-work detection grows;
-- the original basketball claim retains its own fixed observation window/hard stop.
create or replace function private.wake_analytics_monitor_worker() returns void language plpgsql security definer set search_path='' as $$
declare s private.analytics_monitor_settings%rowtype;b private.blog_index_monitor_settings%rowtype;r private.analytics_monitor_runs%rowtype;br private.blog_index_monitor_runs%rowtype;
 worker_url text;worker_secret text;expected_url text;correlation uuid:=gen_random_uuid();request_id bigint;started timestamptz:=clock_timestamp();at_time timestamptz:=private.analytics_monitor_now();
 day date:=(at_time at time zone 'Asia/Kolkata')::date;blog_time timestamptz:=private.blog_index_monitor_now();blog_day date:=(blog_time at time zone 'Asia/Kolkata')::date;old_due boolean:=false;blog_due boolean:=false;
begin
 select * into s from private.analytics_monitor_settings where id;
 select * into b from private.blog_index_monitor_settings where id;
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
 if not coalesce(old_due,false) and not coalesce(blog_due,false) then return;end if;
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
 -- Permanent cohort completion/weekly watermarks deliberately survive pruning.
end;
$$;
revoke all on function private.blog_index_monitor_now(),private.blog_index_monitor_weekly_date(date),private.blog_index_monitor_instant(jsonb,boolean),private.blog_index_monitor_snapshot_valid(jsonb,date),private.blog_index_monitor_content_valid(jsonb),private.blog_index_monitor_summary(jsonb) from public,anon,authenticated,service_role;
revoke all on function public.claim_blog_index_monitor(),public.finish_blog_index_monitor(uuid,uuid,jsonb,jsonb,jsonb,text),public.claim_blog_index_monitor_report(),public.prepare_blog_index_monitor_report(uuid,uuid),public.begin_blog_index_monitor_report_send(uuid,uuid),public.finish_blog_index_monitor_report(uuid,uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function public.claim_blog_index_monitor(),public.finish_blog_index_monitor(uuid,uuid,jsonb,jsonb,jsonb,text),public.claim_blog_index_monitor_report(),public.prepare_blog_index_monitor_report(uuid,uuid),public.begin_blog_index_monitor_report_send(uuid,uuid),public.finish_blog_index_monitor_report(uuid,uuid,text,text) to service_role;
