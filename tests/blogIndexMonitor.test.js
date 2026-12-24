import test from 'node:test';
import assert from 'node:assert/strict';
import { BLOG_INDEX_MONITOR, collectBlogIndexing, summarizeBlogIndexing, buildBlogIndexReport } from '../supabase/functions/_shared/blog-index-monitor.js';

const NOW = '2026-12-26T03:30:00.000Z';
const INSPECT = 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect';
const expected = path => BLOG_INDEX_MONITOR.origin + path;
const json = value => new Response(JSON.stringify(value), { headers: { 'Content-Type': 'application/json' } });
const html = (url, { head = '', headers = {}, canonical = `<link rel="canonical" href="${url}">` } = {}) =>
  new Response(`<!doctype html><html><head>${canonical}${head}</head><body><h1>Parent guide</h1></body></html>`, { headers: { 'Content-Type': 'text/html', ...headers } });
const native = (url, values = {}) => ({ inspectionResult: { indexStatusResult: {
  verdict: 'PASS', coverageState: 'Submitted and indexed', googleCanonical: url, userCanonical: url,
  lastCrawlTime: '2026-12-25T15:02:03Z', ...values,
} } });
function fixture({ robots = 'User-agent: *\nAllow: /\n', sitemap, change = () => undefined, delay = 0 } = {}) {
  const calls = [];
  let active = 0, maximum = 0;
  const fetchFn = async (url, options) => {
    active++; maximum = Math.max(maximum, active);
    const body = options.body ? JSON.parse(options.body) : null;
    const call = { url, options, body, path: body ? new URL(body.inspectionUrl).pathname : new URL(url).pathname };
    calls.push(call);
    try {
      if (delay) await new Promise((resolve, reject) => {
        const timer = setTimeout(resolve, delay);
        options.signal.addEventListener('abort', () => { clearTimeout(timer); reject(new Error('private aborted provider detail')); }, { once: true });
      });
      const changed = await change(call, calls.length);
      if (changed !== undefined) return changed;
      if (url === INSPECT) return json(native(body.inspectionUrl));
      if (call.path === '/robots.txt') return new Response(robots);
      if (call.path === '/sitemap.xml') return new Response(sitemap ?? `<urlset>${BLOG_INDEX_MONITOR.paths.map(path => `<url><loc>${expected(path)}</loc></url>`).join('')}</urlset>`);
      return html(url);
    } finally { active--; }
  };
  return { fetchFn, calls, maxActive: () => maximum };
}
async function collect(options = {}, overrides = {}) {
  const stub = fixture(options);
  return { snapshot: await collectBlogIndexing({ accessToken: 'synthetic-private-token', fetchFn: stub.fetchFn, now: NOW, ...overrides }), ...stub };
}

