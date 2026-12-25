// Aggregate reporting only. This worker never sends measurement events or reads
// user identifiers, search queries, query strings, form fields or browser cookies.
export const MONITOR = Object.freeze({
  propertyId: "570594835", site: "sc-domain:letsaimit.com",
  page: "https://letsaimit.com/bengaluru/basketball-coaching/",
  path: "/bengaluru/basketball-coaching/", timezone: "Asia/Kolkata",
  baselineStart: "2026-12-04", baselineEnd: "2026-12-17",
  start: "2026-12-19", end: "2027-01-01", hardStop: "2027-01-05",
  weeklyDates: Object.freeze(["2026-12-26", "2027-01-02"]),
});
export const SOURCE_LABELS = Object.freeze(["google", "bing", "duckduckgo", "yahoo", "brave", "facebook", "instagram", "youtube", "linkedin", "chatgpt", "perplexity", "claude", "gemini", "copilot", "whatsapp", "reddit", "newsletter", "letsaimit", "(direct)", "(not set)", "other"]);
export const MEDIUM_LABELS = Object.freeze(["organic", "cpc", "social", "paid_social", "referral", "email", "(none)", "(not set)", "other"]);
export const CAMPAIGN_LABELS = Object.freeze(["basketball-free-trial", "football-free-trial", "parent-onboarding", "society-coaching", "school-coaching", "seo-attribution-check", "(direct)", "(organic)", "(referral)", "(not set)", "(none)", "other"]);
export const PROVIDER_CODES = Object.freeze(["ok", "not_configured", "outside_window", "request_failed", "provider_unauthorized", "provider_forbidden", "provider_throttled", "provider_unavailable", "invalid_response", "result_limit", "response_limit", "data_loss", "thresholded", "sampled"]);
export const ISSUE_CODES = Object.freeze(["gsc_unavailable", "ga4_unavailable", "gsc_no_final_data", "gsc_post_window_incomplete", "gsc_low_volume", "ga4_no_observations", "ga4_data_quality", "ga4_unattributed_sessions", "ga4_lagged_provisional", "public_health_unavailable", "public_contract_mismatch"]);

