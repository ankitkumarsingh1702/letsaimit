import test from 'node:test';
import assert from 'node:assert/strict';
import { BLOG_GROWTH_MONITOR, collectBlogGrowth, buildBlogGrowthReport } from '../supabase/functions/_shared/blog-growth-monitor.js';

const NOW = '2027-01-10T03:30:00.000Z', PATHS = BLOG_GROWTH_MONITOR.legacyPaths;
const url = path => BLOG_GROWTH_MONITOR.origin + path;
const gsc = (day, path, clicks = 0, impressions = 1, position = 9) => ({ keys: path ? [day, url(path)] : [day], clicks, impressions, ctr: impressions ? clicks / impressions : 0, position });
const ga = (day, path, event, count) => ({ dimensionValues: [day.replaceAll('-', ''), path, event].map(value => ({ value })), metricValues: [{ value: String(count) }] });
const gaPayload = (rows = [], metadata = {}) => ({ dimensionHeaders: ['date', 'pagePath', 'eventName'].map(name => ({ name })), metricHeaders: [{ name: 'eventCount', type: 'TYPE_INTEGER' }], rowCount: rows.length, rows, metadata: { timeZone: 'Asia/Calcutta', ...metadata } });
const response = payload => new Response(JSON.stringify(payload), { headers: { 'Content-Type': 'application/json' } });
function provider({ pages = null, freshness = null, analytics = null, change = () => undefined } = {}) {
  const calls = [];
  return { calls, fetchFn: async (target, options) => {
    const body = JSON.parse(options.body), kind = target.includes('analyticsdata') ? 'ga4' : body.dimensions.length === 2 ? 'gscPages' : 'gscFreshness';
    const call = { target, options, body, kind }; calls.push(call);
    const changed = await change(call); if (changed !== undefined) return changed;
    if (kind === 'ga4') return response(analytics ?? gaPayload());
    if (kind === 'gscFreshness') return response(freshness ?? { rows: [gsc(body.endDate, null, 1, 100)] });
    return response(pages ?? { rows: [] });
  } };
}
async function collect(options = {}, config = {}) {
  const stub = provider(options);
  return { ...stub, snapshot: await collectBlogGrowth({ now: NOW, cohortVersion: 1, gscAccessToken: 'synthetic-gsc-token', ga4AccessToken: 'synthetic-ga4-token', fetchFn: stub.fetchFn, ...config }) };
}
const emptyBusiness = () => ({ status: 'ok', window: { begin: '2027-01-02T18:30:00+00:00', end: '2027-01-09T18:30:00+00:00' }, rows: PATHS.map(path => ({ path, savedTrialRequests: 0, savedEnrolRequests: 0, acceptedTrials: 0, acceptedEnrolments: 0, knownQaExcluded: 0 })), unattributed: { savedTrialRequests: 0, savedEnrolRequests: 0, acceptedTrials: 0, acceptedEnrolments: 0, knownQaExcluded: 0 }, knownQaExcluded: 0 });
const OPERATION_COUNTS = ['newRequests', 'contactedRequests', 'unassignedRequests', 'pendingReviewRequests', 'olderNewRequests', 'firstPaidEnrolments', 'firstPaidFullyRefundedEnrolments', 'firstPaidPartiallyRefundedEnrolments'];
const operationCounts = () => Object.fromEntries(OPERATION_COUNTS.map(key => [key, 0]));
const emptyOperations = () => ({ version: 1, checkedAt: NOW, rows: PATHS.map(path => ({ path, ...operationCounts() })), unattributed: operationCounts(), knownQaExcluded: 0 });
const operationBusiness = () => ({ ...emptyBusiness(), operations: emptyOperations() });

