import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { buildMonitorReport, collectAnalytics } from '../supabase/functions/_shared/analytics-monitor.js';

const owner={id:randomUUID(),email:'analytics.owner@example.test'};
const staff={id:randomUUID(),email:'analytics.staff@example.test'};
const parent={id:randomUUID(),email:'analytics.parent@example.test'};
const initial='2026-12-26T04:00:00.000Z';
function period(start,end,through){
  const days=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000)+1;
  return {start,end,through,complete:through===end,coveredDays:through?days(start,through):0,expectedDays:days(start,end),clicks:1,impressions:10,ctr:0.1,position:8.9,zeroDays:0};
}
function snapshot(at=initial){
  const day=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(at));
  return {schemaVersion:1,observedAt:at,observationDate:day,
    gsc:{status:'ok',code:'ok',queryStart:'2026-12-04',queryEnd:'2026-12-25',timezone:'America/Los_Angeles',finalizedThrough:'2026-12-25',latestObservedDate:'2026-12-25',firstIncompleteDate:null,propertyLatestObservedDate:'2026-12-25',rows:[{date:'2026-12-04',clicks:1,impressions:10,position:8.9,final:true},{date:'2026-12-25',clicks:1,impressions:10,position:8.9,final:true}],baseline:period('2026-12-04','2026-12-17','2026-12-17'),observation:period('2026-12-19','2027-01-01','2026-12-25')},
    ga4:{status:'ok',code:'ok',queryStart:'2026-12-04',queryEnd:'2026-12-22',timezone:'Asia/Kolkata',lagPolicy:'conservative_48h_buffer',provisional:true,usersAreLowerBound:true,rows:[{date:'2026-12-22',source:'letsaimit',medium:'referral',campaign:'seo-attribution-check',sessions:1,users:1}],nonQaSessions:0,qaSessions:1,latestObservedDate:'2026-12-22'},issues:['ga4_lagged_provisional'],
    health:{status:'ok',code:'ok',basketballStatus:200,canonicalMatches:true,robotsAllowed:true,sitemapContains:true}};
}
const report=(value=snapshot(),day='2026-12-26',key=`weekly-${day}`,kind='weekly')=>({reportKey:key,reportDate:day,content:buildMonitorReport(value,{reportDate:day,origin:'https://uat.letsaimit.com',kind})});