const sources = new Set(SOURCE_LABELS), media = new Set(MEDIUM_LABELS), campaigns = new Set(CAMPAIGN_LABELS);
const SOURCE_ALIASES = new Map([
  ["google.com", "google"], ["bing.com", "bing"], ["duckduckgo.com", "duckduckgo"],
  ["search.yahoo.com", "yahoo"], ["search.brave.com", "brave"],
  ["facebook.com", "facebook"], ["instagram.com", "instagram"], ["youtube.com", "youtube"], ["linkedin.com", "linkedin"],
  ["reddit.com", "reddit"], ["www.reddit.com", "reddit"],
  ["chatgpt.com", "chatgpt"], ["chat.openai.com", "chatgpt"], ["perplexity.ai", "perplexity"],
  ["claude.ai", "claude"], ["gemini.google.com", "gemini"], ["copilot.microsoft.com", "copilot"],
]);
const DAY = 86400000, MAX_NUMBER = 1e9, MAX_RAW_BYTES = 2 * 1024 * 1024, PAGE_SIZE = 1000, MAX_GA_PAGES = 3;
const DIMENSIONS = ["date", "sessionSource", "sessionMedium", "sessionCampaignName"], METRICS = ["sessions", "totalUsers"];
class ReportingError extends Error { constructor(code) { super(code); this.code = code; } }
const fail = code => { throw new ReportingError(code); };
const isObject = value => value && typeof value === "object" && !Array.isArray(value);
const minDate = (...values) => values.filter(Boolean).sort()[0] || null;
const maxDate = values => [...values].filter(Boolean).sort().at(-1) || null;
function instant(value) {
  const date = new Date(value === Date ? Date.now() : typeof value === "function" ? value() : value);
  if (!Number.isFinite(date.getTime())) throw new TypeError("invalid_monitor_time");
  return date;
}
function calendarDate(now, timezone) {
  const parts = new Intl.DateTimeFormat("en", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const part = name => parts.find(value => value.type === name).value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}
function date(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
}
export function shiftDate(value, offset) {
  if (!date(value) || !Number.isSafeInteger(offset)) throw new TypeError("invalid_monitor_date");
  return new Date(Date.parse(`${value}T00:00:00Z`) + offset * DAY).toISOString().slice(0, 10);
}
function days(start, end) {
  const result = [];
  for (let current = start; current <= end; current = shiftDate(current, 1)) result.push(current);
  return result;
}
function integer(value) { return Number.isSafeInteger(value) && value >= 0 && value <= MAX_NUMBER; }
function count(value) {
  if (typeof value === "string" && /^\d{1,10}$/.test(value)) value = Number(value);
  if (!integer(value)) fail("invalid_response");
  return value;
}
function sum(values) {
  const total = values.reduce((a, b) => a + b, 0);
  if (!integer(total)) fail("result_limit");
  return total;
}
function timezone(value) {
  if (typeof value !== "string" || value.length > 64) fail("invalid_response");
  try { return new Intl.DateTimeFormat("en", { timeZone: value }).resolvedOptions().timeZone; }
  catch { fail("invalid_response"); }
}

/** Scheduler dates are IST; GSC dates are Pacific. Root owns cron and retries. */
export function monitorSchedule(now = Date.now()) {
  const when = instant(now), localDate = calendarDate(when, MONITOR.timezone), pacificDate = calendarDate(when, "America/Los_Angeles");
  return {
    localDate, pacificDate, active: localDate >= MONITOR.start && localDate <= MONITOR.hardStop,
    queryStart: MONITOR.baselineStart,
    gscQueryEnd: minDate(shiftDate(pacificDate, -1), MONITOR.end),
    // Unknown property timezones can be as far as UTC-12. UTC day -4 leaves
    // at least 48 hours after that day ends everywhere; still label provisional.
    ga4QueryEnd: minDate(shiftDate(when.toISOString().slice(0, 10), -4), MONITOR.end),
    dueReports: MONITOR.weeklyDates.filter(day => day <= localDate).map(reportDate => ({ reportKey: `weekly-${reportDate}`, reportDate })),
    finalEligible: localDate >= "2027-01-02", hardStopReached: localDate >= MONITOR.hardStop,
  };
}

async function readJson(response) {
  const length = response.headers?.get?.("content-length");
  if (length && (!/^\d+$/.test(length) || Number(length) > MAX_RAW_BYTES)) fail("response_limit");
  if (!response.body?.getReader) fail("invalid_response");
  const reader = response.body.getReader(), decoder = new TextDecoder();
  let text = "", size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_RAW_BYTES) { await reader.cancel(); fail("response_limit"); }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    const result = JSON.parse(text);
    if (!isObject(result)) fail("invalid_response");
    return result;
  } catch (error) { if (error instanceof ReportingError) throw error; fail("invalid_response"); }
  finally { reader.releaseLock(); }
}
async function requestJson(fetchFn, url, body, accessToken) {
  try {
    const response = await fetchFn(url, {
      method: "POST", redirect: "error", headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify(body), signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      // Never read/return provider error bodies: they may contain identities or queries.
      if (response.status === 401) fail("provider_unauthorized");
      if (response.status === 403) fail("provider_forbidden");
      if (response.status === 429) fail("provider_throttled");
      fail(response.status >= 500 ? "provider_unavailable" : "request_failed");
    }
    return await readJson(response);
  } catch (error) { if (error instanceof ReportingError) throw error; fail("request_failed"); }
}

function gscRows(payload, start, end) {
  if (payload.rows !== undefined && !Array.isArray(payload.rows)) fail("invalid_response");
  const rows = payload.rows || [], seen = new Set();
  // Date-only ranges have at most 29 distinct keys. No provider pagination is
  // needed, and a saturated/native impossible result fails closed.
  if (rows.length > days(start, end).length || rows.length >= PAGE_SIZE) fail("result_limit");
  return rows.map(row => {
    if (!isObject(row) || !Array.isArray(row.keys) || row.keys.length !== 1 || !date(row.keys[0])
      || row.keys[0] < start || row.keys[0] > end || seen.has(row.keys[0])) fail("invalid_response");
    seen.add(row.keys[0]);
    const clicks = count(row.clicks), impressions = count(row.impressions);
    if (clicks > impressions || !Number.isFinite(row.position) || row.position < 0 || row.position > MAX_NUMBER) fail("invalid_response");
    return { date: row.keys[0], clicks, impressions, position: row.position };
  }).sort((a, b) => a.date.localeCompare(b.date));
}
function incompleteDate(payload, start, end) {
  if (payload.metadata !== undefined && !isObject(payload.metadata)) fail("invalid_response");
  const value = payload.metadata?.first_incomplete_date;
  if (value === undefined) return null;
  if (!date(value) || value < start || value > end) fail("invalid_response");
  return value;
}
export function summarizeGsc(rows, { start, end, finalizedThrough }) {
  const calendar = days(start, end), through = finalizedThrough && finalizedThrough >= start ? minDate(end, finalizedThrough) : null;
  const selected = through ? rows.filter(row => row.date >= start && row.date <= through) : [];
  const clicks = sum(selected.map(row => row.clicks)), impressions = sum(selected.map(row => row.impressions));
  const coveredDays = through ? days(start, through).length : 0;
  return { start, end, through, complete: through === end, coveredDays, expectedDays: calendar.length,
    clicks, impressions, ctr: impressions ? clicks / impressions : null,
    position: impressions ? selected.reduce((total, row) => total + row.position * row.impressions, 0) / impressions : null,
    zeroDays: coveredDays - selected.filter(row => row.impressions > 0).length };
}
async function collectGsc(fetchFn, token, schedule) {
  const start = schedule.queryStart, end = schedule.gscQueryEnd;
  const query = { startDate: start, endDate: end, dimensions: ["date"], type: "web", dataState: "all", aggregationType: "byPage", rowLimit: PAGE_SIZE, startRow: 0 };
  const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(MONITOR.site)}/searchAnalytics/query`;
  // The site-date probe exists only to distinguish provider lag from absent page
  // rows. It uses the SAME date range; no site traffic metrics leave this function.
  const [pagePayload, freshnessPayload] = await Promise.all([
    requestJson(fetchFn, url, { ...query, dimensionFilterGroups: [{ groupType: "and", filters: [{ dimension: "page", operator: "equals", expression: MONITOR.page }] }] }, token),
    requestJson(fetchFn, url, { ...query, aggregationType: "byProperty" }, token),
  ]);
  const pageRows = gscRows(pagePayload, start, end), freshnessRows = gscRows(freshnessPayload, start, end);
  const firstIncompleteDate = minDate(incompleteDate(pagePayload, start, end), incompleteDate(freshnessPayload, start, end));
  const propertyLatestObservedDate = maxDate(freshnessRows.map(row => row.date));
  const finalizedThrough = propertyLatestObservedDate ? minDate(propertyLatestObservedDate, firstIncompleteDate ? shiftDate(firstIncompleteDate, -1) : null) : null;
  const rows = pageRows.map(row => ({ ...row, final: !!finalizedThrough && row.date <= finalizedThrough }));
  return { status: "ok", code: "ok", queryStart: start, queryEnd: end, timezone: "America/Los_Angeles", finalizedThrough,
    latestObservedDate: maxDate(rows.map(row => row.date)), firstIncompleteDate, propertyLatestObservedDate, rows,
    baseline: summarizeGsc(rows, { start: MONITOR.baselineStart, end: MONITOR.baselineEnd, finalizedThrough }),
    observation: summarizeGsc(rows, { start: MONITOR.start, end: MONITOR.end, finalizedThrough }) };
}

function stringValue(value) {
  if (!isObject(value) || typeof value.value !== "string" || value.value.length > 2048) fail("invalid_response");
  return value.value;
}
function safeSource(value) { return sources.has(value) ? value : SOURCE_ALIASES.get(value) || "other"; }
function safeMedium(value) { return media.has(value) ? value : "other"; }
function safeCampaign(value) { return campaigns.has(value) ? value : "other"; }
function gaRows(payload, start, end) {
  if (!Array.isArray(payload.dimensionHeaders) || payload.dimensionHeaders.map(item => item.name).join() !== DIMENSIONS.join()
    || !Array.isArray(payload.metricHeaders) || payload.metricHeaders.map(item => item.name).join() !== METRICS.join()
    || (payload.rows !== undefined && !Array.isArray(payload.rows))) fail("invalid_response");
  const metadata = payload.metadata || {};
  if (metadata.dataLossFromOtherRow) fail("data_loss");
  if (metadata.subjectToThresholding) fail("thresholded");
  if (metadata.samplingMetadatas?.length) fail("sampled");
  if (metadata.dataTruncationReasons?.length || metadata.schemaRestrictionResponse?.activeMetricRestrictions?.length) fail("data_loss");
  const zone = timezone(metadata.timeZone), rowCount = count(payload.rowCount ?? 0), rows = payload.rows || [];
  if (rows.length > PAGE_SIZE) fail("result_limit");
  return { zone, rowCount, rows: rows.map(row => {
    if (!isObject(row) || !Array.isArray(row.dimensionValues) || row.dimensionValues.length !== DIMENSIONS.length
      || !Array.isArray(row.metricValues) || row.metricValues.length !== METRICS.length) fail("invalid_response");
    const [day, source, medium, campaign] = row.dimensionValues.map(stringValue);
    const dayValue = /^\d{8}$/.test(day) ? `${day.slice(0, 4)}-${day.slice(4, 6)}-${day.slice(6)}` : "";
    if (!date(dayValue) || dayValue < start || dayValue > end) fail("invalid_response");
    return { rawKey: JSON.stringify([day, source, medium, campaign]), date: dayValue, source: safeSource(source), medium: safeMedium(medium), campaign: safeCampaign(campaign),
      sessions: count(stringValue(row.metricValues[0])), users: count(stringValue(row.metricValues[1])) };
  }) };
}
async function collectGa4(fetchFn, token, schedule) {
  const start = schedule.queryStart, end = schedule.ga4QueryEnd;
  const body = { dimensions: DIMENSIONS.map(name => ({ name })), metrics: METRICS.map(name => ({ name })),
    dateRanges: [{ startDate: start, endDate: end }],
    dimensionFilter: { andGroup: { expressions: [
      { filter: { fieldName: "landingPage", stringFilter: { matchType: "EXACT", value: MONITOR.path, caseSensitive: true } } },
      { filter: { fieldName: "hostName", stringFilter: { matchType: "EXACT", value: new URL(MONITOR.page).hostname, caseSensitive: true } } },
    ] } },
    orderBys: DIMENSIONS.map(dimensionName => ({ dimension: { dimensionName }, desc: false })),
    limit: String(PAGE_SIZE), keepEmptyRows: false, returnPropertyQuota: false };
  const url = `https://analyticsdata.googleapis.com/v1beta/properties/${MONITOR.propertyId}:runReport`;
  const rows = [], buckets = new Map(), nativeKeys = new Set();
  let total = null, zone = null, offset = 0;
  for (let page = 0; page < MAX_GA_PAGES; page += 1) {
    const result = gaRows(await requestJson(fetchFn, url, { ...body, offset: String(offset) }, token), start, end);
    if ((total !== null && total !== result.rowCount) || (zone && zone !== result.zone)) fail("invalid_response");
    total = result.rowCount; zone = result.zone;
    if (total > PAGE_SIZE * MAX_GA_PAGES || (result.rows.length === 0 && offset < total)) fail("result_limit");
    rows.push(...result.rows); offset += result.rows.length;
    if (offset > total) fail("invalid_response");
    if (offset === total) break;
  }
  if (offset !== total) fail("result_limit");
  for (const row of rows) {
    if (nativeKeys.has(row.rawKey)) fail("invalid_response");
    nativeKeys.add(row.rawKey);
    const key = JSON.stringify([row.date, row.source, row.medium, row.campaign]);
    if (!buckets.has(key)) buckets.set(key, { date: row.date, source: row.source, medium: row.medium, campaign: row.campaign, sessions: row.sessions, users: row.users });
    else {
      const previous = buckets.get(key); previous.sessions = sum([previous.sessions, row.sessions]);
      // This is a bucket count, not distinct users across the sanitized aggregate.
      // Unknown dimension merges cannot deduplicate users; retain the maximum as
      // a lower bound, never sum and call it a unique-person count.
      previous.users = Math.max(previous.users, row.users);
    }
  }
  if (buckets.size > 200) fail("result_limit");
  const safeRows = [...buckets.values()].sort((a, b) => JSON.stringify([a.date, a.source, a.medium, a.campaign]).localeCompare(JSON.stringify([b.date, b.source, b.medium, b.campaign])));
  return { status: "ok", code: "ok", queryStart: start, queryEnd: end, timezone: zone,
    lagPolicy: "conservative_48h_buffer", provisional: true, usersAreLowerBound: true, rows: safeRows,
    nonQaSessions: sum(safeRows.filter(row => row.date >= MONITOR.start && row.date <= MONITOR.end && row.campaign !== "seo-attribution-check").map(row => row.sessions)),
    qaSessions: sum(safeRows.filter(row => row.date >= MONITOR.start && row.date <= MONITOR.end && row.campaign === "seo-attribution-check").map(row => row.sessions)),
    latestObservedDate: maxDate(safeRows.map(row => row.date)) };
}
function unavailable(provider, schedule, code) {
  const common = { status: ["not_configured", "outside_window"].includes(code) ? code : "unavailable", code,
    queryStart: schedule.queryStart, queryEnd: provider === "gsc" ? schedule.gscQueryEnd : schedule.ga4QueryEnd, rows: [] };
  return provider === "gsc"
    ? { ...common, timezone: "America/Los_Angeles", finalizedThrough: null, latestObservedDate: null, firstIncompleteDate: null, propertyLatestObservedDate: null, baseline: null, observation: null }
    : { ...common, timezone: null, lagPolicy: "conservative_48h_buffer", provisional: true, usersAreLowerBound: true, nonQaSessions: 0, qaSessions: 0, latestObservedDate: null };
}
function issueList(gsc, ga4) {
  const issues = [];
  if (gsc.status !== "ok") issues.push("gsc_unavailable");
  else {
    if (!gsc.finalizedThrough) issues.push("gsc_no_final_data");
    if (!gsc.observation.complete) issues.push("gsc_post_window_incomplete");
    if (gsc.observation.impressions < 100) issues.push("gsc_low_volume");
  }
  if (ga4.status !== "ok") {
    issues.push("ga4_unavailable");
    if (["data_loss", "sampled", "thresholded"].includes(ga4.code)) issues.push("ga4_data_quality");
  } else {
    const observationRows = ga4.rows.filter(row => row.date >= MONITOR.start && row.date <= MONITOR.end);
    if (!observationRows.length) issues.push("ga4_no_observations");
    if (observationRows.some(row => row.campaign !== "seo-attribution-check" && ["(direct)", "(not set)", "other"].includes(row.source))) issues.push("ga4_unattributed_sessions");
    issues.push("ga4_lagged_provisional");
  }
  return issues;
}

