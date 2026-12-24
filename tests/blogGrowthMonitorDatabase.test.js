import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile,readdir} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';

const owner={id:randomUUID(),email:'growth.owner@example.test'},parent={id:randomUUID(),email:'growth.parent@example.test'},staff={id:randomUUID(),email:'growth.staff@example.test'};
const at='2026-12-26T03:30:00.000Z';
const paths=['balance-coordination-games-kids','running-stopping-games-for-kids','outdoor-fitness-games-kids-little-equipment','movement-games-siblings-different-ages','football-games-five-year-olds-at-home','catching-throwing-games-for-kids','watching-kids-sports-trial-parent-checklist','asking-coach-one-practice-goal','football-turn-taking-games-five-year-olds','checking-kids-football-coach-certificates'].map(id=>'/blogs/'+id+'/');
const blog={path:paths[0],consentVersion:'2026-12-23'};
const campaign={source:'whatsapp',medium:'social',campaign:'parent-onboarding',consentVersion:'2026-12-20'};
const content={subject:'LetsAimIt blog growth weekly report — 2026-12-26',text:'Saved request counts; phone-link taps are intent, not answered calls.',html:'<p>Saved request counts; phone-link taps are intent, not answered calls.</p>'};
function payload({kind='trial',context=blog,source,consent=true}={}){return {full_name:'Synthetic parent',email:'synthetic@example.test',phone:'+12025550123',metadata:{submissionId:randomUUID(),formType:kind,childName:kind==='enrol'?'Synthetic child':'',age:'9',community:'Synthetic community',sport:'Football',phoneCountry:'US',address:kind==='enrol'?'Synthetic address':'',note:'',guardianConsent:true,termsAccepted:kind==='enrol',consentVersion:'2026-11-09',termsVersion:kind==='enrol'?'2026-11-05':'',...(context===undefined?{}:{blogAttribution:context}),...(source?{acquisition:source}:{}),acquisitionConsent:consent}};}
function snapshot(instant=at){return {version:1,checkedAt:instant,retryAfterAt:null,
 gsc:{status:'ok',code:'ok',timezone:'America/Los_Angeles',queryStart:'2026-12-23',queryEnd:'2026-12-25',finalizedThrough:'2026-12-25',current:{start:'2026-12-23',end:'2026-12-25',days:3,pages:paths.map(path=>({path,clicks:1,impressions:10,ctr:0.1,position:8}))},previous:null},
 ga4:{status:'not_ready',code:'not_ready',queryStart:'2026-12-23',queryEnd:'2026-12-22',timezone:null,provisional:true,qaExcluded:true,current:null,previous:null},business:null};}
function indexSnapshot(instant=at,indexed=false){return {version:1,checkedAt:instant,retryAfterAt:null,pages:paths.map(path=>({path,inspectionCode:'ok',verdict:indexed?'PASS':'NEUTRAL',coverage:indexed?'indexed':'unknown',googleCanonical:indexed?'expected':'missing',userCanonical:indexed?'expected':'missing',lastCrawlTime:null,liveCode:'ok',httpStatus:200,canonicalMatches:true,indexingAllowed:true,robotsAllowed:true,sitemapContains:true,indexed}))};}

