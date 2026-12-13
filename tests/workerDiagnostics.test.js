import test from 'node:test';
import assert from 'node:assert/strict';
import { withWorkerDiagnostics } from '../supabase/functions/_shared/worker-diagnostics.js';
import { createNotificationHandler } from '../supabase/functions/_shared/notification-worker.js';
import { createBillingWorker } from '../supabase/functions/_shared/billing-worker.js';
import { createCoachingWorkerHandler } from '../supabase/functions/_shared/coaching-worker.js';
const correlation='20000000-0000-4000-8000-000000000099';
const secret='synthetic-diagnostics-secret-longer-than-32';
const request=()=>new Request('https://example.test/',{method:'POST',headers:{authorization:`Bearer ${secret}`,'x-letsaimit-correlation':correlation}});
const stageFor={notification:'notification_worker',billing:'billing_worker',coaching:'coaching_worker'};
function worker(kind,log,unavailable=false){
 const options={secret,log,rpc:async name=>{if(unavailable)throw new Error('private recipient@example.test token-value');return name.startsWith('enqueue_')?0:null;},sendEmail:async()=>{throw new Error('unexpected SMTP');},dashboardOrigin:'https://uat.letsaimit.com',clock:()=>100};
 return kind==='notification'?createNotificationHandler(options):kind==='billing'?createBillingWorker({...options,provider:{}}):createCoachingWorkerHandler({...options,sendLinkEmail:options.sendEmail});
}
test('all real workers emit a correlated zero-work terminal event without changing their response DTO',async()=>{
 for(const kind of Object.keys(stageFor)){
  const logs=[];const response=await worker(kind,e=>logs.push(e))(request());const body=await response.json();
  assert.equal(response.status,200);assert.equal(body.ok,true);assert.equal(body.processed,0);assert.equal(response.headers.get('x-request-id'),correlation);
  assert.equal(logs.length,1);assert.equal(logs[0].stage,stageFor[kind]);assert.equal(logs[0].correlation,correlation);assert.equal(logs[0].outcome,'completed');assert.equal(logs[0].elapsedMs,0);assert.deepEqual(logs[0].reasons,[]);
 }
});
test('worker RPC failures and authorization rejection log fixed reasons and no private error data',async()=>{
 for(const kind of Object.keys(stageFor)){
  const logs=[];const response=await worker(kind,e=>logs.push(e),true)(request());assert.equal(response.status,503);assert.equal(logs[0].outcome,'unavailable');assert.deepEqual(logs[0].reasons,['worker_unavailable']);
  assert.doesNotMatch(JSON.stringify(logs),/private|recipient|token-value/);
  const rejected=await worker(kind,e=>logs.push(e))(new Request('https://example.test/',{method:'POST'}));assert.equal(rejected.status,401);assert.deepEqual(logs[1].reasons,['unauthorized']);
 }
});
test('a completed notification records its confirmed count while billing preserves its fixed job failure code',async()=>{
 const logs=[];let claimed=false;let deliveries=0;
 const handler=createNotificationHandler({secret,log:e=>logs.push(e),dashboardOrigin:'https://uat.letsaimit.com',sendEmail:async()=>{deliveries++;return {accepted:true};},rpc:async name=>{
  if(name==='claim_admin_notification'){if(claimed)return null;claimed=true;return {id:'fixture-job',leaseToken:'fixture-lease'};}
  if(name==='prepare_admin_notification')return {kind:'new_request',recipientEmail:'recipient@example.test',content:{id:'20000000-0000-4000-8000-000000000001',formType:'trial',parentName:'Private parent',childName:'Private child',sport:'Football',community:'Private community',submittedAt:'2026-11-09T10:30:00Z'}};
  return true;
 }});
 assert.equal((await handler(request())).status,200);assert.equal(deliveries,1);assert.equal(logs[0].counts.sent,1);assert.equal(logs[0].outcome,'completed');assert.doesNotMatch(JSON.stringify(logs),/recipient@example|Private parent|Private child|fixture-job|fixture-lease/);
 let billingClaimed=false;
 const billing=createBillingWorker({secret,log:e=>logs.push(e),provider:{},sendEmail:async()=>{throw new Error('unexpected send');},rpc:async name=>{
  if(name==='claim_billing_job'){if(billingClaimed)return null;billingClaimed=true;return {id:'private-job',leaseToken:'private-lease'};}
  if(name==='prepare_billing_job')return {kind:'unknown'};
  return true;
 }});
 await billing(request());assert.equal(logs[1].outcome,'partial');assert.ok(logs[1].reasons.includes('configuration_error'));assert.equal(logs[1].counts.deferred,1);
});
test('diagnostics allowlist drops payloads, bounds counts, validates correlation and preserves partial outcomes',async()=>{
 const logs=[];let now=20;
 const handler=withWorkerDiagnostics('coaching_worker',async()=>Response.json({ok:true,processed:2000000,sent:-3,failedAttempts:2,skipped:1,private:'parent@example.test',error:'secret provider error',parentAttendance:{claimed:1,sent:0,unconfirmed:1,recipient:'private@example.test'}}),{log:e=>logs.push(e),clock:()=>now++});
 const result=await handler(new Request('https://example.test/',{headers:{'x-letsaimit-correlation':'private@example.test'}}));assert.equal(result.status,200);
 const event=logs[0];assert.equal(event.counts.processed,1000000);assert.equal(event.counts.sent,0);assert.equal(event.counts.parentUnconfirmed,1);assert.equal(event.outcome,'partial');assert.equal(event.elapsedMs,1);assert.match(event.correlation,/^[0-9a-f-]{36}$/);
 assert.deepEqual(event.reasons,['delivery_attempt_failed','job_ineligible','acknowledgement_unconfirmed']);
 assert.deepEqual(Object.keys(event).sort(),['correlation','counts','elapsedMs','outcome','reasons','stage']);assert.doesNotMatch(JSON.stringify(event),/parent@example|private@example|secret provider/);
});
test('a throwing or rejecting logger cannot change worker success or trigger a retry',async()=>{
 for(const log of [()=>{throw new Error('log unavailable');},()=>Promise.reject(new Error('log unavailable'))]){
  let calls=0;const handler=withWorkerDiagnostics('billing_worker',async()=>{calls++;return Response.json({ok:true,completed:1});},{log});
  const result=await handler(request());assert.deepEqual(await result.json(),{ok:true,completed:1});assert.equal(calls,1);
 }
 await new Promise(resolve=>setTimeout(resolve,0));
});

