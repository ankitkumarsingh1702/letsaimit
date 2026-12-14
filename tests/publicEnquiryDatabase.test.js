import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const owner = { id: randomUUID(), email: 'owner@example.test' };
const admin = { id: randomUUID(), email: 'admin@example.test' };
const visitor = { id: randomUUID(), email: 'visitor@example.test' };
const claims = user => ({ sub: user.id, email: user.email, app_metadata: { provider: 'google' } });
const consent = { agreed: true, version: '2026-12-11' };
function school(patch = {}) {
  return { submissionId: randomUUID(), formType: 'school', consent: { ...consent }, data: {
    schoolName: ' Synthetic school ', contactName: ' Synthetic adult ', city: ' Bengaluru ',
    phone: '+1 (202) 555-0123', needs: ' PE support\nwith existing staff. ',
  }, ...patch };
}
function society(patch = {}) {
  return { submissionId: randomUUID(), formType: 'society', consent: { ...consent }, data: {
    societyName: ' Synthetic society ', locality: ' Bengaluru ', contactName: ' Synthetic resident ',
    phone: '+1 (202) 555-0456', role: ' Committee member ', childrenCount: ' not sure ',
    space: ' Community court ', message: ' Coaching enquiry. ',
  }, ...patch };
}

test('public school/society enquiries save in their own private database with durable receipts', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin;
    create schema auth; create table auth.users(id uuid primary key,email text);
    create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
    create function auth.uid() returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
    grant usage on schema auth to anon,authenticated;
    grant execute on function auth.jwt(),auth.uid() to anon,authenticated;
    -- Reproduce permissive existing-project defaults. The new migration must
    -- revoke these grants itself, not depend on a clean fixture's defaults.
    alter default privileges in schema public grant all on tables to anon,authenticated,service_role;
    alter default privileges in schema public grant execute on functions to anon,authenticated,service_role;
  `);
  const directory = new URL('../supabase/migrations/', import.meta.url);
  for (const name of (await readdir(directory)).filter(name => name.endsWith('.sql')).sort()) {
    await db.exec(await readFile(new URL(name, directory), 'utf8'));
  }
  for (const user of [owner, admin, visitor]) await db.query('insert into auth.users(id,email) values($1,$2)', [user.id, user.email]);
  await db.query('insert into public.allowed_admins(email,is_owner) values($1,true),($2,false)', [owner.email, admin.email]);
  async function as(role, jwt, work) {
    await db.query("select set_config('request.jwt.claims',$1,false)", [JSON.stringify(jwt || {})]);
    await db.exec(`set role ${role}`);
    try { return await work(); }
    finally { await db.exec('reset role'); await db.query("select set_config('request.jwt.claims','{}',false)"); }
  }
  const rpc = async payload => (await db.query('select public.submit_enquiry($1::jsonb) as receipt', [JSON.stringify(payload)])).rows[0].receipt;
  const submit = payload => as('anon', null, () => rpc(payload));
  const count = async () => (await db.query('select count(*)::integer as n from public.enquiries')).rows[0].n;
  let firstSchool, firstSociety;
  const schoolInput = school();

  await t.test('anonymous school save records contact, consent and time, returning only a matching receipt', async () => {
    firstSchool = await submit(schoolInput);
    assert.deepEqual(Object.keys(firstSchool).sort(), ['duplicate','formType','id','ok','savedAt','submissionId']);
    assert.equal(firstSchool.ok, true); assert.equal(firstSchool.formType, 'school'); assert.equal(firstSchool.duplicate, false);
    assert.equal(firstSchool.submissionId, schoolInput.submissionId); assert.match(firstSchool.id, /^[a-f0-9-]{36}$/);
    assert.ok(Number.isFinite(Date.parse(firstSchool.savedAt)));
    const saved = (await db.query('select * from public.enquiries where id=$1', [firstSchool.id])).rows[0];
    assert.equal(saved.organization_name, 'Synthetic school'); assert.equal(saved.locality, 'Bengaluru');
    assert.equal(saved.contact_name, 'Synthetic adult'); assert.equal(saved.phone, '+12025550123');
    assert.equal(saved.consent_version, '2026-12-11'); assert.ok(Number.isFinite(Date.parse(saved.consent_recorded_at)));
    assert.deepEqual(saved.data, { schoolName: 'Synthetic school', contactName: 'Synthetic adult', city: 'Bengaluru', phone: '+12025550123', role: '', needs: 'PE support\nwith existing staff.' });
    assert.match(saved.payload_fingerprint, /^[a-f0-9]{64}$/);
  });
  await t.test('society save normalizes known fields, never routes into parent registration or billing', async () => {
    const payload = society(); payload.data.privateOverride = 'must not be stored'; payload.parent_user_id = owner.id;
    firstSociety = await submit(payload);
    assert.equal(firstSociety.formType, 'society'); assert.equal(firstSociety.duplicate, false);
    const row = (await db.query('select * from public.enquiries where id=$1', [firstSociety.id])).rows[0];
    assert.equal(row.data.childrenCount, 'Not sure'); assert.equal(row.data.message, 'Coaching enquiry.');
    assert.deepEqual(Object.keys(row.data).sort(), ['childrenCount','contactName','locality','message','phone','role','societyName','space']);
    assert.equal(row.phone, '+12025550456'); assert.equal(row.organization_name, 'Synthetic society');
    for (const table of ['public.registrations','private.billing_accounts','private.notification_activity']) {
      assert.equal((await db.query(`select count(*)::integer as n from ${table}`)).rows[0].n, 0, `${table} is unaffected`);
    }
    assert.equal((await db.query("select count(*)::integer as n from private.admin_notification_outbox where kind='new_enquiry'")).rows[0].n, 4, 'two intakes enqueue once for each of the two approved admins');
  });
  await t.test('unchanged canonical retry returns the original row/time even across visitor roles', async () => {
    const retry = structuredClone(schoolInput); retry.submissionId = retry.submissionId.toUpperCase();
    retry.data.phone = '+12025550123'; retry.data.schoolName = 'Synthetic school'; retry.data.ignored = 'discard this';
    const receipt = await as('authenticated', claims(visitor), () => rpc(retry));
    assert.deepEqual(receipt, { ...firstSchool, duplicate: true }); assert.equal(await count(), 2);
    for (const change of [
      p => { p.data.schoolName = 'Changed school'; },
      p => { p.formType = 'society'; p.data = society().data; },
      p => { p.data.needs = 'Changed request'; },
    ]) {
      const changed = structuredClone(schoolInput); change(changed);
      await assert.rejects(submit(changed), { code: 'PT409', detail: 'submissionId' });
    }
    assert.equal(await count(), 2);
  });
  await t.test('public submissions require typed bounded fields, current affirmative consent and allowed form kinds', async () => {
    const before = await count();
    const invalid = [
      [null, 'data'], [[], 'data'], [{}, 'formType'],
      [{ ...school(), formType: 'trial' }, 'formType'], [{ ...school(), formType: 'enrol' }, 'formType'],
      [{ ...school(), submissionId: 'not-a-uuid' }, 'submissionId'],
      [{ ...school(), consent: { agreed: false, version: '2026-12-11' } }, 'consent'],
      [{ ...school(), consent: { agreed: 'true', version: '2026-12-11' } }, 'consent'],
      [{ ...school(), consent: { agreed: true, version: '2026-11-05' } }, 'consent'],
      [{ ...school(), consent: null }, 'consent'], [{ ...school(), data: [] }, 'data'],
    ];
    for (const [field, value] of [
      ['schoolName', ''], ['schoolName', 'x'.repeat(121)], ['contactName', 'x'.repeat(81)],
      ['city', 'x'.repeat(101)], ['phone', '123'], ['phone', '+1234567890123456'],
      ['phone', '12345678x'], ['phone', 1234567890], ['needs', 'x'.repeat(501)], ['contactName', 'name\u0007'],
    ]) { const payload = school(); payload.data[field] = value; invalid.push([payload, field]); }
    for (const [field, value] of [['childrenCount','0'],['childrenCount','10000'],['childrenCount','many'],['space',''],['role',''],['message','x'.repeat(501)]]) {
      const payload = society(); payload.data[field] = value; invalid.push([payload, field]);
    }
    for (const [payload, field] of invalid) await assert.rejects(submit(payload), { code: '22023', detail: field });
    const oversized = school(); oversized.ignored = 'x'.repeat(8192);
    await assert.rejects(submit(oversized), { code: '22023', detail: 'data' });
    assert.equal(await count(), before, 'validation never partially inserts an enquiry');
  });
  await t.test('RLS denies public reads and all app-role direct writes; only current approved Google admins read', async () => {
    await as('anon', null, () => assert.rejects(db.query('select * from public.enquiries'), { code: '42501' }));
    const mutationQueries = [
      ['insert into public.enquiries select * from public.enquiries where false', []],
      ["update public.enquiries set contact_name='forged' where id=$1", [firstSchool.id]],
      ['delete from public.enquiries where id=$1', [firstSchool.id]],
      ['truncate public.enquiries', []],
    ];
    for (const [role, jwt] of [['anon',null],['authenticated',claims(visitor)],['authenticated',claims(owner)]]) {
      await as(role, jwt, async () => {
        for (const [query, params] of mutationQueries) await assert.rejects(db.query(query, params), { code: '42501' });
        await assert.rejects(db.query("select private.enquiry_text('{}','phone',24,true,false)"), { code: '42501' });
      });
    }
    for (const jwt of [claims(visitor), { ...claims(owner), app_metadata: { provider: 'email' }, user_metadata: { provider: 'google' } }, { ...claims(owner), sub: randomUUID() }]) {
      assert.deepEqual(await as('authenticated', jwt, () => db.query('select id from public.enquiries')).then(r => r.rows), []);
    }
    assert.equal((await as('authenticated', claims(owner), () => db.query('select id from public.enquiries'))).rows.length, 2);
    assert.equal((await as('authenticated', claims(admin), () => db.query('select id from public.enquiries'))).rows.length, 2);
    await db.query('delete from public.allowed_admins where email=$1', [admin.email]);
    assert.deepEqual((await as('authenticated', claims(admin), () => db.query('select id from public.enquiries'))).rows, []);
    const flags = (await db.query("select relrowsecurity from pg_class where oid='public.enquiries'::regclass")).rows[0];
    assert.equal(flags.relrowsecurity, true);
    for (const role of ['anon','authenticated']) {
      const privileges = (await db.query("select has_table_privilege($1,'public.enquiries','insert') as insert,has_table_privilege($1,'public.enquiries','update') as update,has_table_privilege($1,'public.enquiries','delete') as delete,has_function_privilege($1,'public.submit_enquiry(jsonb)','execute') as submit", [role])).rows[0];
      assert.deepEqual(privileges, { insert: false, update: false, delete: false, submit: true });
    }
  });
  await t.test('same-key queued retries return one durable receipt, and surrounding rollback removes the save', async () => {
    const payload = school(); payload.data.phone = '+12025550777';
    // PGlite serializes one backend's queries. This exercises actual SQL replay;
    // hosted multi-connection locking is separately covered by the UUID/phone
    // advisory lock order plus unique submission_id, not claimed by this fixture.
    const receipts = await as('anon', null, () => Promise.all(Array.from({ length: 8 }, () => rpc(payload))));
    assert.equal(receipts.filter(r => !r.duplicate).length, 1);
    assert.equal(new Set(receipts.map(r => r.id)).size, 1);
    assert.equal((await db.query('select count(*)::integer as n from public.enquiries where submission_id=$1', [payload.submissionId])).rows[0].n, 1);
    const rolled = school(); rolled.data.phone = '+12025550778';
    await assert.rejects(db.transaction(async tx => {
      await tx.exec('set local role anon');
      await tx.query('select public.submit_enquiry($1::jsonb)', [JSON.stringify(rolled)]);
      throw new Error('synthetic rollback');
    }), /synthetic rollback/);
    assert.equal((await db.query('select count(*)::integer as n from public.enquiries where submission_id=$1', [rolled.submissionId])).rows[0].n, 0);
    assert.equal((await submit(rolled)).duplicate, false);
  });
  await t.test('five-per-kind phone quota counts formatting variants but never blocks recovery of an existing receipt', async () => {
    const inputs = Array.from({ length: 5 }, (_, i) => {
      const payload = school(); payload.data.phone = '+12025550888'; payload.data.schoolName = `Synthetic quota school ${i}`; return payload;
    });
    const receipts = [];
    for (const payload of inputs) receipts.push(await submit(payload));
    const sixth = school(); sixth.data.phone = '1 (202) 555-0888';
    await assert.rejects(submit(sixth), { code: 'PT429', detail: 'rate_limit' });
    assert.deepEqual(await submit(inputs[0]), { ...receipts[0], duplicate: true });
    const otherKind = society(); otherKind.data.phone = '+12025550888';
    assert.equal((await submit(otherKind)).duplicate, false, 'school quota does not block the separate society form');
    // Seed aged intake as the table-owner fixture rather than altering immutable
    // creation dates on already-saved enquiries. App roles cannot do this insert.
    await db.query(`insert into public.enquiries(submission_id,form_type,organization_name,locality,contact_name,phone,data,consent_version,payload_fingerprint,created_at)
      select gen_random_uuid(),form_type,organization_name,locality,contact_name,'+12025550899',jsonb_set(data,'{phone}','"+12025550899"'),consent_version,
        encode(sha256(convert_to(jsonb_build_object('formType',form_type,'consentVersion',consent_version,'data',jsonb_set(data,'{phone}','"+12025550899"'))::text,'UTF8')),'hex'),
        clock_timestamp()-interval '16 minutes' from public.enquiries where form_type='school' and phone='+12025550888'`);
    const afterWindow = school(); afterWindow.data.phone = '1 (202) 555-0899';
    assert.equal((await submit(afterWindow)).duplicate, false, 'rows outside the fixed window do not consume quota');
    assert.equal((await db.query("select count(*)::integer as n from public.enquiries where form_type='school' and regexp_replace(phone,'[^0-9]','','g')='12025550899'")).rows[0].n, 6);
  });
});