test('cohort and retrieval stay fixed, read-only, private and globally bounded to three requests', async () => {
  assert.equal(BLOG_INDEX_MONITOR.paths.length, 10);
  assert.equal(new Set(BLOG_INDEX_MONITOR.paths).size, 10);
  assert.equal(BLOG_INDEX_MONITOR.paths[0], '/blogs/balance-coordination-games-kids/');
  assert.equal(BLOG_INDEX_MONITOR.paths[9], '/blogs/checking-kids-football-coach-certificates/');
  assert.equal(Object.isFrozen(BLOG_INDEX_MONITOR), true);
  assert.equal(Object.isFrozen(BLOG_INDEX_MONITOR.paths), true);
  const result = await collect({ delay: 1 }, { now: new Date(NOW), origin: 'https://private.invalid', paths: ['/admin/'] });
  assert.equal(result.calls.length, 22);
  assert.equal(result.maxActive(), 3);
  const posts = result.calls.filter(call => call.options.method === 'POST');
  const gets = result.calls.filter(call => call.options.method === 'GET');
  assert.equal(posts.length, 10); assert.equal(gets.length, 12);
  assert.deepEqual(posts.map(call => call.body.inspectionUrl), BLOG_INDEX_MONITOR.paths.map(expected));
  for (const call of posts) {
    assert.equal(call.url, INSPECT);
    assert.deepEqual(Object.keys(call.body).sort(), ['inspectionUrl', 'languageCode', 'siteUrl']);
    assert.equal(call.body.siteUrl, 'sc-domain:letsaimit.com');
    assert.equal(call.body.languageCode, 'en-US');
    assert.equal(call.options.redirect, 'error');
    assert.equal(call.options.headers.Authorization, 'Bearer synthetic-private-token');
  }
  for (const call of gets) {
    assert.equal(new URL(call.url).origin, 'https://letsaimit.com');
    assert.equal(call.options.headers.Authorization, undefined, 'public GETs never carry the Google token');
    assert.equal(call.options.redirect, 'manual', 'redirect responses are inspected without following');
  }
  assert.ok(result.calls.every(call => call.options.signal instanceof AbortSignal && call.options.cache === 'no-store'));
  assert.deepEqual(Object.keys(result.snapshot), ['version', 'checkedAt', 'retryAfterAt', 'pages']);
  assert.equal(result.snapshot.checkedAt, NOW);
  assert.deepEqual(result.snapshot.pages.map(page => page.path), BLOG_INDEX_MONITOR.paths);
  assert.deepEqual(summarizeBlogIndexing(result.snapshot), { total: 10, inspected: 10, indexed: 10, unavailable: 0, discovered: 0, unknown: 0, liveIssues: 0, complete: true });
  assert.ok(Buffer.byteLength(JSON.stringify(result.snapshot)) < 32768);
  assert.doesNotMatch(JSON.stringify(result.snapshot), /synthetic-private-token|private\.invalid|Parent guide|indexStatusResult|coverageState|inspectionResultLink|userId|clientId/);
});

test('auth failure skips Google while retaining all twelve independent public checks', async () => {
  const { snapshot, calls } = await collect({}, { accessToken: '', authError: 'google_auth_unavailable' });
  assert.equal(calls.length, 12);
  assert.ok(calls.every(call => call.options.method === 'GET'));
  assert.ok(snapshot.pages.every(page => page.inspectionCode === 'google_auth_unavailable' && page.liveCode === 'ok'));
  assert.deepEqual(summarizeBlogIndexing(snapshot), { total: 10, inspected: 0, indexed: 0, unavailable: 10, discovered: 0, unknown: 0, liveIssues: 0, complete: false });
  const report = buildBlogIndexReport(snapshot, { reportDate: '2026-12-26' });
  assert.match(report.text, /unavailable: 10\/10/);
  assert.match(report.text, /Public checks with an issue or unavailable result: 0\/10/);
  for (const accessToken of [undefined, 'private token with whitespace', 'x'.repeat(8193)]) {
    const checked = await collect({}, { accessToken });
    assert.equal(checked.calls.length, 12);
    assert.ok(checked.snapshot.pages.every(page => page.inspectionCode === 'google_auth_unavailable'));
  }
});

test('observed pending states and provider unavailability are counted separately', async () => {
  const { snapshot } = await collect({ change: call => {
    if (call.url !== INSPECT) return;
    const index = BLOG_INDEX_MONITOR.paths.indexOf(call.path);
    if (index === 0) return json(native(call.body.inspectionUrl, { verdict: 'NEUTRAL', coverageState: 'Discovered - currently not indexed', googleCanonical: undefined, userCanonical: undefined, lastCrawlTime: undefined }));
    if (index === 1) return json(native(call.body.inspectionUrl, { verdict: 'NEUTRAL', coverageState: 'URL is unknown to Google', googleCanonical: undefined, userCanonical: undefined, lastCrawlTime: undefined }));
    if (index === 2) return json(native(call.body.inspectionUrl, { verdict: 'NEUTRAL', coverageState: 'Crawled - currently not indexed' }));
    if (index === 3) return new Response('private provider error', { status: 503 });
  } });
  assert.deepEqual(summarizeBlogIndexing(snapshot), { total: 10, inspected: 9, indexed: 6, unavailable: 1, discovered: 1, unknown: 1, liveIssues: 0, complete: false });
  assert.equal(snapshot.pages[2].coverage, 'crawled');
  assert.equal(snapshot.pages[3].inspectionCode, 'provider_unavailable');
  assert.doesNotMatch(JSON.stringify(snapshot), /private provider error/);
});