test('provider diagnostics accept only fixed billing operations/codes/statuses and bound distinct failures',async()=>{
 const logs=[];
 const handler=withWorkerDiagnostics('billing_worker',async(_request,diagnostics)=>{
  diagnostics.providerFailure('reconcile',{code:'provider_rejected',status:401,message:'private body',invoice:'secret',validationReason:'private reason',requestStage:'private-stage'});
  diagnostics.providerFailure('reconcile',{code:'provider_rejected',status:401});
  diagnostics.providerFailure('reconcile',{code:'invalid_provider_snapshot',status:0,validationReason:'receipt',requestStage:'invoice_fetch'});
  diagnostics.providerFailure('private-operation',{code:'provider_rejected',status:403});
  diagnostics.providerFailure('create',{code:'private-error',status:404});
  for(let status=400;status<420;status++)diagnostics.providerFailure('cancel',{code:'provider_rejected',status});
  return Response.json({ok:true,processed:1,deferred:1});
 },{log:entry=>logs.push(entry)});
 await handler(request());assert.equal(logs[0].providerFailures.length,6);
 assert.deepEqual(logs[0].providerFailures[0],{operation:'reconcile',code:'provider_rejected',status:401,count:2});
 assert.deepEqual(logs[0].providerFailures[1],{operation:'reconcile',code:'invalid_provider_snapshot',status:0,validationReason:'receipt',requestStage:'invoice_fetch',count:1});
 assert.doesNotMatch(JSON.stringify(logs),/private|secret/);
});