test('three bounded native aggregate queries use only fixed cohort, production host and finite event dimensions', async () => {
  const { snapshot, calls } = await collect({}, { paths: ['/admin/'], origin: 'https://private.invalid' });
  assert.equal(calls.length, 3);
  const page = calls.find(c => c.kind === 'gscPages'), fresh = calls.find(c => c.kind === 'gscFreshness'), analytics = calls.find(c => c.kind === 'ga4');
  assert.equal(page.target, 'https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Aletsaimit.com/searchAnalytics/query');
  assert.deepEqual(page.body.dimensions, ['date', 'page']);
  assert.equal(page.body.aggregationType, 'byPage');
  assert.equal(page.body.dataState, 'all');
  assert.equal(page.body.rowLimit, 1000);
  const filter = page.body.dimensionFilterGroups[0].filters[0];
  assert.equal(filter.dimension, 'page'); assert.equal(filter.operator, 'includingRegex');
  const regex = new RegExp(filter.expression);
  for (const path of PATHS) assert.equal(regex.test(url(path)), true);
  for (const other of ['https://uat.letsaimit.com' + PATHS[0], url(PATHS[0]) + '?parent=private', url('/admin/'), url(PATHS[0]) + 'extra']) assert.equal(regex.test(other), false);
  assert.deepEqual(fresh.body.dimensions, ['date']);
  assert.equal(fresh.body.dimensionFilterGroups, undefined);
  assert.equal(fresh.body.startDate, page.body.startDate); assert.equal(fresh.body.endDate, page.body.endDate);
  assert.deepEqual(analytics.body.dimensions.map(v => v.name), ['date', 'pagePath', 'eventName']);
  assert.deepEqual(analytics.body.metrics, [{ name: 'eventCount' }]);
  assert.deepEqual(analytics.body.dimensionFilter.andGroup.expressions, [
    { filter: { fieldName: 'hostName', stringFilter: { matchType: 'EXACT', value: 'letsaimit.com', caseSensitive: true } } },
    { filter: { fieldName: 'pagePath', inListFilter: { values: PATHS, caseSensitive: true } } },
    { filter: { fieldName: 'eventName', inListFilter: { values: ['page_view', 'enrol_click', 'call_click', 'whatsapp_click', 'free_trial_click', 'lead_saved'], caseSensitive: true } } },
    { notExpression: { filter: { fieldName: 'sessionCampaignName', stringFilter: { matchType: 'EXACT', value: 'seo-attribution-check', caseSensitive: true } } } },
  ]);
  assert.ok(calls.every(c => c.options.method === 'POST' && c.options.redirect === 'error' && c.options.signal instanceof AbortSignal));
  assert.equal(page.options.headers.Authorization, 'Bearer synthetic-gsc-token');
  assert.equal(analytics.options.headers.Authorization, 'Bearer synthetic-ga4-token');
  assert.doesNotMatch(JSON.stringify(calls.map(c => c.body)), /userId|clientId|demographic|queryString|"query"|pageLocation|searchTerm/);
  assert.deepEqual(Object.keys(snapshot), ['version', 'checkedAt', 'retryAfterAt', 'gsc', 'ga4', 'business']);
  assert.equal(snapshot.business, null);
  assert.ok(Buffer.byteLength(JSON.stringify(snapshot)) < 32768);
});

test('Pacific search windows and conservative GA4 lag remain separate and bounded to fourteen days', async () => {
  const { snapshot } = await collect();
  assert.equal(snapshot.gsc.queryStart, '2026-12-26'); assert.equal(snapshot.gsc.queryEnd, '2027-01-08');
  assert.equal(snapshot.gsc.timezone, 'America/Los_Angeles');
  assert.equal(snapshot.gsc.current.start, '2027-01-02'); assert.equal(snapshot.gsc.current.end, '2027-01-08'); assert.equal(snapshot.gsc.current.days, 7);
  assert.equal(snapshot.gsc.previous.start, '2026-12-26'); assert.equal(snapshot.gsc.previous.end, '2027-01-01');
  assert.equal(snapshot.ga4.queryStart, '2026-12-24'); assert.equal(snapshot.ga4.queryEnd, '2027-01-06');
  assert.equal(snapshot.ga4.current.start, '2026-12-31'); assert.equal(snapshot.ga4.current.end, '2027-01-06');
  assert.equal(snapshot.ga4.timezone, 'Asia/Calcutta'); assert.equal(snapshot.ga4.provisional, true);
});

