import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { collectBlogGrowth, buildBlogGrowthReport } from '../supabase/functions/_shared/blog-growth-monitor.js';

const at='2026-12-26T03:30:00.000Z', begin='2026-12-23T00:00:00.000Z', end=at;
const owner={id:randomUUID(),email:'four.owner@example.test'},parent={id:randomUUID(),email:'four.parent@example.test'};
const newPaths=['how-to-learn-basketball-for-beginners-and-kids-bangalore','choosing-basketball-coaching-bengaluru','football-coaching-by-age-5-to-14-bangalore','kids-fitness-programmes-bangalore'].map(x=>'/blogs/'+x+'/');
const counters=['savedTrialRequests','savedEnrolRequests','acceptedTrials','acceptedEnrolments','knownQaExcluded'];
const content={subject:'LetsAimIt blog growth weekly report — 2026-12-26',text:'Native saved enquiries and first verified monthly payments; call taps are intent.',html:'<p>Native saved enquiries and first verified monthly payments; call taps are intent.</p>'};
const labels=(path,version='2026-12-24')=>({path,consentVersion:version});
function payload(path,version='2026-12-24',consent=true){return {full_name:'Synthetic four-guide parent',email:'four.synthetic@example.test',phone:'+12025550123',metadata:{submissionId:randomUUID(),formType:'trial',childName:'',age:'9',community:'Synthetic community',sport:'Basketball',phoneCountry:'US',address:'',note:'',guardianConsent:true,termsAccepted:false,consentVersion:'2026-11-09',termsVersion:'',acquisitionConsent:consent,blogAttribution:labels(path,version)}};}
function providerPeriod(paths,version=1,start='2026-12-23',through='2026-12-25',kind='gsc'){
 return {start,end:through,days:1+(Date.parse(through)-Date.parse(start))/86400000,pages:paths.map((path,index)=>({path,...(kind==='gsc'?{clicks:0,impressions:0,ctr:null,position:null}:{pageViews:0,enrolClicks:0,callClicks:0,whatsappClicks:0,trialClicks:0,leadSaved:0}),...(version===2?{coverageStart:through<(index<10?'2026-12-23':'2026-12-24')?null:[start,index<10?'2026-12-23':'2026-12-24'].sort().at(-1)}:{})}))};
}
function snapshot(paths,{version=1,business=null,instant=at,start='2026-12-23',through='2026-12-25'}={}){return {version,checkedAt:instant,retryAfterAt:null,
 gsc:{status:'ok',code:'ok',timezone:'America/Los_Angeles',queryStart:start,queryEnd:through,finalizedThrough:through,current:providerPeriod(paths,version,start,through),previous:null},
 ga4:{status:'not_ready',code:'not_ready',queryStart:'2026-12-23',queryEnd:'2026-12-22',timezone:null,provisional:true,qaExcluded:true,current:null,previous:null},business};}

