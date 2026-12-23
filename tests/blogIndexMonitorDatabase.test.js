import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const owner={id:randomUUID(),email:'blog.owner@example.test'};
const staff={id:randomUUID(),email:'blog.staff@example.test'};
const initial='2026-12-26T03:30:00.000Z';
const paths=[
  '/blogs/balance-coordination-games-kids/','/blogs/running-stopping-games-for-kids/',
  '/blogs/outdoor-fitness-games-kids-little-equipment/','/blogs/movement-games-siblings-different-ages/',
  '/blogs/football-games-five-year-olds-at-home/','/blogs/catching-throwing-games-for-kids/',
  '/blogs/watching-kids-sports-trial-parent-checklist/','/blogs/asking-coach-one-practice-goal/',
  '/blogs/football-turn-taking-games-five-year-olds/','/blogs/checking-kids-football-coach-certificates/'
];
const content={subject:'LetsAimIt — blog indexing progress',text:'Observed indexing status; not a ranking or customer guarantee.',html:'<p>Observed indexing status; not a ranking or customer guarantee.</p>'};
function snapshot(at=initial,indexed=0){
  return {version:1,checkedAt:at,retryAfterAt:null,pages:paths.map((path,i)=>({path,
    inspectionCode:'ok',verdict:i<indexed?'PASS':'NEUTRAL',coverage:i<indexed?'indexed':'discovered',
    googleCanonical:i<indexed?'expected':'missing',userCanonical:i<indexed?'expected':'missing',lastCrawlTime:null,
    liveCode:'ok',httpStatus:200,canonicalMatches:true,indexingAllowed:true,robotsAllowed:true,sitemapContains:true,indexed:i<indexed}))};
}