test('pre-publication lag makes no invalid query and no invented zero result', async () => {
  const { snapshot, calls } = await collect({}, { now: new Date('2026-12-23T03:30:00.000Z') });
  assert.equal(calls.length, 0);
  assert.equal(snapshot.gsc.status, 'not_ready'); assert.equal(snapshot.gsc.current, null);
  assert.equal(snapshot.ga4.status, 'not_ready'); assert.equal(snapshot.ga4.current, null);
  const report = buildBlogGrowthReport(snapshot, { reportDate: '2026-12-26' });
  assert.match(report.text, /no confirmed finalized cohort dates yet/);
  assert.match(report.text, /no zero-intent claim is made/);
});

test('search freshness permits confirmed page-zero observations, but empty or incomplete freshness does not', async () => {
  const proven = await collect();
  assert.equal(proven.snapshot.gsc.status, 'ok');
  assert.deepEqual(proven.snapshot.gsc.current.pages[0], { path: PATHS[0], clicks: 0, impressions: 0, ctr: null, position: null });
  const absent = await collect({ freshness: { rows: [] } });
  assert.equal(absent.snapshot.gsc.status, 'not_ready'); assert.equal(absent.snapshot.gsc.current, null);
  const initial = await collect({ freshness: { rows: [gsc('2026-12-24', null)], metadata: { first_incomplete_date: '2026-12-23' } } }, { now: '2026-12-26T03:30:00.000Z' });
  assert.equal(initial.snapshot.gsc.status, 'not_ready'); assert.equal(initial.snapshot.gsc.finalizedThrough, null);
});

test('freshness and initial publication produce honest partial windows and only complete prior comparisons', async () => {
  const { snapshot } = await collect({ freshness: { rows: [gsc('2026-12-27', null)], metadata: { first_incomplete_date: '2026-12-26' } } }, { now: '2026-12-29T03:30:00.000Z' });
  assert.equal(snapshot.gsc.finalizedThrough, '2026-12-25');
  assert.equal(snapshot.gsc.current.start, '2026-12-23'); assert.equal(snapshot.gsc.current.days, 3);
  assert.equal(snapshot.gsc.previous, null);
  assert.equal(snapshot.ga4.current.start, '2026-12-23'); assert.equal(snapshot.ga4.current.days, 3);
  const report = buildBlogGrowthReport(snapshot, { reportDate: '2027-01-02' });
  assert.match(report.text, /3 finalized days/); assert.match(report.text, /complete prior seven-day search comparison is not yet available/);
});

test('CTR and position use underlying counts and impression weights; zero-impression CTR remains undefined', async () => {
  const { snapshot } = await collect({ pages: { rows: [gsc('2027-01-07', PATHS[0], 1, 10, 2), gsc('2027-01-08', PATHS[0], 9, 100, 10), gsc('2026-12-26', PATHS[0], 2, 50, 6)] } });
  const row = snapshot.gsc.current.pages[0];
  assert.equal(row.clicks, 10); assert.equal(row.impressions, 110); assert.equal(row.ctr, 10 / 110); assert.equal(row.position, 1020 / 110);
  assert.equal(snapshot.gsc.previous.pages[0].clicks, 2);
  assert.equal(snapshot.gsc.current.pages[1].ctr, null);
  const report = buildBlogGrowthReport(snapshot, { reportDate: '2027-01-09' });
  assert.match(report.text, /10 clicks \/ 110 page impressions; CTR 9.09%; impression-weighted position 9.27/);
  assert.match(report.text, /not defined \(zero impressions\)/);
  assert.match(report.html, /10 clicks<br>110 impressions/);
  assert.match(report.html, /9\.09%<br>Position 9\.27/);
});

