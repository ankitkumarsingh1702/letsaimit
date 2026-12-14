import test from 'node:test';
import assert from 'node:assert/strict';
import { createContactSubmitter, CONTACT_CONSENT_VERSION } from '../src/behavior/contact-submit.js';

const origin = 'https://backend.example.supabase.co';
const key = 'sb_publishable_test_only';
const firstId = '00000000-0000-4000-8000-000000000001';
const secondId = '00000000-0000-4000-8000-000000000002';
const recordId = '00000000-0000-4000-8000-000000000003';
const savedAt = '2026-12-14T12:00:00.000Z';
const draft = Object.freeze({ name: ' Jane Doe ', company: ' Example & Co ', email: ' jane@example.com ', message: ' Help with our CPQ renewal flow. ' });
const data = { name: 'Jane Doe', company: 'Example & Co', email: 'jane@example.com', message: 'Help with our CPQ renewal flow.' };
const reply = (body, ok = true) => ({ ok, json: async () => body });
const receipt = submissionId => ({ ok: true, id: recordId, submissionId, savedAt, duplicate: false });

test('contact adapter posts only the four fields, action consent and UUID to the intended public RPC', async () => {
  const calls = [];
  const submit = createContactSubmitter({ url: origin, key, randomUUID: () => firstId, fetchImpl: async (...args) => { calls.push(args); return reply(receipt(firstId)); } });
  assert.deepEqual(await submit(draft), { status: 'sent', id: recordId, savedAt });
  assert.equal(calls.length, 1);
  const [url, options] = calls[0];
  assert.equal(url, `${origin}/rest/v1/rpc/submit_consulting_enquiry`);
  assert.equal(options.method, 'POST');
  assert.equal(options.credentials, 'omit');
  assert.deepEqual(options.headers, { apikey: key, 'Content-Type': 'application/json' });
  assert.deepEqual(JSON.parse(options.body), { payload: { submissionId: firstId, consent: { agreed: true, version: CONTACT_CONSENT_VERSION }, data } });
  assert.ok(options.signal instanceof AbortSignal);
});

test('missing or unsafe configuration performs no network call', async () => {
  let calls = 0;
  for (const config of [{}, { url: 'http://backend.example', key }, { url: origin, key: 'sb_secret_not_a_public_key' }, { url: 'https://user:password@backend.example', key }]) {
    const submit = createContactSubmitter({ ...config, fetchImpl: async () => { calls += 1; throw new Error('Must not run'); } });
    assert.deepEqual(await submit(draft), { status: 'not-configured' });
  }
  assert.equal(calls, 0);
});

test('only a complete matching durable receipt confirms acceptance', async () => {
  for (const body of [undefined, {}, { ok: true }, { ...receipt(firstId), submissionId: secondId }, { ...receipt(firstId), id: 'invalid' }, { ...receipt(firstId), savedAt: 'invalid' }, { ...receipt(firstId), duplicate: undefined }, { ...receipt(firstId), duplicate: 'false' }, { ...receipt(firstId), ok: false }]) {
    const submit = createContactSubmitter({ url: origin, key, randomUUID: () => firstId, fetchImpl: async () => reply(body) });
    assert.deepEqual(await submit(draft), { status: 'failed' });
  }
  const submit = createContactSubmitter({ url: origin, key, randomUUID: () => firstId, fetchImpl: async () => ({ ok: true, json: async () => { throw new Error('Invalid JSON'); } }) });
  assert.deepEqual(await submit(draft), { status: 'failed' });
});

test('a receipt arriving after the timeout stays unconfirmed and retry keeps the ID', async () => {
  const ids = [];
  let calls = 0, generated = 0;
  const submit = createContactSubmitter({ url: origin, key, timeoutMs: 1, randomUUID: () => { generated += 1; return firstId; }, fetchImpl: async (url, options) => {
    ids.push(JSON.parse(options.body).payload.submissionId);
    if (calls++ === 0) await new Promise(resolve => options.signal.addEventListener('abort', resolve, { once: true }));
    return reply(receipt(firstId));
  } });
  assert.deepEqual(await submit(draft), { status: 'failed' });
  assert.equal((await submit(draft)).status, 'sent');
  assert.deepEqual(ids, [firstId, firstId]);
  assert.equal(generated, 1);
});

test('network uncertainty retains the exact request ID for retry and accepts a duplicate receipt', async () => {
  const ids = [];
  let calls = 0, generated = 0;
  const submit = createContactSubmitter({ url: origin, key, randomUUID: () => { generated += 1; return firstId; }, fetchImpl: async (url, options) => {
    ids.push(JSON.parse(options.body).payload.submissionId);
    if (calls++ === 0) throw new Error('Response lost after backend may have saved');
    return reply({ ...receipt(firstId), duplicate: true });
  } });
  assert.deepEqual(await submit(draft), { status: 'failed' });
  assert.deepEqual(await submit({ ...draft }), { status: 'sent', id: recordId, savedAt });
  assert.deepEqual(ids, [firstId, firstId]);
  assert.equal(generated, 1);
});

test('editing an uncertain draft creates a new ID and later confirmed submissions are new actions', async () => {
  const ids = [];
  let generated = 0;
  const submit = createContactSubmitter({ url: origin, key, randomUUID: () => [firstId, secondId, recordId][generated++], fetchImpl: async (url, options) => {
    const id = JSON.parse(options.body).payload.submissionId;
    ids.push(id);
    return ids.length === 1 ? reply({ code: 'PT409' }, false) : reply(receipt(id));
  } });
  assert.deepEqual(await submit(draft), { status: 'failed' });
  assert.equal((await submit({ ...draft, message: 'A revised note' })).status, 'sent');
  assert.equal((await submit({ ...draft, message: 'A revised note' })).status, 'sent');
  assert.deepEqual(ids, [firstId, secondId, recordId]);
});

test('backend validation and throttling are failures without exposing provider messages', async () => {
  let body = { code: '22023', details: 'email', message: 'Private provider error' };
  const submit = createContactSubmitter({ url: origin, key, randomUUID: () => firstId, fetchImpl: async () => reply(body, false) });
  assert.deepEqual(await submit(draft), { status: 'failed', field: 'email' });
  body = { code: 'PT429', message: 'Private quota detail' };
  assert.deepEqual(await submit(draft), { status: 'failed', limited: true });
});
