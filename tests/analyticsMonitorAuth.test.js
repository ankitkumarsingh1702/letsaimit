import test from 'node:test';
import assert from 'node:assert/strict';
import { acquireReportingToken } from '../supabase/functions/_shared/analytics-monitor-auth.js';

test('reporting JWT is signed with only the two read-only scopes and no delegated user', async () => {
  const keys = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const pem = `-----BEGIN PRIVATE KEY-----\n${Buffer.from(await crypto.subtle.exportKey('pkcs8', keys.privateKey)).toString('base64')}\n-----END PRIVATE KEY-----`;
  const credential = JSON.stringify({ type: 'service_account', client_email: 'letsaimit-monitor-uat@example-project.iam.gserviceaccount.com', token_uri: 'https://oauth2.googleapis.com/token', private_key: pem });
  let requests = 0;
  const value = await acquireReportingToken({ credential, environment: 'uat', now: Date.parse('2026-12-19T03:30:00Z'), fetchFn: async (url, options) => {
    requests++;
    assert.equal(url, 'https://oauth2.googleapis.com/token'); assert.equal(options.redirect, 'error');
    const [header, body, signature] = options.body.get('assertion').split('.');
    assert.deepEqual(JSON.parse(Buffer.from(header, 'base64url')), { alg: 'RS256', typ: 'JWT' });
    const claims = JSON.parse(Buffer.from(body, 'base64url'));
    assert.deepEqual(claims.scope.split(' '), ['https://www.googleapis.com/auth/analytics.readonly', 'https://www.googleapis.com/auth/webmasters.readonly']);
    assert.equal(claims.exp - claims.iat, 300); assert.equal(claims.aud, url); assert.equal(claims.sub, undefined);
    assert.equal(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', keys.publicKey, Buffer.from(signature, 'base64url'), new TextEncoder().encode(`${header}.${body}`)), true);
    return Response.json({ access_token: 'synthetic-only-token', token_type: 'Bearer', expires_in: 3600 });
  } });
  assert.equal(value, 'synthetic-only-token'); assert.equal(requests, 1);
  await assert.rejects(acquireReportingToken({ credential, environment: 'production' }), /^Error: google_not_configured$/);
  await assert.rejects(acquireReportingToken({ credential, environment: 'uat', fetchFn: async () => Response.json({ error: 'private-provider-detail' }, { status: 403 }) }), /^Error: google_auth_unavailable$/);
  await assert.rejects(acquireReportingToken({ environment: 'uat', credential: credential.replace('https://oauth2.googleapis.com/token', 'https://attacker.invalid/token'), fetchFn: () => { throw new Error('must never fetch'); } }), /^Error: google_not_configured$/);
});

test('browser tokens, authorized-user refresh files, malformed keys and unrelated principals are rejected', async () => {
  let called = false;
  for (const credential of ['', '{', JSON.stringify({ type: 'authorized_user', refresh_token: 'synthetic-only' }), JSON.stringify({ type: 'service_account', client_email: 'unrelated@example.iam.gserviceaccount.com', token_uri: 'https://oauth2.googleapis.com/token', private_key: 'bad' })]) {
    await assert.rejects(acquireReportingToken({ credential, environment: 'uat', fetchFn: () => { called = true; } }), /^Error: google_not_configured$/);
  }
  assert.equal(called, false);
});
