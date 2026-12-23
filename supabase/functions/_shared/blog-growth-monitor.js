import { BLOG_INDEX_MONITOR } from './blog-index-monitor.js';

// Native aggregate retrieval only. No browser events, identities or query text.
export const BLOG_GROWTH_MONITOR = Object.freeze({ origin: BLOG_INDEX_MONITOR.origin,
  site: BLOG_INDEX_MONITOR.site, propertyId: '570594835', start: BLOG_INDEX_MONITOR.start,
  paths: BLOG_INDEX_MONITOR.paths });
const PATHS = BLOG_GROWTH_MONITOR.paths;
const TITLES = Object.freeze([
  'Balance & Coordination Games for Kids', 'Running & Stopping Games for Kids',
  'Outdoor Fitness Games With Little Equipment', 'Movement Games for Siblings',
  'Football Games for Five-Year-Olds at Home', 'Catching and Throwing Games for Kids',
  'Watching a Kids’ Sports Trial', 'Ask the Coach for One Practice Goal',
  'Football Turn-Taking Games for Five-Year-Olds', 'Check a Football Coach’s Certificates',
]);
const URLS = new Map(PATHS.map(path => [BLOG_GROWTH_MONITOR.origin + path, path]));
const GSC_URL = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(BLOG_GROWTH_MONITOR.site)}/searchAnalytics/query`;
const GA4_URL = `https://analyticsdata.googleapis.com/v1beta/properties/${BLOG_GROWTH_MONITOR.propertyId}:runReport`;
const EVENTS = Object.freeze({ page_view: 'pageViews', enrol_click: 'enrolClicks', call_click: 'callClicks', whatsapp_click: 'whatsappClicks', free_trial_click: 'trialClicks', lead_saved: 'leadSaved' });
const CODES = new Set(['ok', 'not_ready', 'google_auth_unavailable', 'provider_unauthorized', 'provider_forbidden', 'provider_throttled', 'request_failed', 'provider_unavailable', 'invalid_response', 'response_limit', 'result_limit', 'data_loss', 'thresholded', 'sampled', 'deadline_exceeded']);
const DAY = 86400000, MAX_NUMBER = 1e9;
const BUSINESS_COUNTS = ['savedTrialRequests', 'savedEnrolRequests', 'acceptedTrials', 'acceptedEnrolments', 'knownQaExcluded'];
const OPERATION_COUNTS = ['newRequests', 'contactedRequests', 'unassignedRequests', 'pendingReviewRequests', 'olderNewRequests', 'firstPaidEnrolments', 'firstPaidFullyRefundedEnrolments', 'firstPaidPartiallyRefundedEnrolments'];
const GSC_PAGE_KEYS = ['path', 'clicks', 'impressions', 'ctr', 'position'];
const GA_PAGE_KEYS = ['path', ...Object.values(EVENTS)];
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const keys = (value, names) => object(value) && Object.keys(value).length === names.length && names.every(name => Object.hasOwn(value, name));
const integer = value => Number.isSafeInteger(value) && value >= 0 && value <= MAX_NUMBER;
const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
class ProviderError extends Error { constructor(code) { super(code); this.code = code; } }
const fail = code => { throw new ProviderError(code); };
function date(value) {
  return typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value)
    && Number.isFinite(Date.parse(value + 'T00:00:00Z'))
    && new Date(value + 'T00:00:00Z').toISOString().slice(0, 10) === value;
}
function instant(value) {
  const result = new Date(value === Date ? Date.now() : typeof value === 'function' ? value() : value);
  if (!Number.isFinite(result.getTime())) throw new TypeError('invalid_blog_growth_time');
  return result;
}
function iso(value) {
  return typeof value === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value)
    && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
}
function shift(value, count) { return new Date(Date.parse(value + 'T00:00:00Z') + count * DAY).toISOString().slice(0, 10); }
function calendar(value, zone) {
  const parts = new Intl.DateTimeFormat('en', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(value);
  return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type).value).join('-');
}
const maximum = (...values) => values.filter(Boolean).sort().at(-1) ?? null;
const minimum = (...values) => values.filter(Boolean).sort()[0] ?? null;
const numberOfDays = (start, end) => Math.floor((Date.parse(end + 'T00:00:00Z') - Date.parse(start + 'T00:00:00Z')) / DAY) + 1;
function count(value) {
  if (typeof value === 'string' && /^\d{1,10}$/.test(value)) value = Number(value);
  if (!integer(value)) fail('invalid_response');
  return value;
}
function total(values) { const value = values.reduce((a, b) => a + b, 0); if (!integer(value)) fail('result_limit'); return value; }
function zone(value) {
  if (typeof value !== 'string' || value.length > 64) fail('invalid_response');
  try { return new Intl.DateTimeFormat('en', { timeZone: value }).resolvedOptions().timeZone; }
  catch { fail('invalid_response'); }
}
function windows(now) {
  const gscEnd = shift(calendar(now, 'America/Los_Angeles'), -1);
  // As in the existing monitor, UTC day minus four leaves at least 48 hours
  // after the chosen local day everywhere, without another metadata request.
  const ga4End = shift(now.toISOString().slice(0, 10), -4);
  return { gsc: { start: maximum(BLOG_GROWTH_MONITOR.start, shift(gscEnd, -13)), end: gscEnd },
    ga4: { start: maximum(BLOG_GROWTH_MONITOR.start, shift(ga4End, -13)), end: ga4End } };
}
function unavailable(provider, window, code) {
  const common = { status: code === 'not_ready' ? 'not_ready' : 'unavailable', code,
    queryStart: window.start, queryEnd: window.end };
  return provider === 'gsc' ? { ...common, timezone: 'America/Los_Angeles', finalizedThrough: null, current: null, previous: null }
    : { ...common, timezone: null, provisional: true, qaExcluded: true, current: null, previous: null };
}
function periods(rows, queryStart, end, pageFactory, add) {
  const start = maximum(BLOG_GROWTH_MONITOR.start, queryStart, shift(end, -6));
  function period(from, through) {
    const pages = PATHS.map(pageFactory), byPath = new Map(pages.map(page => [page.path, page]));
    for (const row of rows) if (row.date >= from && row.date <= through) add(byPath.get(row.path), row);
    return { start: from, end: through, days: numberOfDays(from, through), pages };
  }
  const current = period(start, end), previousEnd = shift(start, -1), previousStart = shift(previousEnd, -6);
  return { current, previous: previousStart >= queryStart && previousStart >= BLOG_GROWTH_MONITOR.start ? period(previousStart, previousEnd) : null };
}
function gscRows(payload, window, pageDimension) {
  if (!object(payload) || payload.rows !== undefined && !Array.isArray(payload.rows)) fail('invalid_response');
  const rows = payload.rows || [], seen = new Set(), allowed = numberOfDays(window.start, window.end) * (pageDimension ? 10 : 1);
  if (rows.length > allowed || rows.length >= 1000) fail('result_limit');
  return rows.map(row => {
    if (!object(row) || !Array.isArray(row.keys) || row.keys.length !== (pageDimension ? 2 : 1)
      || !date(row.keys[0]) || row.keys[0] < window.start || row.keys[0] > window.end) fail('invalid_response');
    const path = pageDimension ? URLS.get(row.keys[1]) : null;
    if (pageDimension && !path) fail('invalid_response');
    const key = row.keys[0] + '|' + (path || ''); if (seen.has(key)) fail('invalid_response'); seen.add(key);
    const clicks = count(row.clicks), impressions = count(row.impressions);
    if (clicks > impressions || !Number.isFinite(row.position) || row.position < 0 || row.position > MAX_NUMBER) fail('invalid_response');
    return { date: row.keys[0], path, clicks, impressions, position: row.position };
  });
}
function incomplete(payload, window) {
  if (payload.metadata !== undefined && !object(payload.metadata)) fail('invalid_response');
  const value = payload.metadata?.first_incomplete_date;
  if (value === undefined) return null;
  if (!date(value) || value < window.start || value > window.end) fail('invalid_response');
  return value;
}
function gscPeriods(rows, window, through) {
  const result = periods(rows, window.start, through, path => ({ path, clicks: 0, impressions: 0, ctr: null, position: null }), (page, row) => {
    const weighted = (page.position ?? 0) * page.impressions + row.position * row.impressions;
    page.clicks = total([page.clicks, row.clicks]); page.impressions = total([page.impressions, row.impressions]);
    page.position = page.impressions ? weighted / page.impressions : null;
    page.ctr = page.impressions ? page.clicks / page.impressions : null;
  });
  return result;
}
function ga4Rows(payload, window) {
  const dimensions = ['date', 'pagePath', 'eventName'];
  if (!object(payload) || !Array.isArray(payload.dimensionHeaders) || payload.dimensionHeaders.map(v => v?.name).join() !== dimensions.join()
    || !Array.isArray(payload.metricHeaders) || payload.metricHeaders.length !== 1 || payload.metricHeaders[0]?.name !== 'eventCount'
    || payload.rows !== undefined && !Array.isArray(payload.rows)) fail('invalid_response');
  const metadata = payload.metadata;
  if (!object(metadata)) fail('invalid_response');
  if (metadata.dataLossFromOtherRow || metadata.dataTruncationReasons?.length || metadata.schemaRestrictionResponse?.activeMetricRestrictions?.length) fail('data_loss');
  if (metadata.subjectToThresholding) fail('thresholded');
  if (metadata.samplingMetadatas?.length) fail('sampled');
  const timezone = zone(metadata.timeZone), rows = payload.rows || [], rowCount = count(payload.rowCount ?? 0), seen = new Set();
  if (rowCount > numberOfDays(window.start, window.end) * 10 * 6 || rows.length > 1000 || rowCount !== rows.length) fail('result_limit');
  return { timezone, rows: rows.map(row => {
    if (!object(row) || !Array.isArray(row.dimensionValues) || row.dimensionValues.length !== 3
      || !Array.isArray(row.metricValues) || row.metricValues.length !== 1) fail('invalid_response');
    const values = row.dimensionValues.map(v => v?.value), metric = row.metricValues[0]?.value;
    if (!values.every(v => typeof v === 'string' && v.length <= 256)) fail('invalid_response');
    const [rawDate, path, event] = values, day = /^\d{8}$/.test(rawDate) ? `${rawDate.slice(0, 4)}-${rawDate.slice(4, 6)}-${rawDate.slice(6)}` : '';
    if (!date(day) || day < window.start || day > window.end || !PATHS.includes(path) || !Object.hasOwn(EVENTS, event)) fail('invalid_response');
    const key = values.join('|'); if (seen.has(key)) fail('invalid_response'); seen.add(key);
    return { date: day, path, field: EVENTS[event], count: count(metric) };
  }) };
}
function ga4Periods(rows, window) {
  return periods(rows, window.start, window.end, path => ({ path, ...Object.fromEntries(Object.values(EVENTS).map(key => [key, 0])) }),
    (page, row) => { page[row.field] = total([page[row.field], row.count]); });
}
function utcInstant(text) {
  return typeof text === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?(?:Z|\+00:00)$/.test(text)
    && Number.isFinite(Date.parse(text)) && new Date(text).toISOString().slice(0, 10) === text.slice(0, 10) ? new Date(text).toISOString() : null;
}
function operationCountsValid(value, withPath) {
  return keys(value, withPath ? ['path', ...OPERATION_COUNTS] : OPERATION_COUNTS)
    && OPERATION_COUNTS.every(key => integer(value[key]))
    && value.olderNewRequests <= value.newRequests
    && value.unassignedRequests <= value.newRequests + value.contactedRequests
    && value.pendingReviewRequests <= value.newRequests + value.contactedRequests
    && value.firstPaidFullyRefundedEnrolments + value.firstPaidPartiallyRefundedEnrolments <= value.firstPaidEnrolments;
}
function operationsProjection(value, checkedAt) {
  if (!keys(value, ['version', 'checkedAt', 'rows', 'unattributed', 'knownQaExcluded']) || value.version !== 1
    || !Array.isArray(value.rows) || value.rows.length !== 10 || !integer(value.knownQaExcluded)
    || !operationCountsValid(value.unattributed, false)) return null;
  const observed = utcInstant(value.checkedAt);
  if (!observed || Math.abs(Date.parse(observed) - Date.parse(checkedAt)) > 300000
    || !value.rows.every((row, index) => operationCountsValid(row, true) && row.path === PATHS[index])) return null;
  const counts = row => Object.fromEntries(OPERATION_COUNTS.map(key => [key, row[key]]));
  return { version: 1, checkedAt: observed, rows: value.rows.map(row => ({ path: row.path, ...counts(row) })),
    unattributed: counts(value.unattributed), knownQaExcluded: value.knownQaExcluded };
}
function businessProjection(value, checkedAt) {
  const hasOperations = object(value) && Object.hasOwn(value, 'operations');
  if (!keys(value, ['status', 'window', 'rows', 'unattributed', 'knownQaExcluded', ...(hasOperations ? ['operations'] : [])]) || value.status !== 'ok'
    || !keys(value.window, ['begin', 'end']) || !Array.isArray(value.rows) || value.rows.length !== 10
    || !keys(value.unattributed, BUSINESS_COUNTS) || !BUSINESS_COUNTS.every(key => integer(value.unattributed[key])) || !integer(value.knownQaExcluded)) return null;
  const begin = utcInstant(value.window.begin), end = utcInstant(value.window.end);
  if (!begin || !end || begin < '2026-12-22T18:30:00.000Z' || begin >= end
    || Date.parse(end) - Date.parse(begin) > 7 * DAY || Date.parse(end) > Date.parse(checkedAt) + 300000) return null;
  if (!value.rows.every((row, i) => keys(row, ['path', ...BUSINESS_COUNTS]) && row.path === PATHS[i] && BUSINESS_COUNTS.every(key => integer(row[key])))) return null;
  const operations = hasOperations ? operationsProjection(value.operations, checkedAt) : null;
  if (hasOperations && !operations) return null;
  return { status: 'ok', window: { begin, end }, rows: value.rows.map(row => ({ path: row.path, ...Object.fromEntries(BUSINESS_COUNTS.map(key => [key, row[key]])) })),
    unattributed: Object.fromEntries(BUSINESS_COUNTS.map(key => [key, value.unattributed[key]])), knownQaExcluded: value.knownQaExcluded,
    ...(operations ? { operations } : {}) };
}
function retry(value, checkedAt) {
  const now = Date.parse(checkedAt), parsed = typeof value === 'string' && value.length <= 128
    ? /^\d{1,10}$/.test(value.trim()) ? now + Number(value.trim()) * 1000 : Date.parse(value) : NaN;
  return new Date(now + (Number.isFinite(parsed) ? Math.max(60000, Math.min(DAY, parsed - now)) : 60000)).toISOString();
}

