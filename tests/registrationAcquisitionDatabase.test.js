import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { ANALYTICS_CAMPAIGNS } from '../src/lib/analyticsAttribution.js';

const directory = new URL('../supabase/migrations/', import.meta.url);
const names = (await readdir(directory)).filter(name => name.endsWith('.sql')).sort();
const files = await Promise.all(names.map(name => readFile(new URL(name, directory), 'utf8')));
const acquisitionIndex = names.findIndex(name => name.endsWith('_registration_acquisition_metadata.sql'));
const redditIndex = names.findIndex(name => name.endsWith('_reddit_attribution.sql'));
const owner = { id: randomUUID(), email: 'owner@example.test' };
const backup = { id: randomUUID(), email: 'backup@example.test' };
const parent = { id: randomUUID(), email: 'parent@example.test' };
const other = { id: randomUUID(), email: 'other@example.test' };
const claims = user => ({ sub: user.id, email: user.email, app_metadata: { provider: 'google' } });
const acquisition = { source: 'whatsapp', medium: 'social', campaign: 'basketball-free-trial', consentVersion: '2026-12-20' };
const instagram = { ...acquisition, source: 'instagram' };
function input({ context, consent, kind = 'trial', terms } = {}) {
  return { full_name: 'Synthetic parent', email: 'contact@example.test', phone: '+12025550123', metadata: {
    submissionId: randomUUID(), formType: kind, childName: 'Synthetic child', age: '9', community: 'Synthetic community',
    sport: 'Basketball', phoneCountry: 'US', address: 'Synthetic address', note: '', guardianConsent: true,
    termsAccepted: kind === 'enrol', consentVersion: '2026-11-09', termsVersion: kind === 'enrol' ? '2026-11-05' : '',
    ...(context === undefined ? {} : { acquisition: context }), ...(consent === undefined ? {} : { acquisitionConsent: consent }),
    ...(terms ? { billingConsent: true, billingPricingMode: 'custom_quote', billingTermsVersion: terms.version } : {}),
  } };
}

