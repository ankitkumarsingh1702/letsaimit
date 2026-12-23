import test from 'node:test';
import assert from 'node:assert/strict';
import { createReportingMonitorHandler as composeReportingMonitorHandler } from '../supabase/functions/_shared/reporting-monitor-worker.js';

const secret = 'synthetic-cloud-reporting-bearer-over-thirty-two-characters';
const request = (options = {}) => new Request('https://example.test/analytics-monitor', {
  method: 'POST', headers: { authorization: `Bearer ${secret}`, ...options.headers },
  ...(options.body ? { body: options.body } : {}),
});
const response = (body, status = 200) => new Response(JSON.stringify(body), { status });
const success = () => response({ ok: true, skipped: 1 });
const createReportingMonitorHandler = options => composeReportingMonitorHandler({growthFactory: () => async () => success(), ...options});

test('reporting wake runs both duties concurrently and an analytics failure cannot block blog work', async () => {
  let blogStarted;
  const ready = new Promise(resolve => { blogStarted = resolve; });
  const handler = createReportingMonitorHandler({
    analyticsFactory: () => async () => { await ready; throw new Error('private-provider-detail'); },
    blogFactory: () => async () => { blogStarted(); return response({ ok: true, collected: 1, inspected: 10, indexed: 0 }); },
  });
  const result = await handler(request()), value = await result.json();
  assert.equal(result.status, 503);
  assert.equal(value.analytics.error, 'worker_unavailable');
  assert.equal(value.blogIndexing.ok, true);
  assert.equal(value.blogIndexing.counts.inspected, 10);
  assert.equal(JSON.stringify(value).includes('private-provider-detail'), false);
});

test('owner read-only token refresh is shared within a wake, never cached between wakes', async () => {
  let refreshes = 0;
  const factories = [];
  const make = deps => async req => {
    factories.push(req.headers.get('x-letsaimit-correlation'));
    assert.equal(await deps.acquireGscToken(), 'synthetic-owner-token');
    return success();
  };
  const handler = createReportingMonitorHandler({ acquireOwnerGscToken: async () => {
    refreshes++; await Promise.resolve(); return 'synthetic-owner-token';
  }, analyticsFactory: make, blogFactory: make });
  for (let index = 1; index <= 2; index++) {
    const result = await handler(request());
    assert.equal(result.status, 200);
    assert.equal(refreshes, index);
    assert.equal(factories.at(-1), factories.at(-2));
    assert.equal(result.headers.get('x-request-id'), factories.at(-1));
  }
  assert.notEqual(factories[0], factories[2]);
});

test('missing owner grant preserves old service-account behavior without substituting it for blog access', async () => {
  const handler = createReportingMonitorHandler({ acquireToken: async () => 'synthetic-sa-token',
    analyticsFactory: deps => async () => {
      assert.equal(deps.acquireGscToken, undefined);
      assert.equal(await deps.acquireToken(), 'synthetic-sa-token');
      return success();
    }, blogFactory: deps => async () => {
      await assert.rejects(deps.acquireGscToken(), { message: 'google_auth_unavailable' });
      return response({ ok: false, error: 'google_auth_unavailable' }, 503);
    },
  });
  const result = await handler(request()), value = await result.json();
  assert.equal(value.analytics.ok, true);
  assert.equal(value.blogIndexing.error, 'google_auth_unavailable');
});

test('a rejected owner refresh is shared and no raw error escapes the coordinator', async () => {
  let calls = 0;
  const factory = deps => async () => {
    await deps.acquireGscToken(); return success();
  };
  const handler = createReportingMonitorHandler({ acquireOwnerGscToken: async () => {
    calls++; throw new Error('private-refresh-credential');
  }, analyticsFactory: factory, blogFactory: factory });
  const result = await handler(request()), value = await result.json();
  assert.equal(calls, 1);
  assert.equal(result.status, 503);
  assert.equal(JSON.stringify(value).includes('private-refresh-credential'), false);
});

