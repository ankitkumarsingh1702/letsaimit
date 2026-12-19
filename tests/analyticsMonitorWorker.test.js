import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalyticsMonitorHandler, inspectMonitorPublicPage } from '../supabase/functions/_shared/analytics-monitor-worker.js';

const secret = 'synthetic-monitor-secret-not-a-production-key';
const origin = 'https://letsaimit.com';
const request = (body = '{}') => new Request('https://example.invalid/functions/v1/analytics-monitor', { method: 'POST', headers: { authorization: `Bearer ${secret}` }, body });
const summary = { schemaVersion: 1, gsc: { status: 'ok', observation: { complete: false } }, ga4: { status: 'ok' }, issues: [] };
const content = { subject: 'LetsAimIt weekly report', text: 'Aggregate observations only.', html: '<p>Aggregate observations only.</p>', summary: {} };
const settings = { targetOrigin: origin };
const job = { id: 'synthetic-run', leaseToken: 'synthetic-lease', settings };

test('authorization fails before any provider, database or mail call and logs no input', async () => {
  let calls = 0; const logs = [];
  const handler = createAnalyticsMonitorHandler({ secret, origin, rpc: () => calls++, acquireToken: () => calls++, acquireGscToken: () => calls++, sendEmail: () => calls++, log: value => logs.push(value) });
  const res = await handler(new Request('https://example.invalid', { method: 'POST', headers: { authorization: 'Bearer private-input-never-log' }, body: '{"recipient":"private@example.invalid"}' }));
  assert.equal(res.status, 401); assert.equal(calls, 0); assert.doesNotMatch(JSON.stringify(logs), /private-input|private@example|Bearer/);
  assert.equal((await handler(new Request('https://example.invalid'))).status, 405);
});

test('server-derived scope ignores caller dates/recipients, persists before delivery and permits paused mail', async () => {
  const calls = []; const logs = []; let providerCalls = 0, mailChecks = 0;
  const handler = createAnalyticsMonitorHandler({ secret, origin, clock: () => Date.parse('2026-12-26T03:30:00Z'),
    acquireToken: async () => 'synthetic-access-token', collect: async args => { providerCalls++; assert.equal(args.accessToken, 'synthetic-access-token'); assert.equal(args.gscAccessToken, args.accessToken); return structuredClone(summary); },
    schedule: () => ({ localDate: '2026-12-26', dueReports: [{ reportKey: 'weekly-2026-12-26', reportDate: '2026-12-26' }], finalEligible: false }),
    inspectPublic: async () => ({ status: 'ok' }), buildReport: () => content,
    assertMailReady: () => { mailChecks++; }, sendEmail: () => assert.fail('paused queue must not send'), log: value => logs.push(value),
    rpc: async (name, body) => { calls.push([name, body]); if (name === 'claim_analytics_monitor') return job; if (name === 'finish_analytics_monitor') return true; return null; } });
  const res = await handler(request('{"property":"attacker","recipientEmail":"private@example.invalid","date":"2099-01-01"}'));
  assert.equal(res.status, 200); assert.equal(providerCalls, 1); assert.equal(mailChecks, 0);
  const saved = calls.find(([name]) => name === 'finish_analytics_monitor')[1];
  assert.equal(saved.p_reports[0].reportKey, 'weekly-2026-12-26'); assert.deepEqual(saved.p_snapshot.health, { status: 'ok' });
  assert.doesNotMatch(JSON.stringify([calls, logs]), /attacker|private@example|2099-01-01|synthetic-access-token/);
});

test('Google auth failure records a fixed retry reason, never the raw provider exception', async () => {
  const calls = [];
  const handler = createAnalyticsMonitorHandler({ secret, origin, acquireToken: async () => { throw new Error('private-token-at-provider'); },
    rpc: async (name, body) => { calls.push([name, body]); return name === 'claim_analytics_monitor' ? job : name === 'finish_analytics_monitor' ? true : null; } });
  const res = await handler(request()); assert.equal(res.status, 503);
  assert.equal(calls.find(([name]) => name === 'finish_analytics_monitor')[1].p_failure_code, 'provider_unavailable');
  assert.doesNotMatch(JSON.stringify(calls) + await res.text(), /private-token-at-provider/);
});

test('optional GSC acquisition keeps the GA4 service account and ignores caller-supplied credentials', async () => {
  const calls = [], logs = []; let ownerAcquisitions = 0, collections = 0;
  const handler = createAnalyticsMonitorHandler({ secret, origin,
    acquireToken: async () => 'synthetic-ga4-sa', acquireGscToken: async original => {
      ownerAcquisitions++; assert.equal(original, 'synthetic-ga4-sa'); return 'synthetic-gsc-owner';
    }, collect: async args => {
      collections++; assert.equal(args.accessToken, 'synthetic-ga4-sa'); assert.equal(args.gscAccessToken, 'synthetic-gsc-owner');
      return structuredClone(summary);
    }, schedule: () => ({ dueReports: [], finalEligible: false }), inspectPublic: async () => ({ status: 'ok' }),
    rpc: async (name, body) => { calls.push([name, body]); return name === 'claim_analytics_monitor' ? job : name === 'finish_analytics_monitor' ? true : null; },
    sendEmail: () => assert.fail('no report due'), log: value => logs.push(value) });
  const res = await handler(request('{"accessToken":"caller-token","gscAccessToken":"caller-gsc-token","credential":"caller-refresh"}'));
  assert.equal(res.status, 200); assert.equal(ownerAcquisitions, 1); assert.equal(collections, 1);
  assert.equal(calls.find(([name]) => name === 'finish_analytics_monitor')[1].p_failure_code, '');
  assert.doesNotMatch(JSON.stringify([calls, logs]) + await res.text(), /synthetic-ga4-sa|synthetic-gsc-owner|caller-token|caller-gsc-token|caller-refresh/);
});