test('cloud analytics database protects aggregate state, bounded retries, report delivery and scheduler authority',async t=>{
  const db=new PGlite();t.after(()=>db.close());
  await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin;
    create schema auth;create table auth.users(id uuid primary key,email text);
    create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
    create function auth.uid() returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
    grant usage on schema auth to anon,authenticated;grant execute on function auth.jwt(),auth.uid() to anon,authenticated;`);
  const directory=new URL('../supabase/migrations/',import.meta.url);
  const names=(await readdir(directory)).filter(n=>n.endsWith('.sql')).sort();
  // Exercise the exact migration chain, including its existing identity helpers.
  for(const name of names)await db.exec(await readFile(new URL(name,directory),'utf8'));
  for(const actor of [owner,staff,parent])await db.query('insert into auth.users values($1,$2)',[actor.id,actor.email]);
  await db.query('insert into public.allowed_admins(email,is_owner) values($1,true),($2,false)',[owner.email,staff.email]);
  async function as(role,actor,fn,provider='google'){
    await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify(actor?{sub:actor.id,email:actor.email,app_metadata:{provider},user_metadata:{provider:'google',is_owner:true}}:{})]);
    await db.exec(`set role ${role}`);
    try{return await fn();}finally{await db.exec('reset role');await db.query("select set_config('request.jwt.claims','{}',false)");}
  }
  async function call(name,args={}){
    const keys=Object.keys(args);
    return (await db.query(`select public.${name}(${keys.map((k,i)=>`${k}=>$${i+1}`).join(',')}) as value`,Object.values(args))).rows[0].value;
  }
  const service=(name,args={})=>as('service_role',null,()=>call(name,args));
  const setClock=at=>db.exec(`create or replace function private.analytics_monitor_now() returns timestamptz language sql volatile set search_path='' as $$select '${at}'::timestamptz$$;`);
  async function reset(){
    await setClock(initial);
    await db.exec('delete from private.analytics_monitor_reports;delete from private.analytics_monitor_runs;');
    await db.exec("update private.analytics_monitor_settings set enabled=true,delivery_enabled=false,target_origin='https://uat.letsaimit.com'");
    await db.query('insert into public.allowed_admins(email,is_owner)values($1,true),($2,false)on conflict(email)do update set is_owner=excluded.is_owner',[owner.email,staff.email]);
  }
  const finish=(job,value=snapshot(),reports=[])=>service('finish_analytics_monitor',{p_id:job.id,p_lease_token:job.leaseToken,p_snapshot:value,p_reports:reports});
  async function seedReport({all=false}={}){await reset();const job=await service('claim_analytics_monitor');assert.equal(await finish(job,snapshot(),[report()]),true);const id=(await db.query('select id from private.analytics_monitor_reports where recipient_email=$1',[owner.email])).rows[0].id;if(!all)await db.query('delete from private.analytics_monitor_reports where id<>$1',[id]);return id;}
  const enableMail=()=>db.exec('update private.analytics_monitor_settings set delivery_enabled=true');
  const state=async id=>(await db.query('select state,attempts,failure_code,sent_at from private.analytics_monitor_reports where id=$1',[id])).rows[0];

  await t.test('migration starts disabled; private tables/RLS and worker APIs reject all browser roles',async()=>{
    assert.deepEqual((await db.query('select enabled,delivery_enabled from private.analytics_monitor_settings')).rows[0],{enabled:false,delivery_enabled:false});
    assert.equal(await service('claim_analytics_monitor'),null);
    const tables=['analytics_monitor_settings','analytics_monitor_runs','analytics_monitor_snapshots','analytics_monitor_reports'];
    for(const table of tables){
      assert.equal((await db.query('select relrowsecurity as enabled from pg_class where oid=$1::regclass',[`private.${table}`])).rows[0].enabled,true);
      for(const role of ['anon','authenticated'])await as(role,owner,()=>assert.rejects(db.query(`select * from private.${table}`),{code:'42501'}));
    }
    for(const role of ['anon','authenticated'])await as(role,owner,async()=>{
      await assert.rejects(call('claim_analytics_monitor'),{code:'42501'});await assert.rejects(call('claim_analytics_monitor_report'),{code:'42501'});
      await assert.rejects(call('finish_analytics_monitor',{p_id:randomUUID(),p_lease_token:randomUUID()}),{code:'42501'});
    });
    assert.equal((await db.query("select has_function_privilege('authenticated','private.wake_analytics_monitor_worker()','execute') as allowed")).rows[0].allowed,false);
  });
  await t.test('daily lease is exclusive, valid completion is idempotent, and no customer rows are involved',async()=>{
    await reset();const a=await service('claim_analytics_monitor');assert.equal(a.attempt,1);assert.equal(a.logicalDate,'2026-12-26');assert.equal(a.settings.deliveryEnabled,false);
    assert.equal(await service('claim_analytics_monitor'),null);
    assert.equal(await service('finish_analytics_monitor',{p_id:a.id,p_lease_token:randomUUID(),p_snapshot:snapshot(),p_reports:[]}),false);
    assert.equal(await finish(a),true);assert.equal(await finish(a),false);assert.equal(await service('claim_analytics_monitor'),null);
    assert.equal((await db.query('select count(*)::int n from private.analytics_monitor_snapshots')).rows[0].n,1);
    assert.equal((await db.query('select count(*)::int n from public.registrations')).rows[0].n,0);
  });
  await t.test('partial provider evidence is retained and recovery is bounded to three daily attempts without duplicate reports',async()=>{
    await reset();const partial=snapshot();partial.ga4.status='unavailable';partial.ga4.code='provider_unavailable';partial.ga4.rows=[];partial.ga4.nonQaSessions=0;partial.ga4.qaSessions=0;partial.issues=['ga4_unavailable'];
    let job=await service('claim_analytics_monitor');
    for(let attempt=1;attempt<=3;attempt++){
      assert.equal(job.attempt,attempt);
      assert.equal(await service('finish_analytics_monitor',{p_id:job.id,p_lease_token:job.leaseToken,p_snapshot:partial,p_reports:[report(partial)],p_failure_code:'provider_unavailable'}),true);
      assert.equal(await service('claim_analytics_monitor'),null,'retry backoff applies');
      await db.query("update private.analytics_monitor_runs set next_attempt_at='2026-12-26T03:00Z'");
      job=await service('claim_analytics_monitor');
      if(attempt<3)assert.ok(job);else assert.equal(job,null);
    }
    assert.equal((await db.query('select count(*)::int n from private.analytics_monitor_snapshots')).rows[0].n,1);
    assert.equal((await db.query('select count(*)::int n from private.analytics_monitor_reports')).rows[0].n,2);
    assert.equal((await db.query('select content from private.analytics_monitor_snapshots')).rows[0].content.ga4.code,'provider_unavailable');
  });
  await t.test('expired collection leases cannot finish and are recovered within the same attempt budget',async()=>{
    await reset();const first=await service('claim_analytics_monitor');await db.query("update private.analytics_monitor_runs set lease_until='2026-12-26T03:59Z'");
    assert.equal(await finish(first),false);const retry=await service('claim_analytics_monitor');assert.equal(retry.id,first.id);assert.notEqual(retry.leaseToken,first.leaseToken);assert.equal(retry.attempt,2);
    assert.equal(await finish(first),false);assert.equal(await finish(retry),true);
  });
  await t.test('the real JS Reddit aggregate passes the forward SQL contract without changing QA separation or delivery gates',async()=>{
    await reset();
    const nativeRows=[['reddit','social','basketball-free-trial',2,2],['reddit.com','referral','(referral)',3,2],
      ['www.reddit.com','referral','(referral)',2,1],['reddit','social','seo-attribution-check',1,1]];
    const analytics={dimensionHeaders:['date','sessionSource','sessionMedium','sessionCampaignName'].map(name=>({name})),
      metricHeaders:['sessions','totalUsers'].map(name=>({name})),metadata:{timeZone:'Asia/Kolkata'},rowCount:nativeRows.length,
      rows:nativeRows.map(([source,medium,campaign,sessions,users])=>({dimensionValues:['20261222',source,medium,campaign].map(value=>({value})),metricValues:[sessions,users].map(value=>({value:String(value)}))}))};
    let reads=0;
    const value=await collectAnalytics({accessToken:'synthetic-reporting-token',now:initial,fetchFn:async url=>{
      reads++;
      return new Response(JSON.stringify(url.includes('analyticsdata.googleapis.com')?analytics:
        {rows:[{keys:['2026-12-24'],clicks:0,impressions:1,position:8}]}),{headers:{'Content-Type':'application/json'}});
    }});
    assert.equal(reads,3);assert.equal(value.ga4.nonQaSessions,7);assert.equal(value.ga4.qaSessions,1);
    assert.equal(value.ga4.rows.find(row=>row.source==='reddit'&&row.medium==='referral').sessions,5);
    const job=await service('claim_analytics_monitor');assert.equal(await finish(job,value),true);
    assert.deepEqual((await db.query('select content from private.analytics_monitor_snapshots')).rows[0].content,value);
    assert.equal((await db.query('select delivery_enabled from private.analytics_monitor_settings')).rows[0].delivery_enabled,false);
    assert.equal((await db.query('select count(*)::int n from private.analytics_monitor_reports')).rows[0].n,0);
    for(const mutation of [{source:'reddit.com.evil.test'},{source:'parent@example.invalid'},{rawReferrer:'https://www.reddit.com/r/private-thread/'}]){
      const invalid=structuredClone(value);Object.assign(invalid.ga4.rows[0],mutation);
      assert.equal((await db.query("select private.analytics_monitor_snapshot_valid($1::jsonb,'2026-12-26'::date) as valid",[JSON.stringify(invalid)])).rows[0].valid,false);
    }
  });
  await t.test('malformed or private payload fields fail closed with fixed errors and no stored partial rows',async()=>{
    await reset();const job=await service('claim_analytics_monitor');
    const mutants=[{...snapshot(),email:'private@example.invalid'},{...snapshot(),ga4:{...snapshot().ga4,rows:[{...snapshot().ga4.rows[0],source:'private@example.invalid'}]}},{...snapshot(),ga4:null},{...snapshot(),issues:['private@example.invalid']},{...snapshot(),gsc:{...snapshot().gsc,queryEnd:'2026-12-99'}},{...snapshot(),ga4:{...snapshot().ga4,rows:[{...snapshot().ga4.rows[0],source:null}]}}];
    for(const value of mutants)await assert.rejects(finish(job,value),error=>error.code==='22023'&&!String(error.message).includes('private@example.invalid'));
    await assert.rejects(finish(job,snapshot(),[{...report(),recipientEmail:'private@example.invalid'}]),{code:'22023'});
    await assert.rejects(service('finish_analytics_monitor',{p_id:job.id,p_lease_token:job.leaseToken,p_failure_code:'raw_provider_secret'}),error=>error.code==='22023'&&!String(error.message).includes('raw_provider_secret'));
    assert.equal((await db.query('select count(*)::int n from private.analytics_monitor_snapshots')).rows[0].n,0);
    assert.equal((await db.query('select count(*)::int n from private.analytics_monitor_reports')).rows[0].n,0);
  });
  await t.test('report schedule rejects fabricated recipients, early final reports and wrong weekly dates',async()=>{
    await reset();const job=await service('claim_analytics_monitor');
    await assert.rejects(finish(job,snapshot(),[report(snapshot(),'2026-12-25','weekly-2026-12-26')]),{code:'22023'});
    await assert.rejects(finish(job,snapshot(),[report(snapshot(),'2026-12-26','final-2027-01-01','final')]),{code:'22023'});
  });
  await t.test('stored reports require delivery enablement and current approved-admin membership before send',async()=>{
    const id=await seedReport();assert.equal(await service('claim_analytics_monitor_report'),null);await enableMail();
    const job=await service('claim_analytics_monitor_report');assert.equal(job.id,id);assert.equal((await service('prepare_analytics_monitor_report',{p_id:id,p_lease_token:job.leaseToken})).recipientEmail,owner.email);
    await db.query('update public.allowed_admins set is_owner=false where email=$1',[owner.email]);await db.query('delete from public.allowed_admins where email=$1',[owner.email]);
    assert.equal(await service('begin_analytics_monitor_report_send',{p_id:id,p_lease_token:job.leaseToken}),false);assert.equal((await state(id)).state,'cancelled');
    await db.query('insert into public.allowed_admins(email,is_owner)values($1,true),($2,false)on conflict(email)do update set is_owner=excluded.is_owner',[owner.email,staff.email]);
  });
  await t.test('weekly reports enqueue once per current approved admin, excluding parents and unrelated recipient lists',async()=>{
    await seedReport({all:true});
    const recipients=(await db.query('select recipient_email from private.analytics_monitor_reports order by recipient_email')).rows.map(r=>r.recipient_email);
    assert.deepEqual(recipients,[owner.email,staff.email].sort());
    await enableMail();const jobs=[await service('claim_analytics_monitor_report'),await service('claim_analytics_monitor_report')];
    assert.equal(new Set(jobs.map(j=>j.id)).size,2);assert.equal(await service('claim_analytics_monitor_report'),null);
    const prepared=await Promise.all(jobs.map(j=>service('prepare_analytics_monitor_report',{p_id:j.id,p_lease_token:j.leaseToken})));
    const staffIndex=prepared.findIndex(p=>p.recipientEmail===staff.email),ownerIndex=prepared.findIndex(p=>p.recipientEmail===owner.email);
    assert.ok(staffIndex>=0&&ownerIndex>=0,'approved staff is authorized without owner status');
    await db.query('delete from public.allowed_admins where email=$1',[staff.email]);
    assert.equal(await service('begin_analytics_monitor_report_send',{p_id:jobs[staffIndex].id,p_lease_token:jobs[staffIndex].leaseToken}),false);
    assert.equal(await service('begin_analytics_monitor_report_send',{p_id:jobs[ownerIndex].id,p_lease_token:jobs[ownerIndex].leaseToken}),true);
    assert.equal((await state(jobs[staffIndex].id)).state,'cancelled');
  });
  await t.test('pausing delivery between prepare and begin blocks send without losing report content',async()=>{
    const id=await seedReport();await enableMail();const job=await service('claim_analytics_monitor_report');await service('prepare_analytics_monitor_report',{p_id:id,p_lease_token:job.leaseToken});
    await db.exec('update private.analytics_monitor_settings set delivery_enabled=false');
    assert.equal(await service('begin_analytics_monitor_report_send',{p_id:id,p_lease_token:job.leaseToken}),false);assert.equal((await state(id)).state,'pending');
    assert.equal((await db.query('select content from private.analytics_monitor_reports where id=$1',[id])).rows[0].content.kind,'weekly');
  });
  await t.test('crash after claim but before SMTP authorization recovers with a fresh lease and blocks the old worker',async()=>{
    const id=await seedReport();await enableMail();const first=await service('claim_analytics_monitor_report');
    assert.equal((await state(id)).state,'processing');
    await db.query("update private.analytics_monitor_reports set lease_until='2026-12-26T03:59Z' where id=$1",[id]);
    const recovered=await service('claim_analytics_monitor_report');assert.equal(recovered.id,id);assert.equal(recovered.attempt,2);assert.notEqual(recovered.leaseToken,first.leaseToken);
    assert.equal(await service('prepare_analytics_monitor_report',{p_id:id,p_lease_token:first.leaseToken}),null);
    assert.equal(await service('begin_analytics_monitor_report_send',{p_id:id,p_lease_token:first.leaseToken}),false);
    assert.equal(await service('finish_analytics_monitor_report',{p_id:id,p_lease_token:first.leaseToken,p_outcome:'not_sent'}),false);
    assert.equal((await service('prepare_analytics_monitor_report',{p_id:id,p_lease_token:recovered.leaseToken})).recipientEmail,owner.email);
    assert.equal(await service('begin_analytics_monitor_report_send',{p_id:id,p_lease_token:recovered.leaseToken}),true);
    assert.equal(await service('finish_analytics_monitor_report',{p_id:id,p_lease_token:recovered.leaseToken,p_outcome:'sent'}),true);
    assert.equal((await state(id)).state,'sent');
  });
  await t.test('delivery pause retains expired pre-send work pending with no active lease',async()=>{
    const id=await seedReport();await enableMail();const first=await service('claim_analytics_monitor_report');
    await db.exec('update private.analytics_monitor_settings set delivery_enabled=false');
    await db.query("update private.analytics_monitor_reports set lease_until='2026-12-26T03:59Z' where id=$1",[id]);
    assert.equal(await service('claim_analytics_monitor_report'),null);
    const paused=(await db.query('select state,attempts,lease_token,lease_until from private.analytics_monitor_reports where id=$1',[id])).rows[0];
    assert.deepEqual(paused,{state:'pending',attempts:1,lease_token:null,lease_until:null});
    assert.equal(await service('begin_analytics_monitor_report_send',{p_id:id,p_lease_token:first.leaseToken}),false);
    await enableMail();const recovered=await service('claim_analytics_monitor_report');assert.equal(recovered.id,id);assert.equal(recovered.attempt,2);assert.notEqual(recovered.leaseToken,first.leaseToken);
  });
  await t.test('repeated pre-SMTP crashes stop after three claims as proven-unsent failure',async()=>{
    const id=await seedReport();await enableMail();let job=await service('claim_analytics_monitor_report');const leases=[];
    for(let attempt=1;attempt<=3;attempt++){
      assert.equal(job.attempt,attempt);leases.push(job.leaseToken);
      await db.query("update private.analytics_monitor_reports set lease_until='2026-12-26T03:59Z' where id=$1",[id]);
      job=await service('claim_analytics_monitor_report');
    }
    assert.equal(job,null);const row=await state(id);assert.equal(row.state,'failed');assert.equal(row.attempts,3);assert.equal(row.failure_code,'lease_expired');assert.equal(row.sent_at,null);
    for(const leaseToken of leases)assert.equal(await service('begin_analytics_monitor_report_send',{p_id:id,p_lease_token:leaseToken}),false);
    assert.equal(await service('claim_analytics_monitor_report'),null);
  });
  await t.test('unknown SMTP outcome and expired send leases are quarantined, never automatically resent',async()=>{
    for(const mode of ['unconfirmed','lease-expired']){
      const id=await seedReport();await enableMail();const job=await service('claim_analytics_monitor_report');assert.equal(await service('begin_analytics_monitor_report_send',{p_id:id,p_lease_token:job.leaseToken}),true);
      if(mode==='unconfirmed')assert.equal(await service('finish_analytics_monitor_report',{p_id:id,p_lease_token:job.leaseToken,p_outcome:'unconfirmed',p_failure_code:'delivery_unconfirmed'}),true);
      else await db.query("update private.analytics_monitor_reports set lease_until='2026-12-26T03:59Z' where id=$1",[id]);
      assert.equal(await service('claim_analytics_monitor_report'),null);assert.equal((await state(id)).state,'unconfirmed');
      assert.equal(await service('finish_analytics_monitor_report',{p_id:id,p_lease_token:job.leaseToken,p_outcome:'sent'}),false);
    }
  });
  await t.test('definite not-sent outcomes retry at most three times and successful delivery never repeats',async()=>{
    const id=await seedReport();await enableMail();
    for(let attempt=1;attempt<=3;attempt++){
      const job=await service('claim_analytics_monitor_report');assert.equal(job.attempt,attempt);assert.equal(await service('begin_analytics_monitor_report_send',{p_id:id,p_lease_token:job.leaseToken}),true);
      assert.equal(await service('finish_analytics_monitor_report',{p_id:id,p_lease_token:job.leaseToken,p_outcome:'not_sent',p_failure_code:'transport_failure'}),true);
      await db.query("update private.analytics_monitor_reports set next_attempt_at='2026-12-26T03:00Z'");
    }
    assert.equal((await state(id)).state,'failed');assert.equal(await service('claim_analytics_monitor_report'),null);
    const sentId=await seedReport();await enableMail();const sent=await service('claim_analytics_monitor_report');assert.equal(await service('finish_analytics_monitor_report',{p_id:sentId,p_lease_token:sent.leaseToken,p_outcome:'sent'}),false,'SMTP must have begun');
    await service('begin_analytics_monitor_report_send',{p_id:sentId,p_lease_token:sent.leaseToken});assert.equal(await service('finish_analytics_monitor_report',{p_id:sentId,p_lease_token:sent.leaseToken,p_outcome:'sent'}),true);assert.equal((await state(sentId)).state,'sent');assert.equal(await service('claim_analytics_monitor_report'),null);
  });
  await t.test('owner history checks current Google identity and excludes operational secrets and leases',async()=>{
    await seedReport();const history=await as('authenticated',owner,()=>call('list_analytics_monitor_reports'));assert.equal(history.length,1);assert.equal(history[0].reportKey,'weekly-2026-12-26');assert.equal(JSON.stringify(history).includes('leaseToken'),false);assert.equal(JSON.stringify(history).includes(owner.email),false);
    for(const actor of [staff,parent])await as('authenticated',actor,()=>assert.rejects(call('list_analytics_monitor_reports'),{code:'42501'}));
    await as('authenticated',owner,()=>assert.rejects(call('list_analytics_monitor_reports'),{code:'42501'}),'email');
    await db.query('update public.allowed_admins set is_owner=false where email=$1',[owner.email]);await as('authenticated',owner,()=>assert.rejects(call('list_analytics_monitor_reports'),{code:'42501'}));
  });
  await t.test('hard stop denies collection while finished collectors can still deliver queued reports',async()=>{
    const id=await seedReport();await db.exec('update private.analytics_monitor_settings set enabled=false,delivery_enabled=true');assert.equal(await service('claim_analytics_monitor'),null);assert.equal((await service('claim_analytics_monitor_report')).id,id);
    await reset();await setClock('2027-01-06T04:00:00.000Z');assert.equal(await service('claim_analytics_monitor'),null);
  });
  await t.test('scheduler uses dedicated target-bound secrets, bounded daily wakes and SQL-only 90-day retention',async()=>{
    await reset();await db.exec(`create schema net;create schema vault;create schema cron;
      create table vault.decrypted_secrets(name text,decrypted_secret text);
      create table net.monitor_requests(id bigint generated always as identity,url text,headers jsonb,body jsonb);
      create function net.http_post(url text,headers jsonb,body jsonb,timeout_milliseconds integer) returns bigint language sql as $$insert into net.monitor_requests(url,headers,body)values(url,headers,body)returning id$$;
      create table cron.monitor_jobs(name text primary key,schedule text,command text);
      create function cron.schedule(job_name text,cron_schedule text,cron_command text) returns bigint language plpgsql as $$begin insert into cron.monitor_jobs values(job_name,cron_schedule,cron_command)on conflict(name)do update set schedule=excluded.schedule,command=excluded.command;return 1;end$$;`);
    const sql=await readFile(new URL('20261218191451_analytics_monitor.sql',directory),'utf8');await db.exec(sql.slice(sql.lastIndexOf('do $$begin')));
    assert.equal((await db.query("select schedule from cron.monitor_jobs where name='letsaimit-analytics-monitor'")).rows[0].schedule,'30 3,5,7 * * *');
    await db.query('insert into vault.decrypted_secrets values($1,$2),($3,$4)',['letsaimit_analytics_monitor_url','https://ktsrkjfysdqxangssrbf.supabase.co/functions/v1/analytics-monitor','letsaimit_analytics_monitor_secret','synthetic-monitor-bearer-longer-than32']);
    await db.exec('select private.wake_analytics_monitor_worker()');assert.equal((await db.query('select count(*)::int n from net.monitor_requests')).rows[0].n,0,'UAT cannot call production');
    await db.query("update vault.decrypted_secrets set decrypted_secret=$1 where name='letsaimit_analytics_monitor_url'",['https://nlgfcmywgwibvmbsgkox.supabase.co/functions/v1/analytics-monitor']);
    await db.exec('select private.wake_analytics_monitor_worker()');assert.equal((await db.query('select count(*)::int n from net.monitor_requests')).rows[0].n,1);
    const job=await service('claim_analytics_monitor');await finish(job);await db.exec('select private.wake_analytics_monitor_worker()');assert.equal((await db.query('select count(*)::int n from net.monitor_requests')).rows[0].n,1,'successful daily collection skips provider wake');
    await setClock('2027-01-06T04:00:00.000Z');await db.exec('select private.wake_analytics_monitor_worker()');assert.equal((await db.query('select count(*)::int n from net.monitor_requests')).rows[0].n,1,'hard stop prevents external calls');
    await db.exec("update private.analytics_monitor_runs set created_at='2026-01-01T00:00Z';select private.prune_analytics_monitor()");assert.equal((await db.query('select count(*)::int n from private.analytics_monitor_runs')).rows[0].n,0);assert.equal((await db.query('select count(*)::int n from private.analytics_monitor_snapshots')).rows[0].n,0);
  });
});