test('coordinator returns only finite counters and safe failure codes', async () => {
  const logs = [];
  const handler = createReportingMonitorHandler({
    analyticsFactory: () => async () => response({ ok: false, error: 'raw-private-error',
      recipientEmail: 'private@example.test', sent: -1, indexed: 100001, collected: 1 }, 500),
    blogFactory: () => async () => success(), log: entry => logs.push(entry),
  });
  const result = await handler(request()), value = await result.json();
  assert.deepEqual(value.analytics.counts, { collected: 1 });
  assert.equal(value.analytics.error, 'worker_unavailable');
  assert.equal(JSON.stringify([value, logs]).includes('private@example.test'), false);
  assert.equal(JSON.stringify([value, logs]).includes('raw-private-error'), false);
});

test('request bodies cannot choose targets or recipients and correlation remains bounded', async () => {
  const correlation = '00000000-0000-4000-8000-000000000001';
  const factory = () => async req => {
    assert.equal(req.body, null);
    assert.equal(req.headers.get('x-letsaimit-correlation'), correlation);
    return success();
  };
  const handler = createReportingMonitorHandler({ analyticsFactory: factory, blogFactory: factory });
  const result = await handler(request({ headers: { 'x-letsaimit-correlation': correlation },
    body: JSON.stringify({ recipient: 'unapproved@example.test', url: 'https://other.example.test/' }) }));
  assert.equal(result.status, 200);
  assert.equal(result.headers.get('x-request-id'), correlation);
});

test('real handler composition denies unauthenticated or non-POST work before DB or providers', async () => {
  const calls = [];
  const handler = composeReportingMonitorHandler({ secret, origin: 'https://letsaimit.com',
    rpc: async name => { calls.push(name); return null; },
    acquireToken: async () => { throw new Error('must-not-acquire'); },
    acquireOwnerGscToken: async () => { throw new Error('must-not-acquire'); },
    sendEmail: async () => { throw new Error('must-not-send'); },
    fetchFn: async () => { throw new Error('must-not-fetch'); },
  });
  assert.equal((await handler(new Request('https://example.test/', { method: 'POST' }))).status, 401);
  assert.equal((await handler(new Request('https://example.test/'))).status, 405);
  assert.deepEqual(calls, []);
  const result = await handler(request()), value = await result.json();
  assert.equal(result.status, 200);
  assert.equal(value.analytics.counts.skipped, 1);
  assert.equal(value.blogIndexing.counts.skipped, 1);
  assert.equal(value.blogGrowth.counts.skipped, 1);
  assert.deepEqual(calls.sort(), ['claim_analytics_monitor', 'claim_analytics_monitor_report',
    'claim_blog_index_monitor', 'claim_blog_index_monitor_report', 'claim_blog_growth_monitor'].sort());
});

test('malformed correlation is replaced once so both real duties receive the same bounded UUID', async () => {
  const observed = [];
  const factory = () => async req => { observed.push(req.headers.get('x-letsaimit-correlation')); return success(); };
  const handler = createReportingMonitorHandler({ analyticsFactory: factory, blogFactory: factory });
  const result = await handler(request({ headers: { 'x-letsaimit-correlation': '-'.repeat(36) } }));
  assert.match(observed[0], /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);
  assert.equal(observed[0], observed[1]);
  assert.equal(result.headers.get('x-request-id'), observed[0]);
});


test('all three duties share invocation-only provider refreshes and growth receives no caller body', async () => {
  let owner = 0, service = 0; const correlations = [];
  const factory = deps => async req => {
    assert.equal(req.body, null); correlations.push(req.headers.get('x-letsaimit-correlation'));
    if (deps.acquireToken) assert.equal(await deps.acquireToken(), 'synthetic-sa');
    assert.equal(await deps.acquireGscToken(), 'synthetic-owner'); return success();
  };
  const handler = composeReportingMonitorHandler({acquireToken: async () => {service++; return 'synthetic-sa';},
    acquireOwnerGscToken: async () => {owner++; return 'synthetic-owner';},
    analyticsFactory: factory, blogFactory: factory, growthFactory: factory});
  for (let wake = 1; wake <= 2; wake++) {
    const result = await handler(request({body: '{"recipient":"unapproved@example.invalid"}'}));
    assert.equal(result.status, 200); assert.equal(owner, wake); assert.equal(service, wake);
    const value = await result.json(); assert.equal(value.blogGrowth.ok, true);
    assert.equal(new Set(correlations.slice(-3)).size, 1);
  }
  assert.notEqual(correlations[0], correlations[3]);
});