test('GA4 event counts are per exact public page and remain recorded intent, including successful zero reports', async () => {
  const { snapshot } = await collect({ analytics: gaPayload([ga('2027-01-05', PATHS[0], 'page_view', 8), ga('2027-01-05', PATHS[0], 'enrol_click', 1), ga('2027-01-05', PATHS[0], 'call_click', 3), ga('2027-01-06', PATHS[0], 'free_trial_click', 2), ga('2026-12-24', PATHS[1], 'whatsapp_click', 5)]) });
  assert.deepEqual(snapshot.ga4.current.pages[0], { path: PATHS[0], pageViews: 8, enrolClicks: 1, callClicks: 3, whatsappClicks: 0, trialClicks: 2, leadSaved: 0 });
  assert.equal(snapshot.ga4.previous.pages[1].whatsappClicks, 5);
  const zero = await collect();
  assert.equal(zero.snapshot.ga4.status, 'ok'); assert.equal(zero.snapshot.ga4.current.pages[0].callClicks, 0);
  const report = buildBlogGrowthReport(snapshot, { reportDate: '2027-01-09' });
  assert.match(report.text, /3 phone-link taps/);
  assert.match(report.text, /8 page views, 1 enrolment-button clicks/);
  assert.match(report.text, /phone tap is not an answered call/);
  assert.match(report.text, /GA4 lead-saved events miss private OAuth-resumed saves/);
  assert.match(report.text, /Untagged testing can remain/);
});

test('provider authentication failures are independent and business records remain available', async () => {
  const business = emptyBusiness();
  const gscMissing = await collect({}, { gscAccessToken: '', gscAuthError: 'google_auth_unavailable', business });
  assert.equal(gscMissing.calls.length, 1); assert.equal(gscMissing.snapshot.gsc.code, 'google_auth_unavailable');
  assert.equal(gscMissing.snapshot.ga4.status, 'ok'); assert.equal(gscMissing.snapshot.business.status, 'ok');
  const gaMissing = await collect({}, { ga4AccessToken: '', ga4AuthError: 'private error identity' });
  assert.equal(gaMissing.calls.length, 2); assert.equal(gaMissing.snapshot.gsc.status, 'ok'); assert.equal(gaMissing.snapshot.ga4.current, null);
  assert.doesNotMatch(JSON.stringify(gaMissing.snapshot), /private error identity/);
});

test('GA4 quality loss, sampling, thresholding and truncation fail closed instead of reporting zero', async () => {
  for (const [metadata, code] of [[{ subjectToThresholding: true }, 'thresholded'], [{ dataLossFromOtherRow: true }, 'data_loss'], [{ samplingMetadatas: [{}] }, 'sampled'], [{ dataTruncationReasons: ['OTHER'] }, 'data_loss']]) {
    const { snapshot } = await collect({ analytics: gaPayload([], metadata) });
    assert.equal(snapshot.ga4.code, code); assert.equal(snapshot.ga4.current, null);
    assert.equal(snapshot.gsc.status, 'ok');
  }
});

test('native schemas reject private paths, unknown events, duplicate keys and incomplete result sets', async () => {
  for (const analytics of [gaPayload([ga('2027-01-06', '/admin/', 'call_click', 2)]), gaPayload([ga('2027-01-06', PATHS[0], 'private_event', 2)]), { ...gaPayload(), rowCount: 1 }, gaPayload([ga('2027-01-06', PATHS[0], 'call_click', 1), ga('2027-01-06', PATHS[0], 'call_click', 2)])]) {
    const { snapshot } = await collect({ analytics });
    assert.equal(snapshot.ga4.status, 'unavailable'); assert.equal(snapshot.ga4.current, null);
  }
  for (const rows of [[{ ...gsc('2027-01-08', PATHS[0]), keys: ['2027-01-08', 'https://private.invalid/?email=parent'] }], [gsc('2027-01-08', PATHS[0]), gsc('2027-01-08', PATHS[0])]]) {
    const { snapshot } = await collect({ pages: { rows } });
    assert.equal(snapshot.gsc.code, 'invalid_response'); assert.equal(snapshot.gsc.current, null);
    assert.doesNotMatch(JSON.stringify(snapshot), /private\.invalid|email=parent/);
  }
});

