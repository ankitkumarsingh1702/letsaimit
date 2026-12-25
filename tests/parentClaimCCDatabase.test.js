import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';
import {readFile,readdir} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {drainParentClaimEmails} from '../supabase/functions/_shared/parent-claim-worker.js';
import {classifyParentClaimSmtp} from '../supabase/functions/_shared/parent-claim-cc.js';

const sha=value=>createHash('sha256').update(value).digest('hex');
const owner={id:randomUUID(),email:'owner@example.test'},staff={id:randomUUID(),email:'staff@example.test'},guardian={id:randomUUID(),email:'guardian@example.test'};
const copies=[owner.email,staff.email],configuration=JSON.stringify(copies);
const smtp=(parent,cc)=>({phase:'smtp',parent,cc,uniqueEnvelopeCount:3});

test('required parent CC has durable fixed-role SMTP evidence and preserves historical invitation history',async t=>{
 const db=new PGlite();t.after(()=>db.close());
 await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin;create schema auth;
 create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,raw_app_meta_data jsonb);
 create table auth.identities(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users(id)on delete cascade,provider text,identity_data jsonb);
 create function auth.jwt()returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
 create function auth.uid()returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
 grant usage on schema auth to anon,authenticated;grant execute on function auth.jwt(),auth.uid()to anon,authenticated;`);
 const directory=new URL('../supabase/migrations/',import.meta.url),files=(await readdir(directory)).filter(x=>x.endsWith('.sql')).sort();
 const forward='20261224174618_parent_claim_required_cc_delivery.sql',forwardIndex=files.indexOf(forward);
 assert.equal(forwardIndex,38);
 assert.deepEqual(files.slice(forwardIndex+1),['20261225055330_reddit_attribution.sql']);
 for(const file of files.slice(0,forwardIndex))await db.exec(await readFile(new URL(file,directory),'utf8'));
 for(const user of[owner,staff,guardian]){await db.query('insert into auth.users values($1,$2,now(),$3)',[user.id,user.email,{provider:'google'}]);await db.query('insert into auth.identities(user_id,provider,identity_data)values($1,$2,$3)',[user.id,'google',{email:user.email,email_verified:true}]);}
 await db.query('insert into public.allowed_admins(email,is_owner)values($1,true),($2,false)',copies);
 let tx=false;
 const query=async(sql,args=[])=>{if(!tx)return db.query(sql,args);await db.exec('savepoint call_cc');try{return await db.query(sql,args);}catch(error){await db.exec('rollback to call_cc');throw error;}finally{await db.exec('release call_cc');}};
 async function as(role,user,fn){await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify(user?{sub:user.id,email:user.email,app_metadata:{provider:'google'}}:{})]);await db.exec('set role '+role);try{return await fn();}finally{await db.exec('reset role');await db.query("select set_config('request.jwt.claims','{}',false)");}}
 const rpc=async(name,args=[])=>(await query(`select public.${name}(${args.map((_,i)=>'$'+(i+1)).join(',')})v`,args)).rows[0].v;
 const service=(name,args=[])=>as('service_role',null,()=>rpc(name,args));
 const stage=async(email=guardian.email)=>(await service('stage_parent_profile_family',[{importKey:randomUUID(),source:{spreadsheetId:'SyntheticSheetForCC123',sheetId:12,rowNumber:15},email,parentName:'Synthetic guardian',phone:'+919876543210',phoneCountry:'IN',community:'',address:'',eligible:true,holdReason:'',children:[{childName:'Synthetic child',age:'9'}]}])).family;
 const invite=async f=>service('create_parent_profile_invitation',[f.id,f.revision,new Date(Date.now()+86400000).toISOString()]);
 // These five synthetic pre39 rows stand for the already-sent historical cohort.
 for(let index=0;index<5;index++){
  const family=await stage(`legacy-${index}@example.test`),queued=await invite(family);await service('set_parent_profile_dispatch',[true]);const job=await service('claim_parent_claim_email');
  await service('set_parent_claim_email_token',[job.id,job.leaseToken,sha('synthetic-legacy-token-'+index)]);
  assert.equal(await service('begin_parent_claim_email_send',[job.id,job.leaseToken,family.email]),true);assert.equal(await service('finish_parent_claim_email',[job.id,job.leaseToken,'sent','']),true);assert.equal(job.id,queued.invitation.id);
 }
 await service('set_parent_profile_dispatch',[false]);
 const old=(await query('select jsonb_agg(to_jsonb(i)order by id)v from private.parent_profile_invitations i')).rows[0].v;
 await db.exec(await readFile(new URL(forward,directory),'utf8'));
 const upgraded=(await query('select jsonb_agg(to_jsonb(i)order by id)v from private.parent_profile_invitations i')).rows[0].v;
 assert.deepEqual(upgraded.map(({cc_required,cc_recipients,delivery_receipt,...legacy})=>legacy),old);
 assert.ok(upgraded.every(i=>i.cc_required===false&&i.cc_recipients===null&&i.delivery_receipt===null));
 assert.equal(sha(await readFile(new URL('20261224153038_parent_profile_preonboarding_claim.sql',directory),'utf8')),'414bfccf71a36165097fb37d45bb6fa612d66662af11cff0b928050d4880501c');
 assert.equal(sha(await readFile(new URL(forward,directory),'utf8')),'f8f9a6fe1ae1ba907ba1f113b46d9ea30aa178d344ae31866f87087d98240d53');
 // Exercise CC39 against its real historical cohort, then carry the unrelated
 // compatible forward40 before running every existing SMTP/privacy scenario.
 const unchangedContract=async()=>sha(JSON.stringify((await db.query(`select n.nspname,p.proname,p.oid::text,p.prosrc,
  p.proowner::text,p.proacl::text,p.prosecdef,p.proleakproof,p.provolatile,p.proisstrict,p.proparallel,p.proconfig,
  p.prokind,p.prolang::text,p.prorettype::text,p.proargtypes::text from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname in ('public','private') and p.oid not in ('private.registration_fields_without_billing(jsonb)'::regprocedure,
   'private.analytics_monitor_snapshot_valid(jsonb,date)'::regprocedure) order by n.nspname,p.proname,p.oid`)).rows));
 const beforeCompatible=await unchangedContract(),settingsBefore=(await query('select to_jsonb(s)v from private.parent_profile_settings s')).rows;
 for(const file of files.slice(forwardIndex+1))await db.exec(await readFile(new URL(file,directory),'utf8'));
 assert.equal(await unchangedContract(),beforeCompatible,'forward40 preserves every unrelated function body, owner, ACL and execution contract, including required-CC SMTP protections');
 assert.deepEqual((await query('select jsonb_agg(to_jsonb(i)order by id)v from private.parent_profile_invitations i')).rows[0].v,upgraded,'forward40 does not relabel or resend historical invitations');
 assert.deepEqual((await query('select to_jsonb(s)v from private.parent_profile_settings s')).rows,settingsBefore,'forward40 preserves the paused parent dispatch configuration');
 const each=(name,fn)=>t.test(name,async()=>{await db.exec('begin');tx=true;try{await fn();}finally{await db.exec('rollback');tx=false;}});
 const start=async(email=guardian.email)=>{const f=await stage(email),queued=await invite(f);await service('set_parent_profile_dispatch',[true]);const job=await service('claim_parent_claim_email');await service('set_parent_claim_email_token',[job.id,job.leaseToken,sha('synthetic-new-'+job.id)]);return{f,queued,job};};
 const begin=({f,job},values=copies)=>service('begin_parent_claim_email_send_cc',[job.id,job.leaseToken,f.email,values]);
 const finish=({job},value,code='')=>service('finish_parent_claim_email_cc',[job.id,job.leaseToken,value,code]);
 const stored=async id=>(await query('select * from private.parent_profile_invitations where id=$1',[id])).rows[0];
 await each('new CC functions are service-only, private helper/table/columns stay inaccessible',async()=>{
  for(const name of['begin_parent_claim_email_send_cc(uuid,uuid,text,text[])','finish_parent_claim_email_cc(uuid,uuid,jsonb,text)'])for(const role of['anon','authenticated'])assert.equal((await query('select has_function_privilege($1,$2,$3)v',[role,'public.'+name,'EXECUTE'])).rows[0].v,false);
  for(const role of['anon','authenticated','service_role']){assert.equal((await query("select has_function_privilege($1,'private.parent_claim_cc_addresses(text[])','EXECUTE')v",[role])).rows[0].v,false);assert.equal((await query("select has_any_column_privilege($1,'private.parent_profile_invitations','SELECT,INSERT,UPDATE')v",[role])).rows[0].v,false);}
 });
 await each('new default requires CC and old begin/finish cannot bypass its receipt contract',async()=>{
  const s=await start();assert.equal((await stored(s.job.id)).cc_required,true);assert.equal((await service('prepare_parent_claim_email',[s.job.id,s.job.leaseToken])).ccRequired,true);
  assert.equal(await service('begin_parent_claim_email_send',[s.job.id,s.job.leaseToken,s.f.email]),false);assert.equal(await service('finish_parent_claim_email',[s.job.id,s.job.leaseToken,'not_sent','']),false);assert.equal((await stored(s.job.id)).state,'processing');
 });
 await each('current membership is required for both configured copies without requiring recipients to sign up',async()=>{
  const s=await start();await query('delete from public.allowed_admins where email=$1',[staff.email]);assert.equal(await begin(s),null);assert.equal((await stored(s.job.id)).send_started_at,null);
  await query('insert into public.allowed_admins(email,is_owner)values($1,false)',[staff.email]);await query('delete from auth.users where id=$1',[staff.id]);assert.equal((await begin(s)).ok,true);assert.deepEqual((await stored(s.job.id)).cc_recipients,copies);
 });
 await each('database validates mailboxes and snapshots only the canonical current pair at begin',async()=>{
  const s=await start();for(const values of[[copies[0]],['Name <owner@example.test>',copies[1]],['owner@example.test\nBcc:other@example.test',copies[1]],[copies[0],copies[0]]])await assert.rejects(begin(s,values),{code:'22023'});
  assert.equal(await begin(s,[copies[0],'not-admin@example.test']),null);
  assert.deepEqual(await begin(s,[copies[1].toUpperCase(),copies[0],copies[0]]),{ok:true,ccEmails:copies,ccHeaderEmails:copies,uniqueEnvelopeCount:3});
  assert.deepEqual((await stored(s.job.id)).cc_recipients,copies);
 });
 await each('parent accepted and one CC rejected or unknown is sent with exact durable partial evidence and no parent retry',async()=>{
  const s=await start();await begin(s);assert.equal(await finish(s,smtp('accepted',['accepted','rejected'])),true);
  const row=await stored(s.job.id);assert.equal(row.state,'sent');assert.equal(row.delivery_receipt.parent,'accepted');assert.deepEqual(row.delivery_receipt.cc,['accepted','rejected']);assert.equal(row.delivery_receipt.uniqueEnvelopeCount,3);assert.equal(row.delivery_receipt.attempt,1);assert.ok(row.token_hash);assert.ok(row.sent_at);assert.equal(await service('claim_parent_claim_email'),null);
 });
 await each('CC accepted while parent rejected is quarantined and cannot automatically resend either role',async()=>{
  const s=await start();await begin(s);assert.equal(await finish(s,smtp('rejected',['accepted','accepted'])),true);assert.equal((await stored(s.job.id)).state,'unconfirmed');assert.equal(await service('claim_parent_claim_email'),null);assert.ok((await stored(s.job.id)).token_hash);
 });
 await each('all explicit SMTP rejects retry with backoff; not_attempted never becomes a recipient rejection',async()=>{
  const s=await start();await begin(s);await finish(s,smtp('rejected',['rejected','rejected']),'transport_failure');let row=await stored(s.job.id);assert.equal(row.state,'pending');assert.equal(row.token_hash,null);assert.ok(Date.parse(row.next_attempt_at)>Date.now()-1000);assert.equal(await service('claim_parent_claim_email'),null);
  await query("update private.parent_profile_invitations set next_attempt_at=now()-interval '1 second'where id=$1",[s.job.id]);const job=await service('claim_parent_claim_email');await service('set_parent_claim_email_token',[job.id,job.leaseToken,sha('synthetic-auth-rejection')]);assert.equal((await begin({...s,job})).ok,true);
  const senderRejected=classifyParentClaimSmtp({recipientEmail:s.f.email,ccEmails:copies,error:{command:'MAIL FROM',responseCode:550}});
  await finish({job},senderRejected,'transport_failure');row=await stored(job.id);assert.equal(row.state,'pending');assert.equal(row.token_hash,null);assert.equal(row.send_started_at,null);assert.equal(row.delivery_receipt.phase,'not_attempted');assert.deepEqual(row.delivery_receipt.cc,['not_attempted','not_attempted']);assert.equal(row.delivery_receipt.uniqueEnvelopeCount,null);assert.equal(await service('claim_parent_claim_email'),null);
 });
 await each('To and CC overlap deduplicates the envelope while fixed recipient roles stay consistent',async()=>{
  const s=await start(owner.email);assert.deepEqual(await begin(s),{ok:true,ccEmails:copies,ccHeaderEmails:[staff.email],uniqueEnvelopeCount:2});
  await assert.rejects(finish(s,{phase:'smtp',parent:'accepted',cc:['rejected','accepted'],uniqueEnvelopeCount:2}),{code:'22023'});
  await finish(s,{phase:'smtp',parent:'accepted',cc:['accepted','accepted'],uniqueEnvelopeCount:2});const row=await stored(s.job.id);assert.equal(row.state,'sent');assert.equal(row.delivery_receipt.uniqueEnvelopeCount,2);assert.deepEqual(row.delivery_receipt.cc,['accepted','accepted']);
 });
 await each('malformed, oversized, private and premature receipts cannot establish delivery',async()=>{
  const s=await start();await assert.rejects(finish(s,smtp('accepted',['accepted','accepted'])),{code:'22023'});await begin(s);
  for(const value of[{...smtp('accepted',['accepted','accepted']),body:'private'},{...smtp('accepted',['accepted','accepted']),phase:null},smtp('accepted',['accepted']),{...smtp('accepted',['accepted','accepted']),uniqueEnvelopeCount:2},smtp('accepted',['accepted','private-provider-response'])])await assert.rejects(finish(s,value),{code:'22023'});
  assert.equal((await stored(s.job.id)).state,'sending');assert.equal((await stored(s.job.id)).delivery_receipt,null);
 });
 await each('actual worker and native SQL record partial SMTP without token/body/provider leakage or duplicate parent sends',async()=>{
  const f=await stage();await invite(f);await service('set_parent_profile_dispatch',[true]);const messages=[];
  const nativeRpc=(name,args)=>as('service_role',null,async()=>{const keys=Object.keys(args);return(await query(`select public.${name}(${keys.map((k,i)=>`${k}=>$${i+1}`).join(',')})v`,Object.values(args))).rows[0].v;});
  const drain=()=>drainParentClaimEmails({rpc:nativeRpc,sendEmail:async m=>{messages.push(m);return{accepted:true,deliveryReceipt:classifyParentClaimSmtp({recipientEmail:m.recipientEmail,ccEmails:m.ccEmails,result:{accepted:[m.recipientEmail,copies[0]],rejected:[copies[1]]}})};},dashboardOrigin:'https://uat.letsaimit.com',ccConfiguration:configuration,maxJobs:4});
  const result=await drain();assert.equal(result.sent,1);assert.equal(result.ccAccepted,1);assert.equal(result.ccRejected,1);assert.equal(messages.length,1);assert.equal((await drain()).processed,0);
  const token=messages[0].text.match(/#token=([a-f0-9]{64})/)[1],row=(await query('select * from private.parent_profile_invitations where family_id=$1',[f.id])).rows[0];assert.equal(row.token_hash,sha(token));assert.equal(row.state,'sent');assert.doesNotMatch(JSON.stringify(row.delivery_receipt),new RegExp(token+'|Synthetic child|provider-response'));assert.deepEqual(row.delivery_receipt.cc,['accepted','rejected']);
  const admin=await as('authenticated',owner,()=>rpc('list_parent_profile_onboarding'));const current=admin.families.find(x=>x.id===f.id).invitation;assert.equal(current.ccRequired,true);assert.deepEqual(current.ccRecipients,copies);assert.deepEqual(current.deliveryReceipt.cc,['accepted','rejected']);
 });
 await each('required-CC lease uncertainty stays quarantined and never invents a delivery receipt',async()=>{
  const s=await start();await begin(s);await query("update private.parent_profile_invitations set lease_until=now()-interval '1 second'where id=$1",[s.job.id]);assert.equal(await service('claim_parent_claim_email'),null);const row=await stored(s.job.id);assert.equal(row.state,'unconfirmed');assert.equal(row.delivery_receipt,null);assert.deepEqual(row.cc_recipients,copies);
 });
});