test('optional acquisition stays consent-bound, first-save-only and outside registration authority', async t => {
  assert.ok(acquisitionIndex > 0);
  const db = new PGlite(); t.after(() => db.close());
  await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin;
    create schema auth;create table auth.users(id uuid primary key,email text);
    create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
    create function auth.uid() returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
    grant usage on schema auth to anon,authenticated;grant execute on function auth.jwt(),auth.uid() to anon,authenticated;`);
  for (const user of [owner, backup, parent, other]) await db.query('insert into auth.users values($1,$2)', [user.id, user.email]);
  for (let index = 0; index < acquisitionIndex; index++) await db.exec(files[index]);
  await db.query('insert into public.allowed_admins(email,is_owner) values($1,true),($2,false)', [owner.email, backup.email]);
  async function as(role, user, run) {
    await db.query("select set_config('request.jwt.claims',$1,false)", [JSON.stringify(user ? claims(user) : {})]);
    await db.exec(`set role ${role}`);
    let failure;
    try { return await run(); } catch (error) { failure = error; throw error; }
    finally {
      try { await db.exec('reset role'); await db.query("select set_config('request.jwt.claims','{}',false)"); }
      catch (error) { if (!failure) throw error; } // An outer fixture transaction may need rollback first.
    }
  }
  const rpc = async (name, args = []) => (await db.query(`select public.${name}(${args.map((_, index) => '$' + (index + 1)).join(',')}) as value`, args)).rows[0].value;
  const submit = (value, user = parent) => as('authenticated', user, () => rpc('submit_registration', [JSON.stringify(value)]));
  const row = async id => (await db.query('select * from public.registrations where id=$1', [id])).rows[0];
  const normalize = async value => (await db.query('select private.registration_fields_without_billing($1::jsonb) as value', [JSON.stringify(value)])).rows[0].value;
  const legacyInput = input({ context: acquisition, consent: true });
  const legacyReceipt = await submit(legacyInput);
  const legacyBefore = await row(legacyReceipt.id);
  const notificationsBefore = (await db.query('select to_jsonb(j) as value from private.admin_notification_outbox j order by id')).rows;
  let savedInput, savedReceipt;

  await t.test('forward migration neither relabels historical rows nor enqueues work', async () => {
    assert.ok(redditIndex > acquisitionIndex);
    const attributes = () => db.query(`select oid::text,proowner::text,proacl::text,prosecdef,proleakproof,provolatile,
      proisstrict,proparallel,proconfig,prokind,prolang::text,prorettype::text,proargtypes::text
      from pg_proc where oid in ('private.registration_fields_without_billing(jsonb)'::regprocedure,
        'private.analytics_monitor_snapshot_valid(jsonb,date)'::regprocedure) order by oid`);
    for (let index = acquisitionIndex; index < files.length; index++) {
      const before = index === redditIndex ? (await attributes()).rows : null;
      await db.exec(files[index]);
      if (before) assert.deepEqual((await attributes()).rows, before, 'the Reddit forward migration preserves identity, owner, ACL and execution attributes of both existing validators');
    }
    assert.deepEqual(await row(legacyReceipt.id), legacyBefore);
    assert.equal(legacyBefore.metadata.acquisition, undefined);
    assert.deepEqual((await db.query('select to_jsonb(j) as value from private.admin_notification_outbox j order by id')).rows, notificationsBefore);
    assert.equal((await submit(legacyInput)).duplicate, true, 'a new browser cannot add campaign data to a legacy receipt');
    assert.deepEqual(await row(legacyReceipt.id), legacyBefore);
  });

  await t.test('every existing campaign and approved source/medium pair uses the same finite backend contract', async () => {
    const pairs = [ ['google','organic'],['google','cpc'],['bing','organic'],['bing','cpc'],
      ['facebook','social'],['facebook','paid_social'],['instagram','social'],['instagram','paid_social'],
      ['youtube','social'],['youtube','referral'],['whatsapp','social'],['whatsapp','referral'],['reddit','social'],['reddit','referral'],['newsletter','email'],['letsaimit','referral'] ];
    for (const [source, medium] of pairs) for (const campaign of ANALYTICS_CAMPAIGNS) {
      const context = { ...acquisition, source, medium, campaign };
      const normalized = await normalize(input({ context, consent: true }));
      assert.deepEqual(normalized.metadata.acquisition, context);
      assert.equal(normalized.metadata.acquisitionConsent, true);
    }
  });

  await t.test('explicit source-with-request consent saves only the four finite labels and receipt shape stays unchanged', async () => {
    savedInput = input({ context: { ...acquisition, source: 'reddit' }, consent: true });
    savedReceipt = await submit(savedInput);
    assert.equal(savedReceipt.ok, true); assert.equal(savedReceipt.duplicate, false);
    assert.deepEqual(Object.keys(savedReceipt).sort(), ['ok','id','submissionId','savedAt','duplicate'].sort());
    const saved = await row(savedReceipt.id);
    assert.deepEqual(saved.metadata.acquisition, savedInput.metadata.acquisition); assert.equal(saved.metadata.acquisitionConsent, true);
    assert.equal(saved.parent_user_id, parent.id); assert.equal(saved.review_decision, 'pending');
    const secondPass = await normalize({ full_name: saved.full_name, email: saved.email, phone: saved.phone, metadata: saved.metadata });
    assert.deepEqual(secondPass.metadata, saved.metadata, 'the mandatory INSERT guard preserves canonical consent on its second pass');
  });

  await t.test('absent, unchecked, wrong-version, malformed and extra fields omit attribution without blocking the real request', async () => {
    const variants = [
      {}, { context: acquisition }, { context: acquisition, consent: false }, { context: acquisition, consent: 'true' },
      { context: acquisition, consent: 1 }, { context: null, consent: true }, { context: [], consent: true },
      { context: 'private-url', consent: true }, { context: {}, consent: true },
      { context: { ...acquisition, privateBlob: 'x'.repeat(20000) }, consent: true },
      { context: { ...acquisition, source: 'x'.repeat(20000) }, consent: true },
      ...[ { source: 'parent@example.test' }, { medium: 'cpc' }, { campaign: 'private-child' }, { consentVersion: 'old' },
        { source: 'instagram', medium: 'organic' }, { source: null }, { source: ['whatsapp'] },
        { href: 'https://private.invalid/child?token=private' }, { userId: parent.id }, { timestamp: Date.now() },
        { referrer: 'https://private.invalid/search?q=child' }, { campaign: 'basketball-free-trial\n' } ]
        .map(change => ({ context: { ...acquisition, ...change }, consent: true })),
    ];
    const missing = { ...acquisition }; delete missing.medium; variants.push({ context: missing, consent: true });
    for (const variant of variants) {
      const receipt = await submit(input(variant)); assert.equal(receipt.ok, true);
      const saved = await row(receipt.id);
      assert.equal(saved.metadata.acquisition, undefined); assert.equal(saved.metadata.acquisitionConsent, undefined);
    }
  });

  await t.test('ACK-loss retries keep original context through expiry, missing consent and changed campaign without duplicate alerts', async () => {
    const before = await row(savedReceipt.id);
    const notifications = (await db.query('select to_jsonb(j) as value from private.admin_notification_outbox j where registration_id=$1 order by id', [savedReceipt.id])).rows;
    for (const change of [{ acquisition: instagram }, { acquisitionConsent: false }, { acquisition: null },
      { acquisition: { ...acquisition, campaign: 'football-free-trial' } }, { acquisition: undefined, acquisitionConsent: undefined }]) {
      const value = structuredClone(savedInput); Object.assign(value.metadata, change);
      const duplicate = await submit(value); assert.equal(duplicate.id, savedReceipt.id); assert.equal(duplicate.duplicate, true);
      assert.deepEqual(await row(savedReceipt.id), before);
    }
    assert.equal((await db.query('select count(*)::int as count from private.notification_activity where registration_id=$1', [savedReceipt.id])).rows[0].count, 1);
    assert.deepEqual((await db.query('select to_jsonb(j) as value from private.admin_notification_outbox j where registration_id=$1 order by id', [savedReceipt.id])).rows, notifications);
    await assert.rejects(submit({ ...savedInput, full_name: 'Different contact' }), { code: 'PT409' });
    await assert.rejects(submit(savedInput, other), { code: 'PT409' });
  });

  await t.test('acquisition never replaces Google authority or reaches the safe parent/notification projections', async () => {
    await as('anon', null, () => assert.rejects(rpc('submit_registration', [JSON.stringify(savedInput)]), { code: '42501' }));
    const mine = await as('authenticated', parent, () => db.query('select * from public.list_my_registrations()'));
    assert.doesNotMatch(JSON.stringify(mine.rows), /acquisition|campaign|consentVersion/);
    const job = (await db.query('select id from private.admin_notification_outbox where registration_id=$1 limit 1', [savedReceipt.id])).rows[0];
    const token = randomUUID();
    await db.query("update private.admin_notification_outbox set state='processing',attempts=1,lease_token=$2,lease_until=now()+interval '2 minutes' where id=$1", [job.id, token]);
    await db.exec('update private.notification_settings set dispatch_enabled=true where id');
    const prepared = await as('service_role', null, () => rpc('prepare_admin_notification', [job.id, token]));
    assert.equal(prepared.kind, 'new_request'); assert.doesNotMatch(JSON.stringify(prepared), /acquisition|campaign|consentVersion/);
    for (const role of ['anon','authenticated','service_role']) for (const signature of [
      'private.registration_fields_without_billing(jsonb)', 'private.analytics_monitor_snapshot_valid(jsonb,date)',
    ]) assert.equal((await db.query("select has_function_privilege($1,$2,'execute') as allowed", [role, signature])).rows[0].allowed, false);
  });

  await t.test('the conflict-race branch preserves the winner including a winner without attribution', async () => {
    const original = (await db.query("select prosrc from pg_proc where oid='private.normalized_registration(jsonb)'::regprocedure")).rows[0].prosrc;
    // PGlite has one connection. This deterministic hook inserts the competing
    // winner after the RPC's first SELECT but before its INSERT, exercising the
    // real ON CONFLICT branch/guard/notifications without claiming a hosted race.
    const injection = `begin
      if current_setting('letsaimit.test_acquisition_race',true)='armed' then
        perform set_config('letsaimit.test_acquisition_race','inserting',true);
        normalized:=private.registration_fields_without_billing(payload);
        normalized:=jsonb_set(normalized,'{metadata}',((normalized->'metadata')-array['acquisition','acquisitionConsent'])
          ||current_setting('letsaimit.test_winner_acquisition')::jsonb);
        insert into public.registrations(full_name,email,phone,metadata) values(normalized->>'full_name',normalized->>'email',normalized->>'phone',normalized->'metadata');
      end if;`;
    for (const winner of [{ acquisitionConsent: true, acquisition: instagram }, {}]) {
      await db.exec('begin');
      try {
        await db.exec(`create or replace function private.normalized_registration(payload jsonb) returns jsonb language plpgsql volatile security definer set search_path='' as $race$${original.replace(/\bbegin\b/i, injection)}$race$;`);
        await db.query("select set_config('letsaimit.test_winner_acquisition',$1,true),set_config('letsaimit.test_acquisition_race','armed',true)", [JSON.stringify(winner)]);
        const value = input({ context: acquisition, consent: true });
        const receipt = await submit(value); assert.equal(receipt.duplicate, true);
        const saved = await row(receipt.id);
        assert.deepEqual(saved.metadata.acquisition, winner.acquisition);
        assert.equal((await db.query('select count(*)::int as count from public.registrations where submission_id=$1', [value.metadata.submissionId])).rows[0].count, 1);
        assert.equal((await db.query('select count(*)::int as count from private.notification_activity where registration_id=$1', [receipt.id])).rows[0].count, 1);
        assert.equal((await db.query('select count(*)::int as count from private.admin_notification_outbox where registration_id=$1', [receipt.id])).rows[0].count, 2);
      } finally { await db.exec('rollback'); }
    }
    assert.equal((await db.query("select prosrc from pg_proc where oid='private.normalized_registration(jsonb)'::regprocedure")).rows[0].prosrc, original);
  });

  await t.test('custom billing consent and original saved terms remain authoritative on attributed enrolment retries', async () => {
    await db.exec('update private.billing_settings set enabled=true where id');
    const terms = await rpc('get_billing_terms');
    const value = input({ context: acquisition, consent: true, kind: 'enrol', terms });
    const receipt = await submit(value); const saved = await row(receipt.id);
    assert.deepEqual(saved.metadata.acquisition, acquisition); assert.equal(saved.metadata.billingConsent, true);
    await db.exec('update private.billing_settings set regular_amount_paise=regular_amount_paise+100 where id');
    const retry = structuredClone(value); delete retry.metadata.acquisition; delete retry.metadata.acquisitionConsent;
    assert.equal((await submit(retry)).duplicate, true); assert.deepEqual(await row(receipt.id), saved);
    const missingBilling = structuredClone(retry); missingBilling.metadata.billingConsent = false;
    await assert.rejects(submit(missingBilling), { code: 'PT409' });
    assert.equal((await db.query('select count(*)::int as count from private.billing_accounts')).rows[0].count, 0);
    assert.equal((await db.query('select count(*)::int as count from private.billing_invoices')).rows[0].count, 0);
  });

  await t.test('account deletion still scrubs acquisition and blocks stale-owner requests', async () => {
    const unrelated = await submit(input({ context: instagram, consent: true }), other);
    await as('service_role', null, () => rpc('prepare_account_deletion', [parent.id, '2026-11-11', true]));
    assert.deepEqual((await row(savedReceipt.id)).metadata, { accountDeleted: true });
    assert.deepEqual((await row(unrelated.id)).metadata.acquisition, instagram);
    await assert.rejects(submit(input({ context: acquisition, consent: true })), { code: '42501' });
  });
});