/** At most two GSC aggregate reads and one GA4 event aggregate; tokens are injected. */
export async function collectBlogGrowth({ now = Date, fetchFn = fetch, gscAccessToken = '', ga4AccessToken = '',
  gscAuthError = '', ga4AuthError = '', business = null, deadlineMs = 45000, requestTimeoutMs = 8000 } = {}) {
  const when = instant(now), checkedAt = when.toISOString(), window = windows(when), started = Date.now();
  const budget = Number.isFinite(deadlineMs) ? Math.max(1, Math.min(45000, deadlineMs)) : 45000;
  const requestBudget = Number.isFinite(requestTimeoutMs) ? Math.max(1, Math.min(8000, requestTimeoutMs)) : 8000;
  const controller = new AbortController(), overallTimer = setTimeout(() => controller.abort(), budget);
  let retryAfterAt = null; const throttled = new Set();
  const tokenValid = (token, error) => !error && typeof token === 'string' && token.length > 0 && token.length <= 8192 && /^[\x21-\x7e]+$/.test(token);
  async function request(provider, body, token) {
    if (controller.signal.aborted || Date.now() - started >= budget) fail('deadline_exceeded');
    if (throttled.has(provider)) fail('provider_throttled');
    const local = new AbortController(), abort = () => local.abort(); controller.signal.addEventListener('abort', abort, { once: true });
    let timer, timedOut = false;
    const timeout = new Promise((_, reject) => { timer = setTimeout(() => { timedOut = true; local.abort(); reject(new ProviderError('deadline_exceeded')); }, Math.min(requestBudget, Math.max(1, budget - (Date.now() - started)))); });
    const operation = (async () => {
      const response = await fetchFn(provider === 'gsc' ? GSC_URL : GA4_URL, { method: 'POST', redirect: 'error', cache: 'no-store',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: local.signal });
      if (!response.ok) {
        if (response.status === 429) { throttled.add(provider); retryAfterAt = maximum(retryAfterAt, retry(response.headers?.get?.('retry-after'), checkedAt)); }
        fail(response.status === 401 ? 'provider_unauthorized' : response.status === 403 ? 'provider_forbidden' : response.status === 429 ? 'provider_throttled' : response.status >= 500 ? 'provider_unavailable' : 'request_failed');
      }
      const declared = response.headers?.get?.('content-length');
      if (declared && (!/^\d+$/.test(declared) || Number(declared) > 1048576)) fail('response_limit');
      const reader = response.body?.getReader?.(); if (!reader) fail('invalid_response');
      let size = 0, text = ''; const decoder = new TextDecoder('utf-8', { fatal: true });
      try { while (true) { const part = await reader.read(); if (part.done) break; if (!(part.value instanceof Uint8Array) || (size += part.value.byteLength) > 1048576) { await reader.cancel(); fail('response_limit'); } text += decoder.decode(part.value, { stream: true }); } text += decoder.decode(); }
      finally { reader.releaseLock(); }
      try { const value = JSON.parse(text); if (!object(value)) fail('invalid_response'); return value; }
      catch { fail('invalid_response'); }
    })();
    try { return await Promise.race([operation, timeout]); }
    catch (error) {
      if (controller.signal.aborted || timedOut || local.signal.aborted) fail('deadline_exceeded');
      if (error instanceof ProviderError) throw error; fail('request_failed');
    } finally { clearTimeout(timer); controller.signal.removeEventListener('abort', abort); }
  }
  async function gsc() {
    const range = window.gsc;
    if (range.start > range.end) return unavailable('gsc', range, 'not_ready');
    if (!tokenValid(gscAccessToken, gscAuthError)) return unavailable('gsc', range, 'google_auth_unavailable');
    const body = { startDate: range.start, endDate: range.end, type: 'web', dataState: 'all', rowLimit: 1000, startRow: 0 };
    const expression = '^(?:' + [...URLS.keys()].map(value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')$';
    const [pagePayload, freshnessPayload] = await Promise.all([
      request('gsc', { ...body, dimensions: ['date', 'page'], aggregationType: 'byPage', dimensionFilterGroups: [{ groupType: 'and', filters: [{ dimension: 'page', operator: 'includingRegex', expression }] }] }, gscAccessToken),
      request('gsc', { ...body, dimensions: ['date'], aggregationType: 'byProperty' }, gscAccessToken),
    ]);
    const rows = gscRows(pagePayload, range, true), freshness = gscRows(freshnessPayload, range, false);
    const firstIncomplete = minimum(incomplete(pagePayload, range), incomplete(freshnessPayload, range));
    const through = minimum(maximum(...freshness.map(row => row.date)), firstIncomplete ? shift(firstIncomplete, -1) : null, range.end);
    if (!freshness.length || !through || through < range.start) return unavailable('gsc', range, 'not_ready');
    return { status: 'ok', code: 'ok', timezone: 'America/Los_Angeles', queryStart: range.start, queryEnd: range.end,
      finalizedThrough: through, ...gscPeriods(rows, range, through) };
  }
  async function ga4() {
    const range = window.ga4;
    if (range.start > range.end) return unavailable('ga4', range, 'not_ready');
    if (!tokenValid(ga4AccessToken, ga4AuthError)) return unavailable('ga4', range, 'google_auth_unavailable');
    const body = { dateRanges: [{ startDate: range.start, endDate: range.end }], dimensions: ['date', 'pagePath', 'eventName'].map(name => ({ name })), metrics: [{ name: 'eventCount' }],
      dimensionFilter: { andGroup: { expressions: [
        { filter: { fieldName: 'hostName', stringFilter: { matchType: 'EXACT', value: 'letsaimit.com', caseSensitive: true } } },
        { filter: { fieldName: 'pagePath', inListFilter: { values: PATHS, caseSensitive: true } } },
        { filter: { fieldName: 'eventName', inListFilter: { values: Object.keys(EVENTS), caseSensitive: true } } },
        { notExpression: { filter: { fieldName: 'sessionCampaignName', stringFilter: { matchType: 'EXACT', value: 'seo-attribution-check', caseSensitive: true } } } },
      ] } }, orderBys: ['date', 'pagePath', 'eventName'].map(dimensionName => ({ dimension: { dimensionName } })), limit: '1000', offset: '0', keepEmptyRows: false, returnPropertyQuota: false };
    const result = ga4Rows(await request('ga4', body, ga4AccessToken), range);
    return { status: 'ok', code: 'ok', queryStart: range.start, queryEnd: range.end, timezone: result.timezone,
      provisional: true, qaExcluded: true, ...ga4Periods(result.rows, range) };
  }
  const safe = (provider, action) => action().catch(error => unavailable(provider, window[provider], CODES.has(error?.code) ? error.code : 'request_failed'));
  let providers;
  try { providers = await Promise.all([safe('gsc', gsc), safe('ga4', ga4)]); }
  finally { clearTimeout(overallTimer); controller.abort(); }
  const snapshot = { version: 1, checkedAt, retryAfterAt, gsc: providers[0], ga4: providers[1], business: businessProjection(business, checkedAt) };
  if (!validSnapshot(snapshot) || new TextEncoder().encode(JSON.stringify(snapshot)).byteLength > 32768) throw new Error('invalid_blog_growth_snapshot');
  return snapshot;
}

function validPeriod(period, pageKeys, gsc) {
  return keys(period, ['start', 'end', 'days', 'pages']) && date(period.start) && date(period.end) && period.start >= BLOG_GROWTH_MONITOR.start
    && Number.isInteger(period.days) && period.days >= 1 && period.days <= 7 && numberOfDays(period.start, period.end) === period.days
    && Array.isArray(period.pages) && period.pages.length === 10 && period.pages.every((page, index) => keys(page, pageKeys) && page.path === PATHS[index]
      && (gsc ? integer(page.clicks) && integer(page.impressions) && page.clicks <= page.impressions
        && (page.impressions ? typeof page.ctr === 'number' && page.ctr === page.clicks / page.impressions && Number.isFinite(page.position) && page.position >= 0 && page.position <= MAX_NUMBER : page.ctr === null && page.position === null)
        : Object.values(EVENTS).every(key => integer(page[key]))));
}
function validProvider(provider, gsc) {
  const expected = gsc ? ['status', 'code', 'timezone', 'queryStart', 'queryEnd', 'finalizedThrough', 'current', 'previous']
    : ['status', 'code', 'queryStart', 'queryEnd', 'timezone', 'provisional', 'qaExcluded', 'current', 'previous'];
  if (!keys(provider, expected) || !['ok', 'unavailable', 'not_ready'].includes(provider.status) || !CODES.has(provider.code)
    || !date(provider.queryStart) || !date(provider.queryEnd) || provider.queryStart < BLOG_GROWTH_MONITOR.start
    || gsc && provider.timezone !== 'America/Los_Angeles' || !gsc && (provider.provisional !== true || provider.qaExcluded !== true)) return false;
  if (provider.status !== 'ok') return provider.current === null && provider.previous === null && (gsc ? provider.finalizedThrough === null : provider.timezone === null)
    && (provider.status === 'not_ready' ? provider.code === 'not_ready' : !['ok', 'not_ready'].includes(provider.code));
  if (provider.code !== 'ok' || provider.queryStart > provider.queryEnd || !validPeriod(provider.current, gsc ? GSC_PAGE_KEYS : GA_PAGE_KEYS, gsc)
    || provider.current.start < provider.queryStart || provider.current.end > provider.queryEnd
    || provider.previous !== null && (!validPeriod(provider.previous, gsc ? GSC_PAGE_KEYS : GA_PAGE_KEYS, gsc) || provider.previous.days !== 7 || provider.previous.start < provider.queryStart || shift(provider.previous.end, 1) !== provider.current.start)) return false;
  if (gsc) return date(provider.finalizedThrough) && provider.finalizedThrough === provider.current.end;
  try { return zone(provider.timezone) === provider.timezone; } catch { return false; }
}
function validSnapshot(snapshot) {
  return keys(snapshot, ['version', 'checkedAt', 'retryAfterAt', 'gsc', 'ga4', 'business']) && snapshot.version === 1 && iso(snapshot.checkedAt)
    && (snapshot.retryAfterAt === null || iso(snapshot.retryAfterAt) && Date.parse(snapshot.retryAfterAt) >= Date.parse(snapshot.checkedAt) && Date.parse(snapshot.retryAfterAt) <= Date.parse(snapshot.checkedAt) + DAY)
    && validProvider(snapshot.gsc, true) && validProvider(snapshot.ga4, false)
    && (snapshot.business === null || businessProjection(snapshot.business, snapshot.checkedAt) !== null);
}
const pct = value => value === null ? 'not defined (zero impressions)' : (value * 100).toFixed(2) + '%';
function cohort(period) {
  const clicks = total(period.pages.map(page => page.clicks)), impressions = total(period.pages.map(page => page.impressions));
  return { clicks, impressions, ctr: impressions ? clicks / impressions : null,
    position: impressions ? period.pages.reduce((sum, page) => sum + (page.position ?? 0) * page.impressions, 0) / impressions : null };
}
function searchLine(label, period) {
  const sum = cohort(period);
  return `${label} ${period.start}–${period.end} (${period.days} finalized days): ${sum.clicks} clicks / ${sum.impressions} page impressions; CTR ${pct(sum.ctr)}; impression-weighted position ${sum.position === null ? 'not defined' : sum.position.toFixed(2)}.`;
}
function indexingLine(value) {
  const names = ['total', 'inspected', 'indexed', 'unavailable', 'discovered', 'unknown', 'liveIssues', 'complete'];
  if (!keys(value, ['checkedAt', 'summary']) || !iso(value.checkedAt) || !keys(value.summary, names) || value.summary.total !== 10
    || typeof value.summary.complete !== 'boolean' || names.filter(name => !['total', 'complete'].includes(name)).some(name => !Number.isInteger(value.summary[name]) || value.summary[name] < 0 || value.summary[name] > 10)
    || value.summary.inspected + value.summary.unavailable !== 10 || value.summary.indexed > value.summary.inspected
    || value.summary.complete !== (value.summary.indexed === 10)) return 'Latest durable indexing summary: unavailable; no new inspection is performed for this report.';
  return `Latest durable indexing summary, observed ${value.checkedAt}: ${value.summary.indexed}/10 verified indexed, ${value.summary.unavailable}/10 Google observations unavailable, ${value.summary.liveIssues}/10 public checks with issues/unavailable. This is its recorded observation, not a fresh Google read.`;
}
function queueUrl(path, table) {
  return `${BLOG_GROWTH_MONITOR.origin}/admin/?${new URLSearchParams({ view: 'register', table, blog: path, followUp: 'open' })}`;
}
function operationTotals(operations) {
  return Object.fromEntries(OPERATION_COUNTS.map(key => [key, total(operations.rows.map(row => row[key]))]));
}
function followUpAction(operations) {
  if (!operations) return 'Follow-up action: open-queue and first-payment metrics are unavailable in this snapshot. Review the existing private trial and enrolment registers; missing metrics are not zero requests or zero payments.';
  const sums = operationTotals(operations), open = total([sums.newRequests, sums.contactedRequests]);
  const unsharedOpen = total([operations.unattributed.newRequests, operations.unattributed.contactedRequests]);
  return open ? `Follow-up action: review ${open} open blog-attributed saved requests (${sums.newRequests} new, ${sums.contactedRequests} contacted), starting with the ${sums.olderNewRequests} new requests older than 24 hours. Assign ${sums.unassignedRequests} unassigned requests and review ${sums.pendingReviewRequests} pending decisions in the private trial/enrolment queues. ${unsharedOpen} additional open site requests have no usable cohort label.`
    : `Follow-up action: no open new/contacted requests are recorded for the consented ten-guide cohort at ${operations.checkedAt}. ${unsharedOpen} additional open site requests have no usable cohort label; review those existing registers separately. This observation is not zero parent demand.`;
}
const OPERATION_COVERAGE = 'Queue counts are current stock at the stated observation, independent of the saved/review window. They include new/contacted requests excluding declined, deleted and known QA/testing records; age means creation strictly more than 24 hours earlier. Register links show saved requests, including testing records retained for admin review, so register totals can differ from reporting exclusions. First verified monthly payments count enrolment registration IDs with their first qualifying provider capture across all history inside the stated business window. Only fully captured monthly invoices qualify. Renewals, one-off/late-fee invoices and known QA/team-testing accounts are excluded. Full and partial refund counts are separate subsets as of the queue observation; first payments include those later refunds and are not net revenue. Offline payments, phone answers and completed admissions are not measured. Trial-to-enrolment identity matching and historical blog-source backfill are not performed.';
function reportHtml(snapshot, subject, indexing, valid, actions) {
  const paragraph = text => `<p style="margin:0 0 14px">${escape(text)}</p>`;
  const link = index => `<a href="${escape(BLOG_GROWTH_MONITOR.origin + PATHS[index])}">${escape(TITLES[index])}</a>`;
  function table(caption, headers, rows) {
    return `<table style="border-collapse:collapse;width:100%;font-size:14px;margin:0 0 20px"><caption style="text-align:left;font-weight:bold;padding:0 0 8px">${escape(caption)}</caption><thead><tr>${headers.map(header => `<th scope="col" style="text-align:left;padding:8px;border-bottom:2px solid #b7c3be">${escape(header)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map((cell, index) => `<${index ? 'td' : 'th scope="row"'} style="text-align:left;vertical-align:top;padding:8px;border-bottom:1px solid #dde3df;font-weight:normal">${cell}</${index ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  const content = [`<h1 style="font-size:22px;margin:0 0 16px">${escape(subject)}</h1>`, paragraph(indexingLine(indexing))];
  if (valid) {
    const { gsc, ga4, business } = snapshot;
    content.push(paragraph(`Performance observed ${snapshot.checkedAt}.`));
    content.push(paragraph(followUpAction(business?.operations)));
    if (gsc.status === 'ok') {
      content.push(paragraph(searchLine('Google Search total', gsc.current)));
      if (gsc.previous) content.push(paragraph(searchLine('Previous seven finalized days', gsc.previous)));
      content.push(table(`Search performance · ${gsc.current.start}–${gsc.current.end} · Pacific dates`, ['Guide', 'Clicks / Impressions', 'CTR / Position'], gsc.current.pages.map((page, index) => [link(index), `${page.clicks} clicks<br>${page.impressions} impressions`, `${escape(pct(page.ctr))}<br>Position ${page.position === null ? '—' : page.position.toFixed(2)}`])));
    } else content.push(paragraph(gsc.status === 'not_ready' ? 'Google Search: no confirmed finalized cohort dates yet; counts are unavailable.' : `Google Search unavailable (${gsc.code}); counts are not zero.`));
    if (ga4.status === 'ok') {
      const sums = Object.fromEntries(Object.values(EVENTS).map(key => [key, total(ga4.current.pages.map(page => page[key]))]));
      content.push(paragraph(`Recorded public events · ${ga4.current.start}–${ga4.current.end} · ${ga4.timezone}, lagged/provisional: ${sums.pageViews} page views; ${sums.trialClicks} trial clicks; ${sums.enrolClicks} enrolment clicks; ${sums.callClicks} phone taps; ${sums.whatsappClicks} WhatsApp clicks; ${sums.leadSaved} GA4 lead-saved events.`));
    } else content.push(paragraph(ga4.status === 'not_ready' ? 'GA4: the conservative lag window has not reached these blogs yet; event counts are unavailable.' : `GA4 events unavailable (${ga4.code}); counts are not zero.`));
    if (business) {
      const sums = Object.fromEntries(BUSINESS_COUNTS.map(key => [key, total(business.rows.map(row => row[key]))]));
      content.push(paragraph(`Business window · ${business.window.begin} to ${business.window.end} (end exclusive; Asia/Kolkata): ${sums.savedTrialRequests} saved trial requests; ${sums.savedEnrolRequests} saved enrolment requests; ${sums.acceptedTrials} trial acceptance decisions; ${sums.acceptedEnrolments} enrolment acceptance decisions.`));
    } else content.push(paragraph('Durable request/acceptance counts are unavailable; no zero-demand claim is made.'));
    if (ga4.status === 'ok' || business) content.push(table('Recorded contact intent and consented business records', ['Guide', 'Public events (GA4)', 'Saved requests / acceptance decisions'], PATHS.map((_, index) => {
      const event = ga4.current?.pages[index], row = business?.rows[index];
      const publicCell = event ? `${event.pageViews} views<br>${event.trialClicks} trial / ${event.enrolClicks} enrol clicks<br>${event.callClicks} phone / ${event.whatsappClicks} WhatsApp taps<br>${event.leadSaved} GA4 lead-saved` : 'Unavailable';
      const businessCell = row ? `Saved: ${row.savedTrialRequests} trial / ${row.savedEnrolRequests} enrol<br>Accepted: ${row.acceptedTrials} trial / ${row.acceptedEnrolments} enrol` : 'Unavailable';
      return [link(index), publicCell, businessCell];
    })));
    if (business) content.push(paragraph(`Unattributed site records: ${business.unattributed.savedTrialRequests} saved trial / ${business.unattributed.savedEnrolRequests} saved enrolment requests; ${business.unattributed.acceptedTrials} trial / ${business.unattributed.acceptedEnrolments} enrolment acceptance decisions. These are not assigned to the ten blogs. Explicit QA exclusions: ${business.knownQaExcluded}.`));
    const operations = business?.operations;
    if (operations) {
      const sums = operationTotals(operations);
      content.push(paragraph(`Open follow-up stock observed ${operations.checkedAt}: ${sums.newRequests} new / ${sums.contactedRequests} contacted requests; ${sums.unassignedRequests} unassigned, ${sums.pendingReviewRequests} pending review, ${sums.olderNewRequests} new and older than 24 hours.`));
      content.push(paragraph(`First verified monthly-payment window · ${business.window.begin} to ${business.window.end} (end exclusive): ${sums.firstPaidEnrolments} enrolment records; ${sums.firstPaidFullyRefundedEnrolments} fully refunded and ${sums.firstPaidPartiallyRefundedEnrolments} partially refunded as of ${operations.checkedAt}.`));
      content.push(table('Private follow-up queues and first verified monthly payments', ['Guide', 'Open follow-up stock', 'First monthly payments', 'Open saved register'], operations.rows.map((row, index) => [link(index),
        `${row.newRequests} new / ${row.contactedRequests} contacted<br>${row.unassignedRequests} unassigned / ${row.pendingReviewRequests} pending review<br>${row.olderNewRequests} new older than 24h`,
        `${row.firstPaidEnrolments} first verified<br>${row.firstPaidFullyRefundedEnrolments} fully refunded<br>${row.firstPaidPartiallyRefundedEnrolments} partially refunded`,
        `<a href="${escape(queueUrl(row.path, 'trial'))}">Trial follow-ups</a><br><a href="${escape(queueUrl(row.path, 'enrol'))}">Enrolment follow-ups</a>`,
      ])));
      const other = operations.unattributed;
      content.push(paragraph(`Site records without a usable consented cohort label: ${other.newRequests} new / ${other.contactedRequests} contacted open requests; ${other.unassignedRequests} unassigned, ${other.pendingReviewRequests} pending review, ${other.olderNewRequests} new older than 24 hours. First verified monthly payments: ${other.firstPaidEnrolments}; fully refunded ${other.firstPaidFullyRefundedEnrolments}, partially refunded ${other.firstPaidPartiallyRefundedEnrolments}. These are not assigned to the ten blogs. Follow-up/payment QA/testing exclusions: ${operations.knownQaExcluded}. Private register links require current admin access.`));
      content.push(paragraph(OPERATION_COVERAGE));
    } else content.push(paragraph('Open follow-up queues and first verified monthly payments: unavailable in this snapshot; older snapshots remain valid and missing new metrics are not zero.'));
    if (snapshot.retryAfterAt) content.push(paragraph(`Provider recovery waits until ${snapshot.retryAfterAt}.`));
    for (const action of actions) if (action.startsWith('Next action:')) content.push(paragraph(action));
  } else content.push(paragraph('No valid performance snapshot is available. Missing data is not zero traffic or zero requests.'));
  content.push(paragraph('Coverage: Search uses finalized Pacific dates and page-aggregated impressions. GA4 is lagged/provisional; consent, GPC, blockers and private-route suppression limit coverage. Only explicit QA is excluded; untagged testing can remain. Phone taps are not answered calls, and GA4 lead-saved is not the durable request count. Business totals count requests and review decisions, not unique parents; creation and review dates differ, so these are not a same-week conversion funnel. Accepted enrolment does not prove payment, attendance or completed admission. Actual connected calls and completed admissions are unmeasured. No ranking, customer or revenue uplift is claimed.'));
  return `<div style="max-width:820px;margin:auto;font-family:Arial,sans-serif;color:#17231d;line-height:1.5">${content.join('')}</div>`;
}

/** Single enriched weekly body; current-admin authority and dispatch remain SQL-owned. */
export function buildBlogGrowthReport(snapshot, { reportDate, indexing = null } = {}) {
  if (!date(reportDate)) throw new TypeError('invalid_blog_growth_report');
  const valid = validSnapshot(snapshot);
  const subject = `LetsAimIt: Weekly blog indexing and growth — ${reportDate}`;
  const lines = [subject, indexingLine(indexing), valid ? `Performance collection observed ${snapshot.checkedAt}.` : 'No valid performance snapshot is available; missing provider/business data is not zero traffic or zero requests.'];
  if (valid) {
    const { gsc, ga4, business } = snapshot;
    lines.push(followUpAction(business?.operations));
    if (gsc.status === 'ok') {
      lines.push(searchLine('Cohort Google Search', gsc.current));
      lines.push(gsc.previous ? searchLine('Previous seven finalized days', gsc.previous) : 'A complete prior seven-day search comparison is not yet available. No partial period is presented as a matched comparison.');
      for (const page of gsc.current.pages) lines.push(`${BLOG_GROWTH_MONITOR.origin + page.path}\nSearch: ${page.clicks} clicks / ${page.impressions} impressions; CTR ${pct(page.ctr)}; weighted position ${page.position === null ? 'not defined' : page.position.toFixed(2)}.`);
    } else lines.push(`Google Search performance: ${gsc.status === 'not_ready' ? 'no confirmed finalized cohort dates yet' : 'unavailable'} (${gsc.code}); counts are not reported as zero.`);
    lines.push('Search Console dates use America/Los_Angeles. Current search metrics use the latest available finalized window of up to seven days within the bounded fourteen-day retrieval. CTR is total clicks divided by total impressions; positions are impression-weighted. Cohort impressions sum page-aggregated results and are not property-unique search impressions.');
    if (ga4.status === 'ok') {
      const totals = Object.fromEntries(Object.values(EVENTS).map(key => [key, total(ga4.current.pages.map(page => page[key]))]));
      lines.push(`Recorded GA4 public-page events ${ga4.current.start}–${ga4.current.end} (${ga4.timezone}, ${ga4.current.days} days, lagged/provisional): ${totals.pageViews} page views, ${totals.enrolClicks} enrolment-button clicks, ${totals.callClicks} phone-link taps, ${totals.whatsappClicks} WhatsApp clicks, ${totals.trialClicks} trial-button clicks, ${totals.leadSaved} recorded lead-saved events.`);
      if (ga4.previous) {
        const previous = Object.fromEntries(Object.values(EVENTS).map(key => [key, total(ga4.previous.pages.map(page => page[key]))]));
        lines.push(`Previous seven-day GA4 window ${ga4.previous.start}–${ga4.previous.end} (${ga4.timezone}, still provisional): ${previous.pageViews} page views, ${previous.enrolClicks} enrolment clicks, ${previous.callClicks} phone taps, ${previous.whatsappClicks} WhatsApp clicks, ${previous.trialClicks} trial clicks, ${previous.leadSaved} lead-saved events. This is a separate observation, not a matched-parent conversion rate.`);
      }
      for (const page of ga4.current.pages) lines.push(`${BLOG_GROWTH_MONITOR.origin + page.path}\nRecorded events: ${page.pageViews} page views / ${page.enrolClicks} enrol clicks / ${page.callClicks} phone taps / ${page.whatsappClicks} WhatsApp clicks / ${page.trialClicks} trial clicks / ${page.leadSaved} GA4 lead-saved events.`);
    } else lines.push(`GA4 public-page intent: ${ga4.status === 'not_ready' ? 'the conservative lag window has not reached these new blogs' : 'unavailable'} (${ga4.code}); no zero-intent claim is made.`);
    lines.push('GA4 filters the exact production hostname and fixed public paths; the explicitly tagged seo-attribution-check campaign is excluded. Untagged testing can remain. Consent, GPC, blockers and private-route suppression limit coverage. Empty successful reports mean zero recorded events under these filters, not zero visitors or real parents. A phone tap is not an answered call; WhatsApp and trial clicks are not saved enquiries. GA4 lead-saved events miss private OAuth-resumed saves and are not the durable request count.');
    if (business) {
      const sums = Object.fromEntries(BUSINESS_COUNTS.map(key => [key, total(business.rows.map(row => row[key]))]));
      lines.push(`Consented blog-attributed business records ${business.window.begin}–${business.window.end} [begin inclusive, end exclusive; Asia/Kolkata calendar window]: ${sums.savedTrialRequests} newly saved trial requests, ${sums.savedEnrolRequests} newly saved enrolment requests, ${sums.acceptedTrials} trial acceptance decisions, ${sums.acceptedEnrolments} enrolment acceptance decisions.`);
      for (const row of business.rows) lines.push(`${BLOG_GROWTH_MONITOR.origin + row.path}\nSaved requests: trial ${row.savedTrialRequests}, enrolment ${row.savedEnrolRequests}. Acceptance decisions: trial ${row.acceptedTrials}, enrolment ${row.acceptedEnrolments}.`);
      lines.push(`Site requests without a usable consented cohort label remain unattributed: trial ${business.unattributed.savedTrialRequests}, enrolment ${business.unattributed.savedEnrolRequests}; acceptance decisions trial ${business.unattributed.acceptedTrials}, enrolment ${business.unattributed.acceptedEnrolments}. These are not attributed to the ten blogs. Explicit QA exclusions reported by the database: ${business.knownQaExcluded}.`);
    } else lines.push('Durable saved-request and acceptance counts: unavailable; missing attribution or an unavailable business aggregate is not zero parent demand.');
    const operations = business?.operations;
    if (operations) {
      const sums = operationTotals(operations);
      lines.push(`Open follow-up stock observed ${operations.checkedAt}: ${sums.newRequests} new / ${sums.contactedRequests} contacted requests; ${sums.unassignedRequests} unassigned; ${sums.pendingReviewRequests} pending review; ${sums.olderNewRequests} new requests older than 24 hours.`);
      lines.push(`First verified monthly payments ${business.window.begin}–${business.window.end} [begin inclusive, end exclusive]: ${sums.firstPaidEnrolments} enrolment records; ${sums.firstPaidFullyRefundedEnrolments} fully refunded / ${sums.firstPaidPartiallyRefundedEnrolments} partially refunded as of ${operations.checkedAt}.`);
      for (const row of operations.rows) lines.push(`${BLOG_GROWTH_MONITOR.origin + row.path}\nOpen queue: ${row.newRequests} new / ${row.contactedRequests} contacted; ${row.unassignedRequests} unassigned; ${row.pendingReviewRequests} pending review; ${row.olderNewRequests} new older than 24 hours. First verified monthly payments: ${row.firstPaidEnrolments}; fully refunded ${row.firstPaidFullyRefundedEnrolments}, partially refunded ${row.firstPaidPartiallyRefundedEnrolments}.\nTrial follow-ups: ${queueUrl(row.path, 'trial')}\nEnrolment follow-ups: ${queueUrl(row.path, 'enrol')}`);
      const other = operations.unattributed;
      lines.push(`Site records without a usable consented cohort label: ${other.newRequests} new / ${other.contactedRequests} contacted open requests; ${other.unassignedRequests} unassigned; ${other.pendingReviewRequests} pending review; ${other.olderNewRequests} new older than 24 hours. First verified monthly payments: ${other.firstPaidEnrolments}; fully refunded ${other.firstPaidFullyRefundedEnrolments}, partially refunded ${other.firstPaidPartiallyRefundedEnrolments}. These are not attributed to the ten blogs. Follow-up/payment QA/testing exclusions: ${operations.knownQaExcluded}. Private register links require current admin access.`, OPERATION_COVERAGE);
    } else lines.push('Open follow-up queues and first verified monthly payments: unavailable in this snapshot; older snapshots remain valid and missing new metrics are not zero.');
    if (snapshot.retryAfterAt) lines.push(`Provider backoff: do not retry before ${snapshot.retryAfterAt}; recovery attempts remain bounded.`);
    const impressions = gsc.status === 'ok' ? total(gsc.current.pages.map(page => page.impressions)) : null;
    const clicks = gsc.status === 'ok' ? total(gsc.current.pages.map(page => page.clicks)) : null;
    lines.push(impressions === null ? 'Next action: restore the existing read-only reporting connection or wait for finalized data before interpreting performance.'
      : impressions === 0 ? 'Next action: no search impressions are reported in the confirmed window. Keep the useful pages discoverable and continue monitoring; this does not prove a technical blocker.'
      : clicks === 0 ? 'Next action: impressions exist but clicks are zero. Review the search title/description against the actual parent question and page answer before considering a small tested change; no ranking or CTR improvement is guaranteed.'
      : 'Next action: search clicks are present. Review recorded contact intent and durable request coverage independently; do not turn these different dates and populations into a conversion-rate claim.');
  }
  lines.push('Business counts are requests and acceptance decisions, not unique parents. Saved requests use creation time; accepted stages use review time and may concern older requests. They are not a same-week funnel or conversion ratio. Accepted enrolment is not proof of payment, attendance or a completed admission. Actual connected calls and completed admissions are unmeasured. No historical blog attribution is fabricated.',
    'No visitor identifiers, raw search queries, form fields or customer records are included. This report makes no causal growth, customer or revenue claim. Indexing completion stops its own checks; ongoing growth reporting has an independent lifecycle.');
  const result = { subject, text: lines.join('\n\n'), html: reportHtml(snapshot, subject, indexing, valid, lines.filter(line => line.startsWith('Follow-up action:') || line.startsWith('Next action:'))) };
  if (result.subject.length > 240 || result.text.length > 24000 || result.html.length > 48000 || new TextEncoder().encode(JSON.stringify(result)).byteLength > 65536) throw new Error('blog_growth_report_limit');
  return result;
}