test('arbitrary provider fields, errors and raw freshness traffic are never retained or rendered', async () => {
  const { snapshot } = await collect({ pages: { rows: [], privateQuery: 'child@example.invalid', visitorId: 'private-person' }, freshness: { rows: [gsc('2027-01-08', null, 50, 5000)], privateIdentity: 'child name' }, analytics: { ...gaPayload(), privateParent: 'parent@example.invalid' } });
  assert.equal(snapshot.gsc.current.pages[0].clicks, 0, 'site freshness counts cannot become cohort traffic');
  assert.doesNotMatch(JSON.stringify(snapshot), /child@|parent@|private-person|child name|5000/);
  const failed = await collect({ change: () => { throw new Error('private token_secret parent@example.invalid'); } });
  assert.equal(failed.snapshot.gsc.code, 'request_failed'); assert.equal(failed.snapshot.ga4.code, 'request_failed');
  assert.doesNotMatch(JSON.stringify(buildBlogGrowthReport(failed.snapshot, { reportDate: '2027-01-09' })), /token_secret|parent@/);
});

test('429 stores bounded retry guidance and makes no retry or extra provider request', async () => {
  for (const [header, timestamp] of [['120', '2027-01-10T03:32:00.000Z'], ['9999999999', '2027-01-11T03:30:00.000Z'], ['invalid private header', '2027-01-10T03:31:00.000Z']]) {
    const { snapshot, calls } = await collect({ change: () => new Response('private error body', { status: 429, headers: { 'Retry-After': header } }) });
    assert.ok(calls.length <= 3); assert.equal(snapshot.retryAfterAt, timestamp);
    assert.equal(snapshot.gsc.code, 'provider_throttled'); assert.equal(snapshot.ga4.code, 'provider_throttled');
    assert.doesNotMatch(JSON.stringify(snapshot), /private error|invalid private header/);
  }
});

test('oversized responses and one overall deadline remain bounded and preserve unavailable states', async () => {
  const oversized = await collect({ change: () => new Response('', { headers: { 'Content-Length': '1048577' } }) });
  assert.equal(oversized.snapshot.gsc.code, 'response_limit'); assert.equal(oversized.snapshot.ga4.code, 'response_limit');
  const started = Date.now();
  const timed = await collect({ change: () => new Promise(() => {}) }, { deadlineMs: 10 });
  assert.ok(Date.now() - started < 500); assert.equal(timed.calls.length, 3);
  assert.equal(timed.snapshot.gsc.code, 'deadline_exceeded'); assert.equal(timed.snapshot.ga4.code, 'deadline_exceeded');
});

test('trusted business aggregates normalize UTC windows and count requests and review decisions separately', async () => {
  const business = emptyBusiness();
  business.rows[0].savedTrialRequests = 3; business.rows[0].acceptedEnrolments = 2;
  business.unattributed.savedEnrolRequests = 7; business.knownQaExcluded = 1;
  const { snapshot } = await collect({}, { business });
  assert.equal(snapshot.business.window.begin, '2027-01-02T18:30:00.000Z');
  assert.equal(snapshot.business.window.end, '2027-01-09T18:30:00.000Z');
  const report = buildBlogGrowthReport(snapshot, { reportDate: '2027-01-09' });
  assert.match(report.text, /3 newly saved trial requests/); assert.match(report.text, /2 enrolment acceptance decisions/);
  assert.match(report.text, /not unique parents/); assert.match(report.text, /not a same-week funnel or conversion ratio/);
  assert.match(report.text, /Actual connected calls and completed admissions are unmeasured/);
  assert.match(report.text, /These are not attributed to the ten blogs/);
});