test('PASS and both exact canonicals are required, while last crawl is diagnostic only', async () => {
  const { snapshot } = await collect({ change: call => {
    if (call.url !== INSPECT) return;
    const index = BLOG_INDEX_MONITOR.paths.indexOf(call.path);
    const values = [
      { googleCanonical: call.body.inspectionUrl + '?private=identity' },
      { userCanonical: 'https://www.letsaimit.com' + call.path },
      { googleCanonical: undefined }, { userCanonical: null },
      { lastCrawlTime: undefined }, { verdict: 'NEUTRAL' }, { verdict: 'FAIL' },
    ];
    return json(native(call.body.inspectionUrl, values[index]));
  } });
  assert.deepEqual(snapshot.pages.slice(0, 4).map(page => page.indexed), [false, false, false, false]);
  assert.equal(snapshot.pages[0].googleCanonical, 'different');
  assert.equal(snapshot.pages[1].userCanonical, 'different');
  assert.equal(snapshot.pages[4].lastCrawlTime, null);
  assert.equal(snapshot.pages[4].indexed, true);
  assert.equal(snapshot.pages[5].indexed, false); assert.equal(snapshot.pages[6].indexed, false);
  assert.equal(summarizeBlogIndexing(snapshot).complete, false);
  assert.doesNotMatch(JSON.stringify(snapshot), /private=identity|www\.letsaimit/);
});

test('Google timestamps normalize and malformed or implausibly future data fails closed', async () => {
  for (const [time, code] of [['2026-12-25T15:02:03Z', 'ok'], ['2026-12-26T03:35:01Z', 'invalid_response'], ['2026-02-31T00:00:00Z', 'invalid_response'], ['private@example.invalid', 'invalid_response']]) {
    const { snapshot } = await collect({ change: call => call.url === INSPECT ? json(native(call.body.inspectionUrl, { lastCrawlTime: time })) : undefined });
    assert.ok(snapshot.pages.every(page => page.inspectionCode === code));
    if (code === 'ok') assert.equal(snapshot.pages[0].lastCrawlTime, '2026-12-25T15:02:03.000Z');
    else assert.ok(snapshot.pages.every(page => page.lastCrawlTime === null && !page.indexed));
  }
});

test('malformed native schemas and arbitrary provider fields never become evidence or report content', async () => {
  const values = [{}, [], { inspectionResult: {} }, native('https://private.invalid', { verdict: 'PRIVATE_UNKNOWN' }), native('not-a-url'), native('https://letsaimit.com/', { coverageState: {} })];
  for (const value of values) {
    const { snapshot } = await collect({ change: call => call.url === INSPECT ? json(value) : undefined });
    assert.ok(snapshot.pages.every(page => page.inspectionCode === 'invalid_response' && !page.indexed));
  }
  const { snapshot } = await collect({ change: call => call.url === INSPECT ? json({
    ...native(call.body.inspectionUrl, { coverageState: 'private parent@example.invalid provider description' }),
    inspectionResultLink: 'https://private.invalid/child?identifier=secret', rawQuery: 'private child',
  }) : undefined });
  assert.ok(snapshot.pages.every(page => page.coverage === 'other'));
  const report = buildBlogIndexReport(snapshot, { reportDate: '2026-12-26' });
  assert.doesNotMatch(JSON.stringify({ snapshot, report }), /parent@|private child|private\.invalid|identifier=secret|provider description/);
});

test('native error statuses have fixed codes and do not read raw error bodies', async () => {
  for (const [status, code] of [[401, 'provider_unauthorized'], [403, 'provider_forbidden'], [429, 'provider_throttled'], [500, 'provider_unavailable'], [400, 'request_failed']]) {
    let bodyRead = false;
    const { snapshot } = await collect({ change: call => {
      if (call.url !== INSPECT) return;
      const response = new Response('private raw provider identity', { status });
      response.body.getReader = () => { bodyRead = true; throw new Error('must not read'); };
      return response;
    } });
    assert.equal(bodyRead, false);
    assert.ok(snapshot.pages.every(page => page.inspectionCode === code));
    assert.doesNotMatch(JSON.stringify(snapshot), /private raw|must not read/);
  }
});

