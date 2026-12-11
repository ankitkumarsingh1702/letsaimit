import test from 'node:test';
import assert from 'node:assert/strict';
import { ADMIN_ENQUIRY_COLUMNS, AdminEnquiryError, canonicalEnquiryPatch, createEnquiryAttempt, enquiryFollowUp, enquirySearchFilter, getAdminEnquiry, listAdminEnquiries, saveAdminEnquiry, toAdminEnquiry } from '../src/features/enquiries/adminEnquiryData.js';
const id='d996fb1e-45af-4c11-b733-1c6b459f478b',submissionId='a10d97f7-5488-42ac-bd96-7b0cd5fd077c',requestId='581263f4-d75f-4df4-8be9-449253073ccb';
const actor={id:'admin-a',email:'admin-a@example.test',isGoogle:true};
const record={id,submission_id:submissionId,form_type:'school',organization_name:'Fixture school',locality:'Bengaluru',contact_name:'Fixture adult',phone:'9876543210',data:{schoolName:'Fixture school',contactName:'Fixture adult',city:'Bengaluru',phone:'9876543210',role:'',needs:'PE support'},consent_version:'2026-12-11',consent_recorded_at:'2026-12-11T12:00:00Z',created_at:'2026-12-11T12:00:00Z',status:'new',notes:'',assignee:'',revision:1,updated_at:'2026-12-11T12:00:00Z',updated_by:''};
const patch={status:'contacted',notes:' Fixture follow-up ',assignee:' Fixture coach '};
const updated={...record,status:'contacted',notes:'Fixture follow-up',assignee:'Fixture coach',revision:2,updated_at:'2026-12-12T00:00:00Z',updated_by:actor.email};
function fixture({list=[record],one=record,rpc=async()=>({data:{ok:true,requestId,duplicate:false,row:updated}})}={}){
  const calls=[];
  const client={from(table){calls.push(['from',table]);const b={select(value){calls.push(['select',value]);return b;},order(...args){calls.push(['order',...args]);return b;},eq(...args){calls.push(['eq',...args]);return b;},or(...args){calls.push(['or',...args]);return b;},range(...args){calls.push(['range',...args]);return Promise.resolve({data:list});},maybeSingle(){calls.push(['maybeSingle']);return Promise.resolve({data:one});}};return b;},rpc(name,args){calls.push(['rpc',name,args]);return rpc(name,args);}};
  return {calls,client,userId:actor.id,verifyGoogleUser:async()=>actor,checkAccess:async()=>true,isCurrent:()=>true};
}

test('enquiry reads use the safe native projection, filters, stable ordering and bounded page lookahead',async()=>{
  const f=fixture({list:Array.from({length:26},(_,i)=>({...record,id:`d996fb1e-45af-4c11-b733-${String(i).padStart(12,'0')}`}))});
  const result=await listAdminEnquiries(f,{formType:'school',status:'new',query:'Fixture',page:2});assert.equal(result.rows.length,25);assert.equal(result.hasNext,true);
  assert.deepEqual(f.calls.filter(x=>x[0]==='select'),[['select',ADMIN_ENQUIRY_COLUMNS]]);assert.equal(ADMIN_ENQUIRY_COLUMNS.split(',').length,17);assert.doesNotMatch(ADMIN_ENQUIRY_COLUMNS,/\*|fingerprint|request_id|actor_id/);
  assert.deepEqual(f.calls.filter(x=>x[0]==='order'),[['order','created_at',{ascending:false}],['order','id',{ascending:false}]]);assert.deepEqual(f.calls.find(x=>x[0]==='range'),['range',25,50]);assert.deepEqual(f.calls.filter(x=>x[0]==='eq'),[['eq','form_type','school'],['eq','status','new']]);
});

test('search values quote native filter punctuation and escape literal wildcard/quote/backslash input',()=>{
  assert.equal(enquirySearchFilter(''), '');
  const filter=enquirySearchFilter('A",status.eq.closed,(B)\\%_');
  assert.ok(filter.startsWith('organization_name.ilike."%A\\",status.eq.closed,(B)'));
  assert.ok(filter.includes('\\\\\\%\\_'));assert.ok(filter.endsWith('%"'));assert.ok(filter.includes('contact_name.ilike."%'));
});

