import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { billingReceipt, createRazorpayClient } from '../supabase/functions/_shared/razorpay-billing.js';

const migrations=new URL('../supabase/migrations/',import.meta.url);
const names=(await readdir(migrations)).filter(name=>name.endsWith('.sql')).sort();
const admin={id:randomUUID(),email:'runtime-owner@example.test'},parent={id:randomUUID(),email:'runtime-parent@example.test'};
const claims=user=>({sub:user.id,email:user.email,app_metadata:{provider:'google'}});

async function setup(t,{beforeRuntime=false}={}){
  const db=new PGlite();t.after(()=>db.close());
  await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin;
    create schema auth;create table auth.users(id uuid primary key,email text);
    create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
    create function auth.uid() returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
    grant usage on schema auth to anon,authenticated;grant execute on function auth.jwt(),auth.uid() to anon,authenticated;`);
  for(const user of [admin,parent])await db.query('insert into auth.users(id,email) values($1,$2)',[user.id,user.email]);
  const applied=beforeRuntime?names.filter(name=>name<'20261213185930'):names;
  for(const name of applied)await db.exec(await readFile(new URL(name,migrations),'utf8'));
  await db.query('insert into public.allowed_admins(email,is_owner) values($1,true)',[admin.email]);
  await db.exec('update private.billing_settings set enabled=true where id');
  const rpc=async(name,args=[])=>(await db.query(`select public.${name}(${args.map((_,i)=>'$'+(i+1)).join(',')}) value`,args)).rows[0].value;
  async function as(role,user,fn){await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify(user?claims(user):{})]);await db.exec(`set role ${role}`);try{return await fn();}finally{await db.exec('reset role');}}
  const service=(name,args=[])=>as('service_role',null,()=>rpc(name,args));
  const terms=await rpc('get_billing_terms');
  const input={full_name:'Synthetic runtime parent',email:parent.email,phone:'+12025550123',metadata:{submissionId:randomUUID(),formType:'enrol',childName:'Synthetic runtime child',age:'9',community:'Synthetic community',sport:'Basketball',phoneCountry:'US',address:'Synthetic address',note:'',guardianConsent:true,termsAccepted:true,consentVersion:'2026-11-09',termsVersion:'2026-11-05',billingConsent:true,billingTermsVersion:terms.version,billingPricingMode:'custom_quote'}};
  const receipt=await as('authenticated',parent,()=>rpc('submit_registration',[JSON.stringify(input)]));
  await as('authenticated',admin,()=>rpc('review_registration',[receipt.id,'accepted',1,600000]));
  const invoice=(await db.query('select * from private.billing_invoices')).rows[0];
  await db.query("update private.billing_invoices set provider_invoice_id='inv_RuntimeSynthetic',status='pending',provider_status='issued',payment_url='https://rzp.io/i/synthetic',checked_at=now()-interval '2 days' where id=$1",[invoice.id]);
  const clearJobs=()=>db.exec("update private.billing_jobs set state='cancelled',lease_token=null,lease_until=null where state in ('pending','processing','sending')");
  await clearJobs();
  const job=async(kind='reconcile_invoice',dedupe='runtime:'+randomUUID())=>{
    const id=randomUUID();await db.query('insert into private.billing_jobs(id,invoice_id,kind,dedupe_key) values($1,$2,$3,$4)',[id,invoice.id,kind,dedupe]);
    return {id,lease:await service('claim_billing_job')};
  };
  const row=async id=>(await db.query('select * from private.billing_jobs where id=$1',[id])).rows[0];
  const bill=async()=>(await db.query('select * from private.billing_invoices where id=$1',[invoice.id])).rows[0];
  return {db,rpc,as,service,invoice,clearJobs,job,row,bill,applyRemaining:async()=>{for(const name of names.filter(name=>!applied.includes(name)))await db.exec(await readFile(new URL(name,migrations),'utf8'));}};
}

test('full migrations bound billing failure regeneration while preserving truthful provider accounting',async t=>{
  const {db,service,invoice,clearJobs,job,row,bill}=await setup(t);
  const initial=await bill();
  for(const [index,seconds] of [900,3600,21600,86400,86400].entries()){
    await clearJobs();await db.query("update private.billing_invoices set reconcile_retry_after=now()-interval '1 second' where id=$1",[invoice.id]);
    const current=await job();assert.equal(current.lease.id,current.id);
    assert.equal(await service('finish_billing_job',[current.id,current.lease.leaseToken,'failed','provider_mismatch']),true);
    const failed=await bill();assert.equal(failed.reconcile_failures,Math.min(4,index+1));
    assert.equal((await db.query("select private.billing_job_retry_ready($1,'send_reminder',now()) ready",[invoice.id])).rows[0].ready,false,'a grouped reminder cannot bypass the provider cooldown');
    const delay=(new Date(failed.reconcile_retry_after)-Date.now())/1000;assert.ok(delay>seconds-3&&delay<=seconds+1,`${delay} near ${seconds}`);
    assert.deepEqual(failed.checked_at,initial.checked_at);assert.equal(failed.paid_paise,initial.paid_paise);assert.equal(failed.amount_paise,initial.amount_paise);
    const before=(await db.query('select count(*)::int n from private.billing_jobs')).rows[0].n;
    await db.query("select private.enqueue_billing_work_at(now()+interval '6 minutes')");
    assert.equal((await db.query("select count(*)::int n from private.billing_jobs where kind='reconcile_invoice' and state in ('pending','processing')")).rows[0].n,0);
    assert.equal((await row(current.id)).state,'failed');
    assert.ok((await db.query('select count(*)::int n from private.billing_jobs')).rows[0].n>=before);
  }
  await t.test('existing pending work waits, then one retry is eligible; repeated enqueue does not duplicate it',async()=>{
    const waiting=await job();assert.equal(waiting.lease,null);
    assert.equal(await service('claim_billing_job'),null);
    await db.query("update private.billing_invoices set reconcile_retry_after=now()-interval '1 second' where id=$1",[invoice.id]);
    await service('enqueue_billing_work');await service('enqueue_billing_work');
    assert.equal((await db.query("select count(*)::int n from private.billing_jobs where kind='reconcile_invoice' and state='pending'")).rows[0].n,1);
    const lease=await service('claim_billing_job');assert.equal(lease.id,waiting.id);
    await service('finish_billing_job',[lease.id,lease.leaseToken,'done','']);
  });
  await t.test('new provider binding and valid saved snapshot clear cooldown; rejected snapshots do not',async()=>{
    await db.query("update private.billing_invoices set reconcile_failures=4,reconcile_retry_after=now()+interval '1 day' where id=$1",[invoice.id]);
    const bad={provider_invoice_id:'inv_Wrong',receipt:'LAI'+invoice.id.replaceAll('-',''),currency:'INR',amount_paise:600000,paid_paise:0,refunded_paise:0,provider_status:'issued',payment_url:'https://rzp.io/i/synthetic',invoice_url:'https://rzp.io/i/synthetic',paid_at:null,captured:false};
    await assert.rejects(service('save_billing_provider_snapshot',[invoice.id,JSON.stringify(bad)]),{code:'22023'});
    assert.equal((await bill()).reconcile_failures,4);
    await db.query("update private.billing_invoices set provider_invoice_id='inv_RuntimeChanged' where id=$1",[invoice.id]);
    assert.equal((await bill()).reconcile_failures,0);assert.equal((await bill()).reconcile_retry_after,null);
    await db.query("update private.billing_invoices set reconcile_failures=3,reconcile_retry_after=now()+interval '6 hours' where id=$1",[invoice.id]);
    assert.equal(await service('save_billing_provider_snapshot',[invoice.id,JSON.stringify({...bad,provider_invoice_id:'inv_RuntimeChanged'})]),true);
    const saved=await bill();assert.equal(saved.reconcile_failures,0);assert.equal(saved.reconcile_retry_after,null);assert.notEqual(new Date(saved.checked_at).getTime(),new Date(initial.checked_at).getTime());assert.equal(saved.paid_paise,0);
  });
  await t.test('an exhausted reconciliation lease also backs off instead of regenerating another job',async()=>{
    await clearJobs();const current=await job();
    await db.query("update private.billing_jobs set attempts=8,lease_until=now()-interval '1 second' where id=$1",[current.id]);
    assert.equal(await service('claim_billing_job'),null);assert.equal((await row(current.id)).state,'failed');
    const failed=await bill();assert.equal(failed.reconcile_failures,1);assert.ok(new Date(failed.reconcile_retry_after)>new Date());
    await service('enqueue_billing_work');
    assert.equal((await db.query("select count(*)::int n from private.billing_jobs where kind='reconcile_invoice' and state='pending'")).rows[0].n,0);
  });
});

test('forward upgrade quarantines in-flight legacy mail without changing accounting or reopening delivery',async t=>{
  const {db,service,job,row,bill,applyRemaining}=await setup(t,{beforeRuntime:true});
  const before=await bill();const current=await job('send_invoice');assert.equal((await row(current.id)).state,'processing');
  await applyRemaining();
  const after=await bill();for(const key of ['id','provider_invoice_id','paid_paise','refunded_paise','amount_paise','checked_at'])assert.deepEqual(after[key],before[key],key);
  assert.equal((await row(current.id)).state,'unconfirmed');
  assert.equal(await service('finish_billing_job',[current.id,current.lease.leaseToken,'retry','send_failure']),false);
  assert.equal(await service('claim_billing_job'),null);
});

test('same-parent reminder cooldown excludes only the actual payable invoice cohort',async t=>{
  const {db,invoice}=await setup(t);
  const blockedId=randomUUID();
  await db.query(`insert into private.billing_invoices(id,account_id,kind,period_start,due_date,base_amount_paise,status,provider_invoice_id,provider_status,payment_url,checked_at,reconcile_failures,reconcile_retry_after)
    select $1,account_id,'one_off',period_start,due_date,base_amount_paise,'pending','inv_RuntimeBlocked','issued','https://rzp.io/i/blocked',checked_at,4,now()+interval '1 day'
    from private.billing_invoices where id=$2`,[blockedId,invoice.id]);
  const at=(await db.query("select ((now() at time zone 'Asia/Kolkata')::date+time '09:00') at time zone 'Asia/Kolkata' at")).rows[0].at;
  const ready=async()=>(await db.query("select private.billing_job_retry_ready($1,'send_reminder',$2) ready",[invoice.id,at])).rows[0].ready;
  assert.equal(await ready(),false,'a cooled collectible bill must still hold its actual group');
  for(const excluded of ['held','unlinked'])await t.test(`${excluded} cooled bill cannot suppress another collectible bill's reminder`,async()=>{
    await db.exec('begin');
    try{
      if(excluded==='held')await db.query(`insert into private.billing_admin_invoice_changes(account_id,id,invoice_id,type,actor_email,amount_paise,previous_amount_paise,reason,status)
        select account_id,$1,id,'outstanding_adjusted',$2,100,amount_paise,'Synthetic pending correction','pending' from private.billing_invoices where id=$3`,[randomUUID(),admin.email,blockedId]);
      else await db.query("update private.billing_invoices set payment_url='' where id=$1",[blockedId]);
      assert.equal(await ready(),true,'the retry guard uses the same payable cohort as reminder preparation');
      await db.query('select private.enqueue_billing_work_at($1)',[at]);
      const reminder=(await db.query("select * from private.billing_jobs where kind='send_reminder'")).rows[0];
      assert.ok(reminder,'the valid remaining bill can enqueue a reminder');
      const token=randomUUID();
      await db.query("update private.billing_jobs set state='processing',attempts=1,lease_token=$2,lease_until=$3::timestamptz+interval '2 minutes' where id=$1",[reminder.id,token,at]);
      const prepared=(await db.query('select private.prepare_billing_job_at($1,$2,$3) value',[reminder.id,token,at])).rows[0].value;
      assert.equal(prepared.kind,'send_reminder');assert.equal(prepared.invoice_count,1);
      assert.deepEqual(prepared.invoices.map(value=>value.id),[invoice.id]);
      assert.deepEqual(prepared.preflight_invoices.map(value=>value.id),[invoice.id]);
    }finally{await db.exec('rollback');}
  });
});

