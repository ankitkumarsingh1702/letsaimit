import test from 'node:test';
import assert from 'node:assert/strict';
import { BLOG_GROWTH_MONITOR, collectBlogGrowth, buildBlogGrowthReport } from '../supabase/functions/_shared/blog-growth-monitor.js';
import { BLOG_INDEX_MONITOR } from '../supabase/functions/_shared/blog-index-monitor.js';
import { blogBusinessWindow } from '../supabase/functions/_shared/blog-growth-monitor-worker.js';

const PATHS = BLOG_GROWTH_MONITOR.paths, ADDED = BLOG_GROWTH_MONITOR.addedPaths;
const NOW = '2027-01-10T03:30:00.000Z';
const EVENTS = ['page_view', 'enrol_click', 'call_click', 'whatsapp_click', 'free_trial_click', 'lead_saved'];
const BUSINESS = ['savedTrialRequests', 'savedEnrolRequests', 'acceptedTrials', 'acceptedEnrolments', 'knownQaExcluded'];
const OPERATIONS = ['newRequests', 'contactedRequests', 'unassignedRequests', 'pendingReviewRequests', 'olderNewRequests', 'firstPaidEnrolments', 'firstPaidFullyRefundedEnrolments', 'firstPaidPartiallyRefundedEnrolments'];
const zeros = fields => Object.fromEntries(fields.map(key => [key, 0]));
const url = path => BLOG_GROWTH_MONITOR.origin + path;
const gsc = (day, path, clicks = 0, impressions = 1) => ({ keys: path ? [day, url(path)] : [day], clicks, impressions, ctr: impressions ? clicks / impressions : 0, position: 4 });
const ga = (day, path, event, count) => ({ dimensionValues: [day.replaceAll('-', ''), path, event].map(value => ({ value })), metricValues: [{ value: String(count) }] });
const gaPayload = (rows = []) => ({ dimensionHeaders: ['date', 'pagePath', 'eventName'].map(name => ({ name })), metricHeaders: [{ name: 'eventCount' }], rowCount: rows.length, rows, metadata: { timeZone: 'Asia/Calcutta' } });
function business(now = NOW) {
  return { status: 'ok', window: blogBusinessWindow(now), rows: PATHS.map(path => ({ path, ...zeros(BUSINESS) })), unattributed: zeros(BUSINESS), knownQaExcluded: 0,
    operations: { version: 2, checkedAt: now, rows: PATHS.map(path => ({ path, ...zeros(OPERATIONS) })), unattributed: zeros(OPERATIONS), knownQaExcluded: 0 } };
}
async function collect({ now = NOW, rows = [], analytics = [], change = () => undefined, ...config } = {}) {
  const calls = [];
  const snapshot = await collectBlogGrowth({ now, gscAccessToken: 'synthetic-gsc', ga4AccessToken: 'synthetic-ga4', business: business(now), ...config,
    fetchFn: async (target, options) => {
      const body = JSON.parse(options.body), kind = target.includes('analyticsdata') ? 'ga4' : body.dimensions.length === 2 ? 'pages' : 'freshness';
      calls.push({ kind, body });
      const altered = change(kind, body); if (altered !== undefined) return altered;
      return new Response(JSON.stringify(kind === 'ga4' ? gaPayload(analytics) : { rows: kind === 'pages' ? rows : [gsc(body.endDate, null)] }), { headers: { 'Content-Type': 'application/json' } });
    } });
  return { snapshot, calls };
}
const report = snapshot => buildBlogGrowthReport(snapshot, { reportDate: '2027-01-09' });

test('growth v2 appends exactly four guides while the completed ten-guide indexing contract stays unchanged', async () => {
  assert.equal(BLOG_INDEX_MONITOR.paths.length, 10);
  assert.deepEqual(PATHS.slice(0, 10), BLOG_INDEX_MONITOR.paths);
  assert.deepEqual(ADDED, [
    '/blogs/how-to-learn-basketball-for-beginners-and-kids-bangalore/',
    '/blogs/choosing-basketball-coaching-bengaluru/',
    '/blogs/football-coaching-by-age-5-to-14-bangalore/',
    '/blogs/kids-fitness-programmes-bangalore/',
  ]);
  const { snapshot, calls } = await collect();
  assert.equal(snapshot.version, 2); assert.equal(calls.length, 3);
  assert.equal(snapshot.business.operations.version, 2);
  for (const source of ['gsc', 'ga4']) assert.deepEqual(snapshot[source].current.pages.map(row => row.path), PATHS);
  assert.deepEqual(snapshot.business.rows.map(row => row.path), PATHS);
  assert.deepEqual(calls.find(c => c.kind === 'ga4').body.dimensionFilter.andGroup.expressions[1].filter.inListFilter.values, PATHS);
  const nativeFilter = new RegExp(calls.find(c => c.kind === 'pages').body.dimensionFilterGroups[0].filters[0].expression);
  for (const path of PATHS) assert.equal(nativeFilter.test(url(path)), true);
  assert.equal(nativeFilter.test('https://uat.letsaimit.com' + ADDED[0]), false);
  assert.equal(nativeFilter.test(url('/parent/')), false);
  assert.doesNotMatch(JSON.stringify(calls), /userId|clientId|searchTerm|pageLocation|"query"|"recipient"/);
});