test('429 Retry-After is preserved as a bounded checkedAt-relative recovery timestamp', async () => {
  for (const [value, expectedTime] of [['120', '2026-12-26T03:32:00.000Z'], ['Sat, 26 Dec 2026 06:30:00 GMT', '2026-12-26T06:30:00.000Z'], ['9999999999', '2026-12-27T03:30:00.000Z'], ['0', '2026-12-26T03:31:00.000Z'], ['private provider message', '2026-12-26T03:31:00.000Z']]) {
    const { snapshot } = await collect({ change: call => call.url === INSPECT ? new Response('', { status: 429, headers: { 'Retry-After': value } }) : undefined });
    assert.equal(snapshot.retryAfterAt, expectedTime);
    assert.equal(summarizeBlogIndexing(snapshot).unavailable, 10);
    assert.ok(snapshot.pages.every(page => page.liveCode === 'ok'));
  }
});

test('the first observed 429 stops queued Google reads while every public health check can finish', async () => {
  let observed429 = false, postAfter429 = 0, first = true;
  const { snapshot, calls } = await collect({ change: call => {
    if (call.url !== INSPECT) return;
    if (observed429) postAfter429++;
    if (!first) return;
    first = false;
    const response = new Response('', { status: 429 });
    const get = response.headers.get.bind(response.headers);
    response.headers.get = name => { if (name.toLowerCase() === 'retry-after') observed429 = true; return get(name); };
    return response;
  } });
  assert.equal(observed429, true);
  assert.equal(postAfter429, 0);
  assert.ok(calls.filter(call => call.url === INSPECT).length <= 3, 'only already-in-flight Google reads may remain');
  assert.equal(calls.filter(call => call.options.method === 'GET').length, 12);
  assert.ok(snapshot.pages.every(page => page.liveCode === 'ok'));
  assert.ok(snapshot.pages.filter(page => page.inspectionCode === 'provider_throttled').length >= 7);
  assert.equal(snapshot.retryAfterAt, '2026-12-26T03:31:00.000Z', 'missing Retry-After gets the bounded one-minute floor');
});

test('network exception content and malformed JSON stay outside snapshots and reports', async () => {
  const { snapshot } = await collect({ change: call => {
    if (call.url === INSPECT) throw new Error('private parent@example.invalid token_secret');
  } });
  assert.ok(snapshot.pages.every(page => page.inspectionCode === 'request_failed'));
  assert.doesNotMatch(JSON.stringify(buildBlogIndexReport(snapshot, { reportDate: '2026-12-26' })), /parent@|token_secret/);
  const malformed = await collect({ change: call => call.url === INSPECT ? new Response('{private JSON') : undefined });
  assert.ok(malformed.snapshot.pages.every(page => page.inspectionCode === 'invalid_response'));
});

test('live noindex meta and headers prevent completion without changing observed Google data', async () => {
  for (const args of [{ head: '<meta content="noindex, follow" name="robots">' }, { head: '<meta name="Googlebot" content="none">' }, { headers: { 'X-Robots-Tag': 'noindex' } }, { headers: { 'X-Robots-Tag': 'googlebot: noindex, nofollow' } }]) {
    const { snapshot } = await collect({ change: call => call.options.method === 'GET' && BLOG_INDEX_MONITOR.paths.includes(call.path) ? html(call.url, args) : undefined });
    assert.ok(snapshot.pages.every(page => page.inspectionCode === 'ok' && page.verdict === 'PASS' && page.liveCode === 'noindex' && !page.indexed));
    assert.equal(summarizeBlogIndexing(snapshot).liveIssues, 10);
  }
  const allowed = await collect({ change: call => call.options.method === 'GET' && BLOG_INDEX_MONITOR.paths.includes(call.path) ? html(call.url, { headers: { 'X-Robots-Tag': 'bingbot: noindex' } }) : undefined });
  assert.equal(summarizeBlogIndexing(allowed.snapshot).complete, true);
});

