import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { createNotificationHandler } from '../supabase/functions/_shared/notification-worker.js';

const directory = new URL('../supabase/migrations/', import.meta.url);
const feature = '20261214161111_enquiry_admin_email.sql';
const bridge = '20261214165448_enquiry_email_contract_compatibility.sql';
const owner = { id: randomUUID(), email: 'compat.owner@example.test' };
const admin = { id: randomUUID(), email: 'compat.admin@example.test' };
let sequence = 0;
const consulting = () => ({ submissionId: randomUUID(), consent: { agreed: true, version: '2026-12-14' }, data: {
  name: 'Synthetic adult\u2028contact', company: '', email: `compat${++sequence}@example.test`, message: 'First line\nSecond <saved> line 🏀',
} });
const enquiry = formType => ({ submissionId: randomUUID(), formType, consent: { agreed: true, version: '2026-12-11' }, data: formType === 'school'
  ? { schoolName: 'Synthetic school', contactName: 'Synthetic contact', phone: `+1202555${String(++sequence).padStart(4, '0')}`, city: 'Bengaluru', role: '', needs: 'School needs\nSecond line' }
  : { societyName: 'Synthetic community', contactName: 'Synthetic contact', phone: `+1202555${String(++sequence).padStart(4, '0')}`, locality: 'Bengaluru', role: 'Resident', childrenCount: 'Not sure', space: 'Community court', message: 'Community needs\nSecond line' } });

