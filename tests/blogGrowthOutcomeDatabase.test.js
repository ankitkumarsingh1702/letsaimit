import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const at='2026-12-26T03:30:00.000Z', begin='2026-12-23T00:00:00.000Z', end=at;
const owner={id:randomUUID(),email:'outcome.owner@example.test'},parent={id:randomUUID(),email:'outcome.parent@example.test'};
const names=['newRequests','contactedRequests','unassignedRequests','pendingReviewRequests','olderNewRequests','firstPaidEnrolments','firstPaidFullyRefundedEnrolments','firstPaidPartiallyRefundedEnrolments'];
const zeros=()=>Object.fromEntries(names.map(name=>[name,0]));
const campaign={source:'whatsapp',medium:'social',campaign:'seo-attribution-check',consentVersion:'2026-12-20'};

test('blog outcome upgrade preserves native truth while exposing bounded follow-up and verified first-payment hooks',async t=>{
 const db=new PGlite();t.after(()=>db.close());
 await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin;create schema auth;create table auth.users(id uuid primary key,email text);
 create function auth.jwt()returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
 create function auth.uid()returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
 grant usage on schema auth to anon,authenticated;grant execute on function auth.jwt(),auth.uid()to anon,authenticated;`);
 const dir=new URL('../supabase/migrations/',import.meta.url),files=(await readdir(dir)).filter(x=>x.endsWith('.sql')).sort();
 const index=files.findIndex(x=>x.endsWith('_blog_growth_outcome_hooks.sql'));assert.equal(index,35);
 for(const file of files.slice(0,index))await db.exec(await readFile(new URL(file,dir),'utf8'));
 for(const actor of [owner,parent])await db.query('insert into auth.users values($1,$2)',[actor.id,actor.email]);
 await db.query('insert into public.allowed_admins(email,is_owner)values($1,true)',[owner.email]);
 await db.exec(`create or replace function private.blog_growth_monitor_now()returns timestamptz language sql volatile set search_path=''as $$select '${at}'::timestamptz$$;`);
 const paths=(await db.query('select private.blog_growth_monitor_paths()v')).rows[0].v;
 let transaction=false;
 async function as(role,actor,fn){if(transaction)await db.exec('savepoint actor_scope');await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify(actor?{sub:actor.id,email:actor.email,app_metadata:{provider:'google'}}:{})]);await db.exec(`set role ${role}`);try{return await fn();}catch(error){if(transaction)await db.exec('rollback to savepoint actor_scope');throw error;}finally{await db.exec('reset role');await db.query("select set_config('request.jwt.claims','{}',false)");if(transaction)await db.exec('release savepoint actor_scope');}}
 const call=async(name,args=[])=>(await db.query(`select public.${name}(${args.map((_,i)=>'$'+(i+1)).join(',')})v`,args)).rows[0].v;
 const service=(name,args=[])=>as('service_role',null,()=>call(name,args));
 const metrics=(from=begin,to=end)=>service('get_blog_growth_enquiry_metrics',[from,to]);
 const businessValid=async(v,instant=at)=>(await db.query('select private.blog_growth_monitor_business_valid($1::jsonb,$2::timestamptz)v',[v,instant])).rows[0].v;
 async function registration({kind='trial',path=paths[0],consent=true,qa=false,status='new',assignee='',decision='pending',created='2026-12-24T03:00:00Z',deleted=false}={}){
  const value={full_name:'Synthetic outcome parent',email:'synthetic.outcome@example.test',phone:'+12025550123',metadata:{submissionId:randomUUID(),formType:kind,childName:kind==='enrol'?'Synthetic child':'',age:'9',community:'Synthetic community',sport:'Football',phoneCountry:'US',address:kind==='enrol'?'Synthetic address':'',note:'',guardianConsent:true,termsAccepted:kind==='enrol',consentVersion:'2026-11-09',termsVersion:kind==='enrol'?'2026-11-05':'',acquisitionConsent:consent,...(path?{blogAttribution:{path,consentVersion:'2026-12-23'}}:{}),...(qa?{acquisition:campaign}:{})}};
  const saved=await as('authenticated',parent,()=>call('submit_registration',[value]));
  await db.exec('alter table public.registrations disable trigger user');
  try{
   await db.query("update public.registrations set status=$2,assignee=$3,review_decision=$4,created=$5,reviewed_at=case when $4='pending' then null else $5::timestamptz end,reviewed_by=case when $4='pending' then '' else 'synthetic-reviewer@example.test' end where id=$1",[saved.id,status,assignee,decision,created]);
   if(deleted){const d=(await db.query("insert into private.account_deletions(old_auth_user_id,policy_version,accepted_forfeit,identity_snapshot)values($1,'2026-11-11',true,'{}')returning id",[randomUUID()])).rows[0];await db.query('update public.registrations set deleted_at=$2,deletion_id=$3 where id=$1',[saved.id,created,d.id]);}
  }finally{await db.exec('alter table public.registrations enable trigger user');}
  return saved.id;
 }
 async function account(registrationId,{testing=false,cancelled=false}={}){
  return(await db.query(`insert into private.billing_accounts(registration_id,parent_user_id,start_month,team_testing,charge_amount_paise,initial_amount_paise,late_fee_paise,late_fee_policy,late_fees_enabled,billing_terms_version,pricing_model,status,cancelled_at,cancelled_by)
   values($1,$2,'2026-11-01',$3,$4,$4,0,'pending',false,'synthetic','custom_quote',$5,$6,$7)returning id`,[registrationId,parent.id,testing,testing?100:10000,cancelled?'cancelled':'active',cancelled?'2026-12-25T00:00:00Z':null,cancelled?owner.email:''])).rows[0].id;
 }
 async function invoice(accountId,{kind='monthly',period='2026-12-01',paidAt='2026-12-24T04:00:00Z',amount=10000,paid=amount,refund=0,verified=true,provider=true,ledgerAt=paidAt,refundAt='2026-12-25T04:00:00Z',replaces=null,base=null}={}){
  const suffix=randomUUID().replaceAll('-','');
  const row=(await db.query(`insert into private.billing_invoices(account_id,kind,period_start,due_date,base_amount_paise,late_fee_paise,paid_paise,refunded_paise,status,provider_invoice_id,provider_payment_id,provider_status,paid_at,replaces_invoice_id,base_invoice_id,fee_date)
   values($1,$2,$3,'2026-12-25',$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)returning id`,[accountId,kind,period,kind==='late_fee'?0:amount,kind==='late_fee'?amount:0,paid,refund,refund===amount?'refunded':refund?'partially_refunded':paid===amount?'paid':'pending',provider?'inv_'+suffix:null,provider?'pay_'+suffix:null,paid===amount?'paid':'issued',paidAt,replaces,base,kind==='late_fee'?'2026-12-25':null])).rows[0];
  if(verified&&paid>0)await db.query("insert into private.billing_ledger(invoice_id,kind,amount_paise,cumulative_paise,created_at)values($1,'capture',$2,$2,$3)",[row.id,paid,ledgerAt]);
  if(verified&&refund>0)await db.query("insert into private.billing_ledger(invoice_id,kind,amount_paise,cumulative_paise,created_at)values($1,'refund',$2,$2,$3)",[row.id,refund,refundAt]);
  return row.id;
 }
 const legacyId=await registration({status:'closed'}),before=await metrics(),legacy=(await db.query('select * from public.registrations where id=$1',[legacyId])).rows[0];
 const stateBefore=(await db.query("select (select to_jsonb(s)from private.blog_growth_monitor_settings s)growth,(select to_jsonb(s)from private.blog_index_monitor_settings s)indexing,(select to_jsonb(s)from private.analytics_monitor_settings s)analytics")).rows[0];
 await db.exec(await readFile(new URL(files[index],dir),'utf8'));
 const caseTest=(name,fn)=>t.test(name,async()=>{await db.exec('begin');transaction=true;try{await fn();}finally{await db.exec('rollback');transaction=false;}});
 await caseTest('forward change preserves old business counts, settings, registration bytes and service-only boundaries',async()=>{
  const after=await metrics(),{operations,...legacyCounts}=after;assert.deepEqual(legacyCounts,before);assert.equal(operations.version,1);assert.equal(operations.checkedAt,at);assert.deepEqual(operations.rows.map(x=>x.path),paths);assert.deepEqual(operations.rows[0],{path:paths[0],...zeros()});
  assert.deepEqual((await db.query('select * from public.registrations where id=$1',[legacyId])).rows[0],legacy);
  assert.deepEqual((await db.query("select (select to_jsonb(s)from private.blog_growth_monitor_settings s)growth,(select to_jsonb(s)from private.blog_index_monitor_settings s)indexing,(select to_jsonb(s)from private.analytics_monitor_settings s)analytics")).rows[0],stateBefore);
  for(const role of ['anon','authenticated'])await assert.rejects(as(role,owner,()=>call('get_blog_growth_enquiry_metrics',[begin,end])),{code:'42501'});
  for(const role of ['anon','authenticated','service_role'])await assert.rejects(as(role,owner,()=>db.query('select private.blog_growth_monitor_operations_valid($1,$2)',[operations,at])),{code:'42501'});
  assert.equal(await businessValid(after),true);assert.equal(await businessValid(before),true,'old snapshots remain valid without fake zero operations');
  assert.doesNotMatch(JSON.stringify(after),/synthetic|owner@example|phone|childName|submissionId|registration_id/);
 });
 await caseTest('stock is current open requests, independent of creation window, with strict greater-than-24-hour boundary',async()=>{
  await registration({created:'2026-12-22T03:30:00Z'});
  await registration({created:'2026-12-25T03:30:00Z',decision:'accepted',assignee:'Coach'});
  await registration({created:'2026-12-26T03:00:00Z'});
  await registration({status:'contacted',assignee:'Coach'});
  await registration({status:'contacted',decision:'accepted'});
  await registration({status:'closed'});await registration({status:'confirmed'});await registration({decision:'declined'});await registration({deleted:true});await registration({created:'2026-12-26T04:00:00Z'});
  const result=await metrics('2026-12-25T12:00:00Z','2026-12-26T00:00:00Z');
  assert.deepEqual(result.operations.rows[0],{path:paths[0],...zeros(),newRequests:3,contactedRequests:2,unassignedRequests:3,pendingReviewRequests:3,olderNewRequests:1});
  assert.equal(result.rows[0].savedTrialRequests,0,'stock outside period is not fabricated into event count');
 });
 await caseTest('only explicit QA/testing is excluded and unshared labels stay unattributed',async()=>{
  await registration({qa:true});const testId=await registration({kind:'enrol'});await account(testId,{testing:true});
  await registration({consent:false});await registration({path:paths[1],assignee:'Coach'});
  await registration({qa:true,status:'closed'});
  const result=await metrics();assert.equal(result.operations.rows[0].newRequests,0);assert.equal(result.operations.rows[1].newRequests,1);assert.equal(result.operations.unattributed.newRequests,1);assert.equal(result.operations.knownQaExcluded,2);
  assert.equal(result.rows[0].savedEnrolRequests,1,'original period-based business fields are unchanged by extra exact billing QA exclusion');
 });
 await caseTest('first paid counts exact native IDs once; renewal, one-off, late fee, replacement and duplicated capture do not manufacture enrolments',async()=>{
  const id=await registration({kind:'enrol',status:'closed'}),a=await account(id,{cancelled:true});
  const first=await invoice(a);await invoice(a,{period:'2027-01-01',paidAt:'2026-12-25T04:00:00Z'});await invoice(a,{kind:'one_off',paidAt:'2026-12-23T03:00:00Z'});await invoice(a,{kind:'late_fee',base:first,amount:100,paidAt:'2026-12-23T02:00:00Z'});await invoice(a,{replaces:first,paidAt:'2026-12-25T05:00:00Z'});
  const result=await metrics();assert.equal(result.operations.rows[0].firstPaidEnrolments,1);assert.equal(result.operations.rows[0].newRequests,0);
  assert.equal((await metrics('2026-12-25T00:00:00Z',end)).operations.rows[0].firstPaidEnrolments,0,'renewal/replacement does not become first when earlier capture is outside window');
  await db.query("insert into private.billing_ledger(invoice_id,kind,amount_paise,cumulative_paise,created_at)values($1,'capture',1,1,'2026-12-24T04:00Z')",[first]);
  assert.equal((await metrics()).operations.rows[0].firstPaidEnrolments,1,'multiple native ledger rows cannot duplicate a registration');
 });
 await caseTest('first monthly capture is chosen across all history before date-window restriction',async()=>{
  const a=await account(await registration({kind:'enrol'}));await invoice(a,{period:'2026-11-01',paidAt:'2026-11-25T04:00:00Z'});await invoice(a,{paidAt:'2026-12-24T04:00:00Z'});
  assert.equal((await metrics()).operations.rows[0].firstPaidEnrolments,0);
 });
 await caseTest('full and partial refunds are explicit as-of subsets of gross first monthly captures',async()=>{
  for(const refund of [10000,4000,0]){const a=await account(await registration({kind:'enrol'}));await invoice(a,{refund});}
  const future=await account(await registration({kind:'enrol'}));await invoice(future,{refund:10000,refundAt:'2026-12-27T04:00:00Z'});
  const result=(await metrics()).operations.rows[0];assert.equal(result.firstPaidEnrolments,4);assert.equal(result.firstPaidFullyRefundedEnrolments,1);assert.equal(result.firstPaidPartiallyRefundedEnrolments,1);
 });
 await caseTest('unverified, partial, future, nonmonthly and trial payments do not establish a first paid enrolment',async()=>{
  for(const options of [{verified:false},{provider:false},{paid:5000},{paidAt:'2026-12-27T03:00:00Z'},{ledgerAt:'2026-12-27T03:00:00Z'},{kind:'one_off'}]){const a=await account(await registration({kind:'enrol'}));await invoice(a,options);}
  const trial=await account(await registration());await invoice(trial);
  const known=await account(await registration({kind:'enrol',qa:true}));await invoice(known);
  const testing=await account(await registration({kind:'enrol'}),{testing:true});await invoice(testing,{amount:100});
  const result=(await metrics()).operations;assert.equal(result.rows[0].firstPaidEnrolments,0);assert.equal(result.knownQaExcluded,2);
 });
 await caseTest('unattributed paid records remain unattributed and another registration for the same identity is never linked',async()=>{
  const labelled=await registration({kind:'enrol',path:paths[1]});void labelled;
  const unlabelled=await account(await registration({kind:'enrol',consent:false}));await invoice(unlabelled);
  const result=(await metrics()).operations;assert.equal(result.unattributed.firstPaidEnrolments,1);assert.equal(result.rows[0].firstPaidEnrolments,0);assert.equal(result.rows[1].firstPaidEnrolments,0);
 });
 await caseTest('strict optional DTO rejects malformed keys, missing counts, bad time/order/bounds and impossible subsets',async()=>{
  const good=await metrics();assert.equal(await businessValid(good),true);const legacy=structuredClone(good);delete legacy.operations;assert.equal(await businessValid(legacy),true);
  const mutations=[v=>v.operations=null,v=>v.operations.extra='private',v=>v.operations.version=2,v=>v.operations.checkedAt='2026-12-26T03:30:00+00:00',v=>v.operations.checkedAt='2026-12-26T03:24:59.999Z',v=>v.operations.checkedAt='2026-12-26T03:35:00.001Z',v=>v.operations.rows.reverse(),v=>v.operations.rows.pop(),v=>delete v.operations.rows[0].newRequests,v=>v.operations.rows[0].newRequests=-1,v=>v.operations.rows[0].newRequests=1.5,v=>v.operations.rows[0].newRequests=1000000001,v=>v.operations.rows[0].phone='private',v=>v.operations.rows[0].olderNewRequests=1,v=>v.operations.rows[0].pendingReviewRequests=1,v=>v.operations.rows[0].unassignedRequests=1,v=>v.operations.rows[0].firstPaidFullyRefundedEnrolments=1,v=>v.operations.unattributed.path=paths[0],v=>v.operations.knownQaExcluded=-1];
  for(const mutate of mutations){const value=structuredClone(good);mutate(value);assert.equal(await businessValid(value),false);}
  for(const time of ['2026-12-26T03:25:00.000Z','2026-12-26T03:35:00.000Z']){const value=structuredClone(good);value.operations.checkedAt=time;assert.equal(await businessValid(value),true);}
 });
});