test('full migrations quarantine uncertain billing mail and preserve current eligibility and service-only access',async t=>{
  const {db,rpc,as,service,invoice,clearJobs,job,row}=await setup(t);
  for(const state of ['processing','sending']){
    await clearJobs();const current=await job('send_invoice');
    assert.equal(await service('begin_billing_email_send',[current.id,randomUUID()]),false);
    if(state==='sending')assert.equal(await service('begin_billing_email_send',[current.id,current.lease.leaseToken]),true);
    await db.query("update private.billing_jobs set lease_until=now()-interval '1 second' where id=$1",[current.id]);
    assert.equal(await service('claim_billing_job'),null);assert.equal((await row(current.id)).state,'unconfirmed');
    assert.equal((await row(current.id)).failure_code,'delivery_unconfirmed');
    assert.equal(await service('finish_billing_job',[current.id,current.lease.leaseToken,'done','']),false);
  }
  await t.test('legacy SMTP retry cannot replay delivery; explicit nonacceptance retries with a fresh lease',async()=>{
    await clearJobs();const legacy=await job('send_invoice');
    assert.equal(await service('finish_billing_job',[legacy.id,legacy.lease.leaseToken,'retry','send_failure']),true);
    assert.equal((await row(legacy.id)).state,'unconfirmed');
    const rejected=await job('send_invoice');assert.equal(await service('begin_billing_email_send',[rejected.id,rejected.lease.leaseToken]),true);
    assert.equal(await service('finish_billing_job',[rejected.id,rejected.lease.leaseToken,'not_sent','send_failure']),true);
    assert.equal((await row(rejected.id)).state,'pending');
    await db.query("update private.billing_jobs set next_attempt_at=now()-interval '1 second' where id=$1",[rejected.id]);
    const retry=await service('claim_billing_job');assert.equal(retry.id,rejected.id);assert.notEqual(retry.leaseToken,rejected.lease.leaseToken);
    assert.equal(await service('begin_billing_email_send',[retry.id,rejected.lease.leaseToken]),false);
    assert.equal(await service('begin_billing_email_send',[retry.id,retry.leaseToken]),true);
    assert.equal(await service('finish_billing_job',[retry.id,retry.leaseToken,'done','']),true);assert.equal((await row(retry.id)).state,'done');
  });
  await t.test('an eligibility change before SMTP prevents the durable send marker',async()=>{
    await clearJobs();const current=await job('send_invoice');
    await db.query("update private.billing_invoices set status='cancelled' where id=$1",[invoice.id]);
    assert.equal(await service('begin_billing_email_send',[current.id,current.lease.leaseToken]),false);
    assert.equal((await row(current.id)).state,'cancelled');
  });
  await t.test('anonymous and signed-in roles cannot use private delivery or retry controls',async()=>{
    for(const [role,user]of [['anon',null],['authenticated',parent],['authenticated',admin]])await as(role,user,async()=>{
      await assert.rejects(rpc('begin_billing_email_send',[randomUUID(),randomUUID()]),{code:'42501'});
      await assert.rejects(db.query('select private.billing_provider_retry_ready($1,now())',[invoice.id]),{code:'42501'});
      await assert.rejects(db.query('update private.billing_invoices set reconcile_retry_after=null'),{code:'42501'});
    });
  });
});