test('new-guide pre-refresh rows are discarded without shifting original-guide windows or claiming recorded zero coverage', async () => {
  const { snapshot } = await collect({ now: '2026-12-27T03:30:00.000Z', rows: [gsc('2026-12-23', PATHS[0], 2, 10), gsc('2026-12-23', ADDED[0], 50, 100), gsc('2026-12-24', ADDED[0], 1, 5), gsc('2026-12-25', ADDED[0], 2, 10)],
    analytics: [ga('2026-12-23', PATHS[0], 'page_view', 3), ga('2026-12-23', ADDED[0], 'page_view', 99)] });
  assert.equal(snapshot.gsc.queryStart, '2026-12-23');
  assert.equal(snapshot.gsc.current.pages[0].coverageStart, '2026-12-23');
  assert.equal(snapshot.gsc.current.pages[0].clicks, 2);
  assert.deepEqual(snapshot.gsc.current.pages[10], { path: ADDED[0], clicks: 3, impressions: 15, ctr: 3 / 15, position: 4, coverageStart: '2026-12-24' });
  assert.equal(snapshot.ga4.current.pages[0].pageViews, 3);
  assert.equal(snapshot.ga4.current.pages[10].coverageStart, null);
  assert.equal(snapshot.ga4.current.pages[10].pageViews, 0);
  const body = report(snapshot);
  const detail = body.text.split(url(ADDED[0]) + '\n')[1].split('\n\n')[0];
  assert.match(detail, /Search 2026-12-24–2026-12-25: 3 clicks \/ 15 impressions/);
  assert.match(detail, /GA4: unavailable for this guide\/window/);
  assert.doesNotMatch(body.text, /99 page views|50 clicks/);
  const before = await collect({ now: '2026-12-25T03:30:00.000Z' });
  assert.equal(before.snapshot.gsc.current.pages[0].coverageStart, '2026-12-23');
  assert.equal(before.snapshot.gsc.current.pages[10].coverageStart, null);
  assert.match(report(before.snapshot).html, /Unavailable before this guide’s observation start/);
});

test('before completed 24 December business data is N/A but current open follow-up stock remains an actual observation', async () => {
  const now = '2026-12-24T03:30:00.000Z', aggregate = business(now);
  aggregate.operations.rows[10].newRequests = 2;
  const { snapshot } = await collect({ now, business: aggregate });
  assert.equal(snapshot.business.operations.rows[10].newRequests, 2);
  const body = report(snapshot);
  const detail = body.text.split(url(ADDED[0]) + '\n')[1].split('\n\n')[0];
  assert.match(detail, /Saved\/accepted: unavailable; the business source\/window has no eligible coverage/);
  assert.match(detail, /Open queue: 2 new \/ 0 contacted/);
  assert.match(body.text, /First verified monthly payments: unavailable before source-attribution start/);
  for (const mutate of [value => { value.rows[10].savedTrialRequests = 1; }, value => { value.operations.rows[10].firstPaidEnrolments = 1; }]) {
    const invalid = structuredClone(aggregate); mutate(invalid);
    const rejected = await collect({ now, business: invalid });
    assert.equal(rejected.snapshot.business, null);
  }
});

test('matched comparisons use complete per-guide coverage instead of mixing the new four into an older period', async () => {
  const mixedSearch = await collect({ now: '2027-01-07T03:30:00.000Z' });
  assert.equal(mixedSearch.snapshot.gsc.previous.start, '2026-12-23');
  assert.equal(mixedSearch.snapshot.gsc.previous.pages[0].coverageStart, '2026-12-23');
  assert.equal(mixedSearch.snapshot.gsc.previous.pages[10].coverageStart, '2026-12-24');
  const first = report(mixedSearch.snapshot);
  assert.doesNotMatch(first.text, /Previous seven finalized days 2026-12-23/);
  assert.equal((first.text.match(/Previous comparable search,/g) || []).length, 10);
  assert.match(first.html, /Whole-cohort search comparison unavailable/);
  const mixedAnalytics = report((await collect({ now: '2027-01-09T03:30:00.000Z' })).snapshot);
  assert.match(mixedAnalytics.text, /Whole-cohort GA4 comparison unavailable/);
  assert.equal((mixedAnalytics.text.match(/Previous comparable GA4,/g) || []).length, 10);
  const allCovered = report((await collect()).snapshot);
  assert.match(allCovered.text, /Previous seven finalized days/);
  assert.match(allCovered.text, /Previous seven-day GA4 window/);
});

