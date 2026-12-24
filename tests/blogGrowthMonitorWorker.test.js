import test from 'node:test';
import assert from 'node:assert/strict';
import {createBlogGrowthMonitorHandler, blogBusinessWindow} from '../supabase/functions/_shared/blog-growth-monitor-worker.js';

const secret = 'synthetic-growth-worker-bearer-more-than-thirty-two';
const now = Date.parse('2026-12-26T03:30:00.000Z');
const job = {id: 'run', leaseToken: 'lease', logicalDate: '2026-12-26',
  settings: {targetOrigin: 'https://letsaimit.com', weeklyReportDate: null}, indexing: null};
const content = {subject: 'LetsAimIt: Weekly blog indexing and growth', text: 'Aggregate results', html: '<p>Aggregate results</p>'};
const snapshot = {version: 1, checkedAt: new Date(now).toISOString(), retryAfterAt: null,
  gsc: {status: 'not_ready', code: 'not_ready'}, ga4: {status: 'not_ready', code: 'not_ready'}, business: {status: 'ok'}};
const request = (headers = {}, body) => new Request('https://example.invalid/analytics-monitor', {
  method: 'POST', headers: {authorization: `Bearer ${secret}`, ...headers}, ...(body ? {body} : {})});
function factory(overrides = {}) {
  return createBlogGrowthMonitorHandler({secret, origin: 'https://letsaimit.com', clock: () => now,
    acquireToken: async () => 'synthetic-ga4', acquireGscToken: async () => 'synthetic-gsc',
    collect: async () => structuredClone(snapshot), buildReport: () => content,
    sendEmail: async () => {throw new Error('unexpected-email');},
    rpc: async name => name === 'claim_blog_growth_monitor' ? job
      : name === 'get_blog_growth_enquiry_metrics' ? {status: 'ok'}
        : name === 'finish_blog_growth_monitor' ? {saved: true, reportsQueued: 0} : null,
    ...overrides});
}
test('growth work rejects method, malformed configuration and bearer before database or providers', async () => {
  const calls = [];
  const handler = factory({rpc: async name => calls.push(name)});
  assert.equal((await handler(new Request('https://example.invalid/'))).status, 405);
  assert.equal((await handler(request({authorization: 'Bearer wrong'}))).status, 401);
  assert.equal((await factory({secret: ''})(request())).status, 503);
  assert.equal((await factory({origin: 'https://evil.invalid'})(request())).status, 503);
  assert.deepEqual(calls, []);
});
test('a skipped SQL claim makes no Google, aggregate or delivery requests', async () => {
  const calls = [];
  const result = await factory({rpc: async name => {calls.push(name); return null;},
    acquireToken: async () => assert.fail('must not refresh'), collect: async () => assert.fail('must not collect')})(request());
  assert.equal(result.status, 200); assert.equal((await result.json()).skipped, 1);
  assert.deepEqual(calls, ['claim_blog_growth_monitor']);
});
test('completed IST business window is bounded to publication and seven days, with a truthful partial first day', () => {
  assert.deepEqual(blogBusinessWindow('2026-12-23T14:00:00Z'), {begin: '2026-12-22T18:30:00.000Z', end: '2026-12-23T14:00:00.000Z'});
  assert.deepEqual(blogBusinessWindow('2026-12-26T03:30:00Z'), {begin: '2026-12-22T18:30:00.000Z', end: '2026-12-25T18:30:00.000Z'});
  assert.deepEqual(blogBusinessWindow('2027-01-10T03:30:00Z'), {begin: '2027-01-02T18:30:00.000Z', end: '2027-01-09T18:30:00.000Z'});
  assert.equal(blogBusinessWindow('2026-12-22T18:30:00Z'), null);
});
test('one SQL-owned date, aggregate and provider snapshot ignore caller selectors and do not turn lag into failure', async () => {
  const calls = []; let inputs;
  const result = await factory({rpc: async (name, args) => {calls.push([name, args]);
    return name === 'claim_blog_growth_monitor' ? job : name === 'get_blog_growth_enquiry_metrics' ? {status: 'ok'} : {saved: true, reportsQueued: 0};},
    collect: async options => {inputs = options; return structuredClone(snapshot);}})(request({}, '{"recipient":"other@example.invalid","start":"1990-01-01"}'));
  assert.equal(result.status, 200); assert.equal((await result.json()).collected, 1);
  assert.equal(inputs.gscAccessToken, 'synthetic-gsc'); assert.equal(inputs.ga4AccessToken, 'synthetic-ga4');
  assert.equal(inputs.cohortVersion, 1, 'missing marker retains old SQL-compatible snapshots during worker-first rollout');
  assert.deepEqual(calls[1], ['get_blog_growth_enquiry_metrics', {p_begin: '2026-12-22T18:30:00.000Z', p_end: '2026-12-25T18:30:00.000Z'}]);
  const saved = calls.find(([name]) => name === 'finish_blog_growth_monitor')[1];
  assert.equal(saved.p_failure_code, ''); assert.equal(saved.p_weekly_content, null);
  assert.equal(JSON.stringify(saved).includes('other@example.invalid'), false);
});
test('a foreign database target cannot start token refresh or parent aggregate retrieval', async () => {
  const calls = [];
  const result = await factory({rpc: async (name, args) => {calls.push([name, args]); return name === 'claim_blog_growth_monitor'
    ? {...job, settings: {...job.settings, targetOrigin: 'https://uat.letsaimit.com'}} : {saved: true, reportsQueued: 0};},
    acquireToken: async () => assert.fail('unexpected auth')})(request());
  assert.equal(result.status, 503);
  assert.deepEqual(calls.map(([name]) => name), ['claim_blog_growth_monitor', 'finish_blog_growth_monitor']);
  assert.equal(calls[1][1].p_failure_code, 'not_configured');
});
test('GSC refresh failure does not block independent GA4 or database retrieval, and is sanitized', async () => {
  let inputs;
  const result = await factory({acquireGscToken: async () => {throw new Error('private-refresh-value');},
    collect: async options => {inputs = options; return {...snapshot, gsc: {status: 'unavailable', code: 'google_auth_unavailable'}};}})(request());
  assert.equal(inputs.gscAccessToken, ''); assert.equal(inputs.gscAuthError, 'google_auth_unavailable');
  assert.equal(inputs.ga4AccessToken, 'synthetic-ga4'); assert.equal(inputs.business.status, 'ok');
  assert.equal(result.status, 503); assert.equal((await result.text()).includes('private-refresh-value'), false);
});
test('unavailable parent aggregate stays null rather than becoming zero enquiries', async () => {
  let saved;
  const result = await factory({rpc: async (name, args) => {
    if (name === 'claim_blog_growth_monitor') return job;
    if (name === 'get_blog_growth_enquiry_metrics') throw new Error('private-data');
    saved = args; return {saved: true, reportsQueued: 0};}, collect: async options => ({...snapshot, business: options.business})})(request());
  assert.equal(result.status, 503); assert.equal(saved.p_snapshot.business, null);
  assert.equal(saved.p_failure_code, 'business_unavailable');
});
test('a due weekly failure report can still be queued; a rejected membership check cannot send it', async () => {
  const calls = []; let sent = 0, claimed = false;
  const result = await factory({rpc: async (name, args) => {calls.push([name, args]);
    if (name === 'claim_blog_growth_monitor') return {...job, settings: {...job.settings, weeklyReportDate: '2026-12-26'}};
    if (name === 'get_blog_growth_enquiry_metrics') return {status: 'ok'};
    if (name === 'finish_blog_growth_monitor') return {saved: true, reportsQueued: 1};
    if (name === 'claim_blog_index_monitor_report') {if (claimed) return null; claimed = true; return {id: 'report', leaseToken: 'lease'};}
    if (name === 'prepare_blog_index_monitor_report') return {recipientEmail: 'admin@example.invalid', content};
    if (name === 'begin_blog_index_monitor_report_send') return false;
    return true;}, collect: async () => {throw new Error('private-provider');},
    buildReport: (value, options) => {assert.equal(value, null); assert.equal(options.reportDate, '2026-12-26'); return content;},
    sendEmail: async () => {sent++; return {accepted: true};}})(request());
  assert.equal(result.status, 503); assert.equal(sent, 0);
  const saved = calls.find(([name]) => name === 'finish_blog_growth_monitor')[1];
  assert.equal(saved.p_weekly_content, content); assert.equal(saved.p_failure_code, 'provider_unavailable');
  assert.equal(calls.find(([name]) => name === 'finish_blog_index_monitor_report')[1].p_outcome, 'not_sent');
});
test('a missing durable finish acknowledgement cannot be described as collected', async () => {
  const result = await factory({rpc: async name => name === 'claim_blog_growth_monitor' ? job : null})(request());
  assert.equal(result.status, 503); assert.equal((await result.json()).collected, 0);
});

