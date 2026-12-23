// Fixed production cohort only. No browser execution, measurement events,
// indexing notifications, customer identities or raw provider content.
export const BLOG_INDEX_MONITOR = Object.freeze({
  origin: 'https://letsaimit.com', site: 'sc-domain:letsaimit.com',
  start: '2026-12-23', timezone: 'Asia/Kolkata', firstWeeklyDate: '2026-12-26',
  paths: Object.freeze([
    '/blogs/balance-coordination-games-kids/',
    '/blogs/running-stopping-games-for-kids/',
    '/blogs/outdoor-fitness-games-kids-little-equipment/',
    '/blogs/movement-games-siblings-different-ages/',
    '/blogs/football-games-five-year-olds-at-home/',
    '/blogs/catching-throwing-games-for-kids/',
    '/blogs/watching-kids-sports-trial-parent-checklist/',
    '/blogs/asking-coach-one-practice-goal/',
    '/blogs/football-turn-taking-games-five-year-olds/',
    '/blogs/checking-kids-football-coach-certificates/',
  ]),
});

const INSPECT_URL = 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect';
const INSPECTION_CODES = new Set(['ok', 'google_auth_unavailable', 'provider_unauthorized', 'provider_forbidden', 'provider_throttled', 'request_failed', 'provider_unavailable', 'invalid_response', 'response_limit', 'deadline_exceeded']);
const LIVE_CODES = new Set(['ok', 'http_unavailable', 'http_error', 'redirect', 'canonical_mismatch', 'noindex', 'robots_unavailable', 'robots_blocked', 'sitemap_unavailable', 'sitemap_missing', 'invalid_html', 'response_limit', 'deadline_exceeded']);
const VERDICTS = new Set(['PASS', 'NEUTRAL', 'FAIL', 'VERDICT_UNSPECIFIED', 'UNAVAILABLE']);
const COVERAGE = new Set(['indexed', 'discovered', 'crawled', 'unknown', 'blocked_robots', 'blocked_noindex', 'not_found', 'redirect', 'alternate_canonical', 'server_error', 'other', 'unavailable']);
const CANONICALS = new Set(['expected', 'different', 'missing']);
const PAGE_KEYS = ['path', 'inspectionCode', 'verdict', 'coverage', 'googleCanonical', 'userCanonical', 'lastCrawlTime', 'liveCode', 'httpStatus', 'canonicalMatches', 'indexingAllowed', 'robotsAllowed', 'sitemapContains', 'indexed'];
const SUMMARY_KEYS = ['total', 'inspected', 'indexed', 'unavailable', 'discovered', 'unknown', 'liveIssues', 'complete'];
const SNAPSHOT_KEYS = ['version', 'checkedAt', 'retryAfterAt', 'pages'];
const DAY = 86400000;
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const exactKeys = (value, keys) => isObject(value) && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
const htmlEscape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

