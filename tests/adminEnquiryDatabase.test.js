import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { createEnquiryAttempt, enquiryFollowUp, toAdminEnquiry } from '../src/features/enquiries/adminEnquiryData.js';

const safeColumns = ['id','submission_id','form_type','organization_name','locality','contact_name','phone','data',
  'consent_version','consent_recorded_at','created_at','status','notes','assignee','revision','updated_at','updated_by'];
const protectedColumns = ['payload_fingerprint','last_follow_up_request_id','last_follow_up_actor_id'];
const intakeColumns = ['id','submission_id','form_type','organization_name','locality','contact_name','phone','data',
  'consent_version','consent_recorded_at','payload_fingerprint','created_at'];
const owner = { id: randomUUID(), email: 'owner@example.test' };
const admin = { id: randomUUID(), email: 'admin@example.test' };
const visitor = { id: randomUUID(), email: 'visitor@example.test' };
const tombstoned = { id: randomUUID(), email: 'deleted-admin@example.test' };
const gone = { id: randomUUID(), email: 'gone-admin@example.test' };
const claims = actor => ({ sub: actor.id, email: actor.email, app_metadata: { provider: 'google' } });
let phoneCounter = 100;
function payload(formType = 'school') {
  const phone = '+1202555' + String(++phoneCounter).padStart(4, '0');
  return { submissionId: randomUUID(), formType, consent: { agreed: true, version: '2026-12-11' },
    data: formType === 'school'
      ? { schoolName: 'Synthetic school', contactName: 'Synthetic adult', city: 'Bengaluru', phone, needs: 'PE support' }
      : { societyName: 'Synthetic society', contactName: 'Synthetic adult', locality: 'Bengaluru', phone,
        role: 'Resident', childrenCount: '12', space: 'Community court', message: 'Coaching enquiry' } };
}
const intake = row => Object.fromEntries(intakeColumns.map(key => [key, row[key]]));