test('canonical checks reject absent, duplicate and wrong targets and ignore script/comment lookalikes', async () => {
  for (const canonical of ['', '<link rel="canonical" href="https://uat.letsaimit.com/">', '<link rel="canonical" href="https://letsaimit.com/">']) {
    const { snapshot } = await collect({ change: call => BLOG_INDEX_MONITOR.paths.includes(call.path) && call.options.method === 'GET' ? html(call.url, { canonical }) : undefined });
    assert.ok(snapshot.pages.every(page => page.liveCode === 'canonical_mismatch' && !page.indexed));
  }
  const duplicate = await collect({ change: call => BLOG_INDEX_MONITOR.paths.includes(call.path) && call.options.method === 'GET' ? html(call.url, { head: `<link rel="canonical" href="${call.url}">` }) : undefined });
  assert.ok(duplicate.snapshot.pages.every(page => page.liveCode === 'canonical_mismatch'));
  const lookalike = await collect({ change: call => BLOG_INDEX_MONITOR.paths.includes(call.path) && call.options.method === 'GET' ? html(call.url, { head: '<!-- <meta name="robots" content="noindex"> --><script>const example = \'<link rel="canonical" href="https://private.invalid">\';</script>' }) : undefined });
  assert.equal(summarizeBlogIndexing(lookalike.snapshot).complete, true);
});

test('robots honors Googlebot groups, empty disallow, longest rules, wildcard anchors and allow ties', async () => {
  const blocked = await collect({ robots: 'User-agent: *\nAllow: /\nUser-agent: Googlebot\nDisallow: /blogs/\n' });
  assert.ok(blocked.snapshot.pages.every(page => page.liveCode === 'robots_blocked' && !page.indexed));
  const allowed = await collect({ robots: 'User-agent: Googlebot\nDisallow:\nUser-agent: *\nDisallow: /blogs/\n' });
  assert.equal(summarizeBlogIndexing(allowed.snapshot).complete, true);
  const first = BLOG_INDEX_MONITOR.paths[0];
  const partial = await collect({ robots: `User-agent: *\nDisallow: /blogs/*\nAllow: ${first}$\nDisallow: ${first}$\n` });
  assert.equal(partial.snapshot.pages[0].robotsAllowed, true, 'allow wins equally specific tie');
  assert.equal(partial.snapshot.pages[1].robotsAllowed, false);
});

test('shared robots and sitemap failures do not fabricate healthy public results', async () => {
  const missing = await collect({ sitemap: `<urlset><!-- <loc>${expected(BLOG_INDEX_MONITOR.paths[0])}</loc> --></urlset>` });
  assert.ok(missing.snapshot.pages.every(page => page.liveCode === 'sitemap_missing'));
  const failedRobots = await collect({ robots: '<html>not robots</html>' });
  assert.ok(failedRobots.snapshot.pages.every(page => page.liveCode === 'robots_unavailable'));
  const failedSitemap = await collect({ sitemap: '<html>not XML</html>' });
  assert.ok(failedSitemap.snapshot.pages.every(page => page.liveCode === 'sitemap_unavailable'));
  const oneMissing = await collect({ sitemap: `<urlset>${BLOG_INDEX_MONITOR.paths.slice(1).map(path => `<url><loc>${expected(path)}</loc></url>`).join('')}</urlset>` });
  assert.equal(oneMissing.snapshot.pages[0].liveCode, 'sitemap_missing');
  assert.equal(summarizeBlogIndexing(oneMissing.snapshot).indexed, 9);
});

