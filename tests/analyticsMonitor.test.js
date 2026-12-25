import test from "node:test";
import assert from "node:assert/strict";
import { MONITOR, monitorSchedule, collectAnalytics, summarizeGsc, buildMonitorReport } from "../supabase/functions/_shared/analytics-monitor.js";

const NOW = "2026-12-26T03:30:00Z";
const gsc = (day, clicks = 0, impressions = 1, position = 9) => ({ keys: [day], clicks, impressions, ctr: impressions ? clicks / impressions : 0, position });
const ga = (day, source, medium, campaign, sessions = 1, users = 1) => ({
  dimensionValues: [day.replaceAll("-", ""), source, medium, campaign].map(value => ({ value })),
  metricValues: [sessions, users].map(value => ({ value: String(value) })),
});
function gaPayload(rows = [], overrides = {}) {
  return { dimensionHeaders: ["date", "sessionSource", "sessionMedium", "sessionCampaignName"].map(name => ({ name })),
    metricHeaders: ["sessions", "totalUsers"].map(name => ({ name, type: "TYPE_INTEGER" })),
    metadata: { timeZone: "Asia/Calcutta" }, rowCount: rows.length, rows, ...overrides };
}
function provider({ page = { rows: [gsc("2026-12-04", 1, 100, 10), gsc("2026-12-05", 9, 1000, 2), gsc("2026-12-19", 1, 2, 8), gsc("2026-12-20", 0, 100, 9)] },
  freshness = { rows: [gsc("2026-12-24", 0, 1, 1)], metadata: { first_incomplete_date: "2026-12-21" } },
  analytics = gaPayload([ga("2026-12-19", "google", "organic", "(organic)", 3, 2), ga("2026-12-19", "letsaimit", "referral", "seo-attribution-check")]), change = () => {} } = {}) {
  const calls = [];
  return { calls, fetchFn: async (url, options) => {
    const body = JSON.parse(options.body), call = { url, options, body }; calls.push(call);
    const special = await change(call, calls.length);
    if (special) return special;
    const data = url.includes("analyticsdata.googleapis.com") ? analytics : body.dimensionFilterGroups ? page : freshness;
    return new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json" } });
  } };
}
async function snapshot(options = {}, now = NOW) {
  const stub = provider(options);
  return { result: await collectAnalytics({ accessToken: "private-token", fetchFn: stub.fetchFn, now }), ...stub };
}

test("monitor dates separate IST scheduling, Pacific GSC calendar and conservative GA lag", () => {
  const schedule = monitorSchedule("2026-12-18T20:00:00Z");
  assert.equal(schedule.localDate, "2026-12-19");
  assert.equal(schedule.pacificDate, "2026-12-18");
  assert.equal(schedule.gscQueryEnd, "2026-12-17");
  assert.equal(schedule.ga4QueryEnd, "2026-12-14");
  assert.equal(schedule.queryStart, "2026-12-04");
  assert.equal(schedule.active, true);
  assert.deepEqual(schedule.dueReports, []);
  assert.deepEqual(monitorSchedule(NOW).dueReports, [{ reportKey: "weekly-2026-12-26", reportDate: "2026-12-26" }]);
  assert.equal(monitorSchedule("2027-01-05T03:30:00Z").hardStopReached, true);
  assert.equal(monitorSchedule("2027-01-06T03:30:00Z").active, false);
  assert.equal(monitorSchedule("2027-01-05T03:30:00Z").gscQueryEnd, MONITOR.end);
  assert.throws(() => monitorSchedule("not a date"), /invalid_monitor_time/);
});

