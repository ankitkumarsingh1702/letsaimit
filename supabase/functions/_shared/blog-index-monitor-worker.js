import { timingSafeEqual } from 'node:crypto';
import { collectBlogIndexing, summarizeBlogIndexing, buildBlogIndexReport } from './blog-index-monitor.js';
import { isSingleMailbox } from './notification-worker.js';
import { isDefiniteSmtpRejection } from './smtp-delivery.js';

const ORIGINS = new Set(['https://letsaimit.com', 'https://uat.letsaimit.com']);
const INSPECTION_FAILURES = new Set(['google_auth_unavailable', 'provider_unauthorized', 'provider_forbidden',
  'provider_throttled', 'request_failed', 'provider_unavailable', 'invalid_response', 'response_limit', 'deadline_exceeded']);
const response = (status, body, correlation) => new Response(JSON.stringify(body), {status,
  headers: {'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Request-Id': correlation}});
function authorized(value, secret) {
  if (typeof secret !== 'string' || secret.length < 32 || typeof value !== 'string') return false;
  const expected = new TextEncoder().encode('Bearer ' + secret), received = new TextEncoder().encode(value);
  return expected.length === received.length && timingSafeEqual(expected, received);
}
const tokenUsable = value => typeof value === 'string' && value.length > 0 && value.length <= 8192 && /^[\x21-\x7e]+$/.test(value);
const safeDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const count = value => Number.isInteger(value) && value >= 0 && value <= 10 ? value : 0;
function collectionFailure(snapshot) {
  const errors = snapshot?.pages?.map(page => page.inspectionCode).filter(code => code !== 'ok') ?? [];
  if (errors.includes('provider_throttled')) return 'provider_throttled';
  if (errors.length) return INSPECTION_FAILURES.has(errors[0]) ? errors[0] : 'invalid_response';
  return snapshot?.pages?.some(page => page.liveCode !== 'ok') ? 'public_health_unavailable' : '';
}
function validContent(content) {
  return content && typeof content === 'object' && !Array.isArray(content)
    && Object.keys(content).length === 3 && ['subject', 'text', 'html'].every(key => typeof content[key] === 'string' && content[key].length > 0)
    && !/[\r\n\u0000]/.test(content.subject);
}


/** Shared current-admin outbox, including reports produced after indexing completes. */
export async function drainBlogMonitorReports({rpc, sendEmail, assertMailReady, counts, withinBudget}) {
  // Delivery has its own SQL leases and can drain after collection has completed.
  for (let index = 0; index < 8 && withinBudget(); index += 1) {
    const report = await rpc('claim_blog_index_monitor_report', {});
    if (!report) break;
    let outcome = 'not_sent', accepted = false, sendStarted = false;
    try {
      const ready = await rpc('prepare_blog_index_monitor_report', {p_id: report.id, p_lease_token: report.leaseToken});
      if (!ready) { counts.skipped += 1; continue; }
      await assertMailReady();
      if (!isSingleMailbox(ready.recipientEmail) || !validContent(ready.content)) throw new Error('invalid_report');
      if (!withinBudget()) throw new Error('time_budget_exhausted');
      // This SQL transition rechecks CURRENT admin membership immediately before SMTP.
      if (await rpc('begin_blog_index_monitor_report_send', {p_id: report.id, p_lease_token: report.leaseToken}) !== true) throw new Error('send_not_authorized');
      if (!withinBudget()) throw new Error('time_budget_exhausted');
      sendStarted = true; outcome = 'unconfirmed';
      const result = await sendEmail({recipientEmail: ready.recipientEmail, ...ready.content, messageId: `<blog-index-${report.id}@letsaimit.com>`});
      if (result?.accepted !== true) { if (result?.accepted === false) outcome = 'not_sent'; throw new Error('transport_failure'); }
      accepted = true;
      if (await rpc('finish_blog_index_monitor_report', {p_id: report.id, p_lease_token: report.leaseToken, p_outcome: 'sent', p_failure_code: ''}) === true) counts.sent += 1;
      else counts.unconfirmed += 1;
    } catch (error) {
      if (!sendStarted) outcome = 'not_sent';
      if (!accepted) counts.failed += 1;
      if (!accepted && outcome === 'unconfirmed' && isDefiniteSmtpRejection(error)) outcome = 'not_sent';
      try {
        const saved = await rpc('finish_blog_index_monitor_report', {p_id: report.id, p_lease_token: report.leaseToken,
          p_outcome: outcome, p_failure_code: outcome === 'unconfirmed' ? 'delivery_unconfirmed' : 'transport_failure'});
        if (saved !== true || outcome === 'unconfirmed') counts.unconfirmed += 1;
      } catch { counts.unconfirmed += 1; }
    }
  }
}