test('ongoing blog growth keeps consented attribution, native request truth and a single guarded weekly outbox',async t=>{
 const db=new PGlite();t.after(()=>db.close());
 await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin;create schema auth;create table auth.users(id uuid primary key,email text);
 create function auth.jwt()returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
 create function auth.uid()returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
 grant usage on schema auth to anon,authenticated;grant execute on function auth.jwt(),auth.uid()to anon,authenticated;`);
 const dir=new URL('../supabase/migrations/',import.meta.url),names=(await readdir(dir)).filter(x=>x.endsWith('.sql')).sort(),newIndex=names.findIndex(x=>x.endsWith('_blog_growth_monitor.sql'));
 assert.equal(newIndex,34);
 for(let i=0;i<newIndex;i++)await db.exec(await readFile(new URL(names[i],dir),'utf8'));
 for(const actor of [owner,parent,staff])await db.query('insert into auth.users values($1,$2)',[actor.id,actor.email]);
 await db.query('insert into public.allowed_admins(email,is_owner)values($1,true),($2,false)',[owner.email,staff.email]);
 async function as(role,actor,fn){await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify(actor?{sub:actor.id,email:actor.email,app_metadata:{provider:'google'}}:{})]);await db.exec(`set role ${role}`);try{return await fn();}finally{await db.exec('reset role');await db.query("select set_config('request.jwt.claims','{}',false)");}}
 const call=async(name,args={})=>(await db.query(`select public.${name}(${Object.keys(args).map((k,i)=>`${k}=>$${i+1}`).join(',')})v`,Object.values(args))).rows[0].v;
 const service=(name,args={})=>as('service_role',null,()=>call(name,args));
 const submit=value=>as('authenticated',parent,()=>call('submit_registration',{payload:value}));
 const row=async id=>(await db.query('select * from public.registrations where id=$1',[id])).rows[0];
 const legacy=payload(),legacyReceipt=await submit(legacy),legacyBefore=await row(legacyReceipt.id);
 await db.exec(await readFile(new URL(names[newIndex],dir),'utf8'));
 const setClock=async instant=>{for(const fn of ['analytics_monitor_now','blog_index_monitor_now','blog_growth_monitor_now'])await db.exec(`create or replace function private.${fn}()returns timestamptz language sql volatile set search_path=''as $$select '${instant}'::timestamptz$$;`);};
 const reset=async(instant=at)=>{await setClock(instant);await db.exec(`delete from private.blog_index_monitor_reports;delete from private.blog_growth_monitor_runs;delete from private.blog_index_monitor_runs;
 update private.blog_growth_monitor_settings set enabled=true,target_origin='https://uat.letsaimit.com',last_weekly_date=null;
 update private.blog_index_monitor_settings set enabled=true,delivery_enabled=false,target_origin='https://uat.letsaimit.com',last_weekly_date=null,completed_at=null;
 update private.analytics_monitor_settings set enabled=false,delivery_enabled=false,target_origin='https://uat.letsaimit.com';`);await db.query('insert into public.allowed_admins(email,is_owner)values($1,true),($2,false)on conflict(email)do update set is_owner=excluded.is_owner',[owner.email,staff.email]);};
 const finish=(job,value=snapshot(),extra={})=>service('finish_blog_growth_monitor',{p_id:job.id,p_lease_token:job.leaseToken,p_snapshot:value,p_weekly_content:content,...extra});
 await t.test('forward source leaves legacy labels/history unchanged, starts disabled and keeps tables and RPCs private',async()=>{
  assert.deepEqual(await row(legacyReceipt.id),legacyBefore);assert.equal((await submit(legacy)).duplicate,true);assert.equal((await row(legacyReceipt.id)).metadata.blogAttribution,undefined);
  assert.equal((await db.query('select enabled from private.blog_growth_monitor_settings')).rows[0].enabled,false);
  for(const table of ['settings','runs','snapshots']){const name='private.blog_growth_monitor_'+table;assert.equal((await db.query('select relrowsecurity from pg_class where oid=$1::regclass',[name])).rows[0].relrowsecurity,true);for(const role of ['anon','authenticated','service_role'])await as(role,owner,()=>assert.rejects(db.query('select * from '+name),{code:'42501'}));}
  for(const signature of ['claim_blog_growth_monitor()','finish_blog_growth_monitor(uuid,uuid,jsonb,jsonb,text)','get_blog_growth_enquiry_metrics(timestamptz,timestamptz)'])for(const role of ['anon','authenticated','service_role'])assert.equal((await db.query('select has_function_privilege($1,$2,$3)v',[role,'public.'+signature,'execute'])).rows[0].v,role==='service_role');
 });
 await t.test('independent blog-only opt-in and campaign+blog save exact finite data; malformed attribution never blocks a request',async()=>{
  for(const values of [{context:blog},{context:blog,source:campaign}]){const value=payload(values),saved=await submit(value),record=await row(saved.id);assert.deepEqual(record.metadata.blogAttribution,blog);assert.equal(record.metadata.acquisitionConsent,true);assert.deepEqual(record.metadata.acquisition,values.source);}
  for(const values of [{consent:false},{context:null},{context:{...blog,path:'/parent/'}},{context:{...blog,consentVersion:'old'}},{context:{...blog,email:'private@example.test'}},{context:{path:'x'.repeat(20000),consentVersion:'2026-12-23'}}]){const saved=await submit(payload(values));assert.equal((await row(saved.id)).metadata.blogAttribution,undefined);}
  const both=await submit(payload({context:{...blog,path:'/private/'},source:campaign}));assert.deepEqual((await row(both.id)).metadata.acquisition,campaign);
  const mine=await as('authenticated',parent,()=>db.query('select * from public.list_my_registrations()'));assert.doesNotMatch(JSON.stringify(mine.rows),/blogAttribution|acquisitionConsent|campaign/);
 });
 await t.test('retry after expiry/withdrawal or changed article preserves first-save labels and cannot relabel an older request',async()=>{
  const value=payload({source:campaign}),saved=await submit(value),before=await row(saved.id);
  const changed=structuredClone(value);changed.metadata.blogAttribution={...blog,path:paths[1]};changed.metadata.acquisitionConsent=false;delete changed.metadata.acquisition;
  assert.equal((await submit(changed)).duplicate,true);assert.deepEqual(await row(saved.id),before);
  const old=payload({consent:false}),oldSaved=await submit(old),oldBefore=await row(oldSaved.id);old.metadata.acquisitionConsent=true;old.metadata.blogAttribution=blog;assert.equal((await submit(old)).duplicate,true);assert.deepEqual(await row(oldSaved.id),oldBefore);
 });
 await t.test('the real conflict-race branch preserves a winning blog context or an unlabelled winner',async()=>{
  const original=(await db.query("select prosrc from pg_proc where oid='private.normalized_registration(jsonb)'::regprocedure")).rows[0].prosrc;
  const injection=`begin
   if current_setting('letsaimit.test_blog_race',true)='armed' then
    perform set_config('letsaimit.test_blog_race','inserting',true);
    normalized:=private.registration_fields_without_billing(payload);
    normalized:=jsonb_set(normalized,'{metadata}',((normalized->'metadata')-array['acquisition','acquisitionConsent','blogAttribution'])||current_setting('letsaimit.test_blog_winner')::jsonb);
    insert into public.registrations(full_name,email,phone,metadata)values(normalized->>'full_name',normalized->>'email',normalized->>'phone',normalized->'metadata');
   end if;`;
  for(const winner of [{acquisitionConsent:true,blogAttribution:{...blog,path:paths[1]},acquisition:campaign},{}]){
   await db.exec('begin');try{
    await db.exec(`create or replace function private.normalized_registration(payload jsonb)returns jsonb language plpgsql volatile security definer set search_path=''as $race$${original.replace(/\bbegin\b/i,injection)}$race$;`);
    await db.query("select set_config('letsaimit.test_blog_winner',$1,true),set_config('letsaimit.test_blog_race','armed',true)",[JSON.stringify(winner)]);
    const value=payload({source:campaign}),saved=await submit(value),record=await row(saved.id);assert.equal(saved.duplicate,true);assert.deepEqual(record.metadata.blogAttribution,winner.blogAttribution);assert.deepEqual(record.metadata.acquisition,winner.acquisition);
    assert.equal((await db.query('select count(*)::int n from public.registrations where submission_id=$1',[value.metadata.submissionId])).rows[0].n,1);
    assert.equal((await db.query('select count(*)::int n from private.notification_activity where registration_id=$1',[saved.id])).rows[0].n,1);
   }finally{await db.exec('rollback');}
  }
  assert.equal((await db.query("select prosrc from pg_proc where oid='private.normalized_registration(jsonb)'::regprocedure")).rows[0].prosrc,original);
 });
 await t.test('aggregate counts distinct saved requests and review events, separates unattributed/known QA and exports no identities',async()=>{
  await reset();
  const rows=[];
  for(const options of [{},{kind:'enrol'},{source:{...campaign,campaign:'seo-attribution-check'}},{consent:false},{context:{...blog,path:paths[1]}}]){const value=payload(options),saved=await submit(value);assert.equal((await submit(value)).duplicate,true);rows.push(saved.id);}
  await db.exec('alter table public.registrations disable trigger guard_registration;alter table public.registrations disable trigger record_registration_review_activity;alter table public.registrations disable trigger start_approved_billing;');
  try{
   // Earlier consent/idempotency fixtures use real insertion time. Keep them
   // outside this explicit event window even when the host date is 24 December.
   await db.query("update public.registrations set created='2026-12-23T03:30Z'where not(id=any($1::uuid[]))",[rows]);
   await db.query("update public.registrations set created='2026-12-24T03:30Z'where id=any($1::uuid[])",[rows]);
   await db.query("update public.registrations set review_decision='accepted',reviewed_at='2026-12-25T03:30Z',reviewed_by=$1 where id=any($2::uuid[])",[owner.email,rows.slice(0,3)]);
  }finally{await db.exec('alter table public.registrations enable trigger guard_registration;alter table public.registrations enable trigger record_registration_review_activity;alter table public.registrations enable trigger start_approved_billing;');}
  const value=await service('get_blog_growth_enquiry_metrics',{p_begin:'2026-12-24T00:00:00Z',p_end:'2026-12-25T12:00:00Z'});
  assert.equal(value.status,'ok');assert.equal(value.rows.length,10);assert.deepEqual(value.rows[0],{path:paths[0],savedTrialRequests:1,savedEnrolRequests:1,acceptedTrials:1,acceptedEnrolments:1,knownQaExcluded:1});assert.equal(value.rows[1].savedTrialRequests,1);assert.equal(value.unattributed.savedTrialRequests,1);assert.equal(value.knownQaExcluded,1);
  assert.doesNotMatch(JSON.stringify(value),/Synthetic|synthetic@example|growth.owner|childName|phone|submissionId/);
  const later=await service('get_blog_growth_enquiry_metrics',{p_begin:'2026-12-25T00:00:00Z',p_end:'2026-12-25T12:00:00Z'});assert.equal(later.rows[0].savedTrialRequests,0);assert.equal(later.rows[0].acceptedTrials,1,'review time is separate from submit time');
  await assert.rejects(service('get_blog_growth_enquiry_metrics',{p_begin:'2026-12-01',p_end:'2026-12-25'}),{code:'22023'});
  await assert.rejects(service('get_blog_growth_enquiry_metrics',{p_begin:'2026-12-24',p_end:'2027-01-01'}),{code:'22023'});
 });
 await t.test('daily growth is exclusive/idempotent, validates exact bounded DTO and captures optional native aggregate',async()=>{
  await reset();let job=await service('claim_blog_growth_monitor');assert.equal(job.settings.weeklyReportDate,'2026-12-26');assert.equal(job.indexing,null);assert.equal(await service('claim_blog_growth_monitor'),null);
  assert.deepEqual(await finish({...job,leaseToken:randomUUID()}),{saved:false,reportsQueued:0});
  const invalid=[];let s=snapshot();s.gsc.current.pages[0].path='/parent/';invalid.push(s);s=snapshot();s.business={email:'private@example.test'};invalid.push(s);s=snapshot();s.gsc.current.pages[0].ctr=2;invalid.push(s);s=snapshot();s.ga4.provisional=false;invalid.push(s);s=snapshot();s.gsc.status='unavailable';invalid.push(s);s=snapshot();s.checkedAt='2026-12-25T03:30:00.000Z';invalid.push(s);s=snapshot();s.retryAfterAt='2026-12-29T03:30:00.000Z';invalid.push(s);
  for(const x of invalid)await assert.rejects(finish(job,x),e=>e.code==='22023'&&!String(e.message).includes('private@example.test'));
  s=snapshot();s.ga4={...s.ga4,status:'ok',code:'ok',queryEnd:'2026-12-25',timezone:'UTC',current:{start:'2026-12-23',end:'2026-12-25',days:3,pages:paths.map(path=>({path,pageViews:10,enrolClicks:1,callClicks:2,whatsappClicks:1,trialClicks:1,leadSaved:0}))}};s.business=await service('get_blog_growth_enquiry_metrics',{p_begin:'2026-12-23T00:00:00Z',p_end:'2026-12-26T03:30:00Z'});
  assert.deepEqual(await finish(job,s),{saved:true,reportsQueued:2});assert.equal(await service('claim_blog_growth_monitor'),null);assert.deepEqual(await finish(job,s),{saved:false,reportsQueued:0});
  const report=(await db.query('select source_run_id,growth_run_id,kind from private.blog_index_monitor_reports limit 1')).rows[0];assert.equal(report.source_run_id,null);assert.equal(report.growth_run_id,job.id);assert.equal(report.kind,'weekly');
 });
 await t.test('shared weekly owner suppresses old index weekly while index completion does not cancel growth reports',async()=>{
  await reset();const growth=await service('claim_blog_growth_monitor');await finish(growth);
  const index=await service('claim_blog_index_monitor');
  const saved=await service('finish_blog_index_monitor',{p_id:index.id,p_lease_token:index.leaseToken,p_snapshot:indexSnapshot(),p_weekly_content:content,p_completion_content:content});
  assert.equal(saved.reportsQueued,0);assert.equal((await db.query('select count(*)::int n from private.blog_index_monitor_reports')).rows[0].n,2);
  await setClock('2026-12-27T03:30:00.000Z');const complete=await service('claim_blog_index_monitor');await service('finish_blog_index_monitor',{p_id:complete.id,p_lease_token:complete.leaseToken,p_snapshot:indexSnapshot('2026-12-27T03:30:00.000Z',true),p_weekly_content:content,p_completion_content:content});
  assert.ok((await db.query("select state from private.blog_index_monitor_reports where growth_run_id is not null")).rows.every(r=>r.state==='pending'));
  assert.equal((await db.query('select enabled from private.blog_index_monitor_settings')).rows[0].enabled,false);const ongoing=await service('claim_blog_growth_monitor');assert.ok(ongoing);assert.equal(ongoing.indexing.summary.complete,true);await finish(ongoing,snapshot('2026-12-27T03:30:00.000Z'));
  await setClock('2027-01-09T03:30:00.000Z');const later=await service('claim_blog_growth_monitor');assert.equal(later.settings.weeklyReportDate,'2027-01-09');assert.equal((await finish(later,snapshot('2027-01-09T03:30:00.000Z'))).reportsQueued,2);assert.equal(await service('claim_analytics_monitor'),null);
 });
 await t.test('only proven-unsent pending or completion-cancelled index weekly content upgrades; authorized/uncertain receipts stay unchanged',async()=>{
  for(const state of ['pending','cancelled','cancelled_revoked','processing','sending','sent','unconfirmed']){
   await reset();await db.exec('update private.blog_growth_monitor_settings set enabled=false');
   const index=await service('claim_blog_index_monitor');await service('finish_blog_index_monitor',{p_id:index.id,p_lease_token:index.leaseToken,p_snapshot:indexSnapshot(),p_weekly_content:content,p_completion_content:content});
   await db.query('update private.blog_index_monitor_reports set state=$1,attempts=$2,failure_code=$3',[state.startsWith('cancelled')?'cancelled':state,state==='pending'?0:1,state==='cancelled'?'superseded_by_completion':state==='cancelled_revoked'?'recipient_revoked':'']);
   const before=(await db.query('select id,source_run_id,growth_run_id,content,state from private.blog_index_monitor_reports order by id')).rows;
   await db.exec('update private.blog_growth_monitor_settings set enabled=true');const growth=await service('claim_blog_growth_monitor');const result=await finish(growth,snapshot(),{p_weekly_content:{...content,text:'Fresh combined growth report'}});
   const after=(await db.query('select id,source_run_id,growth_run_id,content,state from private.blog_index_monitor_reports order by id')).rows;
   if(state==='pending'||state==='cancelled'){assert.equal(result.reportsQueued,2);assert.ok(after.every(r=>r.source_run_id===null&&r.growth_run_id===growth.id&&r.content.text==='Fresh combined growth report'&&r.state==='pending'));}
   else{assert.equal(result.reportsQueued,0);assert.deepEqual(after,before);}
  }
 });
 await t.test('partial failure survives and recovery respects Retry-After across midnight with a three-attempt cap',async()=>{
  const late='2026-12-26T18:25:00.000Z';await reset(late);let job=await service('claim_blog_growth_monitor');const s=snapshot(late);s.gsc={...s.gsc,status:'unavailable',code:'provider_throttled',finalizedThrough:null,current:null,previous:null};s.retryAfterAt='2026-12-26T19:25:00.000Z';await finish(job,s,{p_failure_code:'provider_throttled'});
  await setClock('2026-12-26T18:40:00.000Z');assert.equal(await service('claim_blog_growth_monitor'),null);
  for(const [time,n]of[['2026-12-26T19:25:00.000Z',1],['2026-12-26T19:40:00.000Z',2],['2026-12-26T19:55:00.000Z',3]]){await setClock(time);job=await service('claim_blog_growth_monitor');assert.equal(job.attempt,n);await finish(job,null,{p_failure_code:'google_auth_unavailable'});}
  await setClock('2026-12-26T20:10:00.000Z');assert.equal(await service('claim_blog_growth_monitor'),null);
 });
 await t.test('stale collection leases cannot finish; catch-up uses latest Saturday and never creates duplicate weekly rows',async()=>{
  await reset();let old=await service('claim_blog_growth_monitor');await db.exec("update private.blog_growth_monitor_runs set lease_until='2026-12-26T03:29Z'");let next=await service('claim_blog_growth_monitor');assert.equal(next.id,old.id);assert.notEqual(next.leaseToken,old.leaseToken);assert.equal(next.attempt,2);assert.equal((await finish(old)).saved,false);await finish(next);
  await setClock('2027-01-18T03:30:00.000Z');next=await service('claim_blog_growth_monitor');assert.equal(next.settings.weeklyReportDate,'2027-01-16');await finish(next,snapshot('2027-01-18T03:30:00.000Z'));
  assert.deepEqual((await db.query('select distinct report_key from private.blog_index_monitor_reports order by report_key')).rows.map(r=>r.report_key),['weekly-2026-12-26','weekly-2027-01-16']);
 });
 await t.test('existing shared delivery gate and current-admin recheck guard new growth messages',async()=>{
  await reset();const job=await service('claim_blog_growth_monitor');await finish(job);assert.equal(await service('claim_blog_index_monitor_report'),null);await db.exec('update private.blog_index_monitor_settings set delivery_enabled=true');
  const mails=[await service('claim_blog_index_monitor_report'),await service('claim_blog_index_monitor_report')];const ready=await Promise.all(mails.map(m=>service('prepare_blog_index_monitor_report',{p_id:m.id,p_lease_token:m.leaseToken})));const i=ready.findIndex(r=>r.recipientEmail===staff.email);assert.ok(i>=0);await db.query('delete from public.allowed_admins where email=$1',[staff.email]);assert.equal(await service('begin_blog_index_monitor_report_send',{p_id:mails[i].id,p_lease_token:mails[i].leaseToken}),false);assert.equal(await service('begin_blog_index_monitor_report_send',{p_id:mails[1-i].id,p_lease_token:mails[1-i].leaseToken}),true);
  await service('finish_blog_index_monitor_report',{p_id:mails[1-i].id,p_lease_token:mails[1-i].leaseToken,p_outcome:'unconfirmed'});assert.equal(await service('claim_blog_index_monitor_report'),null);
 });
 await t.test('shared wake preserves target routing and old hard stop while ongoing growth and retention survive index completion',async()=>{
  await reset('2027-01-06T03:30:00.000Z');await db.exec(`update private.blog_index_monitor_settings set enabled=false,completed_at='2026-12-27T03:30Z';
  create schema net;create schema vault;create table vault.decrypted_secrets(name text,decrypted_secret text);create table net.growth_requests(id bigint generated always as identity,url text,headers jsonb,body jsonb);
  create function net.http_post(url text,headers jsonb,body jsonb,timeout_milliseconds integer)returns bigint language sql as $$insert into net.growth_requests(url,headers,body)values(url,headers,body)returning id$$;`);
  await db.query('insert into vault.decrypted_secrets values($1,$2),($3,$4)',['letsaimit_analytics_monitor_url','https://nlgfcmywgwibvmbsgkox.supabase.co/functions/v1/analytics-monitor','letsaimit_analytics_monitor_secret','synthetic-growth-monitor-bearer-over32']);
  const wake=async()=>{await db.exec('select private.wake_analytics_monitor_worker()');return(await db.query('select count(*)::int n from net.growth_requests')).rows[0].n;};assert.equal(await wake(),1);
  const job=await service('claim_blog_growth_monitor');await finish(job,snapshot('2027-01-06T03:30:00.000Z'));assert.equal(await wake(),1);
  await db.exec("update private.blog_growth_monitor_settings set target_origin='https://letsaimit.com'");await setClock('2027-01-07T03:30:00.000Z');assert.equal(await wake(),1);
  await db.exec("update private.blog_growth_monitor_settings set target_origin='https://uat.letsaimit.com'");await setClock('2027-04-09T03:30:00.000Z');await db.exec('select private.prune_analytics_monitor()');assert.equal((await db.query('select count(*)::int n from private.blog_growth_monitor_runs')).rows[0].n,0);assert.equal((await db.query('select count(*)::int n from private.blog_growth_monitor_snapshots')).rows[0].n,0);assert.equal((await db.query('select last_weekly_date::text from private.blog_growth_monitor_settings')).rows[0].last_weekly_date,'2027-01-02');assert.ok(await service('claim_blog_growth_monitor'));
 });
});