test('invalid or private business payloads are dropped rather than passed to reports', async () => {
  for (const bad of [{ ...emptyBusiness(), customer: 'private@example.invalid' }, { ...emptyBusiness(), rows: [{ path: '/parent/', name: 'private child' }] }, { ...emptyBusiness(), window: { begin: 'invalid', end: NOW } }]) {
    const { snapshot } = await collect({}, { business: bad });
    assert.equal(snapshot.business, null);
    const report = buildBlogGrowthReport(snapshot, { reportDate: '2027-01-09' });
    assert.doesNotMatch(JSON.stringify(report), /private@|private child|\/parent\//);
    assert.match(report.text, /Durable saved-request and acceptance counts: unavailable/);
  }
});

test('enriched weekly report retains indexing timestamp, exact paths, bounded safe content and actionable observations', async () => {
  const { snapshot } = await collect({ pages: { rows: [gsc('2027-01-08', PATHS[0], 0, 25, 8)] } }, { business: emptyBusiness() });
  const indexing = { checkedAt: '2027-01-09T03:30:00.000Z', summary: { total: 10, inspected: 10, indexed: 10, unavailable: 0, discovered: 0, unknown: 0, liveIssues: 0, complete: true } };
  const report = buildBlogGrowthReport(snapshot, { reportDate: '2027-01-09', indexing });
  assert.deepEqual(Object.keys(report), ['subject', 'text', 'html']);
  assert.match(report.subject, /^LetsAimIt: Weekly blog indexing/);
  assert.match(report.text, /observed 2027-01-09T03:30:00.000Z: 10\/10/);
  assert.match(report.text, /not a fresh Google read/);
  assert.match(report.text, /impressions exist but clicks are zero/);
  assert.match(report.text, /ongoing growth reporting has an independent lifecycle/);
  assert.equal((report.html.match(/<table\b/g) || []).length, 2);
  assert.equal((report.html.match(/<tr>/g) || []).length, 22, 'two ten-row comparisons plus their headers');
  assert.match(report.html, /Search performance/);
  assert.match(report.html, /Recorded contact intent and consented business records/);
  assert.match(report.html, /<a href="https:\/\/letsaimit.com\/blogs\/balance-coordination-games-kids\/">Balance &amp; Coordination/);
  assert.ok(report.subject.length <= 240 && report.text.length <= 24000 && report.html.length <= 48000 && Buffer.byteLength(JSON.stringify(report)) <= 65536);
  for (const path of PATHS) assert.ok(report.text.includes(url(path)));
});

test('null or altered snapshots cannot manufacture business growth or include untrusted strings', async () => {
  const { snapshot } = await collect();
  for (const invalid of [null, { ...snapshot, email: 'private@example.invalid' }, { ...snapshot, ga4: { ...snapshot.ga4, qaExcluded: false } }]) {
    const report = buildBlogGrowthReport(invalid, { reportDate: '2027-01-09', indexing: { checkedAt: 'private', summary: { indexed: 10 } } });
    assert.match(report.text, /No valid performance snapshot/);
    assert.doesNotMatch(report.text, /private@|10\/10 verified indexed/);
  }
  assert.throws(() => buildBlogGrowthReport(snapshot, { reportDate: '2027-02-31' }), /invalid_blog_growth_report/);
  await assert.rejects(() => collectBlogGrowth({ now: 'invalid' }), /invalid_blog_growth_time/);
});

test('optional operations preserve old snapshot compatibility and distinguish valid recorded zero from unavailable', async () => {
  const old = await collect({}, { business: emptyBusiness() });
  assert.equal(Object.hasOwn(old.snapshot.business, 'operations'), false);
  const oldReport = buildBlogGrowthReport(old.snapshot, { reportDate: '2027-01-09' });
  assert.match(oldReport.text, /older snapshots remain valid and missing new metrics are not zero/);
  assert.match(oldReport.html, /first verified monthly payments: unavailable in this snapshot/);
  assert.doesNotMatch(oldReport.text, /First verified monthly payments .*: 0 enrolment records/);
  const business = operationBusiness();
  business.operations.checkedAt = '2027-01-10T03:30:00.000000+00:00';
  const current = await collect({}, { business });
  assert.equal(current.calls.length, 3, 'the extension adds no reporting-provider request');
  assert.deepEqual(Object.keys(current.snapshot), Object.keys(old.snapshot));
  assert.equal(current.snapshot.version, 1);
  assert.equal(current.snapshot.business.operations.checkedAt, NOW);
  assert.deepEqual(current.snapshot.business.operations.rows[0], { path: PATHS[0], ...operationCounts() });
  const report = buildBlogGrowthReport(current.snapshot, { reportDate: '2027-01-09' });
  assert.match(report.text, /Open follow-up stock observed 2027-01-10T03:30:00.000Z: 0 new \/ 0 contacted/);
  assert.match(report.text, /First verified monthly payments .*: 0 enrolment records/);
  assert.match(report.text, /no open new\/contacted requests are recorded/);
  assert.doesNotMatch(report.text, /Open follow-up queues and first verified monthly payments: unavailable/);
});

test('operations report separates current open stocks, event-window first payments and refunds before search action', async () => {
  const business = operationBusiness();
  Object.assign(business.operations.rows[0], { newRequests: 3, contactedRequests: 2, unassignedRequests: 1, pendingReviewRequests: 3, olderNewRequests: 2, firstPaidEnrolments: 4, firstPaidFullyRefundedEnrolments: 1, firstPaidPartiallyRefundedEnrolments: 2 });
  Object.assign(business.operations.rows[1], { contactedRequests: 1, unassignedRequests: 1, pendingReviewRequests: 1, firstPaidEnrolments: 1 });
  Object.assign(business.operations.unattributed, { newRequests: 7, contactedRequests: 3, unassignedRequests: 4, pendingReviewRequests: 5, olderNewRequests: 2, firstPaidEnrolments: 2, firstPaidFullyRefundedEnrolments: 1 });
  business.operations.knownQaExcluded = 4;
  const { snapshot } = await collect({}, { business });
  const report = buildBlogGrowthReport(snapshot, { reportDate: '2027-01-09' });
  assert.match(report.text, /Open follow-up stock observed .*: 3 new \/ 3 contacted requests; 2 unassigned; 4 pending review; 2 new requests older than 24 hours/);
  assert.match(report.text, /First verified monthly payments 2027-01-02T18:30:00.000Z–2027-01-09T18:30:00.000Z .*: 5 enrolment records; 1 fully refunded \/ 2 partially refunded as of 2027-01-10T03:30:00.000Z/);
  assert.match(report.text, /review 6 open blog-attributed saved requests/);
  assert.match(report.text, /10 additional open site requests have no usable cohort label/);
  assert.ok(report.text.indexOf('Follow-up action:') < report.text.indexOf('Next action:'));
  assert.ok(report.html.indexOf('Follow-up action:') < report.html.indexOf('Next action:'));
  assert.match(report.text, /current stock at the stated observation, independent of the saved\/review window/);
  assert.match(report.text, /Register links show saved requests, including testing records retained for admin review, so register totals can differ from reporting exclusions/);
  assert.match(report.text, /first qualifying provider capture across all history inside the stated business window/);
  assert.match(report.text, /first payments include those later refunds and are not net revenue/);
  assert.match(report.text, /Offline payments, phone answers and completed admissions are not measured/);
  assert.match(report.text, /Trial-to-enrolment identity matching and historical blog-source backfill are not performed/);
  assert.match(report.text, /not unique parents/);
  assert.equal((report.html.match(/<table\b/g) || []).length, 3);
  assert.equal((report.html.match(/<tr>/g) || []).length, 33);
});

test('all private report links address the actual fixed guide and trial or enrolment open queue', async () => {
  const { snapshot } = await collect({}, { business: operationBusiness() });
  const report = buildBlogGrowthReport(snapshot, { reportDate: '2027-01-09' });
  const links = [...report.html.matchAll(/href="([^"]+)"/g)].map(match => new URL(match[1].replaceAll('&amp;', '&')))
    .filter(target => target.pathname === '/admin/');
  assert.equal(links.length, 20);
  for (const path of PATHS) for (const table of ['trial', 'enrol']) {
    const matches = links.filter(target => target.searchParams.get('blog') === path && target.searchParams.get('table') === table);
    assert.equal(matches.length, 1);
    const target = matches[0];
    assert.equal(target.origin, 'https://letsaimit.com');
    assert.deepEqual([...target.searchParams.keys()], ['view', 'table', 'blog', 'followUp']);
    assert.equal(target.searchParams.get('view'), 'register');
    assert.equal(target.searchParams.get('followUp'), 'open');
    assert.ok(report.text.includes(target.href));
  }
  assert.match(report.text, /Private register links require current admin access/);
  assert.doesNotMatch(report.html, /https:\/\/uat\.letsaimit.com|requestId=|phone=|email=|token=/);
});

test('operations strict schema, paths, integers, stock/refund subsets and observation time fail closed', async () => {
  const mutations = [
    value => { value.operations = null; },
    value => { value.operations.version = 2; },
    value => { value.operations.visitorId = 'private-person'; },
    value => { value.operations.rows.pop(); },
    value => { value.operations.rows[1].path = PATHS[0]; },
    value => { value.operations.rows[0].path = '/parent/'; },
    value => { value.operations.rows[0].email = 'private@example.invalid'; },
    value => { value.operations.unattributed.requestId = 'private-id'; },
    value => { delete value.operations.rows[0].newRequests; },
    ...[-1, 1.5, 1e9 + 1, NaN, Infinity, '1'].map(number => value => { value.operations.rows[0].newRequests = number; }),
    value => { value.operations.rows[0].olderNewRequests = 1; },
    value => { value.operations.rows[0].unassignedRequests = 1; },
    value => { value.operations.rows[0].pendingReviewRequests = 1; },
    value => { Object.assign(value.operations.rows[0], { firstPaidEnrolments: 1, firstPaidFullyRefundedEnrolments: 1, firstPaidPartiallyRefundedEnrolments: 1 }); },
    value => { value.operations.unattributed.firstPaidPartiallyRefundedEnrolments = 1; },
    value => { value.operations.knownQaExcluded = -1; },
    ...['invalid', '2027-01-10T09:00:00+05:30', '2027-01-10T03:24:59.999Z', '2027-01-10T03:35:00.001Z'].map(timestamp => value => { value.operations.checkedAt = timestamp; }),
  ];
  for (const mutate of mutations) {
    const business = operationBusiness(); mutate(business);
    const { snapshot } = await collect({}, { business });
    assert.equal(snapshot.business, null);
    const report = buildBlogGrowthReport(snapshot, { reportDate: '2027-01-09' });
    assert.match(report.text, /Durable saved-request and acceptance counts: unavailable/);
    assert.match(report.text, /open-queue and first-payment metrics are unavailable/);
    assert.doesNotMatch(JSON.stringify(report), /private-person|private@example|private-id|\/parent\//);
  }
});

test('operations observation boundaries are inclusive and historical reporting retains its original as-of date', async () => {
  for (const timestamp of ['2027-01-10T03:25:00.000Z', '2027-01-10T03:35:00.000Z']) {
    const business = operationBusiness(); business.operations.checkedAt = timestamp;
    const { snapshot } = await collect({}, { business });
    assert.equal(snapshot.business.operations.checkedAt, timestamp);
    const report = buildBlogGrowthReport(snapshot, { reportDate: '2027-01-30' });
    assert.ok(report.text.includes(`Open follow-up stock observed ${timestamp}`));
  }
  const { snapshot } = await collect({}, { business: operationBusiness() });
  snapshot.business.operations.rows[0].requestId = 'private-id';
  const report = buildBlogGrowthReport(snapshot, { reportDate: '2027-01-09' });
  assert.match(report.text, /No valid performance snapshot/);
  assert.doesNotMatch(JSON.stringify(report), /private-id/);
});

test('full enriched operations report remains bounded for all ten guides and large finite counts', async () => {
  const business = operationBusiness();
  for (const row of business.operations.rows) Object.assign(row, { newRequests: 100000000, unassignedRequests: 100000000, pendingReviewRequests: 100000000, olderNewRequests: 100000000, firstPaidEnrolments: 100000000, firstPaidFullyRefundedEnrolments: 50000000, firstPaidPartiallyRefundedEnrolments: 50000000 });
  const { snapshot } = await collect({}, { business });
  const report = buildBlogGrowthReport(snapshot, { reportDate: '2027-01-09' });
  assert.ok(Buffer.byteLength(JSON.stringify(snapshot)) <= 32768);
  assert.ok(report.subject.length <= 240 && report.text.length <= 24000 && report.html.length <= 48000 && Buffer.byteLength(JSON.stringify(report)) <= 65536);
  assert.equal((report.html.match(/Trial follow-ups<\/a>/g) || []).length, 10);
  assert.equal((report.html.match(/Enrolment follow-ups<\/a>/g) || []).length, 10);
});