test('present GSC auth failure persists the existing retry outcome without fallback, report creation or mail', async () => {
  const calls = [], logs = []; let ga4Acquisitions = 0, gscAcquisitions = 0;
  const handler = createAnalyticsMonitorHandler({ secret, origin,
    acquireToken: async () => { ga4Acquisitions++; return 'synthetic-ga4-sa'; },
    acquireGscToken: async () => { gscAcquisitions++; throw new Error('google_auth_unavailable'); },
    collect: () => assert.fail('present failed GSC credential must not fall back to the service-account token'),
    inspectPublic: () => assert.fail('no successful collection'), buildReport: () => assert.fail('no snapshot means no new report'),
    rpc: async (name, body) => { calls.push([name, body]); return name === 'claim_analytics_monitor' ? job : name === 'finish_analytics_monitor' ? true : null; },
    sendEmail: () => assert.fail('no queued report'), log: value => logs.push(value) });
  const res = await handler(request()); assert.equal(res.status, 503);
  assert.equal(ga4Acquisitions, 1); assert.equal(gscAcquisitions, 1);
  const saved = calls.find(([name]) => name === 'finish_analytics_monitor')[1];
  assert.equal(saved.p_failure_code, 'google_auth_unavailable'); assert.equal(saved.p_snapshot, null); assert.deepEqual(saved.p_reports, []);
  const body = await res.json(); assert.equal(body.error, 'google_auth_unavailable'); assert.equal(body.collected, 0); assert.equal(body.sent, 0);
  assert.doesNotMatch(JSON.stringify([calls, logs, body]), /synthetic-ga4-sa|Bearer|refresh_token/);
});

test('an explicit GSC credential provider returning no usable token cannot trigger the core default identity', async () => {
  for (const invalid of [undefined, null, '', 'private token', 'x'.repeat(8193)]) {
    const calls = [];
    const handler = createAnalyticsMonitorHandler({ secret, origin,
      acquireToken: async () => 'synthetic-ga4-sa', acquireGscToken: async () => invalid,
      collect: () => assert.fail('failed explicit token acquisition must not activate default-token compatibility'),
      rpc: async (name, body) => { calls.push([name, body]); return name === 'claim_analytics_monitor' ? job : name === 'finish_analytics_monitor' ? true : null; },
      sendEmail: () => assert.fail('no queued report') });
    const response = await handler(request()); assert.equal(response.status, 503);
    const saved = calls.find(([name]) => name === 'finish_analytics_monitor')[1];
    assert.equal(saved.p_failure_code, 'google_auth_unavailable'); assert.equal(saved.p_snapshot, null); assert.deepEqual(saved.p_reports, []);
    assert.doesNotMatch(await response.text(), /synthetic-ga4-sa|private token/);
  }
});

test('a final collection can drain delivery independently and SMTP timeouts stay unconfirmed', async () => {
  const calls = []; let claimCount = 0, sends = 0;
  const handler = createAnalyticsMonitorHandler({ secret, origin, rpc: async (name, body) => {
    calls.push([name, body]); if (name === 'claim_analytics_monitor') return null;
    if (name === 'claim_analytics_monitor_report') return claimCount++ === 0 ? { id: 'synthetic-report', leaseToken: 'lease' } : null;
    if (name === 'prepare_analytics_monitor_report') return { recipientEmail: 'owner@example.invalid', content };
    return true;
  }, sendEmail: async () => { sends++; throw new Error('private SMTP timeout details'); } });
  const res = await handler(request()); assert.equal(res.status, 200); assert.equal(sends, 1);
  const saved = calls.find(([name]) => name === 'finish_analytics_monitor_report')[1];
  assert.equal(saved.p_outcome, 'unconfirmed'); assert.equal(saved.p_failure_code, 'delivery_unconfirmed');
  assert.doesNotMatch(await res.text(), /owner@example|private SMTP/);
});

test('current owner revocation stops dispatch before SMTP', async () => {
  let claims = 0, sent = 0;
  const handler = createAnalyticsMonitorHandler({ secret, origin,
    rpc: async name => name === 'claim_analytics_monitor' ? null : name === 'claim_analytics_monitor_report' ? (claims++ === 0 ? { id: 'report', leaseToken: 'lease' } : null) : null,
    sendEmail: async () => { sent++; } });
  assert.equal((await handler(request())).status, 200); assert.equal(sent, 0);
});

test('public health uses fixed no-query URLs and no JavaScript/analytics requests', async () => {
  const requests = [];
  const path = '/bengaluru/basketball-coaching/';
  const result = await inspectMonitorPublicPage({ origin, fetchFn: async (url, opts) => {
    requests.push(url); assert.equal(opts.redirect, 'error');
    return new Response(url.endsWith('/robots.txt') ? 'User-agent: *\nAllow: /\nDisallow: /admin/\n'
      : url.endsWith('/sitemap.xml') ? `<urlset><url><loc>${origin + path}</loc></url></urlset>`
        : `<meta name="robots" content="index, follow"><link rel="canonical" href="${origin + path}">`);
  } });
  assert.deepEqual(requests, [origin + path, origin + '/robots.txt', origin + '/sitemap.xml']); assert.equal(result.status, 'ok');
  const denied = await inspectMonitorPublicPage({ origin, fetchFn: async () => new Response('private error query', { status: 503 }) });
  assert.equal(denied.status, 'error'); assert.equal(denied.code, 'public_health_unavailable'); assert.doesNotMatch(JSON.stringify(denied), /private error/);
  await assert.rejects(inspectMonitorPublicPage({ origin: 'https://attacker.invalid' }), /configuration_error/);
});
