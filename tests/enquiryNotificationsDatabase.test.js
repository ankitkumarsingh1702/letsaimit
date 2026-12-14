import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { createNotificationHandler } from '../supabase/functions/_shared/notification-worker.js';

const directory = new URL('../supabase/migrations/', import.meta.url);
const owner = { id: randomUUID(), email: 'enquiry.owner@example.test' };
const admin = { id: randomUUID(), email: 'enquiry.admin@example.test' };
const visitor = { id: randomUUID(), email: 'enquiry.visitor@example.test' };
const laterAdmin = { id: randomUUID(), email: 'enquiry.later@example.test' };
const claims = actor => ({ sub: actor.id, email: actor.email, app_metadata: { provider: 'google' } });
let phoneSequence = 0;
function input(formType = 'school') {
  const phone = `+1202555${String(++phoneSequence).padStart(4, '0')}`;
  return { submissionId: randomUUID(), formType, consent: { agreed: true, version: '2026-12-11' }, data: formType === 'school'
    ? { schoolName: ' Synthetic school ', contactName: ' Synthetic adult ', city: ' Bengaluru ', phone, role: '', needs: ' PE support\nwith staff. ' }
    : { societyName: ' Synthetic society ', contactName: ' Synthetic resident ', locality: ' Bengaluru ', phone, role: ' Committee member ', childrenCount: ' not sure ', space: ' Community court ', message: ' Coaching enquiry. ' } };
}