class CheckError extends Error {
  constructor(code) { super(code); this.code = code; }
}
const fail = code => { throw new CheckError(code); };
function instant(value) {
  const result = new Date(value === Date ? Date.now() : typeof value === 'function' ? value() : value);
  if (!Number.isFinite(result.getTime())) throw new TypeError('invalid_blog_monitor_time');
  return result;
}
function iso(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,9})?Z$/.test(value)) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value.slice(0, 10);
}
function date(value) {
  return typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value)
    && Number.isFinite(Date.parse(value + 'T00:00:00Z'))
    && new Date(value + 'T00:00:00Z').toISOString().slice(0, 10) === value;
}
function reportingDay(value) {
  const parts = new Intl.DateTimeFormat('en', { timeZone: BLOG_INDEX_MONITOR.timezone,
    year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(value));
  return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type).value).join('-');
}
function indexed(page) {
  return page.inspectionCode === 'ok' && page.verdict === 'PASS'
    && page.googleCanonical === 'expected' && page.userCanonical === 'expected'
    && page.liveCode === 'ok' && page.httpStatus === 200 && page.canonicalMatches
    && page.indexingAllowed && page.robotsAllowed && page.sitemapContains;
}
function emptyPage(path, inspectionCode = 'request_failed', liveCode = 'http_unavailable') {
  return { path, inspectionCode, verdict: 'UNAVAILABLE', coverage: 'unavailable',
    googleCanonical: 'missing', userCanonical: 'missing', lastCrawlTime: null,
    liveCode, httpStatus: 0, canonicalMatches: false, indexingAllowed: false,
    robotsAllowed: false, sitemapContains: false, indexed: false };
}
function validSnapshot(snapshot) {
  if (!exactKeys(snapshot, SNAPSHOT_KEYS) || snapshot.version !== 1 || !iso(snapshot.checkedAt)
    || !Array.isArray(snapshot.pages) || snapshot.pages.length !== 10
    || snapshot.retryAfterAt !== null && (!iso(snapshot.retryAfterAt)
      || Date.parse(snapshot.retryAfterAt) < Date.parse(snapshot.checkedAt)
      || Date.parse(snapshot.retryAfterAt) > Date.parse(snapshot.checkedAt) + DAY)) return false;
  return snapshot.pages.every((page, index) => exactKeys(page, PAGE_KEYS)
    && page.path === BLOG_INDEX_MONITOR.paths[index] && INSPECTION_CODES.has(page.inspectionCode)
    && VERDICTS.has(page.verdict) && COVERAGE.has(page.coverage)
    && CANONICALS.has(page.googleCanonical) && CANONICALS.has(page.userCanonical)
    && (page.lastCrawlTime === null || iso(page.lastCrawlTime) && Date.parse(page.lastCrawlTime) <= Date.parse(snapshot.checkedAt) + 300000)
    && LIVE_CODES.has(page.liveCode) && Number.isInteger(page.httpStatus) && page.httpStatus >= 0 && page.httpStatus <= 599
    && ['canonicalMatches', 'indexingAllowed', 'robotsAllowed', 'sitemapContains', 'indexed'].every(key => typeof page[key] === 'boolean')
    && page.indexed === indexed(page)
    && (page.inspectionCode === 'ok' ? page.verdict !== 'UNAVAILABLE' && page.coverage !== 'unavailable'
      : page.verdict === 'UNAVAILABLE' && page.coverage === 'unavailable' && page.googleCanonical === 'missing' && page.userCanonical === 'missing' && page.lastCrawlTime === null));
}

async function boundedText(response, maxBytes, invalidCode) {
  const declared = response.headers?.get?.('content-length');
  if (declared !== null && declared !== undefined && (!/^\d+$/.test(declared) || Number(declared) > maxBytes)) fail('response_limit');
  const reader = response.body?.getReader?.();
  if (!reader) fail(invalidCode);
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0, value = '';
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      if (!(part.value instanceof Uint8Array) || (size += part.value.byteLength) > maxBytes) {
        await reader.cancel(); fail('response_limit');
      }
      value += decoder.decode(part.value, { stream: true });
    }
    return value + decoder.decode();
  } catch (error) { if (error instanceof CheckError) throw error; fail(invalidCode); }
  finally { reader.releaseLock(); }
}

