import { BLOG_GROWTH_MONITOR, collectBlogGrowth, buildBlogGrowthReport } from './blog-growth-monitor.js';
import { drainBlogMonitorReports, blogMonitorAuthorized, blogMonitorResponse,
  validBlogMonitorDate, validReportingToken } from './blog-index-monitor-worker.js';

const ORIGINS = new Set(['https://letsaimit.com', 'https://uat.letsaimit.com']);
const FAILURES = new Set(['google_auth_unavailable', 'provider_unauthorized', 'provider_forbidden', 'provider_throttled',
  'request_failed', 'provider_unavailable', 'invalid_response', 'response_limit', 'result_limit', 'data_loss',
  'thresholded', 'sampled', 'deadline_exceeded']);

/** Completed IST days, clamped to publication; the first day is explicitly partial. */
export function blogBusinessWindow(now) {
  const value = new Date(now);
  if (!Number.isFinite(value.getTime())) throw new Error('invalid_time');
  const parts = new Intl.DateTimeFormat('en', {timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'}).formatToParts(value);
  const day = ['year', 'month', 'day'].map(type => parts.find(part => part.type === type).value).join('-');
  const publication = Date.parse(BLOG_GROWTH_MONITOR.start + 'T00:00:00+05:30');
  const midnight = Date.parse(day + 'T00:00:00+05:30');
  if (value.getTime() <= publication) return null;
  const end = midnight > publication ? midnight : value.getTime();
  return {begin: new Date(Math.max(publication, end - 7 * 86400000)).toISOString(), end: new Date(end).toISOString()};
}

function collectionFailure(snapshot) {
  const errors = [snapshot?.gsc, snapshot?.ga4].filter(value => value?.status === 'unavailable').map(value => value.code);
  if (errors.includes('provider_throttled')) return 'provider_throttled';
  if (errors.length) return FAILURES.has(errors[0]) ? errors[0] : 'invalid_response';
  return snapshot?.business === null ? 'business_unavailable' : '';
}

/** Same cloud wake and approved transport; caller input never selects work. */
export function createBlogGrowthMonitorHandler({secret, origin, rpc, acquireGscToken, acquireToken, sendEmail,
  assertReady = () => {}, assertMailReady = () => {}, fetchFn = fetch,
  collect = collectBlogGrowth, buildReport = buildBlogGrowthReport, clock = Date.now, log = _entry => {}}) {
  return async request => {
    const supplied = request.headers.get('x-letsaimit-correlation');
    const correlation = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(supplied || '') ? supplied : crypto.randomUUID();
    const started = clock(), counts = {collected: 0, providersOk: 0, reportsQueued: 0, sent: 0, failed: 0, unconfirmed: 0, skipped: 0};
    const withinBudget = () => clock() - started < 80000;
    let status = 200, code = 'ok';
    try {
      if (request.method !== 'POST') {status = 405; code = 'method_not_allowed'; return blogMonitorResponse(status, {ok: false, error: code}, correlation);}
      if (typeof secret !== 'string' || secret.length < 32) {status = 503; code = 'not_configured'; return blogMonitorResponse(status, {ok: false, error: code}, correlation);}
      if (!blogMonitorAuthorized(request.headers.get('authorization'), secret)) {status = 401; code = 'unauthorized'; return blogMonitorResponse(status, {ok: false, error: code}, correlation);}
      try {if (!ORIGINS.has(origin)) throw new Error(); await assertReady();}
      catch {status = 503; code = 'not_configured'; return blogMonitorResponse(status, {ok: false, error: code, ...counts}, correlation);}
      const job = await rpc('claim_blog_growth_monitor', {});
      if (!job) {counts.skipped++; return blogMonitorResponse(200, {ok: true, ...counts}, correlation);}
      let snapshot = null, weeklyContent = null, failure = '';
      try {
        if (job.settings?.targetOrigin !== origin || !validBlogMonitorDate(job.logicalDate)
          || job.settings.weeklyReportDate !== null && !validBlogMonitorDate(job.settings.weeklyReportDate)
          || job.settings.cohortVersion !== undefined && ![1, 2].includes(job.settings.cohortVersion)) throw new Error('configuration_error');
        // Missing SQL marker means the old strict ten-row backend is still live.
        const cohortVersion = job.settings.cohortVersion ?? 1;
        const now = new Date(clock()), window = blogBusinessWindow(now);
        const token = async acquire => {try {const value = await acquire(); return validReportingToken(value) ? value : '';} catch {return '';}};
        const [gscAccessToken, ga4AccessToken, business] = await Promise.all([
          token(acquireGscToken), token(acquireToken),
          window ? Promise.resolve().then(() => rpc('get_blog_growth_enquiry_metrics', {p_begin: window.begin, p_end: window.end})).catch(() => null) : null,
        ]);
        snapshot = await collect({now, fetchFn, gscAccessToken, ga4AccessToken, cohortVersion,
          gscAuthError: gscAccessToken ? '' : 'google_auth_unavailable',
          ga4AuthError: ga4AccessToken ? '' : 'google_auth_unavailable', business});
        failure = collectionFailure(snapshot);
        counts.providersOk = Number(snapshot?.gsc?.status === 'ok') + Number(snapshot?.ga4?.status === 'ok');
      } catch (error) {failure = error?.message === 'configuration_error' ? 'not_configured' : 'provider_unavailable';}
      if (validBlogMonitorDate(job.settings?.weeklyReportDate)) {
        try {weeklyContent = buildReport(snapshot, {reportDate: job.settings.weeklyReportDate, indexing: job.indexing ?? null});}
        catch {failure ||= 'provider_unavailable';}
      }
      const saved = await rpc('finish_blog_growth_monitor', {p_id: job.id, p_lease_token: job.leaseToken,
        p_snapshot: snapshot, p_weekly_content: weeklyContent, p_failure_code: failure});
      if (saved?.saved !== true || !Number.isSafeInteger(saved.reportsQueued) || saved.reportsQueued < 0) throw new Error('worker_unavailable');
      counts.collected = Number(snapshot !== null); counts.reportsQueued = saved.reportsQueued;
      if (failure) {counts.failed++; status = 503; code = failure;}
      // The indexing duty also drains this same leased outbox on every wake.
      // Drain freshly queued growth mail now rather than waiting for recovery.
      if (counts.reportsQueued > 0) await drainBlogMonitorReports({rpc, sendEmail, assertMailReady, counts, withinBudget});
      return blogMonitorResponse(status, {ok: status === 200, ...(code === 'ok' ? {} : {error: code}), ...counts}, correlation);
    } catch {status = 503; code = 'worker_unavailable'; return blogMonitorResponse(status, {ok: false, error: code, ...counts}, correlation);}
    finally {try {log({stage: 'blog_growth_monitor', correlation, status, code, counts, elapsedMs: Math.max(0, Math.floor(clock() - started))});} catch { /* Bounded diagnostics only. */ }}
  };
}