test('redirects, HTTP errors and invalid HTML remain distinct technical observations', async () => {
  for (const [status, code] of [[301, 'redirect'], [404, 'http_error'], [503, 'http_error']]) {
    const { snapshot, calls } = await collect({ change: call => BLOG_INDEX_MONITOR.paths.includes(call.path) && call.options.method === 'GET' ? new Response('private error', { status, headers: { Location: 'https://private.invalid' } }) : undefined });
    assert.ok(snapshot.pages.every(page => page.httpStatus === status && page.liveCode === code && !page.indexed));
    assert.equal(calls.length, 22, 'no follow-up to arbitrary redirect target');
    assert.doesNotMatch(JSON.stringify(snapshot), /private error|private\.invalid/);
  }
  const invalid = await collect({ change: call => BLOG_INDEX_MONITOR.paths.includes(call.path) && call.options.method === 'GET' ? new Response('<body>missing head</body>') : undefined });
  assert.ok(invalid.snapshot.pages.every(page => page.httpStatus === 200 && page.liveCode === 'invalid_html'));
});

test('declared and streamed oversized provider responses are bounded and never retained', async () => {
  for (const declared of [true, false]) {
    const { snapshot } = await collect({ change: call => call.url === INSPECT ? new Response('x'.repeat(65537), { headers: declared ? { 'Content-Length': '65537' } : {} }) : undefined });
    assert.ok(snapshot.pages.every(page => page.inspectionCode === 'response_limit' && !page.indexed));
    assert.ok(Buffer.byteLength(JSON.stringify(snapshot)) < 32768);
  }
  const publicLimit = await collect({ change: call => BLOG_INDEX_MONITOR.paths.includes(call.path) && call.options.method === 'GET' ? new Response('private', { headers: { 'Content-Length': '1048577' } }) : undefined });
  assert.ok(publicLimit.snapshot.pages.every(page => page.liveCode === 'response_limit'));
});

test('one overall deadline bounds the batch and keeps remaining pages explicitly unavailable', async context => {
  context.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: Date.parse(NOW) });
  const started = Date.now();
  const { fetchFn, calls, maxActive } = fixture({ delay: 1000 });
  let settled = false;
  const pending = collectBlogIndexing({ accessToken: 'synthetic-private-token', fetchFn, now: NOW, deadlineMs: 15 })
    .then(snapshot => { settled = true; return snapshot; });
  assert.equal(calls.length, 3, 'three requests enter the initial concurrency window');
  context.mock.timers.tick(14);
  await Promise.resolve();
  assert.equal(settled, false, 'the batch is still waiting before its overall deadline');
  assert.ok(calls.every(call => !call.options.signal.aborted));
  context.mock.timers.tick(1);
  const snapshot = await pending;
  assert.equal(Date.now() - started, 15, 'the batch finishes at the overall deadline without sequential request timeouts');
  assert.equal(calls.length, 3, 'no queued request starts after the overall deadline');
  assert.equal(maxActive(), 3);
  assert.ok(calls.every(call => call.options.signal.aborted), 'all in-flight provider reads are cancelled');
  assert.ok(snapshot.pages.every(page => page.inspectionCode === 'deadline_exceeded' && page.liveCode === 'deadline_exceeded'));
  assert.equal(summarizeBlogIndexing(snapshot).complete, false);
  context.mock.timers.tick(1000);
  await Promise.resolve();
  assert.equal(calls.length, 3, 'late provider timers cannot restart the completed batch');
});

test('per-request timeouts are fixed safe codes while the whole cohort remains bounded', async () => {
  const { snapshot, calls } = await collect({ delay: 1000 }, { requestTimeoutMs: 2, deadlineMs: 100 });
  assert.ok(calls.length <= 22);
  assert.ok(snapshot.pages.every(page => page.inspectionCode === 'deadline_exceeded' && page.liveCode === 'deadline_exceeded'));
  assert.doesNotMatch(JSON.stringify(snapshot), /private aborted/);
});