/** Two GSC aggregate reads and one bounded/paginated GA4 aggregate report. */
export async function collectAnalytics({ accessToken, gscAccessToken = accessToken, fetchFn = fetch, now = Date.now() } = {}) {
  const when = instant(now), schedule = monitorSchedule(when);
  const tokenCode = token => !schedule.active ? "outside_window" : typeof token !== "string" || !token || token.length > 8192 || /\s/.test(token) ? "not_configured" : null;
  const gscCode = tokenCode(gscAccessToken), ga4Code = tokenCode(accessToken);
  let [gsc, ga4] = await Promise.all([
    gscCode ? unavailable("gsc", schedule, gscCode)
      : collectGsc(fetchFn, gscAccessToken, schedule).catch(error => unavailable("gsc", schedule, PROVIDER_CODES.includes(error.code) ? error.code : "request_failed")),
    ga4Code ? unavailable("ga4", schedule, ga4Code)
      : collectGa4(fetchFn, accessToken, schedule).catch(error => unavailable("ga4", schedule, PROVIDER_CODES.includes(error.code) ? error.code : "request_failed")),
  ]);
  let snapshot = { schemaVersion: 1, observedAt: when.toISOString(), observationDate: schedule.localDate, gsc, ga4, issues: issueList(gsc, ga4) };
  if (new TextEncoder().encode(JSON.stringify(snapshot)).byteLength > 32768) {
    gsc = unavailable("gsc", schedule, "result_limit"); ga4 = unavailable("ga4", schedule, "result_limit");
    snapshot = { ...snapshot, gsc, ga4, issues: issueList(gsc, ga4) };
  }
  return snapshot;
}

