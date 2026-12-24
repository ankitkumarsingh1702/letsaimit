import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,randomBytes,createHash} from 'node:crypto';
import {readFile,readdir} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {drainParentClaimEmails} from '../supabase/functions/_shared/parent-claim-worker.js';

const owner={id:randomUUID(),email:'owner@example.test'},parent={id:randomUUID(),email:'parent@example.test'},other={id:randomUUID(),email:'other@example.test'};
const consent={guardianConsent:true,termsAccepted:true,consentVersion:'2026-12-24',termsVersion:'2026-11-05'};
const hash=t=>createHash('sha256').update(t).digest('hex');
const claims=u=>({sub:u.id,email:u.email,app_metadata:{provider:'google'}});
const source={spreadsheetId:'SyntheticSheet123456789',sheetId:16604368,rowNumber:5};
const input=(overrides={})=>({importKey:randomUUID(),source,email:parent.email,parentName:'Synthetic guardian',phone:'+919876543210',phoneCountry:'IN',community:'',address:'Synthetic address',eligible:true,holdReason:'',children:[{childName:'Synthetic child',age:'9',school:'',sport:'',community:''}],...overrides});
const edit=f=>({parentName:f.parentName,phone:f.phone,phoneCountry:f.phoneCountry,community:f.community,address:f.address,children:f.children.map(({id,childName,age,school,sport,community})=>({id,childName,age,school,sport,community}))});