test('native read checks the verified Google actor and current admin permission before and after',async()=>{
  const f=fixture();let verified=0,allowed=0;f.verifyGoogleUser=async()=>{verified++;return actor;};f.checkAccess=async()=>{allowed++;return true;};await listAdminEnquiries(f);assert.equal(verified,2);assert.equal(allowed,2);
  const denied=fixture();denied.checkAccess=async()=>false;await assert.rejects(listAdminEnquiries(denied),error=>error.code==='access_denied');assert.equal(denied.calls.length,0);
});

test('a switched or invalidated actor cannot receive a completed private enquiry read',async()=>{
  for(const changed of ['actor','generation']){const f=fixture();let count=0;f.verifyGoogleUser=async()=>{count++;return changed==='actor'&&count>1?{...actor,id:'admin-b'}:actor;};f.isCurrent=()=>changed!=='generation'||count<2;await assert.rejects(listAdminEnquiries(f),error=>error.code==='identity_changed');}
});

test('DTOs omit internal metadata and malformed revisions/rows fail closed',()=>{
  const dto=toAdminEnquiry({...record,payload_fingerprint:'PRIVATE',last_follow_up_request_id:'PRIVATE'});assert.equal(dto.organizationName,'Fixture school');assert.equal(Object.hasOwn(dto,'payload_fingerprint'),false);assert.equal(Object.hasOwn(dto,'last_follow_up_request_id'),false);
  for(const bad of [{...record,revision:0},{...record,phone:'javascript:alert(1)'},{...record,updated_at:'bad'},{...record,status:'approved'},{...record,form_type:'trial'}])assert.throws(()=>toAdminEnquiry(bad),AdminEnquiryError);
});

test('save sends only the explicit follow-up patch, expected revision and stable operation UUID',async()=>{
  const f=fixture(),attempt=createEnquiryAttempt(toAdminEnquiry(record),patch,requestId);assert.ok(Object.isFrozen(attempt)&&Object.isFrozen(attempt.patch));const saved=await saveAdminEnquiry(f,attempt);assert.equal(saved.ok,true);assert.equal(saved.row.revision,2);
  assert.deepEqual(f.calls.find(x=>x[0]==='rpc'),['rpc','save_enquiry_follow_up',{p_id:id,p_status:'contacted',p_notes:'Fixture follow-up',p_assignee:'Fixture coach',p_expected_revision:1,p_request_id:requestId}]);
});

test('an unknown save outcome retries the frozen original revision and UUID after its row has already advanced',async()=>{
  let committed=false,count=0;const seen=[];const f=fixture({rpc:async(_name,args)=>{seen.push(args);count++;if(!committed){committed=true;throw new TypeError('PRIVATE response lost');}return{data:{ok:true,requestId,duplicate:true,row:updated}};}});
  const original=createEnquiryAttempt(toAdminEnquiry(record),patch,requestId);const first=await saveAdminEnquiry(f,original);assert.equal(first.code,'uncertain');const second=await saveAdminEnquiry(f,original);assert.equal(second.ok,true);assert.equal(second.duplicate,true);assert.equal(second.row.revision,2);assert.deepEqual(seen[0],seen[1]);assert.equal(count,2);
});

test('a revision conflict fetches the latest safe native row while preserving the rejected draft contract',async()=>{
  const latest={...updated,revision:3,status:'confirmed',notes:'Another admin edit'};const f=fixture({one:latest,rpc:async()=>({error:{code:'PT409',message:'PRIVATE'}})});const result=await saveAdminEnquiry(f,createEnquiryAttempt(toAdminEnquiry(record),patch,requestId));assert.equal(result.ok,false);assert.equal(result.code,'conflict');assert.equal(result.latest.revision,3);assert.equal(result.latest.notes,'Another admin edit');assert.ok(f.calls.some(x=>x[0]==='maybeSingle'));assert.equal(f.calls.filter(x=>x[0]==='rpc').length,1);
});

