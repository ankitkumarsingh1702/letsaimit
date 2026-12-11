import test from 'node:test';
import assert from 'node:assert/strict';
import { ENQUIRY_CONSENT_VERSION, PublicEnquiryError, submitEnquiry } from '../src/lib/publicEnquiry.js';
import { ENQUIRY_DRAFT_TTL_MS, clearEnquiryDraft, createEnquiryDraft, createEnquiryMemoryStorage, freshestEnquiryDraft, matchingEnquirySubmissionId, readEnquiryDraft, storeEnquiryDraft } from '../src/features/enquiries/enquiryDraft.js';

const id='dc456832-851f-4872-8774-f8fd2b893996';
const savedId='4eac548a-80ae-42b2-b5b4-bdfcb07fd5bc';
const school={...createEnquiryDraft('school'),schoolName:' Fixture school ',contactName:'Fixture adult',city:'Bengaluru',phone:'+1 (202) 555-0123',needs:'A PE enquiry'};
const society={...createEnquiryDraft('society'),societyName:'Fixture society',locality:'Bengaluru',contactName:'Fixture adult',phone:'9876543210',role:'Resident',childrenCount:'not sure',space:'Court'};
const request={formType:'school',data:school,consent:{agreed:true},submissionId:id};
const receipt={ok:true,id:savedId,submissionId:id,formType:'school',savedAt:'2026-12-11T12:00:00Z',duplicate:false};
const client=run=>({rpc:(name,args)=>({abortSignal:signal=>run(name,args,signal)})});
const storage=()=>{const entries=new Map();return{entries,getItem:key=>entries.get(key)??null,setItem:(key,value)=>entries.set(key,value),removeItem:key=>entries.delete(key)};};

test('public enquiries use one native RPC with current contact consent and no parent identity or unrelated fields',async()=>{
  let observed;let saved=0;
  const data=await submitEnquiry({...request,data:{...school,childName:'must not be sent',userId:'must not be trusted'}},{client:client(async(name,args)=>{observed={name,args};return{data:receipt,error:null};}),onSaved:()=>saved++});
  assert.equal(observed.name,'submit_enquiry');assert.equal(observed.args.payload.consent.version,ENQUIRY_CONSENT_VERSION);assert.equal(ENQUIRY_CONSENT_VERSION,'2026-12-11');
  assert.equal(observed.args.payload.data.schoolName,'Fixture school');assert.equal(observed.args.payload.data.phone,'+12025550123');assert.equal(Object.hasOwn(observed.args.payload.data,'childName'),false);assert.equal(Object.hasOwn(observed.args.payload,'userId'),false);
  assert.equal(saved,1);assert.deepEqual(data,receipt);
});

test('unchanged native duplicate receipts confirm success without counting a second saved event',async()=>{
  let saved=0;const result=await submitEnquiry(request,{client:client(async()=>({data:{...receipt,duplicate:true}})),onSaved:()=>saved++});assert.equal(result.duplicate,true);assert.equal(saved,0);
});

test('society data deterministically normalizes its allowed estimate and phone without adding an analysis stage',async()=>{
  await submitEnquiry({...request,formType:'society',data:society},{client:client(async(name,{payload})=>{assert.equal(payload.data.childrenCount,'Not sure');assert.equal(payload.data.phone,'9876543210');assert.equal(payload.formType,'society');return{data:{...receipt,formType:'society'}};})});
});

for(const [name,invalid] of Object.entries({wrongType:{...receipt,formType:'society'},wrongSubject:{...receipt,submissionId:savedId},missingRow:{...receipt,id:''},wrongDate:{...receipt,savedAt:'not-a-date'},missingDuplicate:{...receipt,duplicate:undefined},rejected:{...receipt,ok:false}})){
  test(name+' acknowledgement cannot claim a saved public enquiry',async()=>{
    await assert.rejects(submitEnquiry(request,{client:client(async()=>({data:invalid})),onSaved:()=>assert.fail('must not report saved')}),error=>error instanceof PublicEnquiryError&&error.uncertain===true);
  });
}

for(const [code,expected] of [['PT429','rate_limit'],['PT409','conflict'],['23505','conflict'],['22023','validation_error'],['42501','unavailable']]){
  test('native '+code+' preserves a safe actionable public error without exposing provider details',async()=>{
    await assert.rejects(submitEnquiry(request,{client:client(async()=>({error:{code,message:'PRIVATE provider detail',details:code==='22023'?'phone':'PRIVATE'}}))}),error=>error.code===expected&&!error.message.includes('PRIVATE')&&!error.message.includes('Google')&&(code!=='22023'||error.field==='phone'));
  });
}

