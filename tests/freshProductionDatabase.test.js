import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';

const productionRef='pppppppppppppppppppp',uatRef='uuuuuuuuuuuuuuuuuuuu';
const ownerEmail='approved.owner@gmail.com',coachEmail='verified.coach@example.test';
const acceptance=await readFile(new URL('../supabase/checks/fresh_production.sql',import.meta.url),'utf8');

test('fresh production acceptance checks the complete migration set without enabling delivery or creating application data',async t=>{
  const db=new PGlite();t.after(()=>db.close());
  await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin;
    create schema auth;create table auth.users(id uuid primary key,email text);
    create function auth.jwt() returns jsonb language sql stable as $$select '{}'::jsonb$$;
    create function auth.uid() returns uuid language sql stable as $$select null::uuid$$;
    grant usage on schema auth to anon,authenticated;
    grant execute on function auth.jwt(),auth.uid() to anon,authenticated;`);
  for(const [name,value] of Object.entries({production_ref:productionRef,uat_ref:uatRef,approved_owner_email:ownerEmail,approved_coach_email:coachEmail})){
    await db.query('select set_config($1,$2,false)',['letsaimit.'+name,value]);
  }
  await db.exec(await readFile(new URL('../supabase/checks/fresh_target_preflight.sql',import.meta.url),'utf8'));
  const directory=new URL('../supabase/migrations/',import.meta.url);
  const files=(await readdir(directory)).filter(name=>name.endsWith('.sql')).sort();
  const createdTables=[];
  for(const file of files){
    const source=await readFile(new URL(file,directory),'utf8');
    for(const [,name] of source.matchAll(/create table\s+([\w.]+)/gi))createdTables.push(name);
    await db.exec(source);
  }
  assert.equal(files.length,40);
  assert.deepEqual(files.slice(-2),['20261224174618_parent_claim_required_cc_delivery.sql','20261225055330_reddit_attribution.sql']);
  assert.equal(createdTables.length,44);
  for(const table of createdTables)assert.ok(acceptance.includes("'"+table+"'"),'Acceptance covers '+table);
  const bootstrap=await readFile(new URL('../supabase/bootstrap-owner.sql',import.meta.url),'utf8');
  await db.exec(bootstrap.replace('REPLACE_WITH_OWNER_GMAIL',ownerEmail));
  await db.query('update private.coaching_settings set default_coach_email=$1',[coachEmail]);
  assert.equal((await db.query('select private.activate_confirmed_students_default($1) changed',[coachEmail])).rows[0].changed,0);
  // Mock platform facilities unavailable in PGlite. These rows contain synthetic
  // URLs and a fake bearer, and never execute a scheduler or network request.
  await db.exec(`create schema net;create schema cron;create schema vault;
    create table cron.job(active boolean,schedule text,command text);
    create table vault.decrypted_secrets(name text,decrypted_secret text);
    create publication supabase_realtime for table public.registrations;`);
  for(const name of ['notification','billing','account_deletion','coaching']){
    await db.query('insert into cron.job values(true,$1,$2)',['* * * * *','select private.wake_'+name+'_worker();']);
  }
  await db.query('insert into cron.job values(true,$1,$2),(true,$3,$4)',[
    '30 3,5,7 * * *','select private.wake_analytics_monitor_worker();',
    '0 4 * * *','select private.prune_analytics_monitor();']);
  await db.query('insert into vault.decrypted_secrets values($1,$2),($3,$4),($5,$6)',[
    'letsaimit_notification_worker_url','https://'+productionRef+'.supabase.co/functions/v1/admin-notifications',
    'letsaimit_billing_worker_url','https://'+productionRef+'.supabase.co/functions/v1/billing-worker',
    'letsaimit_notification_worker_secret','synthetic-test-bearer-'.repeat(3)]);
  const verify=()=>db.exec(acceptance);
  const expectFailure=async(code)=>{
    try{await assert.rejects(verify(),error=>error.code==='P0001'&&error.message.includes(code));}
    finally{await db.exec('rollback');}
  };
  await t.test('all current database gates pass with empty application/Auth data',async()=>{
    await verify();
    assert.equal((await db.query('select count(*)::int n from auth.users')).rows[0].n,0);
    assert.deepEqual((await db.query('select email_enabled,manual_email_enabled,parent_attendance_email_enabled from private.coaching_settings')).rows,
      [{email_enabled:false,manual_email_enabled:false,parent_attendance_email_enabled:false}]);
    assert.deepEqual((await db.query('select enabled,delivery_enabled from private.analytics_monitor_settings')).rows,
      [{enabled:false,delivery_enabled:false}]);
    assert.deepEqual((await db.query('select enabled,delivery_enabled from private.blog_index_monitor_settings')).rows,
      [{enabled:false,delivery_enabled:false}]);
    for(const table of createdTables.filter(name=>!['public.allowed_admins','private.notification_settings','private.billing_settings','private.coaching_settings','private.analytics_monitor_settings','private.blog_index_monitor_settings','private.blog_growth_monitor_settings','private.parent_profile_settings'].includes(name))){
      assert.equal((await db.query('select count(*)::int n from '+table)).rows[0].n,0);
    }
  });
  await t.test('an unapproved owner or coach cannot satisfy a fresh acceptance',async()=>{
    await db.query("select set_config('letsaimit.approved_owner_email',$1,false)",['another.owner@gmail.com']);
    await expectFailure('FRESH_BACKEND_OWNER_REQUIRED');
    await db.query("select set_config('letsaimit.approved_owner_email',$1,false)",[ownerEmail]);
    await db.exec('update private.coaching_settings set confirmed_students_default_email=null');
    await expectFailure('FRESH_BACKEND_VERIFIED_COACH_REQUIRED');
    await db.query('update private.coaching_settings set confirmed_students_default_email=$1',[coachEmail]);
  });
  await t.test('parent email cannot be activated during fresh infrastructure acceptance',async()=>{
    await db.exec('update private.coaching_settings set parent_attendance_email_enabled=true');
    await expectFailure('FRESH_BACKEND_DISPATCH_MUST_STAY_DISABLED');
    await db.exec('update private.coaching_settings set parent_attendance_email_enabled=false');
  });
  await t.test('parent claim imports and delivery are private, empty and OFF on a fresh target',async()=>{
    assert.deepEqual((await db.query('select dispatch_enabled from private.parent_profile_settings')).rows,[{dispatch_enabled:false}]);
    for(const table of ['parent_profile_families','parent_profile_children','parent_profile_allowlist','parent_profile_invitations']){
      assert.equal((await db.query('select count(*)::int n from private.'+table)).rows[0].n,0);
      assert.equal((await db.query('select has_table_privilege($1,$2,$3)v',['service_role','private.'+table,'SELECT,INSERT,UPDATE,DELETE'])).rows[0].v,false);
    }
    await db.exec('update private.parent_profile_settings set dispatch_enabled=true');await expectFailure('FRESH_BACKEND_PARENT_CLAIM_DELIVERY_OFF_REQUIRED');
    await db.exec('update private.parent_profile_settings set dispatch_enabled=false');
    await db.exec('alter table private.parent_profile_settings alter column dispatch_enabled set default true');await expectFailure('FRESH_BACKEND_PARENT_CLAIM_DELIVERY_OFF_REQUIRED');
    await db.exec('alter table private.parent_profile_settings alter column dispatch_enabled set default false');
  });
  await t.test('cloud analytics collection and delivery remain disabled on fresh targets',async()=>{
    for(const column of ['enabled','delivery_enabled']){
      await db.exec(`update private.analytics_monitor_settings set ${column}=true`);
      await expectFailure('FRESH_BACKEND_DISPATCH_MUST_STAY_DISABLED');
      await db.exec(`update private.analytics_monitor_settings set ${column}=false`);
      await db.exec(`alter table private.analytics_monitor_settings alter column ${column} set default true`);
      await expectFailure('FRESH_BACKEND_ANALYTICS_CONFIGURATION_REQUIRED');
      await db.exec(`alter table private.analytics_monitor_settings alter column ${column} set default false`);
    }
    await verify();
  });
  await t.test('new parent invitations require recorded admin copies without exposing the service-only protocol',async()=>{
    await db.exec('alter table private.parent_profile_invitations alter column cc_required set default false');
    await expectFailure('FRESH_BACKEND_PARENT_CLAIM_CC_CONFIGURATION_REQUIRED');
    await db.exec('alter table private.parent_profile_invitations alter column cc_required set default true');
    for(const signature of ['begin_parent_claim_email_send_cc(uuid,uuid,text,text[])','finish_parent_claim_email_cc(uuid,uuid,jsonb,text)']){
      await db.exec('grant execute on function public.'+signature+' to authenticated');
      await expectFailure('FRESH_BACKEND_SERVICE_RPC_GRANT');
      await db.exec('revoke execute on function public.'+signature+' from authenticated');
    }
    await db.exec('grant execute on function private.parent_claim_cc_addresses(text[]) to service_role');
    await expectFailure('FRESH_BACKEND_PARENT_CLAIM_CC_CONFIGURATION_REQUIRED');
    await db.exec('revoke execute on function private.parent_claim_cc_addresses(text[]) from service_role');
    await verify();
  });
  await t.test('blog indexing collection and mail cannot activate during fresh acceptance',async()=>{
    for(const column of ['enabled','delivery_enabled']){
      await db.exec(`update private.blog_index_monitor_settings set ${column}=true`);
      await expectFailure('FRESH_BACKEND_DISPATCH_MUST_STAY_DISABLED');
      await db.exec(`update private.blog_index_monitor_settings set ${column}=false`);
      await db.exec(`alter table private.blog_index_monitor_settings alter column ${column} set default true`);
      await expectFailure('FRESH_BACKEND_BLOG_INDEX_CONFIGURATION_REQUIRED');
      await db.exec(`alter table private.blog_index_monitor_settings alter column ${column} set default false`);
    }
    await verify();
  });
  await t.test('cloud analytics tables and worker RPCs are included in fresh private boundaries',async()=>{
    for(const table of ['analytics_monitor_settings','analytics_monitor_runs','analytics_monitor_snapshots','analytics_monitor_reports',
      'blog_index_monitor_settings','blog_index_monitor_runs','blog_index_monitor_snapshots','blog_index_monitor_reports',
      'blog_growth_monitor_settings','blog_growth_monitor_runs','blog_growth_monitor_snapshots']){
      await db.exec(`alter table private.${table} disable row level security`);
      await expectFailure('FRESH_BACKEND_RLS_MISSING');
      await db.exec(`alter table private.${table} enable row level security`);
      await db.exec(`grant select on private.${table} to authenticated`);
      await expectFailure('FRESH_BACKEND_PRIVATE_GRANT');
      await db.exec(`revoke select on private.${table} from authenticated`);
    }
    for(const signature of ['claim_analytics_monitor()','finish_analytics_monitor(uuid,uuid,jsonb,jsonb,text)',
      'claim_analytics_monitor_report()','prepare_analytics_monitor_report(uuid,uuid)',
      'begin_analytics_monitor_report_send(uuid,uuid)','finish_analytics_monitor_report(uuid,uuid,text,text)',
      'claim_blog_index_monitor()','finish_blog_index_monitor(uuid,uuid,jsonb,jsonb,jsonb,text)',
      'claim_blog_index_monitor_report()','prepare_blog_index_monitor_report(uuid,uuid)',
      'begin_blog_index_monitor_report_send(uuid,uuid)','finish_blog_index_monitor_report(uuid,uuid,text,text)',
      'claim_blog_growth_monitor()','finish_blog_growth_monitor(uuid,uuid,jsonb,jsonb,text)',
      'get_blog_growth_enquiry_metrics(timestamptz,timestamptz)']){
      for(const role of ['anon','authenticated']){
        await db.exec(`grant execute on function public.${signature} to ${role}`);
        await expectFailure('FRESH_BACKEND_SERVICE_RPC_GRANT');
        await db.exec(`revoke execute on function public.${signature} from ${role}`);
      }
      await db.exec(`revoke execute on function public.${signature} from service_role`);
      await expectFailure('FRESH_BACKEND_SERVICE_RPC_GRANT');
      await db.exec(`grant execute on function public.${signature} to service_role`);
    }
    await verify();
  });
  await t.test('cloud analytics history keeps current Google owner checks and its read-only browser grant',async()=>{
    const signature='public.list_analytics_monitor_reports()';
    await db.exec('grant execute on function '+signature+' to anon');
    await expectFailure('FRESH_BACKEND_AUTHENTICATED_RPC_GRANT');
    await db.exec('revoke execute on function '+signature+' from anon');
    await db.exec('revoke execute on function '+signature+' from authenticated');
    await expectFailure('FRESH_BACKEND_AUTHENTICATED_RPC_GRANT');
    await db.exec('grant execute on function '+signature+' to authenticated');
    await db.exec('grant execute on function '+signature+' to service_role');
    await expectFailure('FRESH_BACKEND_ANALYTICS_HISTORY_REQUIRED');
    await db.exec('revoke execute on function '+signature+' from service_role');
    const definition=(await db.query('select pg_get_functiondef($1::regprocedure) definition',[signature])).rows[0].definition;
    await db.exec(`create or replace function ${signature} returns jsonb language plpgsql stable security definer set search_path='' as $$begin return '[]'::jsonb;end$$;`);
    await expectFailure('FRESH_BACKEND_ANALYTICS_HISTORY_REQUIRED');
    await db.exec(definition);
    await db.exec(`alter function ${signature} volatile`);
    await expectFailure('FRESH_BACKEND_READ_RPC_VOLATILITY');
    await db.exec(`alter function ${signature} stable`);
    await verify();
  });
  await t.test('cloud analytics collection and retention schedules cannot be missing or duplicated',async()=>{
    for(const command of ['select private.wake_analytics_monitor_worker();','select private.prune_analytics_monitor();']){
      await db.query('update cron.job set active=false where command=$1',[command]);
      await expectFailure('FRESH_BACKEND_ANALYTICS_CRON_MISSING_OR_DUPLICATED');
      await db.query('update cron.job set active=true where command=$1',[command]);
      await db.query('insert into cron.job select * from cron.job where command=$1',[command]);
      await expectFailure('FRESH_BACKEND_ANALYTICS_CRON_MISSING_OR_DUPLICATED');
      await db.query('delete from cron.job where ctid in(select ctid from cron.job where command=$1 limit 1)',[command]);
    }
    await verify();
  });
  await t.test('new Students tables and service RPCs retain private boundaries',async()=>{
    await db.exec('alter table private.coaching_practice disable row level security');
    await expectFailure('FRESH_BACKEND_RLS_MISSING');
    await db.exec('alter table private.coaching_practice enable row level security');
    await db.exec('grant select on private.billing_admin_invoice_changes to authenticated');
    await expectFailure('FRESH_BACKEND_PRIVATE_GRANT');
    await db.exec('revoke select on private.billing_admin_invoice_changes from authenticated');
    await db.exec('grant execute on function public.claim_parent_attendance_email() to authenticated');
    await expectFailure('FRESH_BACKEND_SERVICE_RPC_GRANT');
    await db.exec('revoke execute on function public.claim_parent_attendance_email() from authenticated');
    await db.exec('grant execute on function public.ingest_owned_billing_webhook(text,text,text,text,text,uuid) to anon');
    await expectFailure('FRESH_BACKEND_SERVICE_RPC_GRANT');
    await db.exec('revoke execute on function public.ingest_owned_billing_webhook(text,text,text,text,text,uuid) from anon');
  });
  await t.test('SMTP send boundaries remain service-only on a fresh target',async()=>{
    for(const name of ['begin_admin_notification_send','begin_billing_email_send','begin_coaching_email_send']){
      await db.exec(`grant execute on function public.${name}(uuid,uuid) to authenticated`);
      await expectFailure('FRESH_BACKEND_SERVICE_RPC_GRANT');
      await db.exec(`revoke execute on function public.${name}(uuid,uuid) from authenticated`);
    }
    await verify();
  });
  await t.test('enquiry notification triggers and dedupe are required while their enqueue helper remains internal',async()=>{
    const helper='private.enqueue_enquiry_notification()';
    for(const role of ['anon','authenticated','service_role']){
      await db.exec(`grant execute on function ${helper} to ${role}`);
      await expectFailure(role==='service_role'?'FRESH_BACKEND_ENQUIRY_NOTIFICATIONS_REQUIRED':'FRESH_BACKEND_PRIVATE_FUNCTION_GRANT');
      await db.exec(`revoke execute on function ${helper} from ${role}`);
    }
    await db.exec('alter table public.enquiries disable trigger enqueue_enquiry_notification');
    await expectFailure('FRESH_BACKEND_ENQUIRY_NOTIFICATIONS_REQUIRED');
    await db.exec('alter table public.enquiries enable trigger enqueue_enquiry_notification');
    const index=(await db.query("select pg_get_indexdef('private.notification_new_enquiry_dedupe'::regclass) definition")).rows[0].definition;
    await db.exec('drop index private.notification_new_enquiry_dedupe');
    await expectFailure('FRESH_BACKEND_ENQUIRY_NOTIFICATIONS_REQUIRED');
    await db.exec(index);
    const constraint=(await db.query("select pg_get_constraintdef(oid) definition from pg_constraint where conrelid='private.admin_notification_outbox'::regclass and conname='notification_outbox_source_check'")).rows[0].definition;
    await db.exec('alter table private.admin_notification_outbox drop constraint notification_outbox_source_check');
    await expectFailure('FRESH_BACKEND_ENQUIRY_NOTIFICATIONS_REQUIRED');
    await db.exec('alter table private.admin_notification_outbox add constraint notification_outbox_source_check '+constraint);
    await verify();
  });
  await t.test('email-only enquiry configuration stays unseeded, private and enabled by default without service access',async()=>{
    const table='private.enquiry_notification_recipients';
    assert.equal((await db.query('select count(*)::int n from '+table)).rows[0].n,0);
    await db.exec('alter table '+table+' disable row level security');
    await expectFailure('FRESH_BACKEND_RLS_MISSING');
    await db.exec('alter table '+table+' enable row level security');
    await db.exec('grant select on '+table+' to service_role');
    await expectFailure('FRESH_BACKEND_ENQUIRY_RECIPIENT_GRANT');
    await db.exec('revoke select on '+table+' from service_role');
    await db.exec('grant update(enabled) on '+table+' to authenticated');
    await expectFailure('FRESH_BACKEND_PRIVATE_GRANT');
    await db.exec('revoke update(enabled) on '+table+' from authenticated');
    await db.exec('alter table '+table+' alter column enabled set default false');
    await expectFailure('FRESH_BACKEND_ENQUIRY_RECIPIENT_CONFIGURATION_REQUIRED');
    await db.exec('alter table '+table+' alter column enabled set default true');
    const constraint=(await db.query("select pg_get_constraintdef(oid) definition from pg_constraint where conrelid=$1::regclass and conname='enquiry_notification_recipient_email_check'",[table])).rows[0].definition;
    await db.exec('alter table '+table+' drop constraint enquiry_notification_recipient_email_check');
    await expectFailure('FRESH_BACKEND_ENQUIRY_RECIPIENT_CONFIGURATION_REQUIRED');
    await db.exec('alter table '+table+' add constraint enquiry_notification_recipient_email_check '+constraint);
    await verify();
  });
  await t.test('registration and consulting each require an enabled intake trigger and recipient dedupe',async()=>{
    for(const [table,trigger,index,sourceColumn] of [
      ['public.registrations','enqueue_registration_notification','private.notification_new_request_dedupe','registration_id'],
      ['public.consulting_enquiries','enqueue_consulting_enquiry_notification','private.notification_consulting_dedupe','consulting_enquiry_id'],
    ]){
      const helper='private.'+trigger+'()';
      await db.exec('grant execute on function '+helper+' to service_role');
      await expectFailure('FRESH_BACKEND_FORM_NOTIFICATIONS_REQUIRED');
      await db.exec('revoke execute on function '+helper+' from service_role');
      await db.exec('alter table '+table+' disable trigger '+trigger);
      await expectFailure('FRESH_BACKEND_FORM_NOTIFICATIONS_REQUIRED');
      await db.exec('alter table '+table+' enable trigger '+trigger);
      const definition=(await db.query('select pg_get_indexdef($1::regclass) definition',[index])).rows[0].definition;
      await db.exec('drop index '+index);
      await expectFailure('FRESH_BACKEND_FORM_NOTIFICATIONS_REQUIRED');
      const name=index.split('.')[1];
      for(const wrongTarget of [
        'private.enquiry_notification_recipients(email)',
        'private.admin_notification_outbox(id)',
        'private.admin_notification_outbox('+sourceColumn+',recipient_email) where false',
      ]){
        await db.exec('create unique index '+name+' on '+wrongTarget);
        await expectFailure('FRESH_BACKEND_FORM_NOTIFICATIONS_REQUIRED');
        await db.exec('drop index '+index);
      }
      await db.exec(definition);
    }
    await verify();
  });
  await t.test('production workers cannot route into the UAT backend',async()=>{
    await db.query('update vault.decrypted_secrets set decrypted_secret=$1 where name=$2',[
      'https://'+uatRef+'.supabase.co/functions/v1/admin-notifications','letsaimit_notification_worker_url']);
    await expectFailure('FRESH_BACKEND_VAULT_URL_MISMATCH');
    await db.query('update vault.decrypted_secrets set decrypted_secret=$1 where name=$2',[
      'https://'+productionRef+'.supabase.co/functions/v1/admin-notifications','letsaimit_notification_worker_url']);
    await verify();
  });
  await t.test('public enquiries require RPC-only writes, private reads and an available submission function',async()=>{
    await db.exec('alter table public.enquiries disable row level security');
    await expectFailure('FRESH_BACKEND_RLS_MISSING');
    await db.exec('alter table public.enquiries enable row level security');
    for(const [role,privilege] of [['anon','select'],['anon','insert'],['authenticated','update']]){
      await db.exec(`grant ${privilege} on public.enquiries to ${role}`);
      await expectFailure('FRESH_BACKEND_ENQUIRY_TABLE_GRANT');
      await db.exec(`revoke ${privilege} on public.enquiries from ${role}`);
    }
    await db.exec('revoke execute on function public.submit_enquiry(jsonb) from anon');
    await expectFailure('FRESH_BACKEND_PUBLIC_RPC_GRANT');
    await db.exec('grant execute on function public.submit_enquiry(jsonb) to anon');
    await db.exec('grant select(payload_fingerprint) on public.enquiries to authenticated');
    await expectFailure('FRESH_BACKEND_ENQUIRY_INTERNAL_COLUMN_GRANT');
    await db.exec('revoke select(payload_fingerprint) on public.enquiries from authenticated');
    await db.exec('revoke select(notes) on public.enquiries from authenticated');
    await expectFailure('FRESH_BACKEND_ENQUIRY_READ_COLUMN_GRANT');
    await db.exec('grant select(notes) on public.enquiries to authenticated');
    await db.exec('grant execute on function public.save_enquiry_follow_up(uuid,text,text,text,bigint,uuid) to anon');
    await expectFailure('FRESH_BACKEND_AUTHENTICATED_RPC_GRANT');
    await db.exec('revoke execute on function public.save_enquiry_follow_up(uuid,text,text,text,bigint,uuid) from anon');
    await verify();
  });
});