for(const [name,envelope] of Object.entries({wrongRequest:{ok:true,requestId:submissionId,duplicate:false,row:updated},missingDuplicate:{ok:true,requestId,row:updated},wrongRow:{ok:true,requestId,duplicate:false,row:{...updated,id:submissionId}},wrongRevision:{ok:true,requestId,duplicate:false,row:{...updated,revision:3}},wrongPatch:{ok:true,requestId,duplicate:false,row:{...updated,notes:'Different value'}},wrongActor:{ok:true,requestId,duplicate:false,row:{...updated,updated_by:'admin-b@example.test'}}})){
  test(name+' receipt cannot close a follow-up editor as confirmed',async()=>{const f=fixture({rpc:async()=>({data:envelope})});const result=await saveAdminEnquiry(f,createEnquiryAttempt(toAdminEnquiry(record),patch,requestId));assert.equal(result.ok,false);assert.equal(result.code,'uncertain');});
}

test('a failed post-save access check never claims completion and keeps the exact save recoverable',async()=>{
  const f=fixture();let checks=0;f.checkAccess=async()=>{if(++checks===2)throw new Error('PRIVATE connection error');return true;};const result=await saveAdminEnquiry(f,createEnquiryAttempt(toAdminEnquiry(record),patch,requestId));assert.equal(result.ok,false);assert.equal(result.code,'uncertain');assert.doesNotMatch(result.error,/PRIVATE/);
});

test('sign-out/account-switch during a save discards its successful receipt',async()=>{
  const f=fixture();let current=true;f.isCurrent=()=>current;f.client.rpc=async()=>{current=false;return{data:{ok:true,requestId,duplicate:false,row:updated}};};const result=await saveAdminEnquiry(f,createEnquiryAttempt(toAdminEnquiry(record),patch,requestId));assert.equal(result.ok,false);assert.equal(result.code,'identity_changed');
});

test('validated follow-up fields exclude accidental multiline assignees and overlong notes',()=>{
  assert.deepEqual(canonicalEnquiryPatch(patch),{status:'contacted',notes:'Fixture follow-up',assignee:'Fixture coach'});
  for(const invalid of [{...patch,status:'accepted'},{...patch,notes:'x'.repeat(2001)},{...patch,assignee:'Name\nOther'},{...patch,notes:'bad\u0000text'}])assert.throws(()=>canonicalEnquiryPatch(invalid),AdminEnquiryError);
});

test('detail reads enforce exact ID and current permissions, never widening to another enquiry',async()=>{
  const f=fixture();assert.equal((await getAdminEnquiry(f,id)).id,id);assert.ok(f.calls.some(x=>x[0]==='eq'&&x[1]==='id'&&x[2]===id));const wrong=fixture({one:{...record,id:submissionId}});await assert.rejects(getAdminEnquiry(wrong,id),error=>error.code==='invalid_response');
});


test('valid database Unicode bounds are counted as codepoints when reading public enquiries and follow-up notes',()=>{
  const valid={...record,organization_name:'😀'.repeat(120),contact_name:'😀'.repeat(80),locality:'😀'.repeat(100),notes:'😀'.repeat(2000),assignee:'😀'.repeat(254),data:{...record.data,schoolName:'😀'.repeat(120),contactName:'😀'.repeat(80),city:'😀'.repeat(100),needs:'😀'.repeat(500)}};
  const dto=toAdminEnquiry(valid);assert.equal(Array.from(dto.data.needs).length,500);assert.equal(Array.from(dto.notes).length,2000);assert.equal(Array.from(dto.assignee).length,254);
  assert.throws(()=>toAdminEnquiry({...valid,data:{...valid.data,needs:'😀'.repeat(501)}}),AdminEnquiryError);
});


test('status-only follow-up edits preserve SQL-valid Unicode notes and assignees without truncation',()=>{
  const saved=toAdminEnquiry({...record,notes:'😀'.repeat(2000),assignee:'😀'.repeat(254)});
  const attempt=createEnquiryAttempt(saved,{...enquiryFollowUp(saved),status:'contacted'},requestId);
  assert.equal(attempt.patch.status,'contacted');assert.equal(attempt.patch.notes,saved.notes);assert.equal(attempt.patch.assignee,saved.assignee);
  assert.throws(()=>createEnquiryAttempt(saved,{...enquiryFollowUp(saved),notes:'😀'.repeat(2001)},requestId),AdminEnquiryError);
  assert.throws(()=>createEnquiryAttempt(saved,{...enquiryFollowUp(saved),assignee:'😀'.repeat(255)},requestId),AdminEnquiryError);
});