test('four-guide growth forward upgrade preserves historical truth and validates separate fourteen-guide coverage',async t=>{
 const db=new PGlite();t.after(()=>db.close());
 await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin;create schema auth;create table auth.users(id uuid primary key,email text);
 create function auth.jwt()returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
 create function auth.uid()returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
 grant usage on schema auth to anon,authenticated;grant execute on function auth.jwt(),auth.uid()to anon,authenticated;`);
 const dir=new URL('../supabase/migrations/',import.meta.url),files=(await readdir(dir)).filter(x=>x.endsWith('.sql')).sort(),index=files.findIndex(x=>x.endsWith('_four_guide_growth_cohort.sql'));assert.equal(index,36);
 for(const file of files.slice(0,index))await db.exec(await readFile(new URL(file,dir),'utf8'));
 for(const actor of [owner,parent])await db.query('insert into auth.users values($1,$2)',[actor.id,actor.email]);
 await db.query('insert into public.allowed_admins(email,is_owner)values($1,true)',[owner.email]);
 let transaction=false;
 async function as(role,actor,fn){if(transaction)await db.exec('savepoint actor_scope');await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify(actor?{sub:actor.id,email:actor.email,app_metadata:{provider:'google'}}:{})]);await db.exec(`set role ${role}`);try{return await fn();}catch(e){if(transaction)await db.exec('rollback to savepoint actor_scope');throw e;}finally{await db.exec('reset role');await db.query("select set_config('request.jwt.claims','{}',false)");if(transaction)await db.exec('release savepoint actor_scope');}}
 const call=async(name,args=[])=>(await db.query(`select public.${name}(${args.map((_,i)=>'$'+(i+1)).join(',')})v`,args)).rows[0].v;
 const service=(name,args=[])=>as('service_role',null,()=>call(name,args));
 const submit=value=>as('authenticated',parent,()=>call('submit_registration',[value]));
 const row=async id=>(await db.query('select * from public.registrations where id=$1',[id])).rows[0];
 const clock=async instant=>{for(const fn of ['analytics_monitor_now','blog_index_monitor_now','blog_growth_monitor_now'])await db.exec(`create or replace function private.${fn}()returns timestamptz language sql volatile set search_path=''as $$select '${instant}'::timestamptz$$;`);};
 await clock(at);
 const legacyPaths=(await db.query('select private.blog_growth_monitor_paths()v')).rows[0].v;
 const oldPayload=payload(legacyPaths[0],'2026-12-23'),oldSaved=await submit(oldPayload);
 const unsharedPayload=payload(newPaths[0]),unsharedSaved=await submit(unsharedPayload);
 const beforeRows=await db.query('select * from public.registrations order by id');
 const settings=async()=>(await db.query("select (select to_jsonb(s)from private.blog_growth_monitor_settings s)growth,(select to_jsonb(s)from private.blog_index_monitor_settings s)indexing,(select to_jsonb(s)from private.analytics_monitor_settings s)analytics")).rows[0];
 const beforeSettings=await settings();
 const legacyBusiness=await service('get_blog_growth_enquiry_metrics',[begin,end]);
 const legacySnapshot=snapshot(legacyPaths,{business:legacyBusiness});
 const legacyRun=(await db.query("insert into private.blog_growth_monitor_runs(logical_date,target_origin,state,completed_at)values('2026-12-26','https://uat.letsaimit.com','succeeded',$1)returning id",[at])).rows[0].id;
 await db.query("insert into private.blog_growth_monitor_snapshots(run_id,logical_date,content)values($1,'2026-12-26',$2)",[legacyRun,legacySnapshot]);
 for(const [email,state]of [[owner.email,'pending'],['four.sent@example.test','sent'],['four.uncertain@example.test','unconfirmed']])await db.query("insert into private.blog_index_monitor_reports(report_key,kind,report_date,target_origin,content,recipient_email,state)values('complete-2026-12-23-blogs','complete','2026-12-26','https://uat.letsaimit.com',$1,$2,$3)",[content,email,state]);
 const beforeSnapshots=(await db.query('select * from private.blog_growth_monitor_snapshots')).rows;
 const beforeReports=(await db.query('select * from private.blog_index_monitor_reports order by report_key,recipient_email')).rows;
 const indexSource=(await db.query("select prosrc from pg_proc where oid='private.blog_index_monitor_snapshot_valid(jsonb,date)'::regprocedure")).rows[0].prosrc;
 await db.exec(await readFile(new URL(files[index],dir),'utf8'));
 const allPaths=(await db.query('select private.blog_growth_monitor_paths()v')).rows[0].v;
 const valid=async v=>(await db.query('select private.blog_growth_monitor_snapshot_valid($1,$2::date)v',[v,v.checkedAt.slice(0,10)])).rows[0].v;
 const validBusiness=async(v,time=at)=>(await db.query('select private.blog_growth_monitor_business_valid($1,$2::timestamptz)v',[v,time])).rows[0].v;
 const metrics=(from=begin,to=end)=>service('get_blog_growth_enquiry_metrics',[from,to]);
 const caseTest=(name,fn)=>t.test(name,async()=>{await db.exec('begin');transaction=true;try{await fn();}finally{await db.exec('rollback');transaction=false;}});
 const setCreated=async(id,instant)=>{await db.exec('alter table public.registrations disable trigger user');try{await db.query('update public.registrations set created=$2 where id=$1',[id,instant]);}finally{await db.exec('alter table public.registrations enable trigger user');}};
 await caseTest('migration changes functions only; historical labels, receipts, settings, indexing cohort and snapshots are preserved',async()=>{
  assert.deepEqual(allPaths,[...legacyPaths,...newPaths]);assert.deepEqual(await settings(),beforeSettings);
  assert.deepEqual((await db.query('select * from public.registrations order by id')).rows,beforeRows.rows);
  assert.deepEqual((await db.query('select * from private.blog_growth_monitor_snapshots')).rows,beforeSnapshots);
  assert.deepEqual((await db.query('select * from private.blog_index_monitor_reports order by report_key,recipient_email')).rows,beforeReports);
  assert.equal((await db.query("select prosrc from pg_proc where oid='private.blog_index_monitor_snapshot_valid(jsonb,date)'::regprocedure")).rows[0].prosrc,indexSource);
  assert.equal(await valid(legacySnapshot),true);assert.equal(await validBusiness(legacyBusiness),true);
  const noOps=structuredClone(legacySnapshot);delete noOps.business.operations;assert.equal(await valid(noOps),true);
  assert.equal((await submit(oldPayload)).duplicate,true);assert.deepEqual(await row(oldSaved.id),beforeRows.rows.find(x=>x.id===oldSaved.id));
  assert.equal((await submit(unsharedPayload)).duplicate,true);assert.equal((await row(unsharedSaved.id)).metadata.blogAttribution,undefined,'new supported path cannot relabel a first save');
 });
 await caseTest('exact path/consent pairs require affirmative source permission; malformed optional inputs never block a genuine request',async()=>{
  for(const path of newPaths){const saved=await submit(payload(path));assert.deepEqual((await row(saved.id)).metadata.blogAttribution,labels(path));}
  const old=await submit(payload(legacyPaths[1],'2026-12-23'));assert.deepEqual((await row(old.id)).metadata.blogAttribution,labels(legacyPaths[1],'2026-12-23'));
  for(const [path,version,consent]of [[newPaths[0],'2026-12-23',true],[legacyPaths[0],'2026-12-24',true],[newPaths[0],'2026-12-24',false],['/parent/','2026-12-24',true]]){const saved=await submit(payload(path,version,consent));assert.equal((await row(saved.id)).metadata.blogAttribution,undefined);}
  const malformed=payload(newPaths[0]);malformed.metadata.blogAttribution.email='private@example.test';assert.equal((await row((await submit(malformed)).id)).metadata.blogAttribution,undefined);
  const saved=await submit(payload(newPaths[0])),changed=payload(newPaths[1]);changed.metadata.submissionId=(await row(saved.id)).submission_id;changed.metadata.acquisitionConsent=false;assert.equal((await submit(changed)).duplicate,true);assert.deepEqual((await row(saved.id)).metadata.blogAttribution,labels(newPaths[0]));
 });
 await caseTest('four new saved-request buckets and current operations are real counts without retrospective attribution or raw identities',async()=>{
  for(const path of newPaths){const saved=await submit(payload(path));await setCreated(saved.id,'2026-12-24T03:30:00Z');}
  const qa=payload(newPaths[0]);qa.metadata.acquisition={source:'letsaimit',medium:'referral',campaign:'seo-attribution-check',consentVersion:'2026-12-20'};await setCreated((await submit(qa)).id,'2026-12-24T03:30Z');
  const prior=await submit(payload(newPaths[1]));await setCreated(prior.id,'2026-12-23T03:30Z');
  const value=await metrics();assert.equal(value.rows.length,14);assert.equal(value.operations.version,2);assert.equal(value.operations.rows.length,14);
  for(let i=10;i<14;i++){assert.equal(value.rows[i].savedTrialRequests,1);assert.equal(value.operations.rows[i].newRequests,1);}
  assert.equal(value.rows[10].knownQaExcluded,1);assert.equal(value.operations.knownQaExcluded,1);assert.ok(value.unattributed.savedTrialRequests>=1,'pre-refresh-created forged label stays unattributed');
  assert.doesNotMatch(JSON.stringify(value),/Synthetic|four\.synthetic|phone|childName|submissionId|parent_user_id|registration_id/);assert.equal(await validBusiness(value),true);
  const beforeRefresh=await metrics('2026-12-23T00:00Z','2026-12-23T18:30Z');for(const x of beforeRefresh.rows.slice(10))for(const key of counters)assert.equal(x[key],0);assert.equal(await validBusiness(beforeRefresh),true,'real current stock may coexist with no eligible completed-day saved/paid window');
 });
 await caseTest('verified first monthly capture for an appended guide follows exact saved IDs and remains separate from contact intent',async()=>{
  const value=payload(newPaths[2]);Object.assign(value.metadata,{formType:'enrol',childName:'Synthetic child',address:'Synthetic address',termsAccepted:true,termsVersion:'2026-11-05'});
  const saved=await submit(value);await setCreated(saved.id,'2026-12-24T03:30Z');
  const account=(await db.query("insert into private.billing_accounts(registration_id,parent_user_id,start_month,team_testing,charge_amount_paise,initial_amount_paise,late_fee_paise,late_fee_policy,late_fees_enabled,billing_terms_version,pricing_model)values($1,$2,'2026-12-01',false,10000,10000,0,'pending',false,'synthetic','custom_quote')returning id",[saved.id,parent.id])).rows[0].id;
  const invoice=(await db.query("insert into private.billing_invoices(account_id,kind,period_start,due_date,base_amount_paise,late_fee_paise,paid_paise,status,provider_invoice_id,provider_payment_id,provider_status,paid_at)values($1,'monthly','2026-12-01','2026-12-25',10000,0,10000,'paid','inv_syntheticFour','pay_syntheticFour','paid','2026-12-24T04:00Z')returning id",[account])).rows[0].id;
  assert.equal((await metrics()).operations.rows[12].firstPaidEnrolments,0,'client/provider IDs without verified capture do not establish payment');
  await db.query("insert into private.billing_ledger(invoice_id,kind,amount_paise,cumulative_paise,created_at)values($1,'capture',10000,10000,'2026-12-24T04:00Z')",[invoice]);
  const result=await metrics();assert.equal(result.operations.rows[12].firstPaidEnrolments,1);assert.equal(result.operations.rows[12].contactedRequests,0);assert.equal(result.operations.rows[12].firstPaidFullyRefundedEnrolments,0);
 });
 await caseTest('strict v2 snapshots preserve v1 and reject mixed cohorts, wrong coverage, extra fields and impossible pre-refresh metrics',async()=>{
  const good=snapshot(allPaths,{version:2,business:await metrics()});assert.equal(await valid(good),true);
  const before=snapshot(allPaths,{version:2,start:'2026-12-23',through:'2026-12-23'});assert.equal(await valid(before),true);assert.equal(before.gsc.current.pages[10].coverageStart,null);
  const mutations=[x=>x.version=1,x=>x.version=3,x=>x.gsc.current.pages.pop(),x=>x.gsc.current.pages.reverse(),x=>delete x.gsc.current.pages[10].coverageStart,x=>x.gsc.current.pages[10].coverageStart='2026-12-23',x=>x.gsc.current.pages[0].coverageStart='2026-12-24',x=>x.gsc.current.pages[10].email='private',x=>x.business=legacyBusiness,x=>x.business.operations.version=1,x=>delete x.business.operations,x=>x.business.rows.pop()];
  for(const mutate of mutations){const value=structuredClone(good);mutate(value);assert.equal(await valid(value),false);}
  const impossible=structuredClone(before);Object.assign(impossible.gsc.current.pages[10],{clicks:1,impressions:1,ctr:1,position:1});assert.equal(await valid(impossible),false);
  const legacyCoverage=structuredClone(legacySnapshot);legacyCoverage.gsc.current.pages[0].coverageStart='2026-12-23';assert.equal(await valid(legacyCoverage),false);
  const ga=structuredClone(good);ga.ga4={status:'ok',code:'ok',queryStart:'2026-12-23',queryEnd:'2026-12-23',timezone:'Asia/Calcutta',provisional:true,qaExcluded:true,current:providerPeriod(allPaths,2,'2026-12-23','2026-12-23','ga4'),previous:null};assert.equal(await valid(ga),true);ga.ga4.current.pages[10].callClicks=1;assert.equal(await valid(ga),false);
 });
 await caseTest('actual JS collectors and report builder satisfy native SQL validators for both protocol versions',async()=>{
  const instant='2027-01-10T03:30:00.000Z';await clock(instant);
  const currentBusiness=await metrics('2027-01-03T00:00:00Z','2027-01-10T00:00:00Z');
  const days=(from,to)=>{const values=[];for(let d=Date.parse(from);d<=Date.parse(to);d+=86400000)values.push(new Date(d).toISOString().slice(0,10));return values;};
  for(const version of [1,2]){
   const paths=version===1?legacyPaths:allPaths,calls=[];
   const business=structuredClone(currentBusiness);
   if(version===1){business.rows=business.rows.slice(0,10);business.operations.rows=business.operations.rows.slice(0,10);business.operations.version=1;}
   const fetchFn=async(url,options)=>{
    const body=JSON.parse(options.body);calls.push({url,body});let result;
    if(url.includes('/searchAnalytics/query')){
     const period=days(body.startDate,body.endDate);
     result={rows:body.dimensions.includes('page')?period.flatMap(day=>paths.map(path=>({keys:[day,'https://letsaimit.com'+path],clicks:1,impressions:10,position:5.5}))):period.map(day=>({keys:[day],clicks:paths.length,impressions:paths.length*10,position:5.5}))};
    }else{
     const range=body.dateRanges[0],rows=days(range.startDate,range.endDate).flatMap(day=>paths.map(path=>({dimensionValues:[{value:day.replaceAll('-','')},{value:path},{value:'page_view'}],metricValues:[{value:'1'}]})));
     result={dimensionHeaders:['date','pagePath','eventName'].map(name=>({name})),metricHeaders:[{name:'eventCount'}],metadata:{timeZone:'Asia/Calcutta'},rowCount:rows.length,rows};
    }
    return new Response(JSON.stringify(result),{status:200,headers:{'Content-Type':'application/json'}});
   };
   const observed=await collectBlogGrowth({now:new Date(instant),cohortVersion:version,business,gscAccessToken:'synthetic-gsc-token',ga4AccessToken:'synthetic-ga4-token',fetchFn});
   assert.equal(observed.version,version);assert.equal(observed.gsc.status,'ok');assert.equal(observed.ga4.status,'ok');assert.equal(observed.business.operations.version,version);assert.equal(observed.gsc.current.pages.length,paths.length);assert.equal(await valid(observed),true);
   assert.equal(calls.length,3,'same bounded two GSC reads and one GA4 aggregate, no per-page provider reads');
   assert.ok(calls.filter(x=>x.url.includes('/searchAnalytics/query')).every(x=>!x.body.dimensions.includes('query')));
   const report=buildBlogGrowthReport(observed,{reportDate:'2027-01-09'});
   assert.equal((await db.query('select private.blog_index_monitor_content_valid($1)v',[report])).rows[0].v,true);
   assert.ok(report.text.length<=24000&&report.html.length<=48000&&Buffer.byteLength(JSON.stringify(report))<=65536);
   assert.equal((report.html.match(/Trial follow-ups<\/a>/g)||[]).length,paths.length);
   assert.equal((report.html.match(/Enrolment follow-ups<\/a>/g)||[]).length,paths.length);
   if(version===1)assert.match(report.text,/Legacy snapshot: only the original ten guides/);
   else for(const row of observed.gsc.current.pages)assert.equal(row.coverageStart,observed.gsc.current.start);
  }
 });
 await caseTest('public and private boundaries remain scoped; new claims advertise v2 and only v2 can finish without changing existing receipts',async()=>{
  for(const role of ['anon','authenticated'])await assert.rejects(as(role,owner,()=>call('get_blog_growth_enquiry_metrics',[begin,end])),{code:'42501'});
  for(const role of ['anon','authenticated','service_role'])for(const name of ['private.blog_growth_monitor_legacy_paths()','private.blog_growth_monitor_attribution_valid(jsonb)'])assert.equal((await db.query('select has_function_privilege($1,$2,$3)v',[role,name,'execute'])).rows[0].v,false);
  await db.exec("update private.blog_growth_monitor_settings set enabled=true;update private.blog_index_monitor_settings set enabled=false,completed_at='2026-12-26T03:30Z';");
  assert.equal(await service('claim_blog_growth_monitor'),null,'same-day legacy success is preserved instead of resetting provider quota');
  const nextAt='2026-12-27T03:30:00.000Z';await clock(nextAt);const job=await service('claim_blog_growth_monitor');assert.equal(job.settings.cohortVersion,2);
  await assert.rejects(service('finish_blog_growth_monitor',[job.id,job.leaseToken,snapshot(legacyPaths,{instant:nextAt}),content,'']),{code:'22023'});
  const current=snapshot(allPaths,{version:2,instant:nextAt,business:await metrics(begin,nextAt)});assert.equal(await valid(current),true);
  assert.equal((await service('finish_blog_growth_monitor',[job.id,job.leaseToken,current,content,''])).saved,true);
  assert.equal(await service('claim_blog_growth_monitor'),null);assert.deepEqual((await db.query('select * from private.blog_growth_monitor_snapshots where run_id=$1',[legacyRun])).rows,beforeSnapshots);
  assert.deepEqual((await db.query("select * from private.blog_index_monitor_reports where kind='complete' order by report_key,recipient_email")).rows,beforeReports);assert.equal((await settings()).indexing.completed_at,'2026-12-26T03:30:00+00:00');
 });
});