function decode(value) {
  return value.replace(/&(?:amp|quot|apos|lt|gt|#\d+|#x[\da-f]+);/gi, match => {
    const named = { '&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>' };
    if (named[match.toLowerCase()]) return named[match.toLowerCase()];
    const number = match[2].toLowerCase() === 'x' ? parseInt(match.slice(3, -1), 16) : Number(match.slice(2, -1));
    return number > 0 && number <= 0x10ffff && !(number >= 0xd800 && number <= 0xdfff) ? String.fromCodePoint(number) : '\ufffd';
  });
}
function attributes(source) {
  const result = {};
  for (const match of source.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    const key = match[1].toLowerCase();
    // Conflicting duplicate attributes are not a confirmed crawler contract.
    if (Object.hasOwn(result, key)) fail('invalid_html');
    result[key] = decode(match[2] ?? match[3] ?? match[4] ?? '');
  }
  return result;
}
const hasNoindex = value => /(?:^|[\s,;])(?:noindex|none)(?:$|[\s,;])/i.test(value);
function headerAllowsIndexing(header) {
  let agent = '*';
  const directives = new Set(['unavailable_after', 'max-snippet', 'max-image-preview', 'max-video-preview']);
  for (let token of String(header || '').split(',')) {
    token = token.trim();
    const prefix = /^([a-z*][a-z\d_*-]*)\s*:\s*(.*)$/i.exec(token);
    if (prefix && !directives.has(prefix[1].toLowerCase())) { agent = prefix[1].toLowerCase(); token = prefix[2]; }
    if ((agent === '*' || agent === 'googlebot') && hasNoindex(token)) return false;
  }
  return true;
}
function publicHtml(text, expected, headers) {
  const head = /<head(?:\s[^>]*)?>([\s\S]*?)<\/head\s*>/i.exec(text);
  if (!head || !/<html(?:\s|>)/i.test(text)) fail('invalid_html');
  const content = head[1].replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  const canonicals = []; let indexingAllowed = headerAllowsIndexing(headers.get('x-robots-tag'));
  for (const match of content.matchAll(/<(link|meta)\b([^>]*)>/gi)) {
    const attrs = attributes(match[2]);
    if (match[1].toLowerCase() === 'link' && (attrs.rel || '').toLowerCase().split(/\s+/).includes('canonical')) canonicals.push(attrs.href);
    if (match[1].toLowerCase() === 'meta' && ['robots', 'googlebot'].includes((attrs.name || '').toLowerCase()) && hasNoindex(attrs.content || '')) indexingAllowed = false;
  }
  return { canonicalMatches: canonicals.length === 1 && canonicals[0] === expected, indexingAllowed };
}
function robotsAllows(text, path) {
  if (/<(?:!doctype|html)\b/i.test(text) || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)) return null;
  const groups = []; let group = null;
  for (const line of text.replace(/^\ufeff/, '').split(/\r?\n/)) {
    const match = line.replace(/#.*$/, '').trim().match(/^(user-agent|allow|disallow)\s*:\s*(.*)$/i);
    if (!match) continue;
    const name = match[1].toLowerCase(), value = match[2].trim();
    if (name === 'user-agent') {
      if (!group || group.ruleSeen) { group = { agents: [], rules: [], ruleSeen: false }; groups.push(group); }
      group.agents.push(value.toLowerCase());
    } else if (group) {
      group.ruleSeen = true;
      if (value) group.rules.push({ path: value, allow: name === 'allow' });
    }
  }
  const specific = groups.filter(value => value.agents.includes('googlebot'));
  const chosen = specific.length ? specific : groups.filter(value => value.agents.includes('*'));
  let best = null;
  for (const rule of chosen.flatMap(value => value.rules)) {
    const end = rule.path.endsWith('$'), value = end ? rule.path.slice(0, -1) : rule.path;
    const pattern = value.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
    if (!new RegExp('^' + pattern + (end ? '$' : '')).test(path)) continue;
    const length = value.replaceAll('*', '').length;
    if (!best || length > best.length || length === best.length && rule.allow) best = { length, allow: rule.allow };
  }
  return best?.allow !== false;
}
function sitemapUrls(text) {
  const clean = text.replace(/<!--[\s\S]*?-->/g, '');
  if (!/<urlset(?:\s|>)/i.test(clean) || !/<\/urlset\s*>/i.test(clean)) return null;
  return new Set([...clean.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map(match => decode(match[1])));
}
function canonical(value, expected) {
  if (value === undefined || value === null || value === '') return 'missing';
  if (typeof value !== 'string' || value.length > 4096 || /[\u0000-\u0020\u007f]/.test(value)) fail('invalid_response');
  try { if (!['http:', 'https:'].includes(new URL(value).protocol)) fail('invalid_response'); }
  catch { fail('invalid_response'); }
  return value === expected ? 'expected' : 'different';
}
function coverage(value, verdict) {
  if (typeof value !== 'string' || !value || value.length > 2048) fail('invalid_response');
  if (/discovered.*not indexed/i.test(value)) return 'discovered';
  if (/crawled.*not indexed/i.test(value)) return 'crawled';
  if (/unknown to google/i.test(value)) return 'unknown';
  if (/blocked.*robots/i.test(value)) return 'blocked_robots';
  if (/(?:blocked|excluded).*noindex/i.test(value)) return 'blocked_noindex';
  if (/not found|soft 404/i.test(value)) return 'not_found';
  if (/redirect/i.test(value)) return 'redirect';
  if (/(?:alternate|duplicate).*canonical|google chose different canonical/i.test(value)) return 'alternate_canonical';
  if (/server error|\b5\d\d\b/i.test(value)) return 'server_error';
  if (verdict === 'PASS' && /^(?:submitted and indexed|indexed, not submitted in sitemap|page is indexed|indexed)$/i.test(value)) return 'indexed';
  return 'other';
}
function inspection(payload, expected, checkedAt) {
  const result = payload?.inspectionResult?.indexStatusResult;
  if (!isObject(payload) || !isObject(result) || !VERDICTS.has(result.verdict) || result.verdict === 'UNAVAILABLE') fail('invalid_response');
  let lastCrawlTime = null;
  if (result.lastCrawlTime !== undefined && result.lastCrawlTime !== null) {
    if (!iso(result.lastCrawlTime) || Date.parse(result.lastCrawlTime) > Date.parse(checkedAt) + 300000) fail('invalid_response');
    lastCrawlTime = new Date(result.lastCrawlTime).toISOString();
  }
  return { inspectionCode: 'ok', verdict: result.verdict, coverage: coverage(result.coverageState, result.verdict),
    googleCanonical: canonical(result.googleCanonical, expected), userCanonical: canonical(result.userCanonical, expected), lastCrawlTime };
}
function retryTime(value, checkedAt) {
  if (typeof value !== 'string' || value.length > 128) return null;
  const now = Date.parse(checkedAt);
  const requested = /^\d{1,10}$/.test(value.trim()) ? now + Number(value.trim()) * 1000 : Date.parse(value);
  if (!Number.isFinite(requested)) return null;
  return new Date(now + Math.max(60000, Math.min(DAY, requested - now))).toISOString();
}

/** Native indexed-version reads plus independent public HTTP health, max 22 calls. */
export async function collectBlogIndexing({ accessToken, authError = '', fetchFn = fetch, now = Date,
  deadlineMs = 45000, requestTimeoutMs = 8000 } = {}) {
  const checkedAt = instant(now).toISOString();
  const budget = Number.isFinite(deadlineMs) ? Math.max(1, Math.min(45000, deadlineMs)) : 45000;
  const requestBudget = Number.isFinite(requestTimeoutMs) ? Math.max(1, Math.min(8000, requestTimeoutMs)) : 8000;
  const controller = new AbortController(), started = Date.now();
  const overallTimer = setTimeout(() => controller.abort(), budget);
  const canInspect = authError === '' && typeof accessToken === 'string' && accessToken.length > 0 && accessToken.length <= 8192 && !/\s/.test(accessToken);
  const pages = BLOG_INDEX_MONITOR.paths.map(path => emptyPage(path, canInspect ? 'deadline_exceeded' : 'google_auth_unavailable', 'deadline_exceeded'));
  let retryAfterAt = null, robots = null, sitemap = null, googleThrottled = false;
  const live = new Map();
  async function request(url, options, maxBytes, isInspection) {
    if (controller.signal.aborted || Date.now() - started >= budget) fail('deadline_exceeded');
    const local = new AbortController();
    const abort = () => local.abort();
    controller.signal.addEventListener('abort', abort, { once: true });
    const timeout = Math.min(requestBudget, Math.max(1, budget - (Date.now() - started)));
    let timedOut = false, timer;
    const stopped = new Promise((_, reject) => { timer = setTimeout(() => { timedOut = true; local.abort(); reject(new CheckError('deadline_exceeded')); }, timeout); });
    const operation = (async () => {
      const response = await fetchFn(url, { ...options, signal: local.signal, cache: 'no-store' });
      if (!Number.isInteger(response?.status) || response.status < 100 || response.status > 599) fail(isInspection ? 'invalid_response' : 'http_unavailable');
      if (isInspection && response.status !== 200) {
        if (response.status === 429) {
          googleThrottled = true;
          const retry = retryTime(response.headers?.get?.('retry-after'), checkedAt)
            || new Date(Date.parse(checkedAt) + 60000).toISOString();
          if (retry && (!retryAfterAt || retry > retryAfterAt)) retryAfterAt = retry;
        }
        fail(response.status === 401 ? 'provider_unauthorized' : response.status === 403 ? 'provider_forbidden'
          : response.status === 429 ? 'provider_throttled' : response.status >= 500 ? 'provider_unavailable' : 'request_failed');
      }
      if (!isInspection && response.status !== 200) return { status: response.status, code: response.status >= 300 && response.status < 400 ? 'redirect' : 'http_error', headers: response.headers, text: '' };
      const text = await boundedText(response, maxBytes, isInspection ? 'invalid_response' : 'invalid_html');
      return { status: response.status, headers: response.headers, text, code: 'ok' };
    })();
    try { return await Promise.race([operation, stopped]); }
    catch (error) {
      if (controller.signal.aborted || timedOut || local.signal.aborted) fail('deadline_exceeded');
      if (error instanceof CheckError) throw error;
      fail(isInspection ? 'request_failed' : 'http_unavailable');
    } finally { clearTimeout(timer); controller.signal.removeEventListener('abort', abort); }
  }
  const get = path => request(BLOG_INDEX_MONITOR.origin + path, { method: 'GET', redirect: 'manual', headers: { Accept: path === '/sitemap.xml' ? 'application/xml' : path === '/robots.txt' ? 'text/plain' : 'text/html' } }, path === '/robots.txt' ? 65536 : path === '/sitemap.xml' ? 524288 : 1048576, false);
  const tasks = [
    async () => { try { const result = await get('/robots.txt'); if (result.code === 'ok' && robotsAllows(result.text, '/') !== null) robots = result.text; } catch { /* unavailable is represented per page */ } },
    async () => { try { const result = await get('/sitemap.xml'); if (result.code === 'ok') sitemap = sitemapUrls(result.text); } catch { /* unavailable is represented per page */ } },
    ...BLOG_INDEX_MONITOR.paths.flatMap((path, index) => [
      async () => {
        let httpStatus = 0;
        try {
          const result = await get(path);
          httpStatus = result.status;
          live.set(path, { httpStatus: result.status, code: result.code,
            ...(result.code === 'ok' ? publicHtml(result.text, BLOG_INDEX_MONITOR.origin + path, result.headers) : {}) });
        } catch (error) { live.set(path, { httpStatus, code: error instanceof CheckError && LIVE_CODES.has(error.code) ? error.code : 'http_unavailable' }); }
      },
      ...(canInspect ? [async () => {
        // Existing in-flight reads may finish, but a quota response prevents any
        // further Google requests in this batch. Public HTTP checks still run.
        if (googleThrottled) { pages[index].inspectionCode = 'provider_throttled'; return; }
        try {
          const response = await request(INSPECT_URL, { method: 'POST', redirect: 'error', headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ inspectionUrl: BLOG_INDEX_MONITOR.origin + path, siteUrl: BLOG_INDEX_MONITOR.site, languageCode: 'en-US' }) }, 65536, true);
          let payload; try { payload = JSON.parse(response.text); } catch { fail('invalid_response'); }
          Object.assign(pages[index], inspection(payload, BLOG_INDEX_MONITOR.origin + path, checkedAt));
        } catch (error) { pages[index].inspectionCode = error instanceof CheckError && INSPECTION_CODES.has(error.code) ? error.code : 'request_failed'; }
      }] : []),
    ]),
  ];
  let next = 0;
  const consume = async () => { while (next < tasks.length) { const task = tasks[next++]; await task(); } };
  try { await Promise.all([consume(), consume(), consume()]); }
  finally { clearTimeout(overallTimer); controller.abort(); }
  for (const page of pages) {
    const checked = live.get(page.path) || { httpStatus: 0, code: 'deadline_exceeded' };
    page.httpStatus = checked.httpStatus;
    page.canonicalMatches = checked.canonicalMatches === true;
    page.indexingAllowed = checked.indexingAllowed === true;
    page.robotsAllowed = robots !== null && robotsAllows(robots, page.path) === true;
    page.sitemapContains = sitemap !== null && sitemap.has(BLOG_INDEX_MONITOR.origin + page.path);
    page.liveCode = checked.code !== 'ok' ? checked.code : !page.canonicalMatches ? 'canonical_mismatch'
      : !page.indexingAllowed ? 'noindex' : robots === null ? 'robots_unavailable' : !page.robotsAllowed ? 'robots_blocked'
      : sitemap === null ? 'sitemap_unavailable' : !page.sitemapContains ? 'sitemap_missing' : 'ok';
    page.indexed = indexed(page);
  }
  const result = { version: 1, checkedAt, retryAfterAt, pages };
  if (!validSnapshot(result) || new TextEncoder().encode(JSON.stringify(result)).byteLength > 32768) throw new Error('invalid_blog_monitor_snapshot');
  return result;
}

