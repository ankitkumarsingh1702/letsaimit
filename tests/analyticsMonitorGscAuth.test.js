import test from 'node:test';
import assert from 'node:assert/strict';
import { acquireGscOwnerReportingToken } from '../supabase/functions/_shared/analytics-monitor-gsc-auth.js';

const origin = 'https://letsaimit.com';
const scopes = ['https://www.googleapis.com/auth/webmasters.readonly', 'openid', 'https://www.googleapis.com/auth/userinfo.email'];
const account = {
  type: 'authorized_user', target_origin: origin,
  client_id: '123456789-syntheticclient.apps.googleusercontent.com',
  client_secret: 'synthetic-only-client-secret', refresh_token: '1//synthetic-only-refresh-token',
  owner_email: 'ankitkumarsingh97593@gmail.com', owner_sub: '123456789012345678901', scopes,
};
const credential = JSON.stringify(account);
const tokenResult = { access_token: 'synthetic-only-access-token', token_type: 'Bearer', expires_in: 3600 };
const request = extra => ({ credential, origin, ...extra });
const failClosed = error => {
  assert.equal(error.message, 'google_auth_unavailable');
  assert.equal(error.cause, undefined);
  assert.deepEqual(Object.keys(error), []);
  return true;
};

test('owner refresh makes one fixed Google form request and returns only the short-lived token', async () => {
  const calls = [];
  const result = await acquireGscOwnerReportingToken(request({ fetchFn: async (url, options) => {
    calls.push({ url, options });
    assert.equal(url, 'https://oauth2.googleapis.com/token');
    assert.equal(options.method, 'POST');
    assert.equal(options.redirect, 'error');
    assert.equal(options.cache, 'no-store');
    assert.deepEqual(options.headers, { 'Content-Type': 'application/x-www-form-urlencoded' });
    assert.ok(options.signal instanceof AbortSignal);
    assert.equal(options.signal.aborted, false);
    assert.deepEqual(Object.fromEntries(options.body), {
      grant_type: 'refresh_token', client_id: account.client_id,
      client_secret: account.client_secret, refresh_token: account.refresh_token,
    });
    return Response.json({ ...tokenResult, id_token: 'synthetic-provider-identity-not-returned', refresh_token: 'synthetic-provider-refresh-not-returned' });
  } }));
  assert.equal(result, tokenResult.access_token);
  assert.equal(calls.length, 1); // No extra identity lookup or provider/data stage.
});

test('saved grant allows scope order differences; refresh response scope is optional or exact normalized set', async () => {
  for (const scope of [undefined, scopes.toReversed().join(' '), `  ${scopes.join('\t')}  `, [...scopes, 'openid'].join(' ')]) {
    const result = await acquireGscOwnerReportingToken(request({
      credential: JSON.stringify({ ...account, scopes: scopes.toReversed() }),
      fetchFn: async () => Response.json({ ...tokenResult, ...(scope === undefined ? {} : { scope }) }),
    }));
    assert.equal(result, tokenResult.access_token);
  }
});

test('missing, malformed, extra-key and non-production credentials fail before any request', async () => {
  let calls = 0;
  const invalid = [undefined, '', '{', 'null', '[]', '{}', 'x'.repeat(16385),
    JSON.stringify({ ...account, type: 'service_account' }),
    JSON.stringify({ ...account, target_origin: 'https://uat.letsaimit.com' }),
    JSON.stringify({ ...account, target_origin: origin + '/' }),
    JSON.stringify({ ...account, token_uri: 'https://attacker.invalid/token' }),
    JSON.stringify({ ...account, subject: account.owner_email }),
    JSON.stringify({ ...account, scopes: undefined }),
  ];
  for (const value of invalid) {
    await assert.rejects(acquireGscOwnerReportingToken(request({ credential: value, fetchFn: () => { calls++; } })), failClosed);
  }
  for (const otherOrigin of [undefined, 'https://uat.letsaimit.com', 'https://letsaimit.com/', 'https://letsaimit.com.attacker.invalid', 'http://letsaimit.com']) {
    await assert.rejects(acquireGscOwnerReportingToken(request({ origin: otherOrigin, fetchFn: () => { calls++; } })), failClosed);
  }
  assert.equal(calls, 0);
});

