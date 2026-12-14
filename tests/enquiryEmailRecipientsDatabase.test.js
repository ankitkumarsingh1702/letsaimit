import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { createNotificationHandler } from '../supabase/functions/_shared/notification-worker.js';

const directory = new URL('../supabase/migrations/', import.meta.url);
const migration = '20261214174412_enquiry_email_recipients.sql';
const admins = Array.from({ length: 4 }, (_, index) => ({ id: randomUUID(), email: `recipient.admin${index}@example.test` }));
const extra = { id: randomUUID(), email: 'enquiry.alert@example.test' };
const disabledEmail = 'disabled.alert@example.test';
let sequence = 0;
const school = () => ({ submissionId: randomUUID(), formType: 'school', consent: { agreed: true, version: '2026-12-11' }, data: { schoolName: 'Synthetic school', contactName: 'Synthetic adult', phone: `+1202555${String(++sequence).padStart(4, '0')}`, city: 'Bengaluru', role: '', needs: 'Coaching\nSecond line' } });
const society = () => ({ submissionId: randomUUID(), formType: 'society', consent: { agreed: true, version: '2026-12-11' }, data: { societyName: 'Synthetic community', contactName: 'Synthetic adult', phone: `+1202555${String(++sequence).padStart(4, '0')}`, locality: 'Bengaluru', role: 'Resident', childrenCount: 'Not sure', space: 'Community court', message: 'Community coaching' } });
const consulting = () => ({ submissionId: randomUUID(), consent: { agreed: true, version: '2026-12-14' }, data: { name: 'Synthetic adult', company: '', email: `consult${++sequence}@example.test`, message: 'Consulting message' } });