test('verified nullable payment and explicit zero refunds later record only new processed refund deltas',async t=>{
  const {db,service,invoice,bill}=await setup(t);
  let phase='zero';const requests=[];
  const paymentId='pay_RuntimeAccounting',orderId='order_RuntimeAccounting';
  const paidAt=Math.floor(Date.now()/1000)-60;
  const processed={id:'rfnd_RuntimeFirst',payment_id:paymentId,currency:'INR',amount:100000,status:'processed'};
  const client=createRazorpayClient({keyId:'rzp_live_synthetic',keySecret:'synthetic-provider-secret',fetch:async(url,options)=>{
    assert.equal(options.method,'GET','reconciliation never creates a payment, refund or invoice');
    const path=new URL(url).pathname;requests.push(path);
    if(path==='/v1/invoices/inv_RuntimeSynthetic')return Response.json({entity:'invoice',id:'inv_RuntimeSynthetic',receipt:billingReceipt(invoice.id),currency:'INR',amount:600000,amount_paid:600000,amount_due:0,status:'paid',payment_id:paymentId,order_id:orderId,short_url:'https://rzp.io/i/synthetic',notes:{billing_id:invoice.id},paid_at:paidAt});
    if(path===`/v1/payments/${paymentId}`)return Response.json({entity:'payment',id:paymentId,invoice_id:null,order_id:orderId,currency:'INR',amount:600000,captured:true,status:phase==='full'?'refunded':'captured',amount_refunded:phase==='partial'||phase==='denied'?100000:phase==='full'?600000:0,refund_status:phase==='partial'||phase==='denied'?'partial':phase==='full'?'full':null,created_at:paidAt});
    if(path===`/v1/payments/${paymentId}/refunds`){
      if(phase==='denied')return Response.json({error:{description:'synthetic permission denied'}},{status:403});
      assert.notEqual(phase,'zero','an explicit verified zero needs no refund permission');
      return Response.json({items:[processed,...(phase==='full'?[{...processed,id:'rfnd_RuntimeSecond',amount:500000}]:[]),{...processed,id:'rfnd_RuntimePending',amount:50000,status:'pending'},{...processed,id:'rfnd_RuntimeFailed',amount:20000,status:'failed'}]});
    }
    throw new Error('unexpected provider request');
  }});
  const reconcile=async()=>client.reconcileInvoice((await db.query('select private.billing_invoice_dto($1) value',[invoice.id])).rows[0].value);
  const save=async snapshot=>{
    assert.equal(await service('save_billing_provider_snapshot',[invoice.id,JSON.stringify(snapshot)]),true);
    assert.equal(await service('save_billing_provider_snapshot',[invoice.id,JSON.stringify(snapshot)]),true,'duplicate verified snapshots do not duplicate money or mail jobs');
  };
  const movements=async()=>(await db.query('select kind,amount_paise,cumulative_paise from private.billing_ledger where invoice_id=$1 order by id',[invoice.id])).rows;
  let snapshot=await reconcile();assert.equal(snapshot.captured,true);assert.equal(snapshot.refunded_paise,0);assert.equal(requests.length,2);
  await save(snapshot);assert.deepEqual(await movements(),[{kind:'capture',amount_paise:600000,cumulative_paise:600000}]);
  assert.equal((await db.query("select count(*)::int n from private.billing_jobs where invoice_id=$1 and kind='send_receipt'",[invoice.id])).rows[0].n,1);
  phase='partial';requests.length=0;snapshot=await reconcile();assert.equal(snapshot.refunded_paise,100000);assert.equal(requests.length,3);await save(snapshot);
  phase='stale-zero';requests.length=0;snapshot=await reconcile();assert.equal(snapshot.refunded_paise,100000);assert.equal(requests.length,3,'a positive local refund retains authoritative listing despite stale zero aggregate fields');await save(snapshot);
  phase='full';requests.length=0;snapshot=await reconcile();assert.equal(snapshot.refunded_paise,600000);assert.equal(requests.length,3);await save(snapshot);
  assert.deepEqual(await movements(),[{kind:'capture',amount_paise:600000,cumulative_paise:600000},{kind:'refund',amount_paise:100000,cumulative_paise:100000},{kind:'refund',amount_paise:500000,cumulative_paise:600000}]);
  const final=await bill();assert.equal(final.paid_paise,600000);assert.equal(final.refunded_paise,600000);assert.equal(final.status,'refunded');
  assert.equal((await db.query("select count(*)::int n from private.billing_jobs where invoice_id=$1 and kind='send_refund'",[invoice.id])).rows[0].n,2);
  phase='denied';await assert.rejects(reconcile(),error=>error.code==='provider_rejected'&&error.status===403&&error.requestStage==='refund_list');
  assert.deepEqual(await bill(),final,'a denied nonzero refund read never fabricates a zero or mutates existing accounting');
});