test('only the database claim marker activates the fourteen-guide format and unknown versions fail before providers', async () => {
  let input, saved;
  const rpc = async (name, args) => {
    if (name === 'claim_blog_growth_monitor') return { ...job, settings: { ...job.settings, cohortVersion: 2 } };
    if (name === 'get_blog_growth_enquiry_metrics') return { status: 'ok' };
    if (name === 'finish_blog_growth_monitor') { saved = args; return { saved: true, reportsQueued: 0 }; }
    assert.fail('Unexpected delivery work');
  };
  const result = await factory({ rpc, collect: async options => { input = options; return { ...snapshot, version: options.cohortVersion }; } })(request({}, '{"cohortVersion":1}'));
  assert.equal(result.status, 200); assert.equal(input.cohortVersion, 2); assert.equal(saved.p_snapshot.version, 2);
  const calls = [];
  const invalid = await factory({ rpc: async (name, args) => {
    calls.push(name);
    if (name === 'claim_blog_growth_monitor') return { ...job, settings: { ...job.settings, cohortVersion: 3 } };
    saved = args; return { saved: true, reportsQueued: 0 };
  }, acquireToken: async () => assert.fail('Must reject before token acquisition'), acquireGscToken: async () => assert.fail('Must reject before token acquisition') })(request());
  assert.equal(invalid.status, 503); assert.deepEqual(calls, ['claim_blog_growth_monitor', 'finish_blog_growth_monitor']);
  assert.equal(saved.p_failure_code, 'not_configured'); assert.equal(saved.p_snapshot, null);
});