const percent = value => value === null ? "unavailable" : `${(value * 100).toFixed(2)}%`;
const position = value => value === null ? "unavailable" : value.toFixed(2);
const escapeHtml = text => text.replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
function periodLine(label, period) {
  if (!period || !period.coveredDays) return `${label}: no confirmed finalized coverage.`;
  return `${label} ${period.start}–${period.through}: ${period.clicks} clicks / ${period.impressions} impressions; CTR ${percent(period.ctr)}; average position ${position(period.position)}. ${period.coveredDays}/${period.expectedDays} days finalized.`;
}
function projectHealth(value) {
  if (value === undefined) return null;
  if (!isObject(value) || !["ok", "error"].includes(value.status)
    || !["ok", "public_health_unavailable", "public_contract_mismatch"].includes(value.code)
    || !Number.isInteger(value.basketballStatus) || value.basketballStatus < 0 || value.basketballStatus > 599
    || [value.canonicalMatches, value.robotsAllowed, value.sitemapContains].some(item => typeof item !== "boolean")) throw new TypeError("invalid_monitor_health");
  if ((value.status === "ok") !== (value.code === "ok")) throw new TypeError("invalid_monitor_health");
  return { status: value.status, code: value.code, basketballStatus: value.basketballStatus,
    canonicalMatches: value.canonicalMatches, robotsAllowed: value.robotsAllowed, sitemapContains: value.sitemapContains };
}
/** Email rendering is deterministic; root owns recipient/dispatch and report keys. */
export function buildMonitorReport(snapshot, { reportDate, origin, kind = "weekly" } = {}) {
  if (!date(reportDate) || !["https://letsaimit.com", "https://uat.letsaimit.com"].includes(origin) || !["weekly", "final"].includes(kind)) throw new TypeError("invalid_report_configuration");
  if (snapshot?.schemaVersion !== 1 || !isObject(snapshot.gsc) || !isObject(snapshot.ga4)
    || !Array.isArray(snapshot.issues) || snapshot.issues.some(code => !ISSUE_CODES.includes(code))) throw new TypeError("invalid_monitor_snapshot");
  // A caught-up weekly report keeps its original calendar boundary even when
  // today's snapshot contains later dates. The measured window never widens.
  const health = projectHealth(snapshot.health);
  const reportEnd = minDate(shiftDate(reportDate, -1), MONITOR.end);
  const observation = snapshot.gsc.status === "ok"
    ? summarizeGsc(snapshot.gsc.rows, { start: MONITOR.start, end: MONITOR.end, finalizedThrough: snapshot.gsc.finalizedThrough ? minDate(snapshot.gsc.finalizedThrough, reportEnd) : null }) : null;
  const baseline = snapshot.gsc.baseline;
  const comparableBaseline = observation?.coveredDays && snapshot.gsc.status === "ok"
    ? summarizeGsc(snapshot.gsc.rows, { start: MONITOR.baselineStart, end: shiftDate(MONITOR.baselineStart, observation.coveredDays - 1), finalizedThrough: snapshot.gsc.finalizedThrough }) : null;
  const gaEnd = minDate(snapshot.ga4.queryEnd, reportEnd);
  const gaRows = snapshot.ga4.rows.filter(row => row.date >= MONITOR.start && row.date <= gaEnd);
  const nonQaSessions = sum(gaRows.filter(row => row.campaign !== "seo-attribution-check").map(row => row.sessions));
  const qaSessions = sum(gaRows.filter(row => row.campaign === "seo-attribution-check").map(row => row.sessions));
  const complete = !!observation?.complete && snapshot.gsc.status === "ok" && snapshot.ga4.status === "ok" && gaEnd >= MONITOR.end && health?.status !== "error";
  const issues = [...new Set([...snapshot.issues, ...(health?.status === "error" ? [health.code] : [])])];
  const summary = { schemaVersion: 1, reportDate, kind, complete, coverageEnd: observation?.through || null,
    gsc: { baseline, observation, comparableBaseline },
    ga4: { nonQaSessions, qaSessions, latestObservedDate: maxDate(gaRows.map(row => row.date)),
      queryStart: snapshot.ga4.queryStart, queryEnd: gaEnd, timezone: snapshot.ga4.timezone, usersAreLowerBound: true, provisional: true },
    issues, ...(health ? { health } : {}) };
  const lines = [
    `LetsAimIt basketball ${kind === "final" ? "final observation" : "weekly"} report — ${reportDate}`,
    `Observation window: ${MONITOR.start}–${MONITOR.end}. Search Console dates use America/Los_Angeles.`,
    periodLine("Current observation", observation), periodLine("Comparable pre-release window", comparableBaseline),
    periodLine("Full pre-release baseline", baseline),
    "Observation note: on 20 December 2026 the basketball description, parent decision copy and fitness-article trial links changed; the basketball title was retained. This is an observational comparison with multiple changes, not an isolated title experiment.",
    "Historical context only (19 Nov–16 Dec): 1 click / 336 impressions / displayed CTR 0.3% / average position 8.9.",
    snapshot.ga4.status === "ok"
      ? `GA4 observation-window basketball landing sessions ${MONITOR.start}–${gaEnd} (${snapshot.ga4.timezone}): ${nonQaSessions} non-QA. Counts are lagged and provisional; non-QA is not proof of real customers. Direct, (not set) and other attribution remain unverified. Sessions do not establish enquiries, registrations or customers. Privacy-merged user bucket counts are lower bounds and are not summed as unique people.`
      : `GA4 attribution data unavailable (${snapshot.ga4.code}); unavailable data is not zero traffic.`,
    ...(snapshot.ga4.status === "ok" ? [
      `Synthetic QA/testing sessions: ${qaSessions} (seo-attribution-check), reported separately and excluded from non-QA counts. Only explicitly tagged QA is identified; untagged testing may remain in non-QA.`,
      ...(!gaRows.length ? ["No observation-window GA4 rows are available in this lagged query; this does not establish zero visitors or customers."] : []),
    ] : []),
    `Coverage: ${complete ? "GSC observation window finalized; GA4 remains provisional" : "incomplete or provider data unavailable"}.`,
    `Checks: ${issues.length ? issues.join(", ") : "no reported issues"}.`,
    ...(health ? [`Public page checks: ${health.code}; basketball HTTP ${health.basketballStatus}; canonical ${health.canonicalMatches ? "matches" : "unconfirmed"}; robots ${health.robotsAllowed ? "allowed" : "unconfirmed"}; sitemap ${health.sitemapContains ? "contains page" : "unconfirmed"}.`] : []),
    "CTR is total clicks divided by total impressions. Average position is impression-weighted. Low volume, query mix, position, weekday and reporting lag prevent a causal CTR-uplift claim.",
    "Aggregate, consented analytics only. Synthetic QA is separated; historical Direct traffic cannot be reconstructed. Previously stored snapshots remain as collected and are not retroactively cleaned by hostname filtering or QA tags. No visitor identifiers, search queries or form details are included.",
    `Owner workspace: ${origin}/admin/`,
  ];
  return { subject: `LetsAimIt basketball ${kind === "final" ? "final" : "weekly"} report — ${reportDate}`,
    text: lines.join("\n\n"), html: lines.map(line => `<p>${escapeHtml(line)}</p>`).join(""),
    kind, complete, coverageEnd: summary.coverageEnd, issues, summary };
}
