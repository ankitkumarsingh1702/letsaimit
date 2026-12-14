import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { createNotificationHandler } from '../supabase/functions/_shared/notification-worker.js';

const secret = 'synthetic-consulting-worker-secret-longer-than32';
const consent = { agreed: true, version: '2026-12-14' };
const input = (changes = {}) => ({ submissionId: randomUUID(), consent: { ...consent }, data: {
  name: ' Synthetic adult ', company: ' Synthetic company ', email: ' Synthetic.Adult@Example.test ',
  message: ' Please help with quoting.\nOur billing needs a review. ',
}, ...changes });

test('consulting contact uses its own private intake and the existing current-admin notification queue', async t => {
  const db = new PGlite(); t.after(() => db.close());
  await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin;
    create schema auth;create table auth.users(id uuid primary key,email text);
    create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
    create function auth.uid() returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
    grant usage on schema auth to anon,authenticated;grant execute on function auth.jwt(),auth.uid() to anon,authenticated;
    alter default privileges in schema public grant all on tables to anon,authenticated,service_role;
    alter default privileges in schema public grant execute on functions to anon,authenticated,service_role;`);
  const directory = new URL('../supabase/migrations/', import.meta.url);
  const migrations = (await readdir(directory)).filter(n => n.endsWith('.sql')).sort();
  const own = migrations.find(n => n.endsWith('_consulting_enquiry_notifications.sql'));
  assert.ok(own, 'the consulting migration must be present in the ordered source');
  for (const name of migrations.filter(n => n < own)) await db.exec(await readFile(new URL(name, directory), 'utf8'));
  const preservedFunctions = ['public.submit_enquiry(jsonb)', 'public.save_enquiry_follow_up(uuid,text,text,text,bigint,uuid)', 'public.claim_admin_notification()', 'public.begin_admin_notification_send(uuid,uuid)', 'public.finish_admin_notification(uuid,uuid,text,text)'];
  const definitions = async () => Promise.all(preservedFunctions.map(async name => (await db.query('select pg_get_functiondef($1::regprocedure) source', [name])).rows[0].source));
  const before = await definitions();
  await db.exec(await readFile(new URL(own, directory), 'utf8'));
  await t.test('the original consulting migration preserves unrelated intake, follow-up and delivery contracts byte-for-byte', async () => {
    assert.deepEqual(await definitions(), before);
  });
  // Later shared-outbox migrations are real successors, not prerequisites of
  // the consulting migration. Exercise the remaining intake/worker cases on
  // the final coexisting schema after checking the original migration boundary.
  for (const name of migrations.filter(n => n > own)) await db.exec(await readFile(new URL(name, directory), 'utf8'));
  const admins = Array.from({ length: 4 }, (_, i) => ({ id: randomUUID(), email: `consulting.admin${i}@example.test` }));
  for (const [i, actor] of admins.entries()) {
    await db.query('insert into auth.users values($1,$2)', [actor.id, actor.email]);
    await db.query('insert into public.allowed_admins(email,is_owner) values($1,$2)', [actor.email, i === 0]);
  }
  let inTransaction = false;
  async function as(role, work) {
    if (inTransaction) await db.exec('savepoint app_role');
    await db.exec(`set role ${role}`);
    try { return await work(); }
    catch (error) { if (inTransaction) await db.exec('rollback to savepoint app_role'); throw error; }
    finally { await db.exec('reset role'); if (inTransaction) await db.exec('release savepoint app_role'); }
  }
  const rpc = async (name, args = {}) => {
    const entries = Object.entries(args);
    return (await db.query(`select public.${name}(${entries.map(([key], i) => `${key}=>$${i + 1}`).join(',')}) value`, entries.map(([, value]) => value))).rows[0].value;
  };
  const submit = payload => as('anon', () => rpc('submit_consulting_enquiry', { payload: JSON.stringify(payload) }));
  const service = (name, args) => as('service_role', () => rpc(name, args));
  const n = async table => (await db.query(`select count(*)::integer n from ${table}`)).rows[0].n;
  const stored = async id => (await db.query('select * from public.consulting_enquiries where id=$1', [id])).rows[0];
  async function isolated(fn) { await db.exec('begin'); inTransaction = true; try { await fn(); } finally { inTransaction = false; await db.exec('rollback'); } }
  const body = input(); let first;

  await t.test('anonymous save commits canonical contact, explicit consent and one alert per current admin atomically', async () => {
    first = await submit(body);
    assert.deepEqual(Object.keys(first).sort(), ['duplicate','id','ok','savedAt','submissionId']);
    assert.equal(first.ok, true); assert.equal(first.duplicate, false); assert.equal(first.submissionId, body.submissionId);
    assert.ok(Number.isFinite(Date.parse(first.savedAt)));
    const row = await stored(first.id);
    assert.equal(row.name, 'Synthetic adult'); assert.equal(row.company, 'Synthetic company');
    assert.equal(row.email, 'synthetic.adult@example.test');
    assert.equal(row.message, 'Please help with quoting.\nOur billing needs a review.');
    assert.equal(row.consent_version, '2026-12-14'); assert.ok(Number.isFinite(Date.parse(row.consent_recorded_at)));
    const jobs = (await db.query('select kind,recipient_email,registration_id,window_end,consulting_enquiry_id from private.admin_notification_outbox')).rows;
    assert.equal(jobs.length, 4); assert.deepEqual(jobs.map(j => j.recipient_email).sort(), admins.map(a => a.email).sort());
    for (const job of jobs) {
      assert.equal(job.kind, 'consulting_enquiry'); assert.equal(job.consulting_enquiry_id, first.id);
      assert.equal(job.registration_id, null); assert.equal(job.window_end, null);
    }
    for (const table of ['public.registrations','public.enquiries','private.billing_accounts','private.notification_activity']) assert.equal(await n(table), 0);
  });
  await t.test('normalized exact replay has the original receipt and never queues another notification', async () => {
    const retry = structuredClone(body); retry.submissionId = retry.submissionId.toUpperCase();
    retry.data.email = 'synthetic.adult@example.test'; retry.data.ignored = 'never stored';
    retry.recipientEmail = 'attacker@example.test';
    assert.deepEqual(await submit(retry), { ...first, duplicate: true });
    assert.equal(await n('public.consulting_enquiries'), 1); assert.equal(await n('private.admin_notification_outbox'), 4);
    const changed = structuredClone(body); changed.data.message = 'Changed contact message';
    await assert.rejects(submit(changed), { code: 'PT409', detail: 'submissionId' });
  });
  await t.test('anonymous and app roles cannot read or directly mutate intake or prepare/send notification jobs', async () => {
    for (const role of ['anon','authenticated','service_role']) {
      await as(role, () => assert.rejects(db.query('select * from public.consulting_enquiries'), { code: '42501' }));
      await as(role, () => assert.rejects(db.query('delete from public.consulting_enquiries'), { code: '42501' }));
    }
    for (const role of ['anon','authenticated']) await as(role, () => assert.rejects(rpc('claim_admin_notification'), { code: '42501' }));
    assert.equal((await db.query("select relrowsecurity from pg_class where oid='public.consulting_enquiries'::regclass")).rows[0].relrowsecurity, true);
  });
  await t.test('validation rejects missing/wrong consent, malformed mailbox, controls and over-limit fields without writes', async () => {
    const invalid = [
      [p => { delete p.consent; }, 'consent'], [p => { p.consent.agreed = false; }, 'consent'],
      [p => { p.consent.version = '2026-12-11'; }, 'consent'], [p => { p.submissionId = randomUUID().replace('-4', '-1'); }, 'submissionId'],
      [p => { p.data.name = ' '; }, 'name'], [p => { p.data.name = 'x'.repeat(101); }, 'name'],
      [p => { p.data.company = 'x'.repeat(141); }, 'company'], [p => { p.data.message = 'x'.repeat(5001); }, 'message'],
      [p => { p.data.message = ''; }, 'message'], [p => { p.data.name = 'Bad\nName'; }, 'name'],
      [p => { p.data.message = 'Bad\u0001message'; }, 'message'], [p => { p.data.email = 'name@example.test\r\nBcc:other@example.test'; }, 'email'],
      ...['a..b@example.test','.a@example.test','a.@example.test','a@-example.test','a@example..test','a@example.test,b@example.test'].map(email => [p => { p.data.email = email; }, 'email']),
    ];
    for (const [change, field] of invalid) {
      const p = input(); change(p); await assert.rejects(submit(p), { code: '22023', detail: field });
    }
    assert.equal(await n('public.consulting_enquiries'), 1); assert.equal(await n('private.admin_notification_outbox'), 4);
  });
  await t.test('missing optional company and multiline Unicode messages retain the actual intake', () => isolated(async () => {
    const p = input(); delete p.data.company; p.data.name = '😀'.repeat(100); p.data.message = '😀'.repeat(4998) + '\nQ';
    const receipt = await submit(p); const row = await stored(receipt.id);
    assert.equal(row.company, ''); assert.equal(row.name, p.data.name); assert.equal(row.message, p.data.message);
  }));
  await t.test('rollback removes both the intake and all its durable notification jobs', async () => {
    const p = input();
    await assert.rejects(db.transaction(async tx => {
      await tx.exec('set local role anon');
      await tx.query('select public.submit_consulting_enquiry($1::jsonb)', [JSON.stringify(p)]);
      throw new Error('synthetic rollback');
    }), /synthetic rollback/);
    assert.equal(await n('public.consulting_enquiries'), 1); assert.equal(await n('private.admin_notification_outbox'), 4);
  });
  await t.test('five-per-email fixed quota normalizes case and keeps exact receipt recovery available', () => isolated(async () => {
    const payloads = Array.from({ length: 5 }, (_, i) => { const p = input(); p.data.email = 'quota@example.test'; p.data.message = `Synthetic quota ${i}`; return p; });
    const receipts = [];
    for (const p of payloads) receipts.push(await submit(p));
    const sixth = input(); sixth.data.email = ' QUOTA@Example.test ';
    await assert.rejects(submit(sixth), { code: 'PT429', detail: 'rate_limit' });
    assert.deepEqual(await submit(payloads[0]), { ...receipts[0], duplicate: true });
    await db.exec("update public.consulting_enquiries set created_at=clock_timestamp()-interval '16 minutes' where email='quota@example.test'");
    assert.equal((await submit(sixth)).duplicate, false);
  }));

  const invocation = () => new Request('https://example.supabase.co/functions/v1/admin-notifications', { method: 'POST', headers: { Authorization: `Bearer ${secret}` } });
  const worker = ({ sends, send, fault, revoke } = {}) => {
    let faulted = false;
    return createNotificationHandler({ secret, dashboardOrigin: 'https://uat.letsaimit.com', rpc: async (name, args) => {
      if (revoke && name === 'begin_admin_notification_send') await db.query('delete from public.allowed_admins where email=$1', [revoke]);
      if (fault && !faulted && name === 'finish_admin_notification' && args.p_outcome === 'sent') {
        faulted = true;
        if (fault === 'after-commit') await service(name, args);
        throw new Error('synthetic lost delivery acknowledgement');
      }
      return service(name, args);
    }, sendEmail: async message => { sends.push(message); return send ? send(message) : { accepted: true }; } });
  };
  await t.test('dispatch remains gated, then the actual worker emails all four current admins with the full saved contact', () => isolated(async () => {
    const sends = []; const handler = worker({ sends });
    assert.equal((await (await handler(invocation())).json()).processed, 0); assert.equal(sends.length, 0);
    await db.exec('update private.notification_settings set dispatch_enabled=true');
    const result = await (await handler(invocation())).json();
    assert.equal(result.sent, 4); assert.deepEqual(sends.map(m => m.recipientEmail).sort(), admins.map(a => a.email).sort());
    for (const message of sends) {
      assert.equal(message.subject, 'LetsAimIt: New consulting enquiry');
      for (const value of ['Synthetic adult','Synthetic company','synthetic.adult@example.test','Please help with quoting.\nOur billing needs a review.']) assert.ok(message.text.includes(value));
      assert.match(message.messageId, /^<[a-f0-9-]{36}@letsaimit.com>$/);
    }
    await handler(invocation()); assert.equal(sends.length, 4);
  }));
  await t.test('membership revoked immediately before send cancels that job without SMTP', () => isolated(async () => {
    await db.exec('update private.notification_settings set dispatch_enabled=true');
    const sends = []; await worker({ sends, revoke: admins[1].email })(invocation());
    assert.equal(sends.length, 3); assert.ok(sends.every(m => m.recipientEmail !== admins[1].email));
    assert.equal((await db.query("select state from private.admin_notification_outbox where recipient_email=$1", [admins[1].email])).rows[0].state, 'cancelled');
  }));
  for (const fault of ['before-commit','after-commit']) await t.test(`consulting SMTP ${fault} finish uncertainty never automatically resends`, () => isolated(async () => {
    await db.exec('update private.notification_settings set dispatch_enabled=true');
    const sends = []; const handler = worker({ sends, fault });
    const result = await (await handler(invocation())).json(); assert.equal(result.unconfirmed, 1); assert.equal(result.sent, 3);
    await handler(invocation()); assert.equal(sends.length, 4);
    assert.equal((await db.query("select count(*)::integer n from private.admin_notification_outbox where state=$1", [fault === 'after-commit' ? 'sent' : 'unconfirmed'])).rows[0].n, fault === 'after-commit' ? 4 : 1);
  }));
  await t.test('unknown SMTP acceptance is terminal unconfirmed; definite rejection alone remains retryable', () => isolated(async () => {
    await db.exec('update private.notification_settings set dispatch_enabled=true');
    const sends = []; const handler = worker({ sends, send: () => { throw new Error('synthetic SMTP timeout after DATA'); } });
    const result = await (await handler(invocation())).json(); assert.equal(result.unconfirmed, 4);
    await handler(invocation()); assert.equal(sends.length, 4);
    assert.equal((await db.query("select count(*)::integer n from private.admin_notification_outbox where state='unconfirmed' and sent_at is null")).rows[0].n, 4);
  }));
});