test('school and society intakes use the existing private notification queue without replaying old records', async t => {
  const db = new PGlite(); t.after(() => db.close());
  await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin;
    create schema auth;create table auth.users(id uuid primary key,email text);
    create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
    create function auth.uid() returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
    grant usage on schema auth to anon,authenticated;grant execute on function auth.jwt(),auth.uid() to anon,authenticated;
    alter default privileges in schema public grant all on tables to anon,authenticated,service_role;
    alter default privileges in schema public grant execute on functions to anon,authenticated,service_role;`);
  const names = (await readdir(directory)).filter(name => name.endsWith('.sql')).sort();
  const upgrade = names.findIndex(name => name.endsWith('_enquiry_admin_email.sql'));
  assert.ok(upgrade > 0, 'the forward migration must exist');
  for (const name of names.slice(0, upgrade)) await db.exec(await readFile(new URL(name, directory), 'utf8'));
  for (const actor of [owner, admin, visitor, laterAdmin]) await db.query('insert into auth.users(id,email) values($1,$2)', [actor.id, actor.email]);
  await db.query('insert into public.allowed_admins(email,is_owner) values($1,true),($2,false)', [owner.email, admin.email]);
  async function as(role, actor, work) {
    await db.query("select set_config('request.jwt.claims',$1,false)", [JSON.stringify(actor ? claims(actor) : {})]);
    await db.exec(`set role ${role}`);
    try { return await work(); } finally { await db.exec('reset role'); await db.query("select set_config('request.jwt.claims','{}',false)"); }
  }
  const call = async (name, args = {}) => {
    const entries = Object.entries(args);
    return (await db.query(`select public.${name}(${entries.map(([key], i) => `${key}=>$${i + 1}`).join(',')}) value`, entries.map(([, value]) => value))).rows[0].value;
  };
  const service = (name, args) => as('service_role', null, () => call(name, args));
  const submit = payload => as('anon', null, () => call('submit_enquiry', { payload: JSON.stringify(payload) }));
  const jobs = async id => (await db.query("select * from private.admin_notification_outbox where kind='new_enquiry'" + (id ? ' and enquiry_id=$1' : '') + ' order by recipient_email', id ? [id] : [])).rows;
  const total = async table => (await db.query(`select count(*)::int n from ${table}`)).rows[0].n;
  const state = async id => (await db.query('select state,attempts,sent_at,failure_code from private.admin_notification_outbox where id=$1', [id])).rows[0];
  async function isolated(work) { await db.exec('begin'); try { await work(); } finally { await db.exec('rollback'); } }
  const legacySchool = await submit(input()); const legacySociety = await submit(input('society'));
  const legacyRegistration = await as('authenticated', visitor, () => call('submit_registration', { payload: JSON.stringify({ full_name: 'Synthetic parent', email: visitor.email, phone: '+12025550999', metadata: { submissionId: randomUUID(), formType: 'trial', childName: 'Synthetic child', age: '9', community: 'Synthetic locality', sport: 'Football', phoneCountry: 'US', guardianConsent: true, consentVersion: '2026-11-09' } }) }));
  await db.exec("insert into private.notification_digest_windows(window_start,window_end,generated_at,summary) values('2026-11-02T00:00:00Z','2026-11-02T04:00:00Z','2026-11-02T04:01:00Z','{}');");
  await db.query("insert into private.admin_notification_outbox(kind,window_end,recipient_email) values('digest','2026-11-02T04:00:00Z',$1)", [owner.email]);
  const legacyJobs = (await db.query("select to_jsonb(j)-'enquiry_id' value from private.admin_notification_outbox j order by id")).rows;
  for (const name of names.slice(upgrade)) await db.exec(await readFile(new URL(name, directory), 'utf8'));
  let school, society; const schoolInput = input(), societyInput = input('society');

  await t.test('forward upgrade retains legacy request/digest jobs and never backfills old enquiries', async () => {
    assert.deepEqual((await db.query("select to_jsonb(j)-'enquiry_id' value from private.admin_notification_outbox j order by id")).rows, legacyJobs);
    assert.equal((await jobs(legacySchool.id)).length, 0); assert.equal((await jobs(legacySociety.id)).length, 0);
    assert.equal(await total('private.notification_activity'), 1); assert.equal(await total('private.notification_digest_windows'), 1);
    assert.equal((await db.query('select count(*)::int n from private.admin_notification_outbox where registration_id=$1', [legacyRegistration.id])).rows[0].n, 2);
  });
  await t.test('each canonical school/society save enqueues exactly one private job per current approved admin', async () => {
    school = await submit(schoolInput); society = await submit(societyInput);
    for (const receipt of [school, society]) {
      const queued = await jobs(receipt.id);
      assert.deepEqual(queued.map(row => row.recipient_email).sort(), [owner.email, admin.email].sort());
      assert.ok(queued.every(row => row.state === 'pending' && row.attempts === 0 && row.registration_id === null && row.window_end === null));
      assert.deepEqual(Object.keys(receipt).sort(), ['duplicate','formType','id','ok','savedAt','submissionId']);
    }
    assert.equal(await total('public.registrations'), 1); assert.equal(await total('private.billing_accounts'), 0);
    assert.equal(await total('private.notification_activity'), 1, 'adult enquiries do not become parent activity');
  });
  await t.test('canonical retries across anonymous/authenticated roles do not duplicate jobs or retroactively add recipients', async () => {
    const retry = structuredClone(schoolInput); retry.data.schoolName = 'Synthetic school'; retry.data.ignored = 'discarded';
    assert.deepEqual(await as('authenticated', visitor, () => call('submit_enquiry', { payload: JSON.stringify(retry) })), { ...school, duplicate: true });
    await db.query('insert into public.allowed_admins(email) values($1)', [laterAdmin.email]);
    try {
      assert.equal((await submit(societyInput)).duplicate, true);
      assert.equal((await jobs(school.id)).length, 2); assert.equal((await jobs(society.id)).length, 2);
      const fresh = await submit(input()); assert.equal((await jobs(fresh.id)).length, 3);
    } finally { await db.query('delete from public.allowed_admins where email=$1', [laterAdmin.email]); }
  });
  await t.test('invalid consent, conflicting identity and the phone quota create no notification jobs', async () => {
    const before = (await jobs()).length;
    const invalid = input(); invalid.consent.agreed = false;
    await assert.rejects(submit(invalid), { code: '22023' });
    const conflict = structuredClone(schoolInput); conflict.data.schoolName = 'Changed school';
    await assert.rejects(submit(conflict), { code: 'PT409' });
    assert.equal((await jobs()).length, before);
    const quota = Array.from({ length: 5 }, () => input());
    for (const payload of quota) { payload.data.phone = '+12025550888'; await submit(payload); }
    const afterFive = (await jobs()).length; const sixth = input(); sixth.data.phone = '1 (202) 555-0888';
    await assert.rejects(submit(sixth), { code: 'PT429' });
    assert.equal((await submit(quota[0])).duplicate, true); assert.equal((await jobs()).length, afterFive);
  });
  await t.test('follow-up saves and digest scheduling do not invent enquiry activity or additional emails', async () => {
    const before = (await jobs()).length;
    await as('authenticated', owner, () => call('save_enquiry_follow_up', { p_id: school.id, p_status: 'contacted', p_notes: 'Synthetic follow-up', p_assignee: 'QA', p_expected_revision: 1, p_request_id: randomUUID() }));
    assert.equal((await jobs()).length, before); assert.equal(await total('private.notification_activity'), 1);
    await isolated(async () => {
      await db.exec("delete from private.admin_notification_outbox;delete from private.notification_activity;delete from private.notification_digest_windows;update private.notification_settings set dispatch_enabled=true,digest_cursor=date_bin(interval '4 hours',now(),timestamptz '1970-01-01')-interval '8 hours'");
      await submit(input('society'));
      assert.equal(await service('enqueue_admin_notification_digests'), 0);
      assert.equal(await total('private.notification_activity'), 0);
      assert.equal((await db.query("select count(*)::int n from private.admin_notification_outbox where kind='digest'")).rows[0].n, 0);
    });
  });
  await t.test('job source constraints, foreign key and recipient deduplication reject mixed or forged jobs', async () => {
    const base = { enquiry: school.id, registration: legacyRegistration.id, recipient: owner.email };
    for (const values of [
      ['new_enquiry', null, null, null], ['new_enquiry', base.enquiry, base.registration, null],
      ['new_enquiry', base.enquiry, null, '2026-11-02T04:00:00Z'],
      ['new_request', base.enquiry, base.registration, null], ['digest', base.enquiry, null, '2026-11-02T04:00:00Z'],
    ]) await assert.rejects(db.query('insert into private.admin_notification_outbox(kind,enquiry_id,registration_id,window_end,recipient_email) values($1,$2,$3,$4,$5)', [...values, base.recipient]), { code: '23514' });
    await assert.rejects(db.query("insert into private.admin_notification_outbox(kind,enquiry_id,recipient_email) values('new_enquiry',$1,$2)", [randomUUID(), base.recipient]), { code: '23503' });
    await assert.rejects(db.query("insert into private.admin_notification_outbox(kind,enquiry_id,recipient_email) values('new_enquiry',$1,$2)", [base.enquiry, base.recipient]), { code: '23505' });
  });
  await t.test('public/app roles cannot read, mutate, prepare or start private enquiry jobs', async () => {
    const queued = (await jobs(school.id))[0];
    for (const role of ['anon', 'authenticated']) await as(role, role === 'authenticated' ? owner : null, async () => {
      await assert.rejects(db.query('select * from private.admin_notification_outbox'), { code: '42501' });
      await assert.rejects(db.query("insert into private.admin_notification_outbox(kind,enquiry_id,recipient_email) values('new_enquiry',$1,$2)", [school.id, owner.email]), { code: '42501' });
      for (const name of ['prepare_admin_notification', 'begin_admin_notification_send']) await assert.rejects(call(name, { p_id: queued.id, p_lease_token: randomUUID() }), { code: '42501' });
      await assert.rejects(db.query('select private.enqueue_enquiry_notification()'), { code: '42501' });
    });
    for (const role of ['anon','authenticated','service_role']) assert.equal((await db.query("select has_function_privilege($1,'private.enqueue_enquiry_notification()','execute') allowed", [role])).rows[0].allowed, false);
    assert.equal((await db.query("select relrowsecurity from pg_class where oid='private.admin_notification_outbox'::regclass")).rows[0].relrowsecurity, true);
  });

  async function singleJob(formType = 'school') {
    await db.exec('delete from private.admin_notification_outbox;update private.notification_settings set dispatch_enabled=true');
    const receipt = await submit(input(formType));
    await db.query('delete from private.admin_notification_outbox where enquiry_id<>$1 or recipient_email<>$2', [receipt.id, admin.email]);
    return { receipt, job: await service('claim_admin_notification') };
  }
  await t.test('prepare supplies only canonical enquiry content and begin refuses stale or repeated leases', () => isolated(async () => {
    const { receipt, job } = await singleJob('society');
    assert.equal(await service('prepare_admin_notification', { p_id: job.id, p_lease_token: randomUUID() }), null);
    assert.equal(await service('begin_admin_notification_send', { p_id: job.id, p_lease_token: randomUUID() }), false);
    const prepared = await service('prepare_admin_notification', { p_id: job.id, p_lease_token: job.leaseToken });
    const row = (await db.query('select * from public.enquiries where id=$1', [receipt.id])).rows[0];
    const { submittedAt, ...content } = prepared.content;
    assert.deepEqual({ ...prepared, content }, { id: job.id, kind: 'new_enquiry', recipientEmail: admin.email, content: { id: receipt.id, formType: 'society', organizationName: row.organization_name, contactName: row.contact_name, phone: row.phone, locality: row.locality, data: row.data } });
    assert.equal(Date.parse(submittedAt), new Date(row.created_at).getTime());
    assert.equal(prepared.content.data.childrenCount, 'Not sure');
    assert.equal(await service('begin_admin_notification_send', { p_id: job.id, p_lease_token: job.leaseToken }), true);
    assert.equal(await service('begin_admin_notification_send', { p_id: job.id, p_lease_token: job.leaseToken }), false);
  }));
  for (const afterPrepare of [false,true]) await t.test(`recipient revocation ${afterPrepare ? 'after prepare' : 'before prepare'} prevents enquiry delivery`, () => isolated(async () => {
    const { job } = await singleJob();
    if (afterPrepare) assert.equal((await service('prepare_admin_notification', { p_id: job.id, p_lease_token: job.leaseToken })).kind, 'new_enquiry');
    await db.query('delete from public.allowed_admins where email=$1', [admin.email]);
    const result = await service(afterPrepare ? 'begin_admin_notification_send' : 'prepare_admin_notification', { p_id: job.id, p_lease_token: job.leaseToken });
    assert.equal(result, afterPrepare ? false : null); assert.equal((await state(job.id)).state, 'cancelled');
    assert.equal((await state(job.id)).failure_code, 'recipient_revoked');
  }));
  await t.test('enquiry insert and jobs roll back together if durable enqueue fails', async () => {
    const payload = input(); const before = (await jobs()).length;
    await db.exec(`create function private.synthetic_enqueue_failure() returns trigger language plpgsql as $$begin if new.kind='new_enquiry' then raise exception 'synthetic durable enqueue failure';end if;return new;end$$;
      create trigger synthetic_enqueue_failure before insert on private.admin_notification_outbox for each row execute function private.synthetic_enqueue_failure();`);
    try { await assert.rejects(submit(payload), /synthetic durable enqueue failure/); }
    finally { await db.exec('drop trigger synthetic_enqueue_failure on private.admin_notification_outbox;drop function private.synthetic_enqueue_failure()'); }
    assert.equal((await db.query('select count(*)::int n from public.enquiries where submission_id=$1', [payload.submissionId])).rows[0].n, 0);
    assert.equal((await jobs()).length, before); assert.equal((await submit(payload)).duplicate, false);
  });
  await t.test('a failed network wake leaves the confirmed save and durable jobs for normal cron', () => isolated(async () => {
    await db.exec(`create schema net;create schema vault;create table vault.decrypted_secrets(name text,decrypted_secret text);
      insert into vault.decrypted_secrets values('letsaimit_notification_worker_url','https://example.supabase.co/functions/v1/admin-notifications'),('letsaimit_notification_worker_secret','synthetic-worker-secret-longer-than32');
      create function net.http_post(url text,headers jsonb,body jsonb,timeout_milliseconds integer) returns bigint language plpgsql as $$begin raise exception 'synthetic network unavailable';end$$;
      update private.notification_settings set dispatch_enabled=true;`);
    const receipt = await submit(input()); assert.equal(receipt.ok, true); assert.equal((await jobs(receipt.id)).length, 2);
    assert.equal((await db.query('select count(*)::int n from public.enquiries where id=$1', [receipt.id])).rows[0].n, 1);
  }));

  const secret = 'synthetic-enquiry-secret-longer-than32';
  const request = () => new Request('https://example.supabase.co/functions/v1/admin-notifications', { method: 'POST', headers: { Authorization: `Bearer ${secret}` } });
  for (const fault of ['accepted-finish-lost','smtp-unknown','known-rejection','begin-ack-lost']) await t.test(`actual enquiry SQL/worker bridge preserves ${fault} without blind resend`, () => isolated(async () => {
    const { job } = await singleJob();
    // Release this fixture's inspection claim before letting the actual worker claim it.
    await service('finish_admin_notification', { p_id: job.id, p_lease_token: job.leaseToken, p_outcome: 'not_sent', p_failure_code: '' });
    await db.query("update private.admin_notification_outbox set attempts=0,next_attempt_at=now()-interval '1 second' where id=$1", [job.id]);
    const sends = []; let faulted = false;
    const rpc = async (name, args) => {
      if (!faulted && fault === 'accepted-finish-lost' && name === 'finish_admin_notification' && args.p_outcome === 'sent') { faulted = true; throw new Error('synthetic finish acknowledgement lost'); }
      if (!faulted && fault === 'begin-ack-lost' && name === 'begin_admin_notification_send') { faulted = true; await service(name, args); throw new Error('synthetic begin acknowledgement lost'); }
      return service(name, args);
    };
    const handler = createNotificationHandler({ secret, dashboardOrigin: 'https://uat.letsaimit.com', rpc, sendEmail: async message => {
      sends.push(message);
      if (fault === 'smtp-unknown') throw new Error('synthetic SMTP timeout after DATA');
      if (fault === 'known-rejection' && sends.length === 1) return { accepted: false };
      return { accepted: true };
    } });
    await handler(request());
    if (fault === 'accepted-finish-lost' || fault === 'smtp-unknown') {
      assert.equal((await state(job.id)).state, 'unconfirmed'); await handler(request()); assert.equal(sends.length, 1);
    } else {
      assert.equal((await state(job.id)).state, 'pending'); assert.equal(sends.length, fault === 'begin-ack-lost' ? 0 : 1);
      await handler(request()); assert.equal(sends.length, fault === 'begin-ack-lost' ? 0 : 1);
      await db.query("update private.admin_notification_outbox set next_attempt_at=now()-interval '1 second' where id=$1", [job.id]);
      await handler(request()); assert.equal((await state(job.id)).state, 'sent'); assert.equal(sends.length, fault === 'begin-ack-lost' ? 1 : 2);
    }
    assert.ok(sends.every(message => message.recipientEmail === admin.email && message.messageId === `<${job.id}@letsaimit.com>`));
  }));
});