/** One fixed cohort. Caller bodies never select a URL, credential, recipient or date. */
export function createBlogIndexMonitorHandler({secret, origin, rpc, acquireGscToken, sendEmail,
  assertReady = () => {}, assertMailReady = () => {}, fetchFn = fetch,
  collect = collectBlogIndexing, buildReport = buildBlogIndexReport, clock = Date.now, log = _entry => {}}) {
  return async request => {
    const supplied = request.headers.get('x-letsaimit-correlation');
    const correlation = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(supplied || '') ? supplied : crypto.randomUUID();
    const started = clock();
    const counts = {collected: 0, inspected: 0, indexed: 0, liveIssues: 0, reportsQueued: 0, completed: 0, sent: 0, failed: 0, unconfirmed: 0, skipped: 0};
    const withinBudget = () => clock() - started < 80000;
    let status = 200, code = 'ok';
    try {
      if (request.method !== 'POST') { status = 405; code = 'method_not_allowed'; return response(status, {ok: false, error: code}, correlation); }
      if (typeof secret !== 'string' || secret.length < 32) { status = 503; code = 'not_configured'; return response(status, {ok: false, error: code}, correlation); }
      if (!authorized(request.headers.get('authorization'), secret)) { status = 401; code = 'unauthorized'; return response(status, {ok: false, error: code}, correlation); }
      try {
        if (!ORIGINS.has(origin)) throw new Error();
        await assertReady();
      } catch { status = 503; code = 'not_configured'; return response(status, {ok: false, error: code, ...counts}, correlation); }

      const job = await rpc('claim_blog_index_monitor', {});
      if (job) {
        let snapshot = null, weeklyContent = null, completionContent = null, failure = '';
        try {
          if (job.settings?.targetOrigin !== origin || !safeDate(job.logicalDate)
            || job.settings.weeklyReportDate !== null && !safeDate(job.settings.weeklyReportDate)) throw new Error('configuration_error');
          let accessToken = '', authError = '';
          try {
            const acquired = await acquireGscToken();
            if (!tokenUsable(acquired)) throw new Error();
            accessToken = acquired;
          } catch { authError = 'google_auth_unavailable'; }
          // An owner-refresh failure still records the independently observed public HTTP state.
          snapshot = await collect({accessToken, authError, fetchFn, now: new Date(clock())});
          failure = collectionFailure(snapshot);
          const summary = summarizeBlogIndexing(snapshot);
          counts.inspected = count(summary.inspected);
          counts.indexed = count(summary.indexed);
          counts.liveIssues = count(summary.liveIssues);
          if (summary.complete) completionContent = buildReport(snapshot, {kind: 'complete', reportDate: job.logicalDate, history: job.history ?? []});
        } catch (error) {
          failure = error?.message === 'configuration_error' ? 'not_configured' : 'provider_unavailable';
        }
        // A due weekly error report remains useful when no snapshot could be collected.
        if (safeDate(job.settings?.weeklyReportDate)) {
          try { weeklyContent = buildReport(snapshot, {kind: 'weekly', reportDate: job.settings.weeklyReportDate, history: job.history ?? []}); }
          catch { failure ||= 'provider_unavailable'; }
        }
        const saved = await rpc('finish_blog_index_monitor', {p_id: job.id, p_lease_token: job.leaseToken,
          p_snapshot: snapshot, p_weekly_content: weeklyContent, p_completion_content: completionContent, p_failure_code: failure});
        if (!saved || saved.saved !== true || !Number.isInteger(saved.reportsQueued) || saved.reportsQueued < 0 || typeof saved.completed !== 'boolean') throw new Error('worker_unavailable');
        counts.collected = Number(snapshot !== null);
        counts.reportsQueued = saved.reportsQueued;
        counts.completed = Number(saved.completed);
        if (failure) { counts.failed += 1; status = 503; code = failure; }
      } else counts.skipped += 1;

      await drainBlogMonitorReports({rpc, sendEmail, assertMailReady, counts, withinBudget});
      return response(status, {ok: status === 200, ...(code === 'ok' ? {} : {error: code}), ...counts}, correlation);
    } catch {
      status = 503; code = 'worker_unavailable';
      return response(status, {ok: false, error: code, ...counts}, correlation);
    } finally {
      try { log({stage: 'blog_index_monitor', correlation, status, code, counts, elapsedMs: Math.max(0, Math.floor(clock() - started))}); }
      catch { /* Diagnostics never retain raw errors or block the worker. */ }
    }
  };
}

export { authorized as blogMonitorAuthorized, response as blogMonitorResponse, safeDate as validBlogMonitorDate, tokenUsable as validReportingToken };