test('the bounded GA4 v2 query accepts its full 1176-row native grid and detects incomplete/truncated grids', async () => {
  const analytics = [];
  for (let offset = 0; offset < 14; offset++) {
    const day = new Date(Date.parse('2026-12-24T00:00:00Z') + offset * 86400000).toISOString().slice(0, 10);
    for (const path of PATHS) for (const event of EVENTS) analytics.push(ga(day, path, event, 1));
  }
  assert.equal(analytics.length, 1176);
  const { snapshot, calls } = await collect({ analytics });
  assert.equal(calls.find(c => c.kind === 'ga4').body.limit, '1200');
  assert.equal(snapshot.ga4.status, 'ok');
  assert.equal(snapshot.ga4.current.pages[13].pageViews, 7);
  assert.equal(snapshot.ga4.previous.pages[13].leadSaved, 7);
  for (const rowCount of [1177, 1201]) {
    const rejected = await collect({ change: kind => kind === 'ga4' ? new Response(JSON.stringify({ ...gaPayload(analytics), rowCount })) : undefined });
    assert.equal(rejected.snapshot.ga4.code, 'result_limit');
  }
});

test('v1 historical snapshots stay strictly ten rows and explicitly disclose the four unavailable new guides', async () => {
  const legacy = await collect({ cohortVersion: 1, business: null });
  assert.equal(legacy.snapshot.version, 1);
  assert.equal(legacy.snapshot.gsc.current.pages.length, 10);
  assert.equal(Object.hasOwn(legacy.snapshot.gsc.current.pages[0], 'coverageStart'), false);
  assert.equal(legacy.calls.find(c => c.kind === 'ga4').body.limit, '1000');
  const body = report(legacy.snapshot);
  assert.match(body.text, /Legacy snapshot: only the original ten guides were measured/);
  assert.match(body.html, /four refreshed guides are unavailable and are not included/);
  for (const path of ADDED) assert.equal(body.text.includes(url(path)), false);
  const altered = structuredClone(legacy.snapshot); altered.gsc.current.pages[0].coverageStart = altered.gsc.current.start;
  assert.match(report(altered).text, /No valid performance snapshot/);
});

test('v2 rejects malformed coverage, mixed cohort/operations versions and private additions rather than exposing fake metrics', async () => {
  const { snapshot } = await collect();
  for (const mutate of [
    value => { delete value.gsc.current.pages[10].coverageStart; },
    value => { value.ga4.current.pages[10].coverageStart = '2026-12-23'; },
    value => { value.gsc.current.pages.pop(); },
    value => { value.business.operations.version = 1; },
    value => { value.business.rows[10].email = 'private@example.invalid'; },
    value => { delete value.business.operations; },
  ]) {
    const altered = structuredClone(snapshot); mutate(altered);
    const result = report(altered);
    assert.match(result.text, /No valid performance snapshot/);
    assert.doesNotMatch(JSON.stringify(result), /private@example/);
  }
});

test('all fourteen report rows and authorized queue links fit the existing snapshot and outbox byte limits', async () => {
  const aggregate = business();
  for (const row of aggregate.rows) Object.assign(row, { savedTrialRequests: 70000000, savedEnrolRequests: 70000000, acceptedTrials: 70000000, acceptedEnrolments: 70000000 });
  for (const row of aggregate.operations.rows) Object.assign(row, { newRequests: 70000000, unassignedRequests: 70000000, pendingReviewRequests: 70000000, olderNewRequests: 70000000, firstPaidEnrolments: 70000000, firstPaidFullyRefundedEnrolments: 35000000, firstPaidPartiallyRefundedEnrolments: 35000000 });
  const { snapshot } = await collect({ business: aggregate });
  const body = report(snapshot);
  assert.ok(Buffer.byteLength(JSON.stringify(snapshot)) <= 32768);
  assert.ok(body.text.length <= 24000 && body.html.length <= 48000 && Buffer.byteLength(JSON.stringify(body)) <= 65536);
  const links = [...body.html.matchAll(/href="([^"]+)"/g)].map(match => new URL(match[1].replaceAll('&amp;', '&'))).filter(target => target.pathname === '/admin/');
  assert.equal(links.length, 28);
  for (const path of PATHS) for (const table of ['trial', 'enrol']) assert.equal(links.filter(target => target.searchParams.get('blog') === path && target.searchParams.get('table') === table && target.searchParams.get('followUp') === 'open').length, 1);
  assert.match(body.text, /phone tap is not an answered call/);
  assert.match(body.text, /Actual connected calls and completed admissions are unmeasured/);
  assert.match(body.text, /First verified monthly payments/);
  assert.doesNotMatch(body.html, /requestId=|email=|phone=|token=|uat\.letsaimit/);
});