test("cloud retrieval uses fixed properties, exact canonical page and native aggregate dimensions only", async () => {
  const { result, calls } = await snapshot();
  assert.equal(result.gsc.status, "ok"); assert.equal(result.ga4.status, "ok");
  assert.equal(calls.length, 3);
  const page = calls.find(call => call.body.dimensionFilterGroups);
  const freshness = calls.find(call => call.body.aggregationType === "byProperty");
  assert.equal(page.url, "https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Aletsaimit.com/searchAnalytics/query");
  assert.equal(page.body.dimensionFilterGroups[0].filters[0].expression, MONITOR.page);
  assert.equal(page.body.dimensionFilterGroups[0].filters[0].operator, "equals");
  for (const call of [page, freshness]) {
    assert.deepEqual(call.body.dimensions, ["date"]); assert.equal(call.body.dataState, "all");
    assert.equal(call.body.startDate, "2026-12-04"); assert.equal(call.body.endDate, "2026-12-24");
  }
  const analytics = calls.find(call => call.url.includes("analyticsdata"));
  assert.equal(analytics.url, "https://analyticsdata.googleapis.com/v1beta/properties/570594835:runReport");
  assert.deepEqual(analytics.body.dimensions.map(value => value.name), ["date", "sessionSource", "sessionMedium", "sessionCampaignName"]);
  assert.deepEqual(analytics.body.dimensionFilter, { andGroup: { expressions: [
    { filter: { fieldName: "landingPage", stringFilter: { matchType: "EXACT", value: MONITOR.path, caseSensitive: true } } },
    { filter: { fieldName: "hostName", stringFilter: { matchType: "EXACT", value: "letsaimit.com", caseSensitive: true } } },
  ] } });
  assert.equal(analytics.body.dateRanges[0].endDate, "2026-12-22");
  assert.ok(calls.every(call => call.options.redirect === "error" && call.options.signal instanceof AbortSignal));
  assert.ok(calls.every(call => call.options.headers.Authorization === "Bearer private-token"), "omitting the optional GSC token preserves the original service-account requests");
  assert.doesNotMatch(JSON.stringify(calls.map(call => call.body)), /userId|clientId|queryString|landingPagePlusQueryString|pageLocation|"query"|"city"/);
});

test("CTR uses totals and position impression weights, never averages of percentages", () => {
  const result = summarizeGsc([{ date: "2026-12-04", clicks: 1, impressions: 100, position: 10 }, { date: "2026-12-05", clicks: 9, impressions: 1000, position: 2 }],
    { start: "2026-12-04", end: "2026-12-17", finalizedThrough: "2026-12-17" });
  assert.equal(result.clicks, 10); assert.equal(result.impressions, 1100);
  assert.equal(result.ctr, 10 / 1100); assert.equal(result.position, 3000 / 1100);
  assert.equal(result.zeroDays, 12); assert.equal(result.coveredDays, 14); assert.equal(result.complete, true);
});

test("same-range property freshness separates finalized page-zero dates from provider lag", async () => {
  const { result } = await snapshot();
  assert.equal(result.gsc.firstIncompleteDate, "2026-12-21");
  assert.equal(result.gsc.propertyLatestObservedDate, "2026-12-24");
  assert.equal(result.gsc.finalizedThrough, "2026-12-20");
  assert.equal(result.gsc.observation.through, "2026-12-20");
  assert.equal(result.gsc.observation.coveredDays, 2); assert.equal(result.gsc.observation.complete, false);
  assert.equal(result.gsc.observation.ctr, 1 / 102);
  assert.ok(!JSON.stringify(result).includes('"2026-12-24","clicks"'), "site traffic rows are not retained");
});

test("empty property response never fabricates a finalized zero-traffic window", async () => {
  const { result } = await snapshot({ page: {}, freshness: {}, analytics: gaPayload() });
  assert.equal(result.gsc.status, "ok"); assert.equal(result.gsc.finalizedThrough, null);
  assert.equal(result.gsc.observation.coveredDays, 0); assert.equal(result.gsc.observation.complete, false);
  assert.equal(result.gsc.observation.ctr, null);
  assert.ok(result.issues.includes("gsc_no_final_data")); assert.ok(result.issues.includes("ga4_no_observations"));
  const report = buildMonitorReport(result, { reportDate: "2026-12-26", origin: "https://letsaimit.com" });
  assert.match(report.text, /no confirmed finalized coverage/); assert.match(report.text, /not proof of real customers/);
  assert.match(report.text, /No observation-window GA4 rows are available/);
  assert.match(report.text, /does not establish zero visitors or customers/);
  assert.match(report.text, /Synthetic QA\/testing sessions: 0/);
  assert.equal(report.summary.gsc.observation.coveredDays, 0);
  assert.equal(report.complete, false);
});