test('missing consent, explicit stale policy and malformed fields never reach the database',async()=>{
  const noCall=client(()=>assert.fail('invalid request must not reach RPC'));
  for(const invalid of [{...request,consent:{agreed:false}},{...request,consent:{agreed:true,version:'2026-11-05'}},{...request,formType:'trial'},{...request,formType:'__proto__'},{...request,data:{...school,phone:'abc9876543210'}},{...request,data:{...school,needs:'x'.repeat(501)}},{...request,submissionId:'bad'}])await assert.rejects(submitEnquiry(invalid,{client:noCall}),PublicEnquiryError);
});

test('connection failure and timeout keep an uncertain outcome and never invent a successful receipt',async()=>{
  await assert.rejects(submitEnquiry(request,{client:client(async()=>{throw new TypeError('PRIVATE');})}),error=>error.uncertain&&!error.message.includes('PRIVATE'));
  await assert.rejects(submitEnquiry(request,{timeoutMs:2,client:client((_n,_a,signal)=>new Promise((_resolve,reject)=>signal.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError')),{once:true})))}),error=>error.code==='timeout'&&error.uncertain===true);
  await assert.rejects(submitEnquiry(request,{client:null}),error=>error.code==='unavailable'&&error.uncertain===false);
});

test('analytics failure cannot turn a matching saved receipt into a failed submission',async()=>{
  const result=await submitEnquiry(request,{client:client(async()=>({data:receipt})),onSaved:()=>{throw new Error('analytics unavailable');}});assert.equal(result.ok,true);
});

test('tab drafts restore bounded answers but carry no consent or automatic send authority',()=>{
  const tab=storage();assert.equal(storeEnquiryDraft('school',{...school,consent:true,terms:true,userId:'private'},{},tab,1000),true);
  const restored=readEnquiryDraft('school',tab,1001);assert.equal(restored.values.schoolName,school.schoolName);assert.equal(restored.submissionId,null);assert.equal(Object.hasOwn(restored.values,'consent'),false);assert.equal(Object.hasOwn(restored.values,'userId'),false);
  assert.equal(tab.entries.size,1);assert.doesNotMatch([...tab.entries.values()][0],/"agreed"|"consent":true|"userId"/);
});

test('an uncertain request keeps the same UUID across nonconsuming refresh/reopen reads and fresh consent',()=>{
  const tab=storage();storeEnquiryDraft('society',society,{submissionId:id,step:2},tab,1000);
  assert.equal(readEnquiryDraft('society',tab,1001).submissionId,id);assert.equal(readEnquiryDraft('society',tab,1002).step,2);
  assert.equal(matchingEnquirySubmissionId('society',society,tab,1003),id);
  // A fresh consent checkbox is deliberately outside stored values and cannot replace the retry ID.
  storeEnquiryDraft('society',society,{submissionId:id,step:2},tab,1004);assert.equal(matchingEnquirySubmissionId('society',society,tab,1005),id);
});

test('edited payloads cannot inherit an uncertain request ID, while canonical formatting remains the same request',()=>{
  const tab=storage();storeEnquiryDraft('school',school,{submissionId:id},tab,1000);
  assert.equal(matchingEnquirySubmissionId('school',{...school,phone:'+12025550123',schoolName:'Fixture school'},tab,1001),id);
  assert.equal(matchingEnquirySubmissionId('school',{...school,needs:'Changed enquiry'},tab,1001),null);
  storeEnquiryDraft('school',{...school,needs:'Changed enquiry'},{},tab,1002);assert.equal(readEnquiryDraft('school',tab,1003).submissionId,null);
});

test('drafts expire exactly at 30 minutes and future or malformed entries cannot revive a retry',()=>{
  const tab=storage();storeEnquiryDraft('school',school,{submissionId:id},tab,1000);assert.equal(readEnquiryDraft('school',tab,1000+ENQUIRY_DRAFT_TTL_MS-1).submissionId,id);assert.equal(readEnquiryDraft('school',tab,1000+ENQUIRY_DRAFT_TTL_MS),null);assert.equal(tab.entries.size,0);
  storeEnquiryDraft('school',school,{submissionId:id},tab,1000);assert.equal(readEnquiryDraft('school',tab,999),null);
  tab.setItem('letsaimit.enquiry.draft.school.v1','{bad');assert.equal(readEnquiryDraft('school',tab,1001),null);assert.equal(tab.entries.size,0);
});

test('tampered retry signatures lose send identity while valid bounded answers remain available for review',()=>{
  const tab=storage();storeEnquiryDraft('school',school,{submissionId:id},tab,1000);const key='letsaimit.enquiry.draft.school.v1';const entry=JSON.parse(tab.getItem(key));entry.values.needs='Edited outside the form';tab.setItem(key,JSON.stringify(entry));const restored=readEnquiryDraft('school',tab,1001);assert.equal(restored.submissionId,null);assert.equal(restored.values.needs,'Edited outside the form');
});

test('storage restrictions are optional and do not throw or create consent authority',()=>{
  const blocked={getItem(){throw new Error('blocked');},setItem(){throw new Error('blocked');},removeItem(){throw new Error('blocked');}};
  assert.equal(storeEnquiryDraft('school',school,{submissionId:id},blocked,1000),false);assert.equal(readEnquiryDraft('school',blocked,1001),null);assert.equal(matchingEnquirySubmissionId('school',school,blocked,1001),null);assert.doesNotThrow(()=>clearEnquiryDraft('school',blocked));
});

test('success clears only its form draft and leaves other public/parent flows separate',()=>{
  const tab=storage();tab.setItem('letsaimit.parent.draft.trial.v1','parent fixture');storeEnquiryDraft('school',school,{submissionId:id},tab,1000);storeEnquiryDraft('society',society,{},tab,1000);clearEnquiryDraft('school',tab);assert.equal(readEnquiryDraft('school',tab,1001),null);assert.ok(readEnquiryDraft('society',tab,1001));assert.equal(tab.getItem('letsaimit.parent.draft.trial.v1'),'parent fixture');
});


test('restricted-browser modal memory keeps a retry through close/reopen without outliving the tab draft expiry',()=>{
  const memory=createEnquiryMemoryStorage();storeEnquiryDraft('society',society,{submissionId:id,step:2},memory,1000);
  const kept=readEnquiryDraft('society',memory,2000);assert.equal(kept.submissionId,id);assert.equal(kept.savedAt,1000);
  // Reopening can cache a persisted snapshot without extending its original expiry.
  storeEnquiryDraft('society',kept.values,{submissionId:kept.submissionId,step:kept.step},memory,kept.savedAt);
  assert.equal(readEnquiryDraft('society',memory,1000+ENQUIRY_DRAFT_TTL_MS),null);
});


test('a readable tab with failed writes cannot roll a newer modal draft and UUID back to an older request',()=>{
  const disk=storage(), memory=createEnquiryMemoryStorage();
  const laterId='7dcbe088-e8a2-4cf5-9c46-e17145617e4e';
  const edited={...society,message:'Newer edited request'};
  storeEnquiryDraft('society',society,{submissionId:id,step:2},disk,1000);
  const partial={getItem:disk.getItem,removeItem:disk.removeItem,setItem(){throw new Error('quota');}};
  assert.equal(storeEnquiryDraft('society',edited,{submissionId:laterId,step:2},memory,2000),true);
  assert.equal(storeEnquiryDraft('society',edited,{submissionId:laterId,step:2},partial,2000),false);
  const restored=freshestEnquiryDraft('society',memory,partial,3000);
  assert.equal(restored.submissionId,laterId);assert.equal(restored.values.message,edited.message);
  assert.equal(restored.savedAt,2000);assert.equal(restored.expiresAt,2000+ENQUIRY_DRAFT_TTL_MS);
  assert.equal(readEnquiryDraft('society',disk,3000).submissionId,id,'the stale readable disk fixture remains unchanged');
  assert.equal(freshestEnquiryDraft('society',memory,partial,2000+ENQUIRY_DRAFT_TTL_MS),null,'restoration never renews either snapshot');
});

test('memory wins equal timestamps while a genuinely newer valid persisted draft remains authoritative',()=>{
  const disk=storage(), memory=createEnquiryMemoryStorage();const edited={...society,message:'Latest same-millisecond edit'};
  storeEnquiryDraft('society',society,{submissionId:id},disk,1000);storeEnquiryDraft('society',edited,{},memory,1000);
  assert.equal(freshestEnquiryDraft('society',memory,disk,1001).values.message,edited.message);
  assert.equal(freshestEnquiryDraft('society',memory,disk,1001).submissionId,null,'new edit cannot inherit the old request identity');
  storeEnquiryDraft('society',society,{submissionId:id},disk,2000);
  assert.equal(freshestEnquiryDraft('society',memory,disk,2001).submissionId,id);
});