test('email-only recipients extend school/community delivery without any admin or other-kind authority', async t => {
  const db = new PGlite(); t.after(() => db.close());
  await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin;
    create schema auth;create table auth.users(id uuid primary key,email text);
    create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
    create function auth.uid() returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
    grant usage on schema auth to anon,authenticated;grant execute on function auth.jwt(),auth.uid() to anon,authenticated;
    alter default privileges in schema public grant all on tables to anon,authenticated,service_role;
    alter default privileges in schema public grant execute on functions to anon,authenticated,service_role;`);
  const files = (await readdir(directory)).filter(name => name.endsWith('.sql')).sort();
  assert.ok(files.includes(migration));
  for (const name of files.filter(name => name < migration)) await db.exec(await readFile(new URL(name, directory), 'utf8'));
  for (const actor of [...admins, extra]) await db.query('insert into auth.users(id,email) values($1,$2)', [actor.id, actor.email]);
  for (const [index, actor] of admins.entries()) await db.query('insert into public.allowed_admins(email,is_owner) values($1,$2)', [actor.email, index === 0]);
  async function as(role, actor, work) {
    const claims = actor ? { sub: actor.id, email: actor.email, app_metadata: { provider: 'google' } } : {};
    await db.query("select set_config('request.jwt.claims',$1,false)", [JSON.stringify(claims)]); await db.exec(`set role ${role}`);
    try { return await work(); } finally { await db.exec('reset role'); await db.query("select set_config('request.jwt.claims','{}',false)"); }
  }
  const call = async (name, args = {}) => {
    const entries = Object.entries(args);
    return (await db.query(`select public.${name}(${entries.map(([key], index) => `${key}=>$${index + 1}`).join(',')}) value`, entries.map(([, value]) => value))).rows[0].value;
  };
  const service = (name, args) => as('service_role', null, () => call(name, args));
  const submit = (name, payload) => as('anon', null, () => call(name, { payload: JSON.stringify(payload) }));
  const jobs = async id => (await db.query('select * from private.admin_notification_outbox' + (id ? ' where enquiry_id=$1' : '') + ' order by id', id ? [id] : [])).rows;
  const isolated = async work => { await db.exec('begin'); try { await work(); } finally { await db.exec('rollback'); } };
  const legacySchoolInput = school(); const legacySchool = await submit('submit_enquiry', legacySchoolInput);
  await submit('submit_enquiry', society()); const legacyConsulting = await submit('submit_consulting_enquiry', consulting());
  const registration = await as('authenticated', admins[0], () => call('submit_registration', { payload: JSON.stringify({ full_name: 'Synthetic parent', email: admins[0].email, phone: '+12025550999', metadata: { submissionId: randomUUID(), formType: 'trial', childName: 'Synthetic child', age: '9', community: 'Synthetic locality', sport: 'Football', phoneCountry: 'US', guardianConsent: true, consentVersion: '2026-11-09' } }) }));
  await db.exec("insert into private.notification_digest_windows(window_start,window_end,generated_at,summary) values('2026-11-02T00:00:00Z','2026-11-02T04:00:00Z','2026-11-02T04:01:00Z','{}')");
  for (const actor of admins) await db.query("insert into private.admin_notification_outbox(kind,window_end,recipient_email) values('digest','2026-11-02T04:00:00Z',$1)", [actor.email]);
  const oldJobs = await jobs();
  for (const [index, job] of oldJobs.entries()) await db.query("update private.admin_notification_outbox set state=$2,attempts=$3,sent_at=case when $2='sent' then now() else null end,failure_code=case when $2='unconfirmed' then 'delivery_unconfirmed' else '' end,next_attempt_at=now()+interval '1 day' where id=$1", [job.id, ['sent','unconfirmed','pending'][index % 3], index % 3 === 1 ? 2 : 1]);
  const oldJobSnapshot = await jobs();
  async function snapshot() {
    const result = {};
    const tables = (await db.query("select table_schema||'.'||table_name name from information_schema.tables where table_schema in ('public','private','auth') and table_type='BASE TABLE' and table_name<>'enquiry_notification_recipients' order by 1")).rows;
    for (const { name } of tables) result[name] = (await db.query(`select to_jsonb(r) value from ${name} r order by to_jsonb(r)::text`)).rows;
    result.functions = (await db.query("select p.oid::regprocedure::text signature,pg_get_functiondef(p.oid) definition from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','private') and p.proname not in ('prepare_admin_notification','enqueue_enquiry_notification') order by 1")).rows;
    result.grants = (await db.query("select * from information_schema.table_privileges where table_schema in ('public','private') and table_name<>'enquiry_notification_recipients' order by table_schema,table_name,grantee,privilege_type")).rows;
    return result;
  }
  const before = await snapshot(); await db.exec(await readFile(new URL(migration, directory), 'utf8'));

  await t.test('forward migration is empty configuration and preserves full old rows, roles, mixed job states and unrelated functions/grants', async () => {
    assert.deepEqual(await snapshot(), before);
    assert.deepEqual(await jobs(), oldJobSnapshot);
    assert.equal((await db.query('select count(*)::int n from private.enquiry_notification_recipients')).rows[0].n, 0);
    assert.equal((await db.query('select count(*)::int n from public.allowed_admins')).rows[0].n, 4);
  });
  await t.test('operator configuration validates canonical single mailboxes, defaults enabled and does not replay existing receipts', async () => {
    for (const email of [' Upper@example.test','upper@EXAMPLE.test','one@example.test,two@example.test','one@example.test\r\nBcc:two@example.test','a..b@example.test','a@-bad.test','a'.repeat(65)+'@example.test']) await assert.rejects(db.query('insert into private.enquiry_notification_recipients(email) values($1)', [email]), { code: '23514' });
    await db.query('insert into private.enquiry_notification_recipients(email) values($1),($2)', [extra.email, admins[1].email]);
    await db.query('insert into private.enquiry_notification_recipients(email,enabled) values($1,false)', [disabledEmail]);
    assert.equal((await db.query('select enabled from private.enquiry_notification_recipients where email=$1', [extra.email])).rows[0].enabled, true);
    await assert.rejects(db.query('insert into private.enquiry_notification_recipients(email) values($1)', [extra.email]), { code: '23505' });
    assert.deepEqual(await submit('submit_enquiry', legacySchoolInput), { ...legacySchool, duplicate: true });
    assert.deepEqual(await jobs(), oldJobSnapshot, 'configuration and same-ID replay never append or reset old jobs');
    assert.deepEqual(await snapshot(), before, 'email-only configuration does not change any previous application row, role, function or grant');
  });
  let freshSchool, freshSociety;
  await t.test('school and society each enqueue exactly four admins plus enabled extra, deduplicating admin overlap', async () => {
    const a = school(), b = society(); freshSchool = await submit('submit_enquiry', a); freshSociety = await submit('submit_enquiry', b);
    for (const [payload, receipt] of [[a,freshSchool],[b,freshSociety]]) {
      const queued = await jobs(receipt.id);
      assert.equal(queued.length, 5); assert.deepEqual(queued.map(job => job.recipient_email).sort(), [...admins.map(actor => actor.email), extra.email].sort());
      assert.ok(queued.every(job => job.kind === 'new_enquiry' && job.state === 'pending' && job.attempts === 0));
      assert.equal(queued.some(job => job.recipient_email === disabledEmail), false);
      assert.deepEqual(await submit('submit_enquiry', payload), { ...receipt, duplicate: true }); assert.equal((await jobs(receipt.id)).length, 5);
    }
  });
  await t.test('private configuration and valid Google email-only identity grant no dashboard, follow-up or admin role', async () => {
    for (const role of ['anon','authenticated','service_role']) {
      assert.equal((await db.query("select has_table_privilege($1,'private.enquiry_notification_recipients','SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') allowed", [role])).rows[0].allowed, false);
      assert.equal((await db.query("select has_any_column_privilege($1,'private.enquiry_notification_recipients','SELECT,INSERT,UPDATE,REFERENCES') allowed", [role])).rows[0].allowed, false);
      await as(role, role === 'authenticated' ? extra : null, async () => {
        await assert.rejects(db.query('select * from private.enquiry_notification_recipients'), { code: '42501' });
        await assert.rejects(db.query("insert into private.enquiry_notification_recipients(email) values('forged@example.test')"), { code: '42501' });
      });
    }
    await as('authenticated', extra, async () => {
      assert.equal(await call('is_admin'), false);
      assert.deepEqual((await db.query('select id,organization_name from public.enquiries')).rows, []);
      await assert.rejects(call('save_enquiry_follow_up', { p_id: freshSchool.id, p_status: 'contacted', p_notes: 'Not authorized', p_assignee: '', p_expected_revision: 1, p_request_id: randomUUID() }), { code: '42501' });
      await assert.rejects(call('review_registration', { p_id: registration.id, p_decision: 'accepted', p_expected_revision: 1 }), { code: '42501' });
    });
    assert.deepEqual((await db.query('select to_jsonb(a) value from public.allowed_admins a order by to_jsonb(a)::text')).rows, before['public.allowed_admins']);
  });
  await t.test('extra-only recipient is rejected for request, digest and consulting kinds while those enqueue paths remain admin-only', async () => {
    await isolated(async () => {
      const receipt = await submit('submit_consulting_enquiry', consulting());
      const consultingJobs = (await jobs()).filter(job => job.consulting_enquiry_id === receipt.id);
      assert.deepEqual(consultingJobs.map(job => job.recipient_email).sort(), admins.map(actor => actor.email).sort());
      await db.exec('update private.notification_settings set dispatch_enabled=true');
      for (const [kind, registrationId, windowEnd, consultingId] of [['new_request',registration.id,null,null],['digest',null,'2026-11-02T04:00:00Z',null],['consulting_enquiry',null,null,legacyConsulting.id]]) {
        const id = randomUUID(), lease = randomUUID();
        await db.query("insert into private.admin_notification_outbox(id,kind,registration_id,window_end,consulting_enquiry_id,recipient_email,state,attempts,lease_token,lease_until) values($1,$2,$3,$4,$5,$6,'processing',1,$7,now()+interval '2 minutes')", [id,kind,registrationId,windowEnd,consultingId,extra.email,lease]);
        const args = { p_id: id, p_lease_token: lease };
        assert.equal(await service('prepare_admin_notification', args), null);
        assert.equal(await service('begin_admin_notification_send', args), false);
        assert.deepEqual((await db.query('select state,failure_code from private.admin_notification_outbox where id=$1', [id])).rows[0], { state: 'cancelled', failure_code: 'recipient_revoked' });
      }
    });
  });
  for (const mode of ['revoke-extra','admin-overlap','extra-overlap']) await t.test(`begin rechecks current authorization: ${mode}`, () => isolated(async () => {
    await db.exec('update private.notification_settings set dispatch_enabled=true');
    const receipt = await submit('submit_enquiry', school()); const mailbox = mode === 'revoke-extra' ? extra.email : admins[1].email;
    const job = (await jobs(receipt.id)).find(job => job.recipient_email === mailbox), lease = randomUUID();
    await db.query("update private.admin_notification_outbox set state='processing',attempts=1,lease_token=$2,lease_until=now()+interval '2 minutes' where id=$1", [job.id,lease]);
    const args = { p_id: job.id, p_lease_token: lease }; assert.equal((await service('prepare_admin_notification', args)).recipientEmail, mailbox);
    if (mode === 'extra-overlap') await db.query('delete from public.allowed_admins where email=$1', [mailbox]);
    else await db.query('update private.enquiry_notification_recipients set enabled=false where email=$1', [mailbox]);
    assert.equal(await service('begin_admin_notification_send', args), mode !== 'revoke-extra');
    assert.equal((await db.query('select state from private.admin_notification_outbox where id=$1', [job.id])).rows[0].state, mode === 'revoke-extra' ? 'cancelled' : 'sending');
  }));
  const secret = 'synthetic-email-recipient-worker-secret-longer-than32';
  const request = () => new Request('https://example.supabase.co/functions/v1/admin-notifications', { method: 'POST', headers: { Authorization: `Bearer ${secret}` } });
  await t.test('actual SQL/worker sends two five-recipient cohorts without header or dashboard authority changes', async () => {
    await db.exec('update private.notification_settings set dispatch_enabled=true'); const sent = [];
    const handler = createNotificationHandler({ secret, dashboardOrigin: 'https://uat.letsaimit.com', rpc: service, sendEmail: async message => { sent.push(message); return { accepted: true }; } });
    await handler(request()); await handler(request()); assert.equal(sent.length, 10);
    assert.equal(sent.filter(message => message.recipientEmail === extra.email).length, 2);
    assert.equal(sent.some(message => message.recipientEmail === disabledEmail), false);
    for (const message of sent) { assert.match(message.text, /https:\/\/uat\.letsaimit\.com\/admin\/\?view=enquiries/); assert.match(message.text, /approved Google account/); assert.equal(message.replyTo, undefined); }
    for (const receipt of [freshSchool,freshSociety]) assert.ok((await jobs(receipt.id)).every(job => job.state === 'sent' && job.attempts === 1));
    assert.deepEqual((await jobs()).filter(job => oldJobSnapshot.some(old => old.id === job.id)), oldJobSnapshot);
    assert.equal((await db.query('select count(*)::int n from public.allowed_admins')).rows[0].n, 4);
  });
  for (const fault of ['known-rejection','unknown-smtp','accepted-finish-lost']) await t.test(`email-only delivery keeps existing uncertainty safeguards: ${fault}`, () => isolated(async () => {
    const receipt = await submit('submit_enquiry', school()); const job = (await jobs(receipt.id)).find(job => job.recipient_email === extra.email);
    await db.query("update private.admin_notification_outbox set next_attempt_at=now()+interval '1 day' where enquiry_id=$1 and id<>$2", [receipt.id,job.id]);
    const sent = []; let faulted = false;
    const rpc = async (name, args) => {
      if (!faulted && fault === 'accepted-finish-lost' && name === 'finish_admin_notification' && args.p_outcome === 'sent') { faulted = true; throw new Error('Synthetic acknowledgement lost'); }
      return service(name, args);
    };
    const handler = createNotificationHandler({ secret, dashboardOrigin: 'https://uat.letsaimit.com', rpc, sendEmail: async message => {
      sent.push(message); if (fault === 'unknown-smtp') throw new Error('Synthetic unknown acceptance');
      if (fault === 'known-rejection' && sent.length === 1) return { accepted: false }; return { accepted: true };
    } });
    await handler(request()); await handler(request()); assert.equal(sent.length, 1);
    if (fault === 'known-rejection') {
      assert.equal((await db.query('select state from private.admin_notification_outbox where id=$1', [job.id])).rows[0].state, 'pending');
      await db.query("update private.admin_notification_outbox set next_attempt_at=now()-interval '1 second' where id=$1", [job.id]);
      await handler(request()); assert.equal(sent.length, 2); assert.equal(sent[0].messageId, sent[1].messageId);
      assert.equal((await db.query('select state from private.admin_notification_outbox where id=$1', [job.id])).rows[0].state, 'sent');
    } else assert.equal((await db.query('select state from private.admin_notification_outbox where id=$1', [job.id])).rows[0].state, 'unconfirmed');
    assert.ok(sent.every(message => message.recipientEmail === extra.email));
  }));
});