test('legacy preprofiles require a real Google claim without fabricating registration, consent, payment or acquisition',async t=>{
 const db=new PGlite();t.after(()=>db.close());
 await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin;
 create schema auth;create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,raw_app_meta_data jsonb);
 create table auth.identities(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users(id) on delete cascade,provider text,identity_data jsonb);
 create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
 create function auth.uid() returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
 grant usage on schema auth to anon,authenticated;grant execute on function auth.jwt(),auth.uid() to anon,authenticated;`);
 const directory=new URL('../supabase/migrations/',import.meta.url);
 const files=(await readdir(directory)).filter(x=>x.endsWith('.sql')).sort();
 for(const file of files)await db.exec(await readFile(new URL(file,directory),'utf8'));
 for(const u of [owner,parent,other]){
  await db.query('insert into auth.users values($1,$2,now(),$3)',[u.id,u.email,{provider:'google'}]);
  await db.query('insert into auth.identities(user_id,provider,identity_data) values($1,$2,$3)',[u.id,'google',{email:u.email,email_verified:true}]);
 }
 await db.query('insert into public.allowed_admins(email,is_owner) values($1,true)',[owner.email]);
 let tx=false;
 const query=async(sql,args=[])=>{
  if(!tx)return db.query(sql,args);
  await db.exec('savepoint isolated_call');
  try{return await db.query(sql,args);}catch(error){await db.exec('rollback to isolated_call');throw error;}finally{await db.exec('release isolated_call');}
 };
 async function as(role,user,fn){await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify(user?claims(user):{})]);await db.exec(`set role ${role}`);try{return await fn();}finally{await db.exec('reset role');await db.query("select set_config('request.jwt.claims','{}',false)");}}
 const rpc=async(name,args=[])=>(await query(`select public.${name}(${args.map((_,i)=>'$'+(i+1)).join(',')}) value`,args)).rows[0].value;
 const service=(name,args=[])=>as('service_role',null,()=>rpc(name,args));
 const actor=(u,name,args=[])=>as('authenticated',u,()=>rpc(name,args));
 const stage=async payload=>(await service('stage_parent_profile_family',[payload])).family;
 const read=async(id)=>(await query('select private.parent_profile_projection($1) value',[id])).rows[0].value;
 // These retained scenarios exercise the original non-CC invitation protocol on
 // the full schema. Required-CC defaults and new RPCs have their own end-to-end suite.
 const invite=async f=>{const value=await service('create_parent_profile_invitation',[f.id,f.revision,new Date(Date.now()+86400000).toISOString()]);await query('update private.parent_profile_invitations set cc_required=false where id=$1',[value.invitation.id]);return value;};
 const ready=async(payload=input())=>{
  let f=await stage(payload);const invitation=await invite(f);f=invitation.family;
  await service('set_parent_profile_dispatch',[true]);const job=await service('claim_parent_claim_email');
  assert.equal(job.id,invitation.invitation.id);
  const token=randomBytes(32).toString('hex');
  assert.equal(await service('set_parent_claim_email_token',[job.id,job.leaseToken,hash(token)]),true);
  assert.equal(await service('begin_parent_claim_email_send',[job.id,job.leaseToken,payload.email]),true);
  assert.equal(await service('finish_parent_claim_email',[job.id,job.leaseToken,'sent','']),true);
  return {f,token,job};
 };
 const each=(name,fn)=>t.test(name,async()=>{await db.exec('begin');tx=true;try{await fn();}finally{await db.exec('rollback');tx=false;}});
 // Operator owner is authenticated, not the database owner's session identity.
 await each('all private tables have RLS, no direct service/app access, and explicit RPC grants',async()=>{
  for(const name of ['parent_profile_settings','parent_profile_families','parent_profile_children','parent_profile_allowlist','parent_profile_invitations']){
   assert.equal((await query('select relrowsecurity v from pg_class where oid=$1::regclass',['private.'+name])).rows[0].v,true);
   for(const role of ['anon','authenticated','service_role'])assert.equal((await query('select has_table_privilege($1,$2,$3)v',[role,'private.'+name,'SELECT,INSERT,UPDATE,DELETE'])).rows[0].v,false);
  }
  for(const [name,args]of [['stage_parent_profile_family',[input()]],['set_parent_profile_dispatch',[true]],['claim_parent_claim_email',[]],['set_parent_claim_email_token',[randomUUID(),randomUUID(),'a'.repeat(64)]]]){
   await assert.rejects(actor(parent,name,args),{code:'42501'});await as('anon',null,()=>assert.rejects(rpc(name,args),{code:'42501'}));
  }
  await assert.rejects(actor(parent,'list_parent_profile_onboarding'),{code:'42501'});
  assert.equal((await actor(owner,'list_parent_profile_onboarding')).dispatchEnabled,false);
  assert.equal(await service('claim_parent_claim_email'),null);
 });
 await each('import is exact-key idempotent, keeps siblings distinct and creates only private parent eligibility',async()=>{
  const payload=input({children:[{childName:'First synthetic child',age:'8'},{childName:'Second synthetic child',age:'10'}]});
  const f=await stage(payload);assert.equal(f.children.length,2);assert.notEqual(f.children[0].id,f.children[1].id);assert.equal(f.claimedAt,null);assert.equal(f.profileComplete,true);
  assert.equal((await service('stage_parent_profile_family',[payload])).duplicate,true);
  await assert.rejects(service('stage_parent_profile_family',[{...payload,parentName:'Changed source'}]),{code:'PT409'});
  await assert.rejects(service('stage_parent_profile_family',[{...payload,importKey:randomUUID()}]),{code:'PT409'});
  assert.deepEqual((await query('select email,enabled from private.parent_profile_allowlist')).rows,[{email:parent.email,enabled:true}]);
  assert.equal((await query('select count(*)::int n from auth.users')).rows[0].n,3);
  for(const table of ['public.registrations','private.billing_accounts','private.billing_invoices','private.admin_notification_outbox','private.notification_activity','private.blog_growth_monitor_snapshots'])assert.equal((await query('select count(*)::int n from '+table)).rows[0].n,0);
  assert.equal((await query('select count(*)::int n from public.allowed_admins')).rows[0].n,1);
  assert.equal((await query('select consent is null v from private.parent_profile_families where id=$1',[f.id])).rows[0].v,true);
 });
 await each('source and fields are bounded, unapproved child/link fields rejected, held parents have no eligible access',async()=>{
  for(const payload of [input({source:{...source,rowNumber:0}}),input({notes:'health details'}),input({phone:'+12025550123'}),input({children:[{childName:'x',age:'19'}]}),input({children:[{childName:'x',age:'9',parent_user_id:other.id}]})])await assert.rejects(service('stage_parent_profile_family',[payload]),{code:'22023'});
  const held=await stage(input({eligible:false,holdReason:'inactive'}));
  assert.equal((await query('select enabled from private.parent_profile_allowlist where family_id=$1',[held.id])).rows[0].enabled,false);
  await assert.rejects(invite(held),{code:'PT410'});
  const state=(await actor(owner,'list_parent_profile_onboarding')).families[0];assert.equal(state.state,'held');assert.deepEqual(state.source,source);assert.ok(state.readinessIssues.includes('held'));
 });
 await each('queueing keeps delivery OFF, records no raw token and does not call the send boundary',async()=>{
  const f=await stage(input());const queued=await invite(f);
  assert.equal(queued.invitation.state,'pending');assert.equal(await service('claim_parent_claim_email'),null);
  const row=(await query('select * from private.parent_profile_invitations')).rows[0];assert.equal(row.token_hash,null);assert.equal(row.send_started_at,null);
  assert.equal((await query('select dispatch_enabled from private.parent_profile_settings')).rows[0].dispatch_enabled,false);
  const again=await invite(queued.family);assert.equal(again.duplicate,true);assert.equal(again.invitation.id,queued.invitation.id);
  assert.equal((await query('select count(*)::int n from private.parent_profile_invitations')).rows[0].n,1);
 });
 await each('preview checks exact Google identity and is a read-only non-consuming projection',async()=>{
  const {f,token}=await ready();
  const snapshot=async()=>(await query('select * from private.parent_profile_invitations')).rows;
  const before=await snapshot();
  await assert.rejects(actor(other,'preview_parent_profile_claim',[token]),{code:'PT410'});
  await assert.rejects(actor(parent,'preview_parent_profile_claim',['a'.repeat(64)]),{code:'PT410'});
  const preview=await actor(parent,'preview_parent_profile_claim',[token]);assert.equal(preview.family.id,f.id);assert.equal(preview.claimed,false);assert.equal(preview.consentVersion,consent.consentVersion);
  assert.deepEqual(await snapshot(),before);assert.doesNotMatch(JSON.stringify(preview),/token_hash|lease|import_key|fingerprint|recipient_email/);
  await as('authenticated',parent,async()=>{await db.exec('set transaction read only');assert.equal((await query("select current_setting('transaction_read_only') v")).rows[0].v,'on');assert.equal((await rpc('preview_parent_profile_claim',[token])).family.id,f.id);assert.deepEqual(await rpc('list_my_parent_profiles'),{families:[]});});
 });
 await each('live Auth confirmation/provider and verified Google identity cannot be forged by JWT user metadata',async()=>{
  const {token}=await ready();
  for(const change of ["update auth.users set email_confirmed_at=null where id=$1","update auth.users set raw_app_meta_data='{\"provider\":\"email\"}' where id=$1","update auth.identities set provider='email' where user_id=$1","update auth.identities set identity_data=identity_data||'{\"email_verified\":false}' where user_id=$1"]){
   await db.exec('savepoint identity_change');await query(change,[parent.id]);
   await assert.rejects(actor(parent,'preview_parent_profile_claim',[token]),{code:'42501'});
   await db.exec('rollback to identity_change');await db.exec('release identity_change');
  }
  await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({...claims(parent),email:other.email,user_metadata:{email_verified:true}})]);await db.exec('set role authenticated');
  try{await assert.rejects(rpc('preview_parent_profile_claim',[token]),{code:'42501'});}finally{await db.exec('reset role');}
 });
 await each('explicit claim requires complete core details, correct consent and current revision; unknown optional data remains pending',async()=>{
  const {f,token}=await ready();
  for(const c of [{...consent,guardianConsent:false},{...consent,termsAccepted:false},{...consent,consentVersion:'old'},{...consent,billingConsent:true}])await assert.rejects(actor(parent,'confirm_parent_profile_claim',[token,f.revision,c]),{code:'22023'});
  await assert.rejects(actor(parent,'confirm_parent_profile_claim',[token,f.revision+1,consent]),{code:'PT409'});
  const empty=edit(f);empty.children[0].age='';await assert.rejects(actor(parent,'confirm_parent_profile_claim',[token,f.revision,consent,empty]),{code:'22023'});
  const corrected=edit(f);corrected.parentName='Reviewed guardian';
  const claim=await actor(parent,'confirm_parent_profile_claim',[token,f.revision,consent,corrected]);
  assert.equal(claim.ok,true);assert.equal(claim.duplicate,false);assert.equal(claim.family.parentName,'Reviewed guardian');assert.equal(claim.family.children[0].sport,'');assert.equal(claim.family.revision,f.revision+1);
  assert.equal((await actor(parent,'confirm_parent_profile_claim',[token,f.revision,consent,corrected])).duplicate,true);
  await assert.rejects(actor(parent,'confirm_parent_profile_claim',[token,f.revision,consent,{...corrected,parentName:'Changed retry'}]),{code:'PT409'});
  await assert.rejects(actor(other,'confirm_parent_profile_claim',[token,f.revision,consent]),{code:'PT410'});
  assert.equal((await actor(parent,'list_my_parent_profiles')).families.length,1);assert.deepEqual(await actor(other,'list_my_parent_profiles'),{families:[]});
  const stored=(await query('select * from private.parent_profile_families where id=$1',[f.id])).rows[0];assert.equal(stored.owner_user_id,parent.id);assert.deepEqual(stored.consent,consent);assert.ok(stored.claimed_at);
  for(const table of ['public.registrations','private.billing_accounts','private.billing_invoices','private.notification_activity'])assert.equal((await query('select count(*)::int n from '+table)).rows[0].n,0);
 });
 await each('owned corrections preserve email/source/link IDs, reject cross-family children and stale saves',async()=>{
  const {f,token}=await ready();const claim=await actor(parent,'confirm_parent_profile_claim',[token,f.revision,consent]);const p=edit(claim.family);p.children[0].school='Reviewed school';
  const saved=await actor(parent,'save_my_parent_profile',[f.id,claim.family.revision,p]);assert.equal(saved.family.children[0].school,'Reviewed school');
  await assert.rejects(actor(parent,'save_my_parent_profile',[f.id,claim.family.revision,p]),{code:'PT409'});
  await assert.rejects(actor(other,'save_my_parent_profile',[f.id,saved.family.revision,p]),{code:'42501'});
  for(const bad of [{...p,email:other.email},{...p,parentName:''},{...p,phone:'+12025550123'},{...p,children:[{...p.children[0],id:randomUUID()}]},{...p,children:[{...p.children[0],linkedRegistrationId:randomUUID()}]}])await assert.rejects(actor(parent,'save_my_parent_profile',[f.id,saved.family.revision,bad]),{code:'22023'});
  assert.equal((await read(f.id)).email,parent.email);assert.deepEqual((await query('select source from private.parent_profile_families')).rows[0].source,source);
 });
 await each('email token is hash-only, unusable before begin, and each send rechecks gate/recipient/hash/current eligibility',async()=>{
  const f=await stage(input());const queued=await invite(f);await service('set_parent_profile_dispatch',[true]);const job=await service('claim_parent_claim_email');
  assert.equal((await service('prepare_parent_claim_email',[job.id,job.leaseToken])).recipientEmail,parent.email);
  assert.equal(await service('begin_parent_claim_email_send',[job.id,job.leaseToken,parent.email]),false);
  const token=randomBytes(32).toString('hex');await service('set_parent_claim_email_token',[job.id,job.leaseToken,hash(token)]);
  await assert.rejects(actor(parent,'preview_parent_profile_claim',[token]),{code:'PT410'});
  assert.equal(await service('begin_parent_claim_email_send',[job.id,job.leaseToken,other.email]),false);
  assert.equal((await query('select token_hash from private.parent_profile_invitations where id=$1',[job.id])).rows[0].token_hash,hash(token));
  assert.doesNotMatch(JSON.stringify((await actor(owner,'list_parent_profile_onboarding'))),new RegExp(token+'|'+hash(token)));
  await service('set_parent_profile_dispatch',[false]);assert.equal(await service('begin_parent_claim_email_send',[job.id,job.leaseToken,parent.email]),false);
  assert.equal((await query('select state from private.parent_profile_invitations where id=$1',[queued.invitation.id])).rows[0].state,'cancelled');
 });
 await each('uncertain SMTP outcomes quarantine while proven rejection clears hash and retries with bounded backoff',async()=>{
  const f=await stage(input());await invite(f);await service('set_parent_profile_dispatch',[true]);let job=await service('claim_parent_claim_email');const token=randomBytes(32).toString('hex');
  await service('set_parent_claim_email_token',[job.id,job.leaseToken,hash(token)]);await service('begin_parent_claim_email_send',[job.id,job.leaseToken,parent.email]);
  await service('finish_parent_claim_email',[job.id,job.leaseToken,'unconfirmed','delivery_unconfirmed']);assert.equal(await service('claim_parent_claim_email'),null);
  assert.equal((await query('select state from private.parent_profile_invitations')).rows[0].state,'unconfirmed');
  const after=await service('create_parent_profile_invitation',[f.id,(await read(f.id)).revision,new Date(Date.now()+86400000).toISOString()]);assert.equal(after.duplicate,true);
  // A separate eligible family proves the definite-not-sent retry path.
  const g=await stage(input({email:other.email}));await invite(g);job=await service('claim_parent_claim_email');await service('set_parent_claim_email_token',[job.id,job.leaseToken,hash(randomBytes(32).toString('hex'))]);
  await service('finish_parent_claim_email',[job.id,job.leaseToken,'not_sent','transport_failure']);
  const retry=(await query('select * from private.parent_profile_invitations where id=$1',[job.id])).rows[0];assert.equal(retry.state,'pending');assert.equal(retry.token_hash,null);assert.equal(retry.attempts,1);assert.ok(new Date(retry.next_attempt_at)>new Date());
 });
 await each('expiry, allowlist revocation and explicit cancellation invalidate claims without leaking children',async()=>{
  const {f,token}=await ready();
  await db.exec('savepoint expires');await query("update private.parent_profile_invitations set expires_at=now()-interval '1 second'");await assert.rejects(actor(parent,'preview_parent_profile_claim',[token]),{code:'PT410'});await db.exec('rollback to expires');await db.exec('release expires');
  await db.exec('savepoint revoked');await query('update private.parent_profile_allowlist set enabled=false');await assert.rejects(actor(parent,'confirm_parent_profile_claim',[token,f.revision,consent]),{code:'PT410'});await db.exec('rollback to revoked');await db.exec('release revoked');
  const cancelled=await actor(owner,'cancel_parent_profile_invitation',[f.id,f.revision]);assert.equal(cancelled.ok,true);await assert.rejects(actor(parent,'preview_parent_profile_claim',[token]),{code:'PT410'});
 });
 await each('reviewed links require actual verified owner and claim ID, never matching contact email alone',async()=>{
  const payload={full_name:'Other guardian',email:parent.email,phone:'+12025550123',metadata:{submissionId:randomUUID(),formType:'trial',childName:'Existing child',age:'9',community:'Existing place',sport:'Basketball',phoneCountry:'US',guardianConsent:true,consentVersion:'2026-11-09'}};
  const saved=await actor(other,'submit_registration',[payload]);
  await assert.rejects(stage(input({children:[{childName:'Synthetic child',age:'9',linkedRegistrationId:saved.id}]})),{code:'PT409'});
  const f=await stage(input({email:other.email,children:[{childName:'Synthetic child',age:'9',linkedRegistrationId:saved.id}]}));assert.equal(f.children[0].linkedRegistrationId,saved.id);
  assert.equal((await query('select parent_user_id from public.registrations where id=$1',[saved.id])).rows[0].parent_user_id,other.id);
 });
 await each('reviewed linked fields materialize for a null claim and explicit optional clears remain authoritative',async()=>{
  const registration={full_name:'Verified existing guardian',email:parent.email,phone:'+12025550123',metadata:{submissionId:randomUUID(),formType:'trial',childName:'Existing child',age:'9',school:'Legacy school',community:'Legacy community',sport:'Basketball',phoneCountry:'US',guardianConsent:true,consentVersion:'2026-11-09'}};
  const saved=await actor(parent,'submit_registration',[registration]);
  // Synthetic historical fixture: current public submission deliberately drops
  // school. Preserve an explicit legacy school value to exercise its fallback.
  await db.exec('alter table public.registrations disable trigger user');
  try{await query('update public.registrations set metadata=metadata||$2::jsonb where id=$1',[saved.id,{school:'Legacy school'}]);}
  finally{await db.exec('alter table public.registrations enable trigger user');}
  const {f,token}=await ready(input({children:[{childName:'Reviewed child',age:'9',school:'',sport:'',community:'',linkedRegistrationId:saved.id}]}));
  assert.equal(f.children[0].school,'Legacy school');assert.equal(f.children[0].sport,'Basketball');assert.equal(f.children[0].community,'Legacy community');
  const claimed=await actor(parent,'confirm_parent_profile_claim',[token,f.revision,consent]);
  assert.equal(claimed.family.children[0].school,'Legacy school');assert.equal(claimed.family.children[0].sport,'Basketball');assert.equal(claimed.family.children[0].community,'Legacy community');
  const correction=edit(claimed.family);correction.children[0].school='';correction.children[0].sport='';correction.children[0].community='';
  const cleared=await actor(parent,'save_my_parent_profile',[f.id,claimed.family.revision,correction]);assert.deepEqual(edit(cleared.family),correction);
  assert.equal((await actor(parent,'list_my_parent_profiles')).families[0].children[0].school,'');
  const retry=await actor(parent,'confirm_parent_profile_claim',[token,f.revision,consent]);assert.equal(retry.duplicate,true);assert.equal(retry.family.children[0].school,'');
  const original=(await query('select metadata from public.registrations where id=$1',[saved.id])).rows[0].metadata;assert.equal(original.school,'Legacy school');assert.equal(original.sport,'Basketball');
 });
 await each('an initial explicit correction can clear linked optional values without a false saved receipt',async()=>{
  const registration={full_name:'Verified existing guardian',email:parent.email,phone:'+12025550123',metadata:{submissionId:randomUUID(),formType:'trial',childName:'Existing child',age:'9',school:'Legacy school',community:'Legacy community',sport:'Basketball',phoneCountry:'US',guardianConsent:true,consentVersion:'2026-11-09'}};
  const saved=await actor(parent,'submit_registration',[registration]);
  // Synthetic historical fixture: current public submission deliberately drops
  // school. Preserve an explicit legacy school value to exercise its fallback.
  await db.exec('alter table public.registrations disable trigger user');
  try{await query('update public.registrations set metadata=metadata||$2::jsonb where id=$1',[saved.id,{school:'Legacy school'}]);}
  finally{await db.exec('alter table public.registrations enable trigger user');}
  const {f,token}=await ready(input({children:[{childName:'Reviewed child',age:'9',school:'',sport:'',community:'',linkedRegistrationId:saved.id}]}));
  const correction=edit(f);correction.children[0].school='';correction.children[0].sport='';correction.children[0].community='';
  const claimed=await actor(parent,'confirm_parent_profile_claim',[token,f.revision,consent,correction]);assert.deepEqual(edit(claimed.family),correction);
  const listed=(await actor(parent,'list_my_parent_profiles')).families[0];assert.equal(listed.children[0].school,'');assert.equal(listed.children[0].sport,'');assert.equal(listed.children[0].community,'');
 });
 await each('real deletion preparation scrubs claimed profile/allowlist/jobs and blocks stale JWTs',async()=>{
  const {f,token}=await ready();await actor(parent,'confirm_parent_profile_claim',[token,f.revision,consent]);
  await service('prepare_account_deletion',[parent.id,'2026-11-11',true]);
  assert.equal((await query('select count(*)::int n from private.parent_profile_allowlist')).rows[0].n,0);
  const erased=(await query('select * from private.parent_profile_families')).rows[0];assert.ok(erased.deleted_at);assert.equal(erased.parent_name,'');assert.equal(erased.phone,'');assert.deepEqual(erased.source,{});assert.equal(erased.consent,null);
  assert.equal((await query('select child_name from private.parent_profile_children')).rows[0].child_name,'');assert.equal((await query('select token_hash from private.parent_profile_invitations')).rows[0].token_hash,null);
  await assert.rejects(actor(parent,'list_my_parent_profiles'),{code:'42501'});
 });
 await each('actual mail duty interoperates with real RPCs and keeps the raw capability out of storage',async()=>{
  const f=await stage(input());await invite(f);const sent=[];
  const nativeRpc=async(name,args)=>as('service_role',null,async()=>{
   const keys=Object.keys(args);assert.ok(keys.every(k=>/^p_[a-z_]+$/.test(k)));
   return (await query(`select public.${name}(${keys.map((k,i)=>`${k}=>$${i+1}`).join(',')}) value`,Object.values(args))).rows[0].value;
  });
  const drain=()=>drainParentClaimEmails({rpc:nativeRpc,sendEmail:async message=>{sent.push(message);return {accepted:true};},dashboardOrigin:'https://uat.letsaimit.com',maxJobs:4});
  assert.equal((await drain()).processed,0);assert.equal(sent.length,0);
  await service('set_parent_profile_dispatch',[true]);const result=await drain();assert.equal(result.sent,1);assert.equal(result.processed,1);assert.equal(sent.length,1);assert.equal(sent[0].recipientEmail,parent.email);
  const token=sent[0].text.match(/#token=([0-9a-f]{64})/)[1];
  const stored=(await query('select * from private.parent_profile_invitations')).rows[0];assert.equal(stored.token_hash,hash(token));assert.equal(stored.state,'sent');assert.ok(stored.send_started_at);assert.doesNotMatch(JSON.stringify(stored),new RegExp(token));
  assert.doesNotMatch(sent[0].text,/Synthetic child|Synthetic address|SyntheticSheet/);
  const preview=await actor(parent,'preview_parent_profile_claim',[token]);assert.equal(preview.family.id,f.id);
  await actor(parent,'confirm_parent_profile_claim',[token,preview.family.revision,consent]);assert.equal((await actor(parent,'list_my_parent_profiles')).families.length,1);
 });
 await each('a live invitation has one outstanding lease and expired uncertain work cannot auto-resend',async()=>{
  const f=await stage(input());await invite(f);await service('set_parent_profile_dispatch',[true]);const job=await service('claim_parent_claim_email');assert.ok(job);assert.equal(await service('claim_parent_claim_email'),null);
  await query("update private.parent_profile_invitations set lease_until=now()-interval '1 second' where id=$1",[job.id]);
  assert.equal(await service('claim_parent_claim_email'),null);const row=(await query('select * from private.parent_profile_invitations where id=$1',[job.id])).rows[0];assert.equal(row.state,'unconfirmed');assert.equal(row.failure_code,'delivery_unconfirmed');
  assert.equal(await service('finish_parent_claim_email',[job.id,job.leaseToken,'not_sent','transport_failure']),false);
 });
 await each('proven not-sent attempts stop at five and cannot authorize a sent receipt before begin',async()=>{
  const f=await stage(input());await invite(f);await service('set_parent_profile_dispatch',[true]);
  for(let attempt=1;attempt<=5;attempt++){
   const job=await service('claim_parent_claim_email');assert.equal(job.attempt,attempt);
   await assert.rejects(service('finish_parent_claim_email',[job.id,job.leaseToken,'sent','']),{code:'22023'});
   assert.equal(await service('finish_parent_claim_email',[job.id,job.leaseToken,'not_sent','transport_failure']),true);
   await query("update private.parent_profile_invitations set next_attempt_at=now()-interval '1 second' where id=$1",[job.id]);
  }
  assert.equal(await service('claim_parent_claim_email'),null);const row=(await query('select * from private.parent_profile_invitations')).rows[0];assert.equal(row.state,'failed');assert.equal(row.attempts,5);assert.equal(row.token_hash,null);
 });
 await each('Auth deletion fallback scrubs an unclaimed matching-email profile rather than resurrecting it',async()=>{
  const payload=input();const f=await stage(payload);await query('delete from auth.users where id=$1',[parent.id]);
  assert.equal(await read(f.id),null);assert.equal((await query('select count(*)::int n from private.parent_profile_allowlist')).rows[0].n,0);
  await assert.rejects(service('stage_parent_profile_family',[payload]),{code:'PT409'});
 });
});