test("page-empty date can be zero only after successful property-finalization evidence", async () => {
  const { result } = await snapshot({ page: {}, freshness: { rows: [gsc("2027-01-01")] }, analytics: gaPayload() }, "2027-01-05T03:30:00Z");
  assert.equal(result.gsc.observation.complete, true); assert.equal(result.gsc.observation.coveredDays, 14);
  assert.equal(result.gsc.observation.zeroDays, 14); assert.equal(result.gsc.observation.ctr, null);
  assert.equal(result.gsc.observation.impressions, 0);
});

test("privacy projection merges arbitrary provider dimensions to finite buckets, QA stays separate", async () => {
  const { result } = await snapshot({ analytics: gaPayload([
    ga("2026-12-19", "parent@example.invalid", "child name", "medical@example.invalid", 2, 2),
    ga("2026-12-19", "https://private.invalid/?email=secret", "private medium", "private campaign", 4, 3),
    ga("2026-12-19", "chatgpt.com", "referral", "(referral)", 3, 2),
    ga("2026-12-19", "letsaimit", "referral", "seo-attribution-check", 1, 1),
  ]) });
  assert.equal(result.ga4.status, "ok"); assert.equal(result.ga4.nonQaSessions, 9); assert.equal(result.ga4.qaSessions, 1);
  assert.equal(result.ga4.rows.length, 3);
  const other = result.ga4.rows.find(row => row.source === "other");
  assert.equal(other.sessions, 6); assert.equal(other.users, 3);
  assert.equal(result.ga4.usersAreLowerBound, true);
  assert.ok(result.ga4.rows.some(row => row.source === "chatgpt"));
  assert.doesNotMatch(JSON.stringify(result), /parent@|medical@|private\.invalid|child name|private medium|private campaign|email=secret/);
  const report = buildMonitorReport(result, { reportDate: "2026-12-26", origin: "https://letsaimit.com" });
  assert.doesNotMatch(JSON.stringify(report), /parent@|medical@|private\.invalid|private campaign/);
  assert.equal(report.summary.ga4.nonQaSessions, 9); assert.equal(report.summary.ga4.qaSessions, 1);
  assert.match(report.text, /9 non-QA\./);
  assert.match(report.text, /Synthetic QA\/testing sessions: 1 .*excluded from non-QA counts/);
  assert.match(report.text, /untagged testing may remain in non-QA/);
  assert.match(report.text, /Previously stored snapshots remain as collected/);
  assert.match(report.text, /Direct, \(not set\) and other attribution remain unverified/);
  assert.match(report.text, /Sessions do not establish enquiries, registrations or customers/);
});

test("Reddit native sources merge into one finite channel while QA and unknown sources remain distinct", async () => {
  const { result } = await snapshot({ analytics: gaPayload([
    ga("2026-12-19", "reddit", "social", "basketball-free-trial", 2, 2),
    ga("2026-12-19", "reddit.com", "referral", "(referral)", 3, 2),
    ga("2026-12-19", "www.reddit.com", "referral", "(referral)", 2, 1),
    ga("2026-12-19", "reddit", "social", "seo-attribution-check", 1, 1),
    ga("2026-12-19", "reddit.com.evil.test", "referral", "(referral)", 4, 3),
  ]) });
  assert.equal(result.ga4.status, "ok"); assert.equal(result.ga4.nonQaSessions, 11); assert.equal(result.ga4.qaSessions, 1);
  const referrals = result.ga4.rows.find(row => row.source === "reddit" && row.medium === "referral");
  assert.equal(referrals.sessions, 5); assert.equal(referrals.users, 2, "merged users stay a lower-bound maximum, not a sum");
  assert.equal(result.ga4.rows.find(row => row.source === "other").sessions, 4);
  assert.equal(result.ga4.rows.find(row => row.campaign === "seo-attribution-check").source, "reddit");
  assert.equal(result.ga4.rows.length, 4);
  assert.doesNotMatch(JSON.stringify(result), /reddit\.com|evil/);
});