test('admin enquiry follow-up is identity-bound, revision-safe and separate from public intake', async t => {
  const db = new PGlite(); t.after(() => db.close());
  await db.exec(`
    create role anon nologin;create role authenticated nologin;create role service_role nologin;
    create schema auth;create table auth.users(id uuid primary key,email text);
    create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
    create function auth.uid() returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
    grant usage on schema auth to anon,authenticated;grant execute on function auth.jwt(),auth.uid() to anon,authenticated;
    alter default privileges in schema public grant all on tables to anon,authenticated,service_role;
    alter default privileges in schema public grant execute on functions to anon,authenticated,service_role;
  `);
  const directory = new URL('../supabase/migrations/', import.meta.url);
  const names = (await readdir(directory)).filter(name => name.endsWith('.sql')).sort();
  const migration = names.find(name => name.endsWith('_admin_enquiry_follow_up.sql'));
  assert.ok(migration);
  const migrationIndex = names.indexOf(migration);
  for (const name of names.slice(0,migrationIndex)) await db.exec(await readFile(new URL(name, directory), 'utf8'));
  for (const actor of [owner,admin,visitor,tombstoned,gone]) await db.query('insert into auth.users(id,email) values($1,$2)', [actor.id,actor.email]);
  await db.query('insert into public.allowed_admins(email,is_owner) values($1,true),($2,false),($3,false),($4,false)', [owner.email,admin.email,tombstoned.email,gone.email]);
  async function as(role, jwt, work) {
    await db.query("select set_config('request.jwt.claims',$1,false)", [JSON.stringify(jwt || {})]);
    await db.exec(`set role ${role}`);
    try { return await work(); }
    finally { await db.exec('reset role'); await db.query("select set_config('request.jwt.claims','{}',false)"); }
  }
  const rpc = async (name, args) => (await db.query(`select public.${name}(${args.map((_,i) => '$' + (i+1)).join(',')}) as value`, args)).rows[0].value;
  const submit = body => as('anon', null, () => rpc('submit_enquiry', [JSON.stringify(body)]));
  const initialSchool = payload(), initialSociety = payload('society');
  const schoolReceipt = await submit(initialSchool), societyReceipt = await submit(initialSociety);
  const schoolBefore = (await db.query('select * from public.enquiries where id=$1', [schoolReceipt.id])).rows[0];
  for (const name of names.slice(migrationIndex)) await db.exec(await readFile(new URL(name, directory), 'utf8'));
  const row = async id => (await db.query('select * from public.enquiries where id=$1', [id])).rows[0];
  const argsFor = ({ id = schoolReceipt.id, status = 'contacted', notes = ' Synthetic follow-up note ', assignee = ' Coach Dhiraj ', expectedRevision = 1, requestId = randomUUID() } = {}) => [id,status,notes,assignee,expectedRevision,requestId];
  const save = (actor, args) => as('authenticated', claims(actor), () => rpc('save_enquiry_follow_up', args));
  let firstArgs, firstSave;

  await t.test('old and new public intakes start clean without a Google requirement or receipt changes', async () => {
    for (const id of [schoolReceipt.id,societyReceipt.id]) {
      const saved = await row(id);
      assert.equal(saved.status,'new');assert.equal(saved.notes,'');assert.equal(saved.assignee,'');assert.equal(Number(saved.revision),1);
      assert.equal(+new Date(saved.updated_at),+new Date(saved.created_at));assert.equal(saved.updated_by,'');
      assert.equal(saved.last_follow_up_actor_id,null);assert.equal(saved.last_follow_up_request_id,null);
    }
    const next = await submit(payload('society'));
    const newRow = await row(next.id);
    assert.equal(newRow.status,'new');assert.equal(Number(newRow.revision),1);
    assert.equal(newRow.notes,'');assert.equal(newRow.assignee,'');assert.equal(newRow.updated_by,'');
    assert.equal(newRow.last_follow_up_request_id,null);assert.equal(newRow.last_follow_up_actor_id,null);
    assert.equal(+new Date(newRow.updated_at),+new Date(newRow.created_at));
    assert.deepEqual(Object.keys(next).sort(),['duplicate','formType','id','ok','savedAt','submissionId']);
    assert.deepEqual(await submit(initialSchool),{...schoolReceipt,duplicate:true});
  });
  await t.test('approved Google admin saves a canonical patch, server audit metadata and safe receipt', async () => {
    firstArgs = argsFor(); firstSave = await save(owner,firstArgs);
    assert.equal(firstSave.ok,true);assert.equal(firstSave.requestId,firstArgs[5]);assert.equal(firstSave.duplicate,false);
    assert.deepEqual(Object.keys(firstSave.row).sort(),[...safeColumns].sort());
    assert.equal(firstSave.row.id,schoolReceipt.id);assert.equal(firstSave.row.status,'contacted');
    assert.equal(firstSave.row.notes,'Synthetic follow-up note');assert.equal(firstSave.row.assignee,'Coach Dhiraj');
    assert.equal(firstSave.row.revision,2);assert.equal(firstSave.row.updated_by,owner.email);
    assert.ok(Date.parse(firstSave.row.updated_at)>=Date.parse(firstSave.row.created_at));
    const saved = await row(schoolReceipt.id);
    assert.equal(saved.last_follow_up_actor_id,owner.id);assert.equal(saved.last_follow_up_request_id,firstArgs[5]);
    assert.deepEqual(intake(saved),intake(schoolBefore));
  });
  await t.test('lost acknowledgement replay requires the exact last actor, request, revision and patch', async () => {
    const replay = await save(owner,firstArgs);
    assert.deepEqual(replay,{...firstSave,duplicate:true});
    assert.equal(Number((await row(schoolReceipt.id)).revision),2);
    for (const [actor,args] of [
      [admin,firstArgs],
      [owner,argsFor({requestId:firstArgs[5],expectedRevision:2})],
      [owner,argsFor({requestId:firstArgs[5],notes:'A changed note'})],
      [owner,argsFor({requestId:firstArgs[5],assignee:'Another coach'})],
    ]) await assert.rejects(save(actor,args),{code:'PT409'});
    assert.equal(Number((await row(schoolReceipt.id)).revision),2);
  });
  await t.test('a later admin edit conflicts with the old retry and cannot be overwritten', async () => {
    const next = await save(admin,argsFor({status:'confirmed',notes:'Other admin confirmed',assignee:'Another coach',expectedRevision:2}));
    assert.equal(next.row.revision,3);assert.equal(next.row.updated_by,admin.email);
    await assert.rejects(save(owner,firstArgs),{code:'PT409'});
    assert.equal((await row(schoolReceipt.id)).notes,'Other admin confirmed');
    const explicit = await save(owner,argsFor({status:'closed',notes:'Reviewed latest and closed',assignee:'',expectedRevision:3}));
    assert.equal(explicit.row.revision,4);assert.equal(explicit.row.status,'closed');
    assert.deepEqual(intake(await row(schoolReceipt.id)),intake(schoolBefore));
    assert.deepEqual(await submit(initialSchool),{...schoolReceipt,duplicate:true},'follow-up never changes the public receipt or creates another intake');
  });
  await t.test('native list projection is admin-only and excludes fingerprint and operation identity columns', async () => {
    const list = () => db.query(`select ${safeColumns.join(',')} from public.enquiries order by created_at desc,id desc`);
    assert.ok((await as('authenticated',claims(owner),list)).rows.length>=3);
    assert.deepEqual((await as('authenticated',claims(visitor),list)).rows,[]);
    await as('anon',null,() => assert.rejects(list(),{code:'42501'}));
    for (const column of safeColumns) assert.equal((await db.query("select has_column_privilege('authenticated','public.enquiries',$1,'SELECT') as allowed",[column])).rows[0].allowed,true);
    for (const column of protectedColumns) {
      assert.equal((await db.query("select has_column_privilege('authenticated','public.enquiries',$1,'SELECT') as allowed",[column])).rows[0].allowed,false);
      await as('authenticated',claims(owner),() => assert.rejects(db.query(`select ${column} from public.enquiries`),{code:'42501'}));
    }
    await as('authenticated',claims(owner),() => assert.rejects(db.query('select * from public.enquiries'),{code:'42501'}));
  });
  await t.test('unapproved, non-Google, revoked, deleted and tombstoned actors cannot mutate follow-up', async () => {
    const before = await row(societyReceipt.id);
    const args = argsFor({id:societyReceipt.id});
    await as('anon',null,() => assert.rejects(rpc('save_enquiry_follow_up',args),{code:'42501'}));
    await as('service_role',null,() => assert.rejects(rpc('save_enquiry_follow_up',args),{code:'42501'}));
    for (const jwt of [claims(visitor),{...claims(owner),app_metadata:{provider:'email'},user_metadata:{provider:'google'}},{...claims(owner),sub:randomUUID()},{}]) {
      await as('authenticated',jwt,() => assert.rejects(rpc('save_enquiry_follow_up',args),{code:'42501'}));
    }
    await db.query('delete from public.allowed_admins where email=$1',[admin.email]);
    await assert.rejects(save(admin,args),{code:'42501'});
    await db.query('insert into public.allowed_admins(email) values($1)',[admin.email]);
    await db.query('delete from auth.users where id=$1',[gone.id]);
    await assert.rejects(save(gone,args),{code:'42501'});
    await db.query("insert into private.account_deletions(old_auth_user_id,current_auth_user_id,policy_version,accepted_forfeit,identity_snapshot) values($1,$1,'2026-11-11',true,'{}')",[tombstoned.id]);
    await assert.rejects(save(tombstoned,args),{code:'42501'});
    assert.deepEqual(await row(societyReceipt.id),before);
  });
  await t.test('bounded follow-up validation fails before writing and missing enquiries remain explicit', async () => {
    const before = await row(societyReceipt.id);
    const invalid = [
      [{status:'accepted'},'status'],[{status:null},'status'],[{notes:null},'notes'],[{notes:'x'.repeat(2001)},'notes'],
      [{notes:'Bad\u0007note'},'notes'],[{assignee:null},'assignee'],[{assignee:'x'.repeat(255)},'assignee'],
      [{assignee:'Two\nlines'},'assignee'],[{expectedRevision:0},'revision'],[{expectedRevision:9007199254740991},'revision'],
      [{expectedRevision:null},'revision'],[{requestId:null},'requestId'],[{id:null},'id'],
    ];
    for (const [patch,detail] of invalid) await assert.rejects(save(owner,argsFor({id:societyReceipt.id,...patch})),{code:'22023',detail});
    await assert.rejects(save(owner,argsFor({id:randomUUID()})),{code:'P0002'});
    assert.deepEqual(await row(societyReceipt.id),before);
  });
  await t.test('direct app writes are denied and the trigger separately protects immutable intake and audit metadata', async () => {
    for (const [role,jwt] of [['anon',null],['authenticated',claims(owner)],['authenticated',claims(visitor)]]) {
      await as(role,jwt,async () => {
        await assert.rejects(db.query("update public.enquiries set status='closed' where id=$1",[societyReceipt.id]),{code:'42501'});
        await assert.rejects(db.query('delete from public.enquiries where id=$1',[societyReceipt.id]),{code:'42501'});
        await assert.rejects(db.query('insert into public.enquiries(id) values($1)',[randomUUID()]),{code:'42501'});
      });
    }
    // A table-owner fixture bypasses ACL/RLS so this checks the trigger itself.
    await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify(claims(owner))]);
    for (const column of ['contact_name','organization_name','phone','consent_version']) {
      await assert.rejects(db.query(`update public.enquiries set ${column}='tampered',revision=revision+1,last_follow_up_request_id=$2,last_follow_up_actor_id=$3 where id=$1`,[societyReceipt.id,randomUUID(),owner.id]),{code:'42501'});
    }
    await assert.rejects(db.query("update public.enquiries set notes='bypass revision' where id=$1",[societyReceipt.id]),{code:'42501'});
    await db.query("select set_config('request.jwt.claims','{}',false)");
  });
  await t.test('same-operation queued retries increment once; stale distinct contenders cannot overwrite', async () => {
    const created = await submit(payload()); const args = argsFor({id:created.id});
    // PGlite queues one backend; it executes real SQL retry guards but does not
    // claim to simulate hosted multi-connection lock scheduling.
    const saves = await as('authenticated',claims(owner),() => Promise.all(Array.from({length:6},() => rpc('save_enquiry_follow_up',args))));
    assert.equal(saves.filter(r=>!r.duplicate).length,1);assert.equal(Number((await row(created.id)).revision),2);
    assert.equal(new Set(saves.map(r=>r.row.updated_at)).size,1);
    await assert.rejects(save(admin,argsFor({id:created.id,notes:'Concurrent different edit'})),{code:'PT409'});
    assert.equal((await row(created.id)).notes,'Synthetic follow-up note');
  });
  await t.test('SQL-valid Unicode intake and follow-up survive the real admin DTO and status-only save', async () => {
    const school = payload();
    Object.assign(school.data,{schoolName:'😀'.repeat(120),contactName:'😀'.repeat(80),city:'😀'.repeat(100),role:'😀'.repeat(80),needs:'😀'.repeat(500)});
    const society = payload('society');
    Object.assign(society.data,{societyName:'😀'.repeat(120),contactName:'😀'.repeat(80),locality:'😀'.repeat(120),role:'😀'.repeat(80),space:'😀'.repeat(120),message:'😀'.repeat(500)});
    for (const body of [school,society]) {
      const receipt = await submit(body);
      // This is the actual admin-safe SQL projection encoded as PostgREST JSON,
      // passed through the production mapper, rather than a hand-written DTO.
      const result = await as('authenticated',claims(owner),() => db.query(
        `select to_jsonb(e) as value from (select ${safeColumns.join(',')} from public.enquiries where id=$1) e`,[receipt.id]));
      const dto = toAdminEnquiry(result.rows[0].value);
      assert.equal(dto.organizationName,body.data.schoolName || body.data.societyName);
      for (const [field,value] of Object.entries(body.data)) assert.equal(dto.data[field],value);
      const notes = '😀'.repeat(2000), assignee = '😀'.repeat(254);
      const first = await save(owner,argsFor({id:receipt.id,notes,assignee}));
      const current = toAdminEnquiry(first.row);
      assert.equal(current.notes,notes);assert.equal(current.assignee,assignee);
      const attempt = createEnquiryAttempt(current,{...enquiryFollowUp(current),status:'confirmed'},randomUUID());
      assert.equal(attempt.expectedRevision,2);assert.equal(attempt.patch.notes,notes);assert.equal(attempt.patch.assignee,assignee);
      const next = await save(owner,argsFor({id:attempt.id,...attempt.patch,expectedRevision:attempt.expectedRevision,requestId:attempt.requestId}));
      assert.equal(next.row.revision,3);assert.equal(next.row.status,'confirmed');
      assert.equal(next.row.notes,notes);assert.equal(next.row.assignee,assignee);
      assert.equal(toAdminEnquiry(next.row).revision,3);
    }
  });
  await t.test('follow-up changes roll back atomically and never enqueue mail, billing or registration work', async () => {
    const before = await row(societyReceipt.id); const args = argsFor({id:societyReceipt.id});
    const intakeJobs = (await db.query('select * from private.admin_notification_outbox order by id')).rows;
    await assert.rejects(db.transaction(async tx => {
      await tx.query("select set_config('request.jwt.claims',$1,true)",[JSON.stringify(claims(owner))]);
      await tx.exec('set local role authenticated');
      await tx.query('select public.save_enquiry_follow_up($1,$2,$3,$4,$5,$6)',args);
      throw new Error('synthetic rollback');
    }),/synthetic rollback/);
    assert.deepEqual(await row(societyReceipt.id),before);
    assert.equal((await save(owner,args)).duplicate,false);
    assert.deepEqual((await db.query('select * from private.admin_notification_outbox order by id')).rows,intakeJobs,'follow-up retains the existing intake jobs without adding or changing mail');
    for (const table of ['public.registrations','private.billing_accounts','private.notification_activity']) {
      assert.equal((await db.query(`select count(*)::integer as n from ${table}`)).rows[0].n,0,`${table} is unaffected`);
    }
  });
});
