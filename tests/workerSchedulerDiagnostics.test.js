import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
const migration=await readFile(new URL('../supabase/migrations/20261211142019_worker_diagnostics.sql',import.meta.url),'utf8');
test('scheduler wakes preserve gates and correlate only system metadata with mocked pg_net',async t=>{
 const db=new PGlite();t.after(()=>db.close());
 await db.exec(`
 create role anon; create role authenticated;
 create schema private; create schema vault; create schema net;
 create table private.notification_settings(id boolean,dispatch_enabled boolean);
 insert into private.notification_settings values(true,true);
 create table private.billing_settings(id boolean,enabled boolean);
 insert into private.billing_settings values(true,true);
 create table private.billing_jobs(id uuid,invoice_id uuid,state text,kind text);
 create table private.billing_invoices(id uuid,account_id uuid);
 create table private.billing_accounts(id uuid,registration_id uuid);
 create table public.registrations(id uuid,deleted_at timestamptz);
 create table private.coaching_email_tickets(expires_at timestamptz,delivery_mode text,state text,next_attempt_at timestamptz,lease_until timestamptz);
 create table private.coaching_settings(id boolean,parent_attendance_email_enabled boolean);
 insert into private.coaching_settings values(true,true);
 create table private.parent_attendance_email_outbox(state text,sending_at timestamptz);
 insert into private.parent_attendance_email_outbox values('pending',null);
 create function private.enqueue_archived_billing_work(timestamptz) returns integer language sql as $$select 0$$;
 create function private.enqueue_coaching_attendance_at(timestamptz) returns integer language sql as $$select 0$$;
 create function private.coaching_email_mode_enabled(text) returns boolean language sql as $$select true$$;
 create table vault.decrypted_secrets(name text,decrypted_secret text);
 insert into vault.decrypted_secrets values
 ('letsaimit_notification_worker_url','https://abcdefghijklmnopqrst.supabase.co/functions/v1/admin-notifications'),
 ('letsaimit_billing_worker_url','https://abcdefghijklmnopqrst.supabase.co/functions/v1/billing-worker'),
 ('letsaimit_notification_worker_secret','synthetic-only-system-secret-longer-than-32');
 create table net.requests(id bigint generated always as identity,url text,headers jsonb,body jsonb);
 create function net.http_post(url text,headers jsonb,body jsonb,timeout_milliseconds integer)
 returns bigint language sql as $$insert into net.requests(url,headers,body) values(url,headers,body) returning id$$;
 `);
 await db.exec(migration);
 const permissions=(await db.query("select has_function_privilege('anon','private.log_worker_wake(text,uuid,text,text,bigint,timestamptz)','execute') as allowed")).rows[0];assert.equal(permissions.allowed,false);
 // Capture the already-validated logger parameters, never send HTTP or print a secret.
 await db.exec(`create table private.audit_logs(stage text,correlation uuid,outcome text,reason text,request_id bigint);
 create or replace function private.log_worker_wake(p_stage text,p_correlation uuid,p_outcome text,p_reason text,p_request_id bigint,p_started timestamptz)
 returns void language sql set search_path='' as $$insert into private.audit_logs values(p_stage,p_correlation,p_outcome,p_reason,p_request_id)$$;`);
 for(const name of ['notification','billing','coaching'])await db.query(`select private.wake_${name}_worker()`);
 const requests=(await db.query('select * from net.requests order by id')).rows;
 const logs=(await db.query('select * from private.audit_logs order by request_id')).rows;
 assert.equal(requests.length,3);assert.equal(logs.length,3);
 for(let i=0;i<3;i++){
  assert.equal(logs[i].outcome,'queued');assert.equal(logs[i].request_id,requests[i].id);assert.equal(requests[i].headers['X-LetsAimIt-Correlation'],logs[i].correlation);
  assert.match(logs[i].correlation,/^[0-9a-f]{8}-[0-9a-f]{4}-4/);assert.deepEqual(requests[i].body,{});
 }
 assert.doesNotMatch(JSON.stringify(logs),/synthetic-only|Authorization|supabase\.co/);
 await db.exec("update vault.decrypted_secrets set decrypted_secret='invalid' where name='letsaimit_notification_worker_secret'");
 await db.query('select private.wake_notification_worker()');
 assert.equal((await db.query('select count(*)::int as n from net.requests')).rows[0].n,3);
 assert.equal((await db.query("select count(*)::int as n from private.audit_logs where reason='worker_not_configured'")).rows[0].n,1);
 await db.exec('update private.notification_settings set dispatch_enabled=false');
 await db.query('select private.wake_notification_worker()');
 assert.equal((await db.query('select count(*)::int as n from private.audit_logs')).rows[0].n,4,'paused dispatch stays paused');
 await db.exec("update vault.decrypted_secrets set decrypted_secret='synthetic-only-system-secret-longer-than-32' where name='letsaimit_notification_worker_secret';update private.notification_settings set dispatch_enabled=true;");
 await db.exec("create or replace function net.http_post(url text,headers jsonb,body jsonb,timeout_milliseconds integer) returns bigint language plpgsql as $$begin raise exception 'private credential provider detail';end;$$;");
 await db.query('select private.wake_notification_worker()');
 const failures=(await db.query("select * from private.audit_logs where reason='wake_failed'")).rows;
 assert.equal(failures.length,1);assert.equal(failures[0].outcome,'unavailable');assert.equal(failures[0].request_id,null);assert.doesNotMatch(JSON.stringify(failures),/credential|provider detail/);
});
