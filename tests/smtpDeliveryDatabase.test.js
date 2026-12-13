import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { createNotificationHandler } from '../supabase/functions/_shared/notification-worker.js';
import { createCoachingWorkerHandler } from '../supabase/functions/_shared/coaching-worker.js';

const secret = 'synthetic-delivery-worker-secret-longer-than32';
const origin = 'https://uat.letsaimit.com';
const request = () => new Request('https://example.supabase.co/functions/v1/worker', { method: 'POST', headers: { Authorization: `Bearer ${secret}` } });

test('actual notification and staff coaching queues preserve SMTP uncertainty across worker wakes', async t => {
  const db = new PGlite(); t.after(() => db.close());
  await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin;
    create schema auth;create table auth.users(id uuid primary key,email text);
    create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
    create function auth.uid() returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
    grant usage on schema auth to anon,authenticated;grant execute on function auth.jwt(),auth.uid() to anon,authenticated;`);
  const directory = new URL('../supabase/migrations/', import.meta.url);
  for (const name of (await readdir(directory)).filter(n => n.endsWith('.sql')).sort()) await db.exec(await readFile(new URL(name, directory), 'utf8'));
  const owner = { id: randomUUID(), email: 'delivery.owner@example.test' }, recipient = { id: randomUUID(), email: 'delivery.staff@example.test' }, parent = { id: randomUUID(), email: 'delivery.parent@example.test' };
  for (const actor of [owner, recipient, parent]) await db.query('insert into auth.users values($1,$2)', [actor.id, actor.email]);
  await db.query('insert into public.allowed_admins(email,is_owner) values($1,true),($2,false)', [owner.email, recipient.email]);
  async function as(role, actor, fn) {
    await db.query("select set_config('request.jwt.claims',$1,false)", [JSON.stringify(actor ? { sub: actor.id, email: actor.email, app_metadata: { provider: 'google' } } : {})]);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.query("select set_config('request.jwt.claims','{}',false)"); }
  }
  const call = async (name, args = {}) => {
    const entries = Object.entries(args);
    return (await db.query(`select public.${name}(${entries.map(([key], i) => `${key}=>$${i + 1}`).join(',')}) value`, entries.map(([, value]) => value))).rows[0].value;
  };
  const service = (name, args) => as('service_role', null, () => call(name, args));
  const terms = await call('get_billing_terms');
  const receipt = await as('authenticated', parent, () => call('submit_registration', { payload: JSON.stringify({ full_name: 'Synthetic parent', email: parent.email, phone: '+12025550123', metadata: { submissionId: randomUUID(), formType: 'enrol', childName: 'Synthetic child', age: '9', community: 'Synthetic community', sport: 'Football', phoneCountry: 'US', address: 'Synthetic address', note: '', guardianConsent: true, termsAccepted: true, consentVersion: '2026-11-09', termsVersion: '2026-11-05', billingPricingMode: 'custom_quote', billingConsent: true, billingTermsVersion: terms.version } }) }));
  await as('authenticated', owner, () => call('review_registration', { p_id: receipt.id, p_decision: 'accepted', p_expected_revision: 1, p_monthly_amount_paise: null }));
  await db.exec('delete from private.admin_notification_outbox;delete from private.coaching_email_tickets;update private.notification_settings set dispatch_enabled=true;update private.coaching_settings set manual_email_enabled=true');
  const kinds = [
    { label: 'notification', table: 'admin_notification_outbox', claim: 'claim_admin_notification', begin: 'begin_admin_notification_send', finish: 'finish_admin_notification', error: 'p_failure_code' },
    { label: 'staff coaching', table: 'coaching_email_tickets', claim: 'claim_coaching_email_for_modes', begin: 'begin_coaching_email_send', finish: 'finish_coaching_email', error: 'p_error_code' },
  ];
  for (const kind of kinds) {
    const claim = () => service(kind.claim, kind.label === 'notification' ? {} : { p_modes: ['link'] });
    async function seed() {
      if (kind.label === 'notification') return (await db.query("insert into private.admin_notification_outbox(kind,registration_id,recipient_email) values('new_request',$1,$2) returning id", [receipt.id, recipient.email])).rows[0].id;
      return (await db.query("insert into private.coaching_email_tickets(recipient_email,session_date,roster,expires_at,delivery_mode) values($1,(now() at time zone 'Asia/Kolkata')::date,$2::jsonb,now()+interval '1 day','link') returning id", [recipient.email, JSON.stringify([{ registrationId: receipt.id }])])).rows[0].id;
    }
    const state = async id => (await db.query(`select state,attempts,sent_at from private.${kind.table} where id=$1`, [id])).rows[0];
    async function isolated(fn) { await db.exec('begin'); try { await fn(); } finally { await db.exec('rollback'); } }
    function worker({ fault, sends, reject = false, timeout = false, revoke = false }) {
      let faulted = false;
      const rpc = async (name, args) => {
        if (revoke && name === kind.begin) await db.query('delete from public.allowed_admins where email=$1', [recipient.email]);
        const trigger = !faulted && ((name === kind.finish && args.p_outcome === 'sent') || (fault?.startsWith('begin-') && name === kind.begin));
        if (fault && trigger) {
          faulted = true;
          if (fault === 'after-commit' || fault?.startsWith('begin-')) await service(name, args);
          if (fault === 'false-ack' || fault === 'begin-false') return false;
          throw new Error('private acknowledgement lost');
        }
        return service(name, args);
      };
      const send = async message => {
        sends.push(message);
        if (timeout) throw new Error('private SMTP timeout after DATA');
        if (reject) throw Object.assign(new Error('private SMTP rejection'), { responseCode: 550, command: 'RCPT TO' });
        return { accepted: true };
      };
      return kind.label === 'notification' ? createNotificationHandler({ secret, dashboardOrigin: origin, rpc, sendEmail: send })
        : createCoachingWorkerHandler({ secret, dashboardOrigin: origin, rpc, sendLinkEmail: send });
    }
    for (const fault of ['before-commit', 'after-commit', 'false-ack']) await t.test(`${kind.label}: accepted SMTP with ${fault} finish never resends on the next wake`, () => isolated(async () => {
      const id = await seed(), sends = [], handler = worker({ fault, sends });
      const result = await (await handler(request())).json();
      assert.equal(result.sent, 0); assert.equal(result.unconfirmed, 1); assert.equal(result.failedAttempts, 0);
      if (fault === 'false-ack') await db.query(`update private.${kind.table} set lease_until=now()-interval '1 second' where id=$1`, [id]);
      await handler(request());
      assert.equal(sends.length, 1); assert.equal((await state(id)).state, fault === 'after-commit' ? 'sent' : 'unconfirmed');
      assert.equal(sends[0].messageId, kind.label === 'notification' ? `<${id}@letsaimit.com>` : `<coaching-${id}@letsaimit.com>`);
    }));
    await t.test(`${kind.label}: unknown SMTP timeout is unconfirmed, not failed or automatically resent`, () => isolated(async () => {
      const id = await seed(), sends = [], handler = worker({ sends, timeout: true });
      const result = await (await handler(request())).json(); assert.equal(result.unconfirmed, 1); assert.equal(result.sent, 0);
      await handler(request()); assert.equal(sends.length, 1); assert.equal((await state(id)).state, 'unconfirmed'); assert.equal((await state(id)).sent_at, null);
      if (kind.label === 'staff coaching') {
        const status = await as('authenticated', owner, () => call('get_coaching_attendance_email_status'));
        assert.deepEqual({ pending: status.pending, sent: status.sent, failed: status.failed, unconfirmed: status.unconfirmed }, { pending: 0, sent: 0, failed: 0, unconfirmed: 1 });
        // All approved recipients already have today's unique ticket. The
        // explicit manual action must not recreate/requeue the uncertain one.
        await db.query("insert into private.coaching_email_tickets(recipient_email,session_date,roster,expires_at,delivery_mode,state,sent_at) values($1,(now() at time zone 'Asia/Kolkata')::date,$2::jsonb,now()+interval '1 day','link','sent',now())", [owner.email, JSON.stringify([{ registrationId: receipt.id }])]);
        const resend = await as('authenticated', owner, () => call('send_coaching_attendance_now'));
        assert.equal(resend.queued, 0); assert.equal(resend.unconfirmed, 1); assert.equal(await claim(), null); assert.equal((await state(id)).state, 'unconfirmed');
      }
    }));
    for (const fault of ['begin-ack', 'begin-false']) await t.test(`${kind.label}: ${fault} before SMTP safely retries without an extra send`, () => isolated(async () => {
      const id = await seed(), sends = [], handler = worker({ sends, fault });
      await handler(request()); assert.equal(sends.length, 0); assert.equal((await state(id)).state, 'pending');
      await handler(request()); assert.equal(sends.length, 0);
      await db.query(`update private.${kind.table} set next_attempt_at=now()-interval '1 second' where id=$1`, [id]);
      await handler(request()); assert.equal(sends.length, 1); assert.equal((await state(id)).state, 'sent');
    }));
    for (const boundary of ['processing', 'sending']) await t.test(`${kind.label}: expired ${boundary} lease is quarantined including legacy workers`, () => isolated(async () => {
      const id = await seed(), job = await claim();
      if (boundary === 'sending') assert.equal(await service(kind.begin, { p_id: id, p_lease_token: job.leaseToken }), true);
      await db.query(`update private.${kind.table} set lease_until=now()-interval '1 second' where id=$1`, [id]);
      if (kind.label === 'staff coaching') {
        if (boundary === 'sending') {
          await db.query("update private.coaching_email_tickets set expires_at=now()-interval '1 second' where id=$1", [id]);
          await db.exec(`create schema net;create schema vault;
            create table vault.decrypted_secrets(name text,decrypted_secret text);
            insert into vault.decrypted_secrets values('letsaimit_notification_worker_url','https://example.supabase.co/functions/v1/admin-notifications'),('letsaimit_notification_worker_secret','synthetic-worker-bearer-longer-than-32');
            create table net.requests(id bigint generated always as identity);
            create function net.http_post(url text,headers jsonb,body jsonb,timeout_milliseconds integer) returns bigint language sql as $$insert into net.requests default values returning id$$;`);
          await db.exec('select private.wake_coaching_worker()');
          assert.equal((await db.query('select count(*)::int n from net.requests')).rows[0].n, 1, 'expired sending still wakes cleanup after ticket expiry');
        }
        const status = await as('authenticated', owner, () => call('get_coaching_attendance_email_status'));
        assert.deepEqual({ pending: status.pending, sent: status.sent, failed: status.failed, unconfirmed: status.unconfirmed }, { pending: 0, sent: 0, failed: 0, unconfirmed: 1 });
      }
      assert.equal(await claim(), null); assert.equal((await state(id)).state, 'unconfirmed'); assert.equal((await state(id)).attempts, 1);
      assert.equal(await service(kind.finish, { p_id: id, p_lease_token: job.leaseToken, p_outcome: 'sent', [kind.error]: '' }), false);
    }));
    await t.test(`${kind.label}: explicit SMTP rejection retries within five attempts with a stable Message-ID`, () => isolated(async () => {
      const id = await seed(), sends = [], handler = worker({ sends, reject: true });
      for (let attempt = 1; attempt <= 5; attempt++) {
        await handler(request()); const row = await state(id); assert.equal(row.attempts, attempt); assert.equal(row.state, attempt < 5 ? 'pending' : 'failed');
        await db.query(`update private.${kind.table} set next_attempt_at=now()-interval '1 second' where id=$1`, [id]);
      }
      await handler(request()); assert.equal(sends.length, 5); assert.equal(new Set(sends.map(message => message.messageId)).size, 1);
    }));
    await t.test(`${kind.label}: current recipient revocation between prepare and begin blocks SMTP`, () => isolated(async () => {
      const id = await seed(), sends = [], handler = worker({ sends, revoke: true });
      await handler(request()); assert.equal(sends.length, 0); assert.equal((await state(id)).state, 'cancelled');
    }));
    await t.test(`${kind.label}: begin is service-only and wrong/duplicate leases cannot send`, () => isolated(async () => {
      const id = await seed(), job = await claim();
      for (const role of ['anon', 'authenticated']) await as(role, owner, async () => {
        await db.exec('savepoint permission_denied');
        try { await assert.rejects(call(kind.begin, { p_id: id, p_lease_token: job.leaseToken }), { code: '42501' }); }
        finally { await db.exec('rollback to permission_denied;release permission_denied'); }
      });
      assert.equal(await service(kind.begin, { p_id: id, p_lease_token: randomUUID() }), false);
      assert.equal(await service(kind.begin, { p_id: id, p_lease_token: job.leaseToken }), true);
      assert.equal(await service(kind.begin, { p_id: id, p_lease_token: job.leaseToken }), false);
      assert.equal(await service(kind.finish, { p_id: id, p_lease_token: job.leaseToken, p_outcome: 'retry', [kind.error]: 'transport_failure' }), true);
      assert.equal((await state(id)).state, 'unconfirmed'); assert.equal(await claim(), null);
    }));
  }
});