test('owner binding and opaque credential fields reject mismatches and control characters', async () => {
  let calls = 0;
  const changes = [
    { owner_email: 'different-owner@example.invalid' }, { owner_email: account.owner_email.toUpperCase() },
    { owner_sub: '' }, { owner_sub: 'x'.repeat(256) }, { owner_sub: 'private\nidentity' },
    { client_id: 'https://attacker.invalid' }, { client_id: 'syntheticclient.apps.googleusercontent.com' },
    { client_id: '123-synthetic.apps.googleusercontent.com.attacker.invalid' },
    { client_secret: '' }, { client_secret: 'x'.repeat(1025) }, { client_secret: 'private\nsecret' },
    { refresh_token: '' }, { refresh_token: 'x'.repeat(4097) }, { refresh_token: 'private refresh' },
  ];
  for (const change of changes) {
    await assert.rejects(acquireGscOwnerReportingToken(request({ credential: JSON.stringify({ ...account, ...change }), fetchFn: () => { calls++; } })), failClosed);
  }
  assert.equal(calls, 0);
});

test('saved scopes must contain exactly the three canonical, unique read-only identity scopes', async () => {
  let calls = 0;
  for (const invalidScopes of [undefined, scopes.join(' '), [], scopes.slice(0, 2), [...scopes, 'openid'],
    [...scopes, 'https://www.googleapis.com/auth/webmasters'],
    [...scopes, 'https://www.googleapis.com/auth/analytics.readonly'],
    ['https://www.googleapis.com/auth/webmasters', ...scopes.slice(1)],
    [scopes[0], 'openid', 'email']]) {
    await assert.rejects(acquireGscOwnerReportingToken(request({ credential: JSON.stringify({ ...account, scopes: invalidScopes }), fetchFn: () => { calls++; } })), failClosed);
  }
  assert.equal(calls, 0);
});

test('provider failures and timeouts expose only the fixed error and never consume provider error bodies', async () => {
  for (const fetchFn of [
    async () => { throw new Error('private-refresh-token-and-provider-detail'); },
    async () => { throw new DOMException('private-timeout-detail', 'TimeoutError'); },
    async () => ({ ok: false, get body() { throw new Error('must not consume private error body'); } }),
    async () => Response.json({ error: 'private-provider-detail', refresh_token: account.refresh_token }, { status: 400 }),
  ]) {
    await assert.rejects(acquireGscOwnerReportingToken(request({ fetchFn })), failClosed);
  }
});

test('token response validates JSON shape, short lifetime, token type and bounded opaque token', async () => {
  for (const value of [null, [], {}, { ...tokenResult, token_type: 'bearer' },
    { ...tokenResult, access_token: '' }, { ...tokenResult, access_token: 'private token' },
    { ...tokenResult, access_token: 'x'.repeat(8193) }, { ...tokenResult, expires_in: 0 },
    { ...tokenResult, expires_in: -1 }, { ...tokenResult, expires_in: 3601 },
    { ...tokenResult, expires_in: 1.5 }, { ...tokenResult, expires_in: '3600' },
  ]) {
    await assert.rejects(acquireGscOwnerReportingToken(request({ fetchFn: async () => Response.json(value) })), failClosed);
  }
  await assert.rejects(acquireGscOwnerReportingToken(request({ fetchFn: async () => new Response('{private-bad-json') })), failClosed);
  await assert.rejects(acquireGscOwnerReportingToken(request({ fetchFn: async () => new Response(new Uint8Array([0xff])) })), failClosed);
});

test('returned scope cannot broaden, narrow or replace the consented native scopes', async () => {
  for (const scope of [null, '', [], 'openid', [...scopes, 'https://www.googleapis.com/auth/webmasters'].join(' '),
    [scopes[0], 'openid', 'email'].join(' '), 'x'.repeat(1025)]) {
    await assert.rejects(acquireGscOwnerReportingToken(request({ fetchFn: async () => Response.json({ ...tokenResult, scope }) })), failClosed);
  }
});

test('successful response is bounded by both declared and streamed size, cancelling oversized streams', async () => {
  await assert.rejects(acquireGscOwnerReportingToken(request({ fetchFn: async () => new Response('{}', { headers: { 'Content-Length': '16385' } }) })), failClosed);
  let cancelled = false;
  const body = new ReadableStream({
    start(controller) { controller.enqueue(new Uint8Array(16385)); },
    cancel() { cancelled = true; },
  });
  await assert.rejects(acquireGscOwnerReportingToken(request({ fetchFn: async () => new Response(body) })), failClosed);
  assert.equal(cancelled, true);
  await assert.rejects(acquireGscOwnerReportingToken(request({ fetchFn: async () => new Response(null) })), failClosed);
});