/** Unavailable observations are not counted as confirmed non-indexed URLs. */
export function summarizeBlogIndexing(snapshot) {
  if (!validSnapshot(snapshot)) return { total: 10, inspected: 0, indexed: 0, unavailable: 10, discovered: 0, unknown: 0, liveIssues: 10, complete: false };
  const observed = snapshot.pages.filter(page => page.inspectionCode === 'ok');
  const verified = snapshot.pages.filter(page => page.indexed).length;
  return { total: 10, inspected: observed.length, indexed: verified, unavailable: 10 - observed.length,
    discovered: observed.filter(page => page.coverage === 'discovered').length,
    unknown: observed.filter(page => page.coverage === 'unknown').length,
    liveIssues: snapshot.pages.filter(page => page.liveCode !== 'ok').length, complete: verified === 10 };
}
function historyRows(history, through) {
  if (!Array.isArray(history)) return [];
  const seen = new Set();
  return history.slice(-7).filter(row => {
    if (!exactKeys(row, ['date', 'checkedAt', ...SUMMARY_KEYS]) || !date(row.date) || row.date > through
      || !iso(row.checkedAt) || row.total !== 10 || typeof row.complete !== 'boolean'
      || SUMMARY_KEYS.filter(key => !['total', 'complete'].includes(key)).some(key => !Number.isInteger(row[key]) || row[key] < 0 || row[key] > 10)
      || row.inspected + row.unavailable !== 10 || row.indexed > row.inspected || row.discovered + row.unknown > row.inspected
      || row.indexed + row.liveIssues > 10
      || row.complete !== (row.indexed === 10) || seen.has(row.date)) return false;
    seen.add(row.date); return true;
  }).sort((a, b) => a.date.localeCompare(b.date));
}