async function fixture(t, uatFeature) {
  const db = new PGlite(); t.after(() => db.close());
  await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin;
    create schema auth;create table auth.users(id uuid primary key,email text);
    create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
    create function auth.uid() returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
    grant usage on schema auth to anon,authenticated;grant execute on function auth.jwt(),auth.uid() to anon,authenticated;
    alter default privileges in schema public grant all on tables to anon,authenticated,service_role;
    alter default privileges in schema public grant execute on functions to anon,authenticated,service_role;`);
  const names = (await readdir(directory)).filter(name => name.endsWith('.sql') && name < bridge).sort();
  for (const name of names) if (name !== feature || uatFeature) await db.exec(await readFile(new URL(name, directory), 'utf8'));
  for (const actor of [owner, admin]) await db.query('insert into auth.users(id,email) values($1,$2)', [actor.id, actor.email]);
  await db.query('insert into public.allowed_admins(email,is_owner) values($1,true),($2,false)', [owner.email, admin.email]);
  async function as(role, actor, work) {
    const claims = actor ? { sub: actor.id, email: actor.email, app_metadata: { provider: 'google' } } : {};
    await db.query("select set_config('request.jwt.claims',$1,false)", [JSON.stringify(claims)]);
    await db.exec(`set role ${role}`);
    try { return await work(); } finally { await db.exec('reset role'); await db.query("select set_config('request.jwt.claims','{}',false)"); }
  }
  const call = async (name, args = {}) => {
    const entries = Object.entries(args);
    return (await db.query(`select public.${name}(${entries.map(([key], i) => `${key}=>$${i + 1}`).join(',')}) value`, entries.map(([, value]) => value))).rows[0].value;
  };
  const service = (name, args) => as('service_role', null, () => call(name, args));
  const submit = (name, payload) => as('anon', null, () => call(name, { payload: JSON.stringify(payload) }));
  const jobs = async () => (await db.query('select * from private.admin_notification_outbox order by id')).rows;
  const existing = async () => {
    const rows = {};
    for (const table of ['public.consulting_enquiries','public.enquiries','public.registrations','private.notification_settings','private.billing_settings','private.billing_accounts','private.billing_jobs','private.notification_activity','private.notification_digest_windows']) {
      rows[table] = (await db.query(`select to_jsonb(r) value from ${table} r order by to_jsonb(r)::text`)).rows;
    }
    rows.outbox = (await db.query(`select to_jsonb(j)${uatFeature ? '' : "-'enquiry_id'"} value from private.admin_notification_outbox j order by id`)).rows;
    rows.grants = (await db.query("select * from information_schema.table_privileges where table_schema in ('public','private') order by table_schema,table_name,grantee,privilege_type")).rows;
    rows.rpcs = (await db.query("select oid::regprocedure::text signature,pg_get_functiondef(oid) definition from pg_proc where oid=any(array['public.submit_consulting_enquiry(jsonb)'::regprocedure,'private.enqueue_consulting_enquiry_notification()'::regprocedure,'public.submit_enquiry(jsonb)'::regprocedure,'public.submit_registration(jsonb)'::regprocedure,'public.claim_admin_notification()'::regprocedure,'public.begin_admin_notification_send(uuid,uuid)'::regprocedure,'public.finish_admin_notification(uuid,uuid,text,text)'::regprocedure]) order by 1")).rows;
    return rows;
  };
  const registration = await as('authenticated', owner, () => call('submit_registration', { payload: JSON.stringify({ full_name: 'Synthetic parent', email: owner.email, phone: '+12025550999', metadata: { submissionId: randomUUID(), formType: 'trial', childName: 'Synthetic child', age: '9', community: 'Synthetic locality', sport: 'Football', phoneCountry: 'US', guardianConsent: true, consentVersion: '2026-11-09' } }) }));
  await db.exec("insert into private.notification_digest_windows(window_start,window_end,generated_at,summary) values('2026-11-02T00:00:00Z','2026-11-02T04:00:00Z','2026-11-02T04:01:00Z','{}')");
  await db.query("insert into private.admin_notification_outbox(kind,window_end,recipient_email) values('digest','2026-11-02T04:00:00Z',$1)", [owner.email]);
  await db.exec("update private.admin_notification_outbox set state='sent',attempts=1,sent_at=now() where kind in ('new_request','digest')");
  return { db, as, call, service, submit, jobs, existing, registration };
}

for (const uatFeature of [false, true]) test(`compatibility bridge preserves ${uatFeature ? 'UAT feature' : 'production consulting'} state and restores all enquiry kinds`, async t => {
  const f = await fixture(t, uatFeature); const { db } = f;
  let historicalConsulting = [], historicalEnquiries = [];
  if (!uatFeature) {
    for (let index = 0; index < 2; index++) historicalConsulting.push(await f.submit('submit_consulting_enquiry', consulting()));
    const queued = (await f.jobs()).filter(job => job.kind === 'consulting_enquiry');
    await db.query("update private.admin_notification_outbox set state='sent',attempts=1,sent_at=now() where id=$1", [queued[0].id]);
    await db.query("update private.admin_notification_outbox set state='unconfirmed',attempts=2,failure_code='delivery_unconfirmed' where id=$1", [queued[1].id]);
    await db.exec("update private.admin_notification_outbox set attempts=1,failure_code='transport_failure',next_attempt_at=now()+interval '1 day' where state='pending'");
    historicalEnquiries.push(await f.submit('submit_enquiry', enquiry('school')));
    assert.equal((await f.jobs()).some(job => job.kind === 'new_enquiry'), false);
  } else {
    for (const kind of ['school','society']) historicalEnquiries.push(await f.submit('submit_enquiry', enquiry(kind)));
    await db.exec("update private.admin_notification_outbox set next_attempt_at=now()+interval '1 day' where kind='new_enquiry'");
    // This is the UAT26 gap: its old consulting trigger remains, but the new
    // kind constraint rejects a save. The failed save must not leak a row/job.
    const blocked = consulting();
    await assert.rejects(f.submit('submit_consulting_enquiry', blocked), { code: '23514' });
    assert.equal((await db.query('select count(*)::int n from public.consulting_enquiries where submission_id=$1', [blocked.submissionId])).rows[0].n, 0);
  }
  const before = await f.existing();
  await db.exec(await readFile(new URL(bridge, directory), 'utf8'));

  await t.test('only the forward bridge preserves existing records, job states, settings, grants and unrelated RPCs without backfill', async () => {
    assert.deepEqual(await f.existing(), before);
    if (!uatFeature) {
      const old = (await f.jobs()).filter(job => historicalConsulting.some(receipt => receipt.id === job.consulting_enquiry_id));
      assert.deepEqual(old.map(job => job.state).sort(), ['pending','pending','sent','unconfirmed']);
      assert.equal((await f.jobs()).some(job => job.enquiry_id === historicalEnquiries[0].id), false);
    } else assert.equal((await f.jobs()).filter(job => historicalEnquiries.some(receipt => receipt.id === job.enquiry_id)).length, 4);
  });

  let freshConsulting, school, society;
  await t.test('all three sources save canonical same-ID receipts and enqueue once for each current approved admin', async () => {
    const consultingInput = consulting(); freshConsulting = await f.submit('submit_consulting_enquiry', consultingInput);
    const schoolInput = enquiry('school'); school = await f.submit('submit_enquiry', schoolInput);
    const societyInput = enquiry('society'); society = await f.submit('submit_enquiry', societyInput);
    for (const [name, input, receipt] of [['submit_consulting_enquiry', consultingInput, freshConsulting], ['submit_enquiry', schoolInput, school], ['submit_enquiry', societyInput, society]]) {
      assert.deepEqual(await f.submit(name, input), { ...receipt, duplicate: true });
      const queued = (await f.jobs()).filter(job => job.enquiry_id === receipt.id || job.consulting_enquiry_id === receipt.id);
      assert.equal(queued.length, 2); assert.deepEqual(queued.map(job => job.recipient_email).sort(), [owner.email, admin.email].sort());
      assert.ok(queued.every(job => job.state === 'pending' && job.attempts === 0 && job.registration_id === null && job.window_end === null));
    }
    const conflict = structuredClone(consultingInput); conflict.data.message = 'Changed payload';
    await assert.rejects(f.submit('submit_consulting_enquiry', conflict), { code: 'PT409' });
    assert.equal((await db.query('select count(*)::int n from private.billing_accounts')).rows[0].n, 0);
    assert.equal((await db.query('select count(*)::int n from public.registrations')).rows[0].n, 1);
  });

  await t.test('mixed consulting/school/parent/digest source identities and duplicate consulting recipients are rejected', async () => {
    for (const [kind, enquiryId, consultingId, registrationId, windowEnd] of [
      ['new_enquiry', school.id, freshConsulting.id, null, null],
      ['consulting_enquiry', school.id, freshConsulting.id, null, null],
      ['new_request', null, freshConsulting.id, f.registration.id, null],
      ['digest', school.id, null, null, '2026-11-02T04:00:00Z'],
      ['consulting_enquiry', null, null, null, null],
    ]) await assert.rejects(db.query('insert into private.admin_notification_outbox(kind,enquiry_id,consulting_enquiry_id,registration_id,window_end,recipient_email) values($1,$2,$3,$4,$5,$6)', [kind,enquiryId,consultingId,registrationId,windowEnd,owner.email]), { code: '23514' });
    await assert.rejects(db.query("insert into private.admin_notification_outbox(kind,consulting_enquiry_id,recipient_email) values('consulting_enquiry',$1,$2)", [freshConsulting.id, owner.email]), { code: '23505' });
  });

  await t.test('the actual worker and SQL prepare DTO render all three enquiry types without SMTP or header-authority changes', async () => {
    await db.exec('update private.notification_settings set dispatch_enabled=true');
    const secret = 'synthetic-compatibility-worker-secret-longer-than32'; const sent = [];
    const handler = createNotificationHandler({ secret, dashboardOrigin: 'https://uat.letsaimit.com', rpc: f.service, sendEmail: async message => { sent.push(message); return { accepted: true }; } });
    const result = await handler(new Request('https://example.supabase.co/functions/v1/admin-notifications', { method: 'POST', headers: { Authorization: `Bearer ${secret}` } }));
    const counts = await result.json(); assert.equal(counts.sent, 6); assert.equal(counts.failedAttempts, 0); assert.equal(counts.unconfirmed, 0);
    assert.deepEqual(sent.map(message => message.subject).sort(), ['LetsAimIt: New consulting enquiry','LetsAimIt: New consulting enquiry','LetsAimIt: New school enquiry','LetsAimIt: New school enquiry','LetsAimIt: New community enquiry','LetsAimIt: New community enquiry'].sort());
    for (const message of sent) {
      assert.ok([owner.email,admin.email].includes(message.recipientEmail)); assert.equal(message.replyTo, undefined);
      assert.match(message.messageId, /^<[0-9a-f-]{36}@letsaimit\.com>$/);
      if (message.subject.includes('consulting')) { assert.match(message.html, /mailto:compat\d+%40example.test/); assert.match(message.text, /First line\nSecond <saved> line 🏀/); assert.match(message.text, /Synthetic adult\u2028contact/); }
      else assert.match(message.text, /https:\/\/uat\.letsaimit\.com\/admin\/\?view=enquiries/);
    }
    for (const receipt of [freshConsulting,school,society]) assert.ok((await f.jobs()).filter(job => job.enquiry_id === receipt.id || job.consulting_enquiry_id === receipt.id).every(job => job.state === 'sent' && job.attempts === 1));
  });

  await t.test('consulting current-membership checks survive the bridge and public roles cannot prepare private jobs', async () => {
    await db.exec('begin');
    try {
      const receipt = await f.submit('submit_consulting_enquiry', consulting());
      await db.query("update private.admin_notification_outbox set next_attempt_at=now()+interval '1 day' where consulting_enquiry_id=$1 and recipient_email=$2", [receipt.id, owner.email]);
      const job = await f.service('claim_admin_notification'); assert.ok(job);
      const args = { p_id: job.id, p_lease_token: job.leaseToken };
      assert.equal((await f.service('prepare_admin_notification', args)).kind, 'consulting_enquiry');
      await db.query('delete from public.allowed_admins where email=$1', [admin.email]);
      assert.equal(await f.service('begin_admin_notification_send', args), false);
      assert.equal((await db.query('select state from private.admin_notification_outbox where id=$1', [job.id])).rows[0].state, 'cancelled');
    } finally { await db.exec('rollback'); }
    // Expected permission errors run outside the membership transaction so a
    // denied statement cannot leave that transaction aborted before cleanup.
    for (const role of ['anon','authenticated']) await f.as(role, role === 'authenticated' ? owner : null, async () => {
      await assert.rejects(f.call('prepare_admin_notification', { p_id: randomUUID(), p_lease_token: randomUUID() }), { code: '42501' });
      await assert.rejects(db.query('select * from private.admin_notification_outbox'), { code: '42501' });
    });
  });
});