test('invalid snapshots fail closed, including wrong paths and inconsistent completion flags', async () => {
  const { snapshot } = await collect();
  for (const invalid of [null, {}, { ...snapshot, pages: snapshot.pages.slice(1) }, { ...snapshot, privateIdentity: 'child@example.invalid' },
    { ...snapshot, pages: snapshot.pages.map((page, index) => index ? page : { ...page, path: '/admin/' }) },
    { ...snapshot, pages: snapshot.pages.map((page, index) => index ? page : { ...page, verdict: 'NEUTRAL' }) }]) {
    assert.deepEqual(summarizeBlogIndexing(invalid), { total: 10, inspected: 0, indexed: 0, unavailable: 10, discovered: 0, unknown: 0, liveIssues: 10, complete: false });
    const report = buildBlogIndexReport(invalid, { kind: 'complete', reportDate: '2026-12-26' });
    assert.match(report.text, /No valid collection snapshot/);
    assert.doesNotMatch(report.text, /All ten URLs currently meet|child@|\/admin\//);
  }
});

test('weekly reports retain observed dates, partial first period and finite compact history', async () => {
  const { snapshot } = await collect();
  const history = [
    { date: '2026-12-24', checkedAt: '2026-12-24T03:30:00.000Z', total: 10, inspected: 10, indexed: 2, unavailable: 0, discovered: 7, unknown: 1, liveIssues: 0, complete: false },
    { date: '2026-12-25', checkedAt: '2026-12-25T03:30:00.000Z', total: 10, inspected: 0, indexed: 0, unavailable: 10, discovered: 0, unknown: 0, liveIssues: 2, complete: false },
    { date: 'private@example.invalid', secret: 'raw provider message' },
  ];
  const report = buildBlogIndexReport(snapshot, { kind: 'weekly', reportDate: '2026-12-26', history });
  assert.deepEqual(Object.keys(report), ['subject', 'text', 'html']);
  assert.match(report.text, /2026-12-23–2026-12-26 \(partial first week\)/);
  assert.match(report.text, /Observed at 2026-12-26T03:30:00.000Z/);
  assert.match(report.text, /2026-12-24 .*2\/10 verified indexed/);
  assert.match(report.text, /2026-12-25 .*10\/10 Google observations unavailable/);
  assert.doesNotMatch(JSON.stringify(report), /private@|raw provider message/);
  assert.ok(report.subject.length <= 240 && report.text.length <= 24000 && report.html.length <= 48000 && Buffer.byteLength(JSON.stringify(report)) <= 65536);
  for (const path of BLOG_INDEX_MONITOR.paths) assert.ok(report.text.includes(expected(path)));
});

test('report history uses IST calendar dates across the UTC midnight boundary', async () => {
  const { snapshot } = await collect({}, { now: '2026-12-31T18:45:00.000Z' });
  const history = [{ date: '2026-12-31', checkedAt: '2026-12-31T03:30:00.000Z', total: 10, inspected: 10, indexed: 2, unavailable: 0, discovered: 8, unknown: 0, liveIssues: 0, complete: false }];
  const report = buildBlogIndexReport(snapshot, { reportDate: '2027-01-02', history });
  assert.match(report.text, /2026-12-31 .*2\/10 verified indexed/);
});

test('completion and empty reports distinguish point-in-time evidence from requests and business outcomes', async () => {
  const { snapshot } = await collect();
  const complete = buildBlogIndexReport(snapshot, { kind: 'complete', reportDate: '2026-12-26' });
  assert.match(complete.subject, /^LetsAimIt blog indexing complete/);
  assert.match(complete.text, /All ten URLs currently meet/);
  assert.match(complete.text, /point-in-time observation/);
  assert.match(complete.text, /not a Google live indexability test/);
  assert.match(complete.text, /sends no indexing notifications/);
  assert.match(complete.text, /do not establish rankings, traffic uplift, answered calls, saved enquiries or paying customers/);
  const empty = buildBlogIndexReport(null, { kind: 'weekly', reportDate: '2026-12-26' });
  assert.match(empty.text, /not evidence that ten pages failed indexing/);
  assert.match(empty.text, /missing history is not a zero result/);
  assert.doesNotMatch(empty.text, /All ten URLs currently meet/);
  assert.throws(() => buildBlogIndexReport(snapshot, { kind: 'final', reportDate: '2026-12-26' }), /invalid_blog_monitor_report/);
  assert.throws(() => buildBlogIndexReport(snapshot, { reportDate: '2026-02-31' }), /invalid_blog_monitor_report/);
  await assert.rejects(() => collectBlogIndexing({ now: 'not a timestamp' }), /invalid_blog_monitor_time/);
});