/** Deterministic private operational report; never interpolates raw provider text. */
export function buildBlogIndexReport(snapshot, { kind = 'weekly', reportDate, history = [] } = {}) {
  if (!['weekly', 'complete'].includes(kind) || !date(reportDate)) throw new TypeError('invalid_blog_monitor_report');
  const valid = validSnapshot(snapshot), summary = summarizeBlogIndexing(snapshot);
  const subject = `LetsAimIt blog indexing ${kind === 'complete' && summary.complete ? 'complete' : kind === 'complete' ? 'status unavailable' : 'weekly report'} — ${reportDate}`;
  const pages = valid ? snapshot.pages : BLOG_INDEX_MONITOR.paths.map(path => emptyPage(path));
  const lines = [subject,
    'Fixed cohort: ten production parent guides published 23 December 2026.',
    valid ? `Observed at ${snapshot.checkedAt}.` : 'No valid collection snapshot is available. Google status and public health are unavailable; this is not evidence that ten pages failed indexing.',
    `Currently verified indexed: ${summary.indexed}/10. Successful Google observations: ${summary.inspected}/10; unavailable: ${summary.unavailable}/10. Observed discovered, not indexed: ${summary.discovered}; unknown to Google: ${summary.unknown}. Public checks with an issue or unavailable result: ${summary.liveIssues}/10.`,
  ];
  if (kind === 'weekly') {
    const start = new Date(Date.parse(reportDate + 'T00:00:00Z') - 6 * DAY).toISOString().slice(0, 10);
    lines.push(`Scheduled weekly period: ${start < BLOG_INDEX_MONITOR.start ? BLOG_INDEX_MONITOR.start : start}–${reportDate}${reportDate === BLOG_INDEX_MONITOR.firstWeeklyDate ? ' (partial first week)' : ''}. Status is from the timestamp above, which may be later than the scheduled report date after recovery; no earlier daily observation is invented.`);
  }
  for (const page of pages) {
    const google = page.inspectionCode === 'ok'
      ? `verdict ${page.verdict}, ${page.coverage}; Google canonical ${page.googleCanonical}, declared canonical ${page.userCanonical}`
      : `unavailable (${page.inspectionCode})`;
    lines.push(`${BLOG_INDEX_MONITOR.origin + page.path}\nGoogle indexed-version: ${google}. Public HTTP: ${page.httpStatus || 'unavailable'}, ${page.liveCode}; canonical ${page.canonicalMatches ? 'matches' : 'unconfirmed'}, indexing ${page.indexingAllowed ? 'allowed' : 'blocked or unconfirmed'}, robots ${page.robotsAllowed ? 'allowed' : 'blocked or unconfirmed'}, sitemap ${page.sitemapContains ? 'contains URL' : 'missing or unconfirmed'}. Last Google crawl: ${page.lastCrawlTime || 'not reported'} (diagnostic only).`);
  }
  const rows = historyRows(history, valid ? reportingDay(snapshot.checkedAt) : reportDate);
  if (rows.length) lines.push('Prior daily observations:\n' + rows.map(row => `${row.date} (checked ${row.checkedAt}): ${row.indexed}/10 verified indexed; ${row.unavailable}/10 Google observations unavailable; ${row.liveIssues}/10 public checks with issues or unavailable results.`).join('\n'));
  else lines.push('No usable prior daily observations are included; missing history is not a zero result.');
  if (valid && snapshot.retryAfterAt) lines.push(`Provider retry guidance: do not retry before ${snapshot.retryAfterAt}; cloud recovery remains bounded.`);
  if (summary.complete) lines.push('All ten URLs currently meet the completion checks: a successful Google indexed-version PASS, both exact expected canonicals and healthy current public HTTP/canonical/indexing/robots/sitemap checks. This is a point-in-time observation, not a guarantee of permanent indexing.');
  else lines.push('Pending Google discovery/crawling is separate from technical or unavailable checks. Continue the daily cloud checks. For technical issues, review the fixed production URL, canonical, noindex headers, robots and sitemap, then verify an actual fix through the existing release flow. For unavailable provider access, restore only the existing approved reporting connection.');
  lines.push('URL Inspection reports the version known to Google; it is not a Google live indexability test. Public HTTP checks are separate and execute no JavaScript. This monitor sends no indexing notifications and makes no site or Google-permission changes.',
    'No visitor identities, search queries, form data or browser cookies are collected. Indexing and contact-link taps do not establish rankings, traffic uplift, answered calls, saved enquiries or paying customers.');
  return { subject, text: lines.join('\n\n'), html: lines.map(line => `<p>${htmlEscape(line).replaceAll('\n', '<br>')}</p>`).join('') };
}