test('blog indexing database isolates the fixed cohort, independent schedule and authorized delivery',async t=>{
  const db=new PGlite();t.after(()=>db.close());
  await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin;
    create schema auth;create table auth.users(id uuid primary key,email text);
    create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
    create function auth.uid() returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
    grant usage on schema auth to anon,authenticated;grant execute on function auth.jwt(),auth.uid() to anon,authenticated;`);
  const directory=new URL('../supabase/migrations/',import.meta.url);
  const files=(await readdir(directory)).filter(n=>n.endsWith('.sql')).sort();
  for(const name of files)await db.exec(await readFile(new URL(name,directory),'utf8'));
  for(const actor of [owner,staff])await db.query('insert into auth.users values($1,$2)',[actor.id,actor.email]);
  await db.query('insert into public.allowed_admins(email,is_owner)values($1,true),($2,false)',[owner.email,staff.email]);
  const call=async(name,args={})=>(await db.query(`select public.${name}(${Object.keys(args).map((k,i)=>`${k}=>$${i+1}`).join(',')}) value`,Object.values(args))).rows[0].value;
  async function as(role,fn){
    await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:owner.id,email:owner.email,app_metadata:{provider:'google'}})]);
    await db.exec(`set role ${role}`);
    try{return await fn();}finally{await db.exec('reset role');await db.query("select set_config('request.jwt.claims','{}',false)");}
  }
  const service=(name,args={})=>as('service_role',()=>call(name,args));
  const setClock=async at=>{
    for(const name of ['analytics_monitor_now','blog_index_monitor_now'])await db.exec(`create or replace function private.${name}() returns timestamptz language sql volatile set search_path='' as $$select '${at}'::timestamptz$$;`);
  };
  async function reset(at=initial){
    await setClock(at);
    await db.exec(`delete from private.blog_index_monitor_reports;delete from private.blog_index_monitor_runs;
      update private.blog_index_monitor_settings set enabled=true,delivery_enabled=false,target_origin='https://uat.letsaimit.com',last_weekly_date=null,completed_at=null;
      update private.analytics_monitor_settings set enabled=false,delivery_enabled=false,target_origin='https://uat.letsaimit.com';`);
    await db.query('insert into public.allowed_admins(email,is_owner)values($1,true),($2,false)on conflict(email)do update set is_owner=excluded.is_owner',[owner.email,staff.email]);
  }
  const finish=(job,value=snapshot(),extra={})=>service('finish_blog_index_monitor',{p_id:job.id,p_lease_token:job.leaseToken,p_snapshot:value,p_weekly_content:content,p_completion_content:content,...extra});
  const reportState=async id=>(await db.query('select state,attempts,failure_code,lease_token,lease_until,sent_at from private.blog_index_monitor_reports where id=$1',[id])).rows[0];
  const enableMail=()=>db.exec('update private.blog_index_monitor_settings set delivery_enabled=true');
  async function seedReports(at=initial){await reset(at);const job=await service('claim_blog_index_monitor');await finish(job,snapshot(at));return (await db.query('select id,recipient_email from private.blog_index_monitor_reports order by recipient_email')).rows;}
  const oneReport=async()=>{const rows=await seedReports();await db.query('delete from private.blog_index_monitor_reports where id<>$1',[rows[0].id]);return rows[0].id;};
  const reportArgs=job=>({p_id:job.id,p_lease_token:job.leaseToken});

  await t.test('migration defaults off, tables/RLS stay private and six worker RPCs are service-only',async()=>{
    assert.deepEqual((await db.query('select enabled,delivery_enabled,start_date::text,last_weekly_date,completed_at from private.blog_index_monitor_settings')).rows[0],{enabled:false,delivery_enabled:false,start_date:'2026-12-23',last_weekly_date:null,completed_at:null});
    assert.equal(await service('claim_blog_index_monitor'),null);
    for(const name of ['settings','runs','snapshots','reports']){
      const table='private.blog_index_monitor_'+name;
      assert.equal((await db.query('select relrowsecurity from pg_class where oid=$1::regclass',[table])).rows[0].relrowsecurity,true);
      for(const role of ['anon','authenticated','service_role'])await as(role,()=>assert.rejects(db.query(`select * from ${table}`),{code:'42501'}));
    }
    for(const signature of ['claim_blog_index_monitor()','finish_blog_index_monitor(uuid,uuid,jsonb,jsonb,jsonb,text)','claim_blog_index_monitor_report()','prepare_blog_index_monitor_report(uuid,uuid)','begin_blog_index_monitor_report_send(uuid,uuid)','finish_blog_index_monitor_report(uuid,uuid,text,text)']){
      const row=(await db.query("select has_function_privilege('anon',$1,'execute') a,has_function_privilege('authenticated',$1,'execute') b,has_function_privilege('service_role',$1,'execute') c,prosecdef,proconfig from pg_proc where oid=$1::regprocedure",['public.'+signature])).rows[0];
      assert.equal(row.a,false);assert.equal(row.b,false);assert.equal(row.c,true);assert.equal(row.prosecdef,true);assert.ok(row.proconfig.includes('search_path=""'));
    }
    for(const role of ['anon','authenticated'])await as(role,()=>assert.rejects(call('claim_blog_index_monitor'),{code:'42501'}));
    for(const role of ['anon','authenticated','service_role'])assert.equal((await db.query('select has_function_privilege($1,$2,$3) allowed',[role,'private.blog_index_monitor_snapshot_valid(jsonb,date)','execute'])).rows[0].allowed,false);
  });

  await t.test('exclusive daily claim, exact cohort and successful finish are idempotent without business rows',async()=>{
    await reset();const job=await service('claim_blog_index_monitor');
    assert.equal(job.attempt,1);assert.equal(job.logicalDate,'2026-12-26');assert.equal(job.settings.weeklyReportDate,'2026-12-26');assert.deepEqual(job.history,[]);
    assert.equal(await service('claim_blog_index_monitor'),null);
    assert.deepEqual(await finish({...job,leaseToken:randomUUID()}),{saved:false,reportsQueued:0,completed:false});
    assert.deepEqual(await finish(job),{saved:true,reportsQueued:2,completed:false});
    assert.deepEqual(await finish(job),{saved:false,reportsQueued:0,completed:false});
    assert.equal(await service('claim_blog_index_monitor'),null);
    assert.equal((await db.query('select count(*)::int n from private.blog_index_monitor_snapshots')).rows[0].n,1);
    assert.equal((await db.query('select count(*)::int n from public.registrations')).rows[0].n,0);
  });

  await t.test('payload rejects unknown URLs, swapped/missing pages, PII keys, invalid dates and inconsistent completion flags',async()=>{
    await reset();const job=await service('claim_blog_index_monitor');
    const invalid=[];
    let x=snapshot();x.pages[0].path='/parent/';invalid.push(x);
    x=snapshot();[x.pages[0],x.pages[1]]=[x.pages[1],x.pages[0]];invalid.push(x);
    x=snapshot();x.pages.pop();invalid.push(x);
    x=snapshot();x.pages[0].email='private@example.test';invalid.push(x);
    x=snapshot();x.pages[0].googleCanonical='https://untrusted.example/';invalid.push(x);
    x=snapshot();x.checkedAt='2026-12-25T03:30:00.000Z';invalid.push(x);
    x=snapshot();x.checkedAt='2026-12-26T03:36:00.000Z';invalid.push(x);
    x=snapshot();x.pages[0].lastCrawlTime='2026-12-26T04:00:00.000Z';invalid.push(x);
    x=snapshot();x.pages[0].lastCrawlTime='2026-02-30T00:00:00.000Z';invalid.push(x);
    x=snapshot();x.pages[0].httpStatus=600;invalid.push(x);
    x=snapshot();x.pages[0].indexed=true;invalid.push(x);
    x=snapshot(initial,10);x.pages[9].indexed=false;invalid.push(x);
    x=snapshot();x.retryAfterAt='2026-12-28T03:30:00.000Z';invalid.push(x);
    x=snapshot();x.pages[0].verdict=null;invalid.push(x);
    for(const value of invalid)await assert.rejects(finish(job,value),e=>e.code==='22023'&&!String(e.message).includes('private@example.test'));
    await assert.rejects(finish(job,snapshot(),{p_failure_code:'private_provider_secret'}),e=>e.code==='22023'&&!String(e.message).includes('private_provider_secret'));
    await assert.rejects(finish(job,snapshot(),{p_weekly_content:{...content,subject:'Header\r\ninjection'}}),{code:'22023'});
    await assert.rejects(finish(job,snapshot(),{p_weekly_content:{...content,html:'x'.repeat(48001)}}),{code:'22023'});
    await assert.rejects(finish(job,null),{code:'22023'});
    assert.equal((await db.query('select count(*)::int n from private.blog_index_monitor_snapshots')).rows[0].n,0);
    assert.equal((await db.query('select count(*)::int n from private.blog_index_monitor_reports')).rows[0].n,0);
  });

  await t.test('unknown data and canonical/live failures never become completed; indexed flags are recomputed',async()=>{
    for(const changes of [{verdict:'UNAVAILABLE',inspectionCode:'provider_unavailable',coverage:'unavailable'},{googleCanonical:'different'},{userCanonical:'missing'},{liveCode:'noindex',indexingAllowed:false},{httpStatus:503,liveCode:'http_error'},{canonicalMatches:false,liveCode:'canonical_mismatch'},{robotsAllowed:false,liveCode:'robots_blocked'},{sitemapContains:false,liveCode:'sitemap_missing'}]){
      await reset();const job=await service('claim_blog_index_monitor');const value=snapshot(initial,10);Object.assign(value.pages[9],changes,{indexed:false});
      assert.deepEqual(await finish(job,value),{saved:true,reportsQueued:2,completed:false});
      assert.equal((await db.query('select completed_at from private.blog_index_monitor_settings')).rows[0].completed_at,null);
      value.pages[9].indexed=true;await reset();const retry=await service('claim_blog_index_monitor');await assert.rejects(finish(retry,value),{code:'22023'});
    }
  });

  await t.test('first Saturday is a partial week; downtime queues only latest due Saturday and durable dedupe survives recovery',async()=>{
    await reset('2026-12-23T03:30:00.000Z');let job=await service('claim_blog_index_monitor');assert.equal(job.settings.weeklyReportDate,null);assert.equal((await finish(job,snapshot('2026-12-23T03:30:00.000Z'))).reportsQueued,0);
    await setClock(initial);job=await service('claim_blog_index_monitor');assert.equal(job.settings.weeklyReportDate,'2026-12-26');assert.equal((await finish(job,null,{p_failure_code:'provider_unavailable'})).reportsQueued,2);
    await setClock('2026-12-26T05:30:00.000Z');job=await service('claim_blog_index_monitor');assert.equal(job.settings.weeklyReportDate,null);assert.equal((await finish(job,snapshot('2026-12-26T05:30:00.000Z'))).reportsQueued,0);
    await setClock('2027-01-18T03:30:00.000Z');job=await service('claim_blog_index_monitor');assert.equal(job.settings.weeklyReportDate,'2027-01-16');assert.equal((await finish(job,snapshot('2027-01-18T03:30:00.000Z'))).reportsQueued,2);
    assert.deepEqual((await db.query('select distinct report_date::text from private.blog_index_monitor_reports order by report_date')).rows.map(r=>r.report_date),['2026-12-26','2027-01-16']);
  });

  await t.test('partial provider failures persist truthful evidence and bounded Retry-After spans midnight',async()=>{
    const late='2026-12-26T18:25:00.000Z';await reset(late);let job=await service('claim_blog_index_monitor');const partial=snapshot(late,2);
    Object.assign(partial.pages[2],{inspectionCode:'provider_throttled',verdict:'UNAVAILABLE',coverage:'unavailable'});partial.retryAfterAt='2026-12-26T19:25:00.000Z';
    assert.equal((await finish(job,partial,{p_failure_code:'provider_throttled'})).saved,true);
    assert.equal((await db.query('select content from private.blog_index_monitor_snapshots')).rows[0].content.pages[2].inspectionCode,'provider_throttled');
    await setClock('2026-12-26T18:40:00.000Z');assert.equal(await service('claim_blog_index_monitor'),null,'new IST day cannot evade provider delay');
    await setClock('2026-12-26T19:25:00.000Z');job=await service('claim_blog_index_monitor');assert.equal(job.logicalDate,'2026-12-27');assert.equal(job.attempt,1);
    await finish(job,null,{p_failure_code:'google_auth_unavailable'});
    for(const [at,attempt] of [['2026-12-26T19:40:00.000Z',2],['2026-12-26T19:55:00.000Z',3]]){await setClock(at);job=await service('claim_blog_index_monitor');assert.equal(job.attempt,attempt);await finish(job,null,{p_failure_code:'google_auth_unavailable'});}
    await setClock('2026-12-26T20:10:00.000Z');assert.equal(await service('claim_blog_index_monitor'),null);
  });

  await t.test('collection crash recovers with a new bounded lease and prior daily history is compact and capped',async()=>{
    await reset();let job=await service('claim_blog_index_monitor');const old=job;await db.exec("update private.blog_index_monitor_runs set lease_until='2026-12-26T03:29:59Z'");
    job=await service('claim_blog_index_monitor');assert.equal(job.id,old.id);assert.equal(job.attempt,2);assert.notEqual(job.leaseToken,old.leaseToken);assert.equal((await finish(old)).saved,false);await finish(job);
    for(let day=27;day<=31;day++){const at=`2026-12-${day}T03:30:00.000Z`;await setClock(at);job=await service('claim_blog_index_monitor');await finish(job,snapshot(at,day-26));}
    for(let day=1;day<=3;day++){const at=`2027-01-0${day}T03:30:00.000Z`;await setClock(at);job=await service('claim_blog_index_monitor');if(day<3)await finish(job,snapshot(at,6));}
    assert.equal(job.history.length,7);assert.equal(job.history[0].date,'2026-12-27');assert.equal(job.history.at(-1).date,'2027-01-02');
    assert.deepEqual(Object.keys(job.history[0]).sort(),['date','checkedAt','total','inspected','indexed','unavailable','discovered','unknown','liveIssues','complete'].sort());
    assert.equal(job.history[0].indexed,1);assert.equal(job.history[0].total,10);assert.equal(JSON.stringify(job.history).includes(owner.email),false);
  });

  await t.test('completion takes precedence over weekly, cancels unsent progress and stops collection while delivery drains',async()=>{
    await reset();const job=await service('claim_blog_index_monitor');assert.deepEqual(await finish(job,snapshot(initial,10)),{saved:true,reportsQueued:2,completed:true});
    assert.deepEqual((await db.query('select distinct kind from private.blog_index_monitor_reports')).rows,[{kind:'complete'}]);
    assert.equal(await service('claim_blog_index_monitor'),null);await setClock('2027-01-06T03:30:00.000Z');assert.equal(await service('claim_blog_index_monitor'),null);
    await enableMail();const mail=await service('claim_blog_index_monitor_report');assert.ok(mail);assert.ok(await service('prepare_blog_index_monitor_report',reportArgs(mail)));
    assert.equal(await service('begin_blog_index_monitor_report_send',reportArgs(mail)),true);assert.equal(await service('finish_blog_index_monitor_report',{...reportArgs(mail),p_outcome:'sent'}),true);

    await seedReports();await enableMail();const progress=await service('claim_blog_index_monitor_report');
    await setClock('2026-12-27T03:30:00.000Z');const completeJob=await service('claim_blog_index_monitor');assert.equal((await finish(completeJob,snapshot('2026-12-27T03:30:00.000Z',10))).completed,true);
    const weekly=(await db.query("select state,failure_code from private.blog_index_monitor_reports where kind='weekly'")).rows;
    assert.ok(weekly.every(r=>r.state==='cancelled'&&r.failure_code==='superseded_by_completion'));
    assert.equal(await service('begin_blog_index_monitor_report_send',reportArgs(progress)),false);
    assert.equal((await db.query("select count(*)::int n from private.blog_index_monitor_reports where kind='complete'")).rows[0].n,2);
  });

  await t.test('already sent, sending and unconfirmed weekly receipts are not rewritten by completion',async()=>{
    for(const state of ['sent','sending','unconfirmed']){
      await seedReports();await db.query('update private.blog_index_monitor_reports set state=$1',[state]);
      await setClock('2026-12-27T03:30:00.000Z');const job=await service('claim_blog_index_monitor');await finish(job,snapshot('2026-12-27T03:30:00.000Z',10));
      assert.ok((await db.query("select state from private.blog_index_monitor_reports where kind='weekly'")).rows.every(r=>r.state===state));
    }
  });

  await t.test('only current approved admins are recipients and revocation is checked again just before SMTP',async()=>{
    await reset();await db.query('delete from public.allowed_admins where email=$1',[staff.email]);const collect=await service('claim_blog_index_monitor');assert.equal((await finish(collect)).reportsQueued,1);
    const rows=await seedReports();assert.deepEqual(rows.map(r=>r.recipient_email).sort(),[owner.email,staff.email].sort());await enableMail();
    const jobs=[await service('claim_blog_index_monitor_report'),await service('claim_blog_index_monitor_report')];
    const prepared=await Promise.all(jobs.map(j=>service('prepare_blog_index_monitor_report',reportArgs(j))));
    assert.ok(prepared.every(p=>Object.keys(p).sort().join(',')==='content,recipientEmail'));
    const i=prepared.findIndex(p=>p.recipientEmail===staff.email);await db.query('delete from public.allowed_admins where email=$1',[staff.email]);
    assert.equal(await service('begin_blog_index_monitor_report_send',reportArgs(jobs[i])),false);assert.equal((await reportState(jobs[i].id)).state,'cancelled');
    assert.equal(await service('begin_blog_index_monitor_report_send',reportArgs(jobs[1-i])),true);
  });

  await t.test('mail pause preserves work and expired processing lease recovers without authorizing the old worker',async()=>{
    const id=await oneReport();await enableMail();const first=await service('claim_blog_index_monitor_report');
    await db.exec("update private.blog_index_monitor_settings set delivery_enabled=false;update private.blog_index_monitor_reports set lease_until='2026-12-26T03:29:59Z'");
    assert.equal(await service('claim_blog_index_monitor_report'),null);let row=await reportState(id);assert.equal(row.state,'pending');assert.equal(row.attempts,1);assert.equal(row.lease_token,null);
    await enableMail();const next=await service('claim_blog_index_monitor_report');assert.equal(next.id,id);assert.equal(next.attempt,2);assert.notEqual(next.leaseToken,first.leaseToken);
    assert.equal(await service('prepare_blog_index_monitor_report',reportArgs(first)),null);assert.equal(await service('begin_blog_index_monitor_report_send',reportArgs(first)),false);
    assert.equal(await service('finish_blog_index_monitor_report',{...reportArgs(first),p_outcome:'not_sent'}),false);
    await db.exec('update private.blog_index_monitor_settings set delivery_enabled=false');assert.equal(await service('begin_blog_index_monitor_report_send',reportArgs(next)),false);row=await reportState(id);assert.equal(row.state,'pending');assert.equal(row.failure_code,'delivery_paused');
  });

  await t.test('three unsent/expired claims are bounded; sent requires SMTP authorization; uncertain sends never retry',async()=>{
    for(const mode of ['lease_expired','not_sent']){
      const id=await oneReport();await enableMail();
      for(let n=1;n<=3;n++){
        const job=await service('claim_blog_index_monitor_report');assert.equal(job.attempt,n);
        assert.equal(await service('finish_blog_index_monitor_report',{...reportArgs(job),p_outcome:'sent'}),false);
        if(mode==='lease_expired')await db.exec("update private.blog_index_monitor_reports set lease_until='2026-12-26T03:29:59Z'");
        else {assert.equal(await service('begin_blog_index_monitor_report_send',reportArgs(job)),true);assert.equal(await service('finish_blog_index_monitor_report',{...reportArgs(job),p_outcome:'not_sent',p_failure_code:'transport_failure'}),true);await db.exec("update private.blog_index_monitor_reports set next_attempt_at='2026-12-26T03:29:59Z'");}
      }
      assert.equal(await service('claim_blog_index_monitor_report'),null);assert.equal((await reportState(id)).state,'failed');
    }
    for(const mode of ['explicit','expired']){
      const id=await oneReport();await enableMail();const job=await service('claim_blog_index_monitor_report');assert.equal(await service('begin_blog_index_monitor_report_send',reportArgs(job)),true);
      if(mode==='explicit')await service('finish_blog_index_monitor_report',{...reportArgs(job),p_outcome:'unconfirmed'});else await db.exec("update private.blog_index_monitor_reports set lease_until='2026-12-26T03:29:59Z'");
      assert.equal(await service('claim_blog_index_monitor_report'),null);assert.equal((await reportState(id)).state,'unconfirmed');
    }
  });

  await t.test('90-day cleanup removes bounded snapshots/outbox but permanent watermarks cannot reopen completion or weekly reports',async()=>{
    await reset();let job=await service('claim_blog_index_monitor');await finish(job,snapshot(initial,10));
    await setClock('2027-04-01T03:30:00.000Z');await db.exec('select private.prune_analytics_monitor()');
    assert.equal((await db.query('select count(*)::int n from private.blog_index_monitor_runs')).rows[0].n,0);
    assert.equal((await db.query('select count(*)::int n from private.blog_index_monitor_snapshots')).rows[0].n,0);
    assert.equal((await db.query('select count(*)::int n from private.blog_index_monitor_reports')).rows[0].n,0);
    await db.exec('update private.blog_index_monitor_settings set enabled=true');assert.equal(await service('claim_blog_index_monitor'),null);
    const saved=(await db.query('select last_weekly_date::text,completed_at from private.blog_index_monitor_settings')).rows[0];assert.equal(saved.last_weekly_date,'2026-12-26');assert.ok(saved.completed_at);
    await reset();job=await service('claim_blog_index_monitor');await finish(job);await db.exec("update private.blog_index_monitor_reports set created_at='2026-01-01Z';select private.prune_analytics_monitor()");
    await setClock('2026-12-27T03:30:00.000Z');job=await service('claim_blog_index_monitor');assert.equal(job.settings.weeklyReportDate,null);assert.equal((await finish(job,snapshot('2026-12-27T03:30:00.000Z'))).reportsQueued,0);
  });

  await t.test('the shared scheduler stays target-bound, preserves old Jan5 stop and wakes new collection/completion delivery independently',async()=>{
    await reset('2027-01-06T03:30:00.000Z');
    await db.exec(`create schema net;create schema vault;create schema cron;
      create table vault.decrypted_secrets(name text,decrypted_secret text);
      create table net.blog_requests(id bigint generated always as identity,url text,headers jsonb,body jsonb);
      create function net.http_post(url text,headers jsonb,body jsonb,timeout_milliseconds integer) returns bigint language sql as $$insert into net.blog_requests(url,headers,body)values(url,headers,body)returning id$$;
      create table cron.blog_jobs(name text primary key,schedule text,command text);
      create function cron.schedule(job_name text,cron_schedule text,cron_command text) returns bigint language plpgsql as $$begin insert into cron.blog_jobs values(job_name,cron_schedule,cron_command)on conflict(name)do update set schedule=excluded.schedule,command=excluded.command;return 1;end$$;`);
    const oldSql=await readFile(new URL('20261218191451_analytics_monitor.sql',directory),'utf8');await db.exec(oldSql.slice(oldSql.lastIndexOf('do $$begin')));
    assert.deepEqual((await db.query('select schedule,command from cron.blog_jobs order by name')).rows,[{schedule:'30 3,5,7 * * *',command:'select private.wake_analytics_monitor_worker();'},{schedule:'0 4 * * *',command:'select private.prune_analytics_monitor();'}]);
    await db.exec('update private.analytics_monitor_settings set enabled=true');assert.equal(await service('claim_analytics_monitor'),null);
    await db.query('insert into vault.decrypted_secrets values($1,$2),($3,$4)',['letsaimit_analytics_monitor_url','https://ktsrkjfysdqxangssrbf.supabase.co/functions/v1/analytics-monitor','letsaimit_analytics_monitor_secret','synthetic-blog-monitor-bearer-more-than-32']);
    const wakes=async()=>{await db.exec('select private.wake_analytics_monitor_worker()');return (await db.query('select count(*)::int n from net.blog_requests')).rows[0].n;};
    assert.equal(await wakes(),0,'UAT cannot use production Vault route');
    await db.query("update vault.decrypted_secrets set decrypted_secret=$1 where name='letsaimit_analytics_monitor_url'",['https://nlgfcmywgwibvmbsgkox.supabase.co/functions/v1/analytics-monitor']);
    assert.equal(await wakes(),1,'new lifecycle is due after old hard stop');
    let job=await service('claim_blog_index_monitor');await finish(job,snapshot('2027-01-06T03:30:00.000Z'));assert.equal(await wakes(),1,'daily success avoids Google/HTTP wake');
    await db.exec('update private.blog_index_monitor_settings set delivery_enabled=true');assert.equal(await wakes(),2,'weekly backlog drains independently');
    await db.exec("update private.blog_index_monitor_reports set state='sent';update private.blog_index_monitor_settings set target_origin='https://letsaimit.com'");
    await setClock('2027-01-07T03:30:00.000Z');assert.equal(await wakes(),2,'mismatched lifecycle targets cannot queue');
    await db.exec("update private.blog_index_monitor_settings set target_origin='https://uat.letsaimit.com'");job=await service('claim_blog_index_monitor');await finish(job,snapshot('2027-01-07T03:30:00.000Z',10));
    assert.equal(await wakes(),3,'completed collection still delivers completion');
    const request=(await db.query('select url,body from net.blog_requests order by id desc limit 1')).rows[0];assert.equal(request.url,'https://nlgfcmywgwibvmbsgkox.supabase.co/functions/v1/analytics-monitor');assert.deepEqual(request.body,{});
    assert.equal((await db.query('select count(*)::int n from public.registrations')).rows[0].n,0);
  });
});