test("provider authorization failures never expose the body or turn missing data into valid zeros", async () => {
  const stub = provider({ change: () => new Response('private-token parent@example.invalid', { status: 403 }) });
  const result = await collectAnalytics({ accessToken: "private-token", fetchFn: stub.fetchFn, now: NOW });
  assert.equal(result.gsc.code, "provider_forbidden"); assert.equal(result.ga4.code, "provider_forbidden");
  assert.equal(result.gsc.status, "unavailable"); assert.equal(result.gsc.observation, null);
  assert.doesNotMatch(JSON.stringify(result), /private-token|parent@/);
  const report = buildMonitorReport(result, { reportDate: "2026-12-26", origin: "https://letsaimit.com" });
  assert.match(report.text, /unavailable data is not zero traffic/); assert.equal(report.complete, false);
});

test("missing token and stopped monitoring perform no provider calls", async () => {
  let calls = 0; const fetchFn = () => { calls += 1; throw new Error("must not call"); };
  const missing = await collectAnalytics({ fetchFn, now: NOW });
  assert.equal(missing.gsc.code, "not_configured"); assert.equal(missing.ga4.code, "not_configured");
  const stopped = await collectAnalytics({ accessToken: "token", fetchFn, now: "2027-01-06T03:30:00Z" });
  assert.equal(stopped.gsc.code, "outside_window"); assert.equal(calls, 0);
});

test("explicit invalid GSC tokens never fall back to the GA4 identity or disable valid GA4 retrieval", async () => {
  for (const gscAccessToken of [null, "", "private token", {}, "x".repeat(8193)]) {
    const stub = provider();
    const result = await collectAnalytics({ accessToken: "synthetic-ga4-only", gscAccessToken, fetchFn: stub.fetchFn, now: NOW });
    assert.equal(result.gsc.code, "not_configured"); assert.equal(result.ga4.status, "ok");
    assert.equal(stub.calls.length, 1); assert.match(stub.calls[0].url, /^https:\/\/analyticsdata[.]googleapis[.]com\//);
    assert.equal(stub.calls[0].options.headers.Authorization, "Bearer synthetic-ga4-only");
    assert.doesNotMatch(JSON.stringify(result), /synthetic-ga4-only|private token/);
  }
  const stub = provider();
  const result = await collectAnalytics({ accessToken: null, gscAccessToken: "synthetic-gsc-only", fetchFn: stub.fetchFn, now: NOW });
  assert.equal(result.gsc.status, "ok"); assert.equal(result.ga4.code, "not_configured");
  assert.equal(stub.calls.length, 2); assert.ok(stub.calls.every(call => call.options.headers.Authorization === "Bearer synthetic-gsc-only"));
});

test("timeouts, throttling, malformed and oversized provider responses have bounded fixed diagnostics", async () => {
  for (const [change, code] of [
    [() => { throw new DOMException("private body", "TimeoutError"); }, "request_failed"],
    [() => new Response("private body", { status: 429 }), "provider_throttled"],
    [() => new Response("{broken private body"), "invalid_response"],
    [() => new Response("{}", { headers: { "Content-Length": "3000000" } }), "response_limit"],
  ]) {
    const { result, calls } = await snapshot({ change });
    assert.equal(calls.length, 3); assert.equal(result.gsc.code, code); assert.equal(result.ga4.code, code);
    assert.doesNotMatch(JSON.stringify(result), /private body/);
  }
});

test("invalid dates, duplicate dates and impossible GSC counts fail closed", async () => {
  for (const page of [
    { rows: [gsc("2026-02-30")] }, { rows: [gsc("2026-12-19"), gsc("2026-12-19")] },
    { rows: [gsc("2026-12-19", 4, 2)] }, { rows: [gsc("2026-12-19", 0, 2, -1)] },
    { rows: [gsc("2026-12-19")], metadata: { first_incomplete_date: "2027-01-01" } },
  ]) assert.equal((await snapshot({ page })).result.gsc.code, "invalid_response");
});

test("GA4 data loss, sampling, thresholding and unknown timezone do not masquerade as complete", async () => {
  for (const [metadata, code] of [
    [{ timeZone: "UTC", dataLossFromOtherRow: true }, "data_loss"],
    [{ timeZone: "UTC", samplingMetadatas: [{ samplesReadCount: "1", samplingSpaceSize: "2" }] }, "sampled"],
    [{ timeZone: "UTC", subjectToThresholding: true }, "thresholded"],
    [{ timeZone: "Parent/Private" }, "invalid_response"],
  ]) {
    const { result } = await snapshot({ analytics: gaPayload([], { metadata }) });
    assert.equal(result.ga4.code, code); assert.equal(result.ga4.rows.length, 0);
  }
});

test("native hostname filtering stays on every GA4 page and retains zero, unknown and separate QA totals", async () => {
  const native = [
    ...Array.from({ length: 1000 }, (_, index) => ({ host: "letsaimit.com", landingPage: MONITOR.path, row: ga("2026-12-19", `unknown-${index}`, "referral", "(referral)", 1, 1) })),
    { host: "letsaimit.com", landingPage: MONITOR.path, row: ga("2026-12-20", "letsaimit", "referral", "seo-attribution-check", 4, 1) },
    { host: "letsaimit.com", landingPage: MONITOR.path, row: ga("2026-12-20", "(direct)", "(none)", "(direct)", 3, 1) },
    { host: "letsaimit.com", landingPage: MONITOR.path, row: ga("2026-12-20", "google", "organic", "(organic)", 0, 0) },
    { host: "uat.letsaimit.com", landingPage: MONITOR.path, row: ga("2026-12-20", "letsaimit", "referral", "seo-attribution-check", 999, 1) },
    { host: "letsaimit-preview.vercel.app", landingPage: MONITOR.path, row: ga("2026-12-20", "(direct)", "(none)", "(direct)", 888, 1) },
    { host: "letsaimit.com", landingPage: "/bengaluru/football-coaching/", row: ga("2026-12-20", "google", "organic", "(organic)", 777, 1) },
  ];
  const stub = provider({ change: call => {
    if (!call.url.includes("analyticsdata")) return null;
    const filters = call.body.dimensionFilter.andGroup.expressions.map(item => item.filter);
    assert.deepEqual(filters.map(filter => filter.fieldName), ["landingPage", "hostName"]);
    assert.ok(filters.every(filter => filter.stringFilter.matchType === "EXACT" && filter.stringFilter.caseSensitive === true));
    assert.equal(filters[0].stringFilter.value, MONITOR.path); assert.equal(filters[1].stringFilter.value, "letsaimit.com");
    const selected = native.filter(item => item.landingPage === filters[0].stringFilter.value && item.host === filters[1].stringFilter.value);
    const offset = Number(call.body.offset), rows = selected.slice(offset, offset + Number(call.body.limit)).map(item => item.row);
    return new Response(JSON.stringify(gaPayload(rows, { rowCount: selected.length })));
  } });
  const result = await collectAnalytics({ accessToken: "synthetic-ga4-sa", gscAccessToken: "synthetic-gsc-owner", fetchFn: stub.fetchFn, now: NOW });
  assert.equal(result.ga4.status, "ok"); assert.equal(result.ga4.rows.length, 4);
  assert.equal(result.ga4.nonQaSessions, 1003); assert.equal(result.ga4.qaSessions, 4); assert.equal(stub.calls.length, 4);
  assert.equal(result.ga4.rows.find(row => row.source === "other").sessions, 1000);
  assert.deepEqual(result.ga4.rows.find(row => row.source === "google"), { date: "2026-12-20", source: "google", medium: "organic", campaign: "(organic)", sessions: 0, users: 0 });
  const gscCalls = stub.calls.filter(call => !call.url.includes("analyticsdata"));
  const ga4Calls = stub.calls.filter(call => call.url.includes("analyticsdata"));
  assert.equal(gscCalls.length, 2); assert.equal(ga4Calls.length, 2);
  assert.ok(gscCalls.every(call => call.options.headers.Authorization === "Bearer synthetic-gsc-owner"));
  assert.ok(ga4Calls.every(call => call.options.headers.Authorization === "Bearer synthetic-ga4-sa"), "every native GA4 page retains the service-account token");
  assert.deepEqual(ga4Calls.map(call => call.body.offset), ["0", "1000"]);
  assert.deepEqual(ga4Calls[0].body.dimensionFilter, ga4Calls[1].body.dimensionFilter);
  assert.doesNotMatch(JSON.stringify(result), /synthetic-ga4-sa|synthetic-gsc-owner|unknown-\d+|uat\.letsaimit|preview\.vercel/);
  const report = buildMonitorReport(result, { reportDate: "2026-12-26", origin: "https://letsaimit.com" });
  assert.equal(report.summary.ga4.nonQaSessions, 1003); assert.equal(report.summary.ga4.qaSessions, 4);
  assert.match(report.text, /Synthetic QA\/testing sessions: 4 .*excluded from non-QA counts/);
  assert.match(report.text, /not proof of real customers/);
  assert.ok(new TextEncoder().encode(JSON.stringify(result)).byteLength <= 32768);
});

test("over-limit GA4 rowcount does not return a silently truncated attribution report", async () => {
  const { result } = await snapshot({ analytics: gaPayload([], { rowCount: 3001 }) });
  assert.equal(result.ga4.status, "unavailable"); assert.equal(result.ga4.code, "result_limit");
  assert.equal(result.gsc.status, "ok");
});

test("final report uses complete window only and distinguishes a provider deadline with gaps", async () => {
  const { result } = await snapshot({ freshness: { rows: [gsc("2027-01-01")] } }, "2027-01-05T03:30:00Z");
  const complete = buildMonitorReport(result, { reportDate: "2027-01-05", origin: "https://letsaimit.com", kind: "final" });
  assert.equal(complete.complete, true); assert.equal(complete.coverageEnd, "2027-01-01");
  assert.equal(complete.summary.gsc.comparableBaseline.expectedDays, 14);
  assert.match(complete.text, /prevent a causal CTR-uplift claim/);
  const partial = buildMonitorReport((await snapshot()).result, { reportDate: "2027-01-05", origin: "https://letsaimit.com", kind: "final" });
  assert.equal(partial.complete, false); assert.equal(partial.coverageEnd, "2026-12-20");
  assert.match(partial.text, /incomplete or provider data unavailable/);
  assert.throws(() => buildMonitorReport(result, { reportDate: "2027-01-05", origin: "https://private.invalid/?email=secret" }), /invalid_report_configuration/);
});

test("catch-up weekly report keeps original date boundary and excludes later dates", async () => {
  const { result } = await snapshot({
    page: { rows: [gsc("2026-12-19", 1, 100), gsc("2027-01-01", 9, 900)] },
    freshness: { rows: [gsc("2027-01-01")] },
    analytics: gaPayload([ga("2026-12-10", "google", "organic", "(organic)", 100), ga("2026-12-19", "google", "organic", "(organic)", 2), ga("2027-01-01", "google", "organic", "(organic)", 10)]),
  }, "2027-01-05T03:30:00Z");
  assert.equal(result.ga4.nonQaSessions, 12, "baseline sessions are excluded from observation totals");
  const report = buildMonitorReport(result, { reportDate: "2026-12-26", origin: "https://letsaimit.com" });
  assert.equal(report.coverageEnd, "2026-12-25"); assert.equal(report.summary.gsc.observation.coveredDays, 7);
  assert.equal(report.summary.gsc.observation.clicks, 1); assert.equal(report.summary.ga4.nonQaSessions, 2);
  assert.equal(report.summary.ga4.queryEnd, "2026-12-25"); assert.equal(report.complete, false);
  assert.equal(report.summary.gsc.comparableBaseline.end, "2026-12-10");
});

test("final coverage does not finish early while GA4 lag excludes final observation days", async () => {
  const { result } = await snapshot({ freshness: { rows: [gsc("2027-01-01")] } }, "2027-01-02T23:30:00Z");
  assert.equal(result.gsc.observation.complete, true);
  const report = buildMonitorReport(result, { reportDate: "2027-01-03", origin: "https://letsaimit.com", kind: "final" });
  assert.equal(report.complete, false); assert.equal(report.summary.ga4.queryEnd, "2026-12-29");
});

test("fixed health projection changes final outcome without retaining HTML or unknown fields", async () => {
  const { result } = await snapshot({ freshness: { rows: [gsc("2027-01-01")] } }, "2027-01-05T03:30:00Z");
  const health = { status: "error", code: "public_contract_mismatch", basketballStatus: 200, canonicalMatches: false, robotsAllowed: true, sitemapContains: true, html: "parent@example.invalid" };
  const report = buildMonitorReport({ ...result, health }, { reportDate: "2027-01-05", origin: "https://letsaimit.com", kind: "final" });
  assert.equal(report.complete, false); assert.ok(report.issues.includes("public_contract_mismatch"));
  assert.doesNotMatch(JSON.stringify(report), /parent@|"html":"parent/);
  assert.deepEqual(Object.keys(report.summary.health).sort(), ["status", "code", "basketballStatus", "canonicalMatches", "robotsAllowed", "sitemapContains"].sort());
  assert.throws(() => buildMonitorReport({ ...result, health: { ...health, code: "parent@example.invalid" } }, { reportDate: "2027-01-05", origin: "https://letsaimit.com" }), /invalid_monitor_health/);
});

test("GA4 repeated native rows are rejected rather than double-counted", async () => {
  const row = ga("2026-12-19", "google", "organic", "(organic)");
  const { result } = await snapshot({ analytics: gaPayload([row, row]) });
  assert.equal(result.ga4.code, "invalid_response"); assert.equal(result.ga4.rows.length, 0);
});

test("baseline Direct does not flag current attribution when observation sessions are organic", async () => {
  const { result } = await snapshot({ analytics: gaPayload([
    ga("2026-12-10", "(direct)", "(none)", "(direct)", 4, 2),
    ga("2026-12-19", "google", "organic", "(organic)", 2, 1),
  ]) });
  assert.equal(result.ga4.rows.length, 2, "baseline remains available for context");
  assert.equal(result.ga4.nonQaSessions, 2);
  assert.equal(result.issues.includes("ga4_unattributed_sessions"), false);
  assert.equal(result.issues.includes("ga4_no_observations"), false);
});

test("baseline-only GA4 data still reports no current observations; current Direct is informational", async () => {
  const baseline = ga("2026-12-10", "(direct)", "(none)", "(direct)", 4, 2);
  const { result } = await snapshot({ analytics: gaPayload([baseline]) });
  assert.equal(result.ga4.rows.length, 1);
  assert.equal(result.ga4.nonQaSessions, 0);
  assert.ok(result.issues.includes("ga4_no_observations"));
  assert.equal(result.issues.includes("ga4_unattributed_sessions"), false);
  const current = (await snapshot({ analytics: gaPayload([baseline, ga("2026-12-19", "(direct)", "(none)", "(direct)")]) })).result;
  assert.ok(current.issues.includes("ga4_unattributed_sessions"));
  assert.equal(current.issues.includes("ga4_no_observations"), false);
  const report = buildMonitorReport(current, { reportDate: "2026-12-26", origin: "https://letsaimit.com" });
  assert.match(report.text, /historical Direct traffic cannot be reconstructed/);
  assert.match(report.text, /20 December 2026.*description.*title was retained/);
  assert.match(report.text, /not an isolated title experiment/);
  assert.doesNotMatch(report.text, /Direct.*(?:broken|defect|failure)/i);
});
