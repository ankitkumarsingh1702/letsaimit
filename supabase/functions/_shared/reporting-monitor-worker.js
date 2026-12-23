import { createAnalyticsMonitorHandler } from './analytics-monitor-worker.js';
import { createBlogIndexMonitorHandler } from './blog-index-monitor-worker.js';
import { createBlogGrowthMonitorHandler } from './blog-growth-monitor-worker.js';

const CODES = new Set(['method_not_allowed', 'not_configured', 'unauthorized', 'configuration_error',
  'google_not_configured', 'google_auth_unavailable', 'provider_unavailable', 'worker_unavailable',
  'provider_unauthorized', 'provider_forbidden', 'provider_throttled', 'request_failed',
  'invalid_response', 'response_limit', 'deadline_exceeded', 'public_health_unavailable',
  'result_limit', 'data_loss', 'thresholded', 'sampled', 'business_unavailable']);
const COUNTERS = ['collected', 'providersOk', 'inspected', 'indexed', 'liveIssues', 'reportsQueued',
  'completed', 'sent', 'failed', 'unconfirmed', 'skipped'];

async function summarize(result) {
  if (result.status !== 'fulfilled' || !(result.value instanceof Response)) {
    return { ok: false, status: 503, error: 'worker_unavailable', counts: {} };
  }
  const response = result.value;
  let value;
  try { value = await response.json(); } catch { value = null; }
  const counts = {};
  for (const key of COUNTERS) {
    if (Number.isSafeInteger(value?.[key]) && value[key] >= 0 && value[key] <= 100000) counts[key] = value[key];
  }
  const ok = response.status === 200 && value?.ok === true;
  return { ok, status: ok ? 200 : [401, 405, 503].includes(response.status) ? response.status : 503,
    ...(ok ? {} : { error: CODES.has(value?.error) ? value.error : 'worker_unavailable' }), counts };
}

/** One cloud wake, independently leased duties. No request body selects work or recipients. */
export function createReportingMonitorHandler({ acquireOwnerGscToken, acquireToken,
  analyticsFactory = createAnalyticsMonitorHandler, blogFactory = createBlogIndexMonitorHandler,
  growthFactory = createBlogGrowthMonitorHandler,
  clock = Date.now, log = _entry => {}, ...shared }) {
  return async request => {
    const supplied = request.headers.get('x-letsaimit-correlation');
    const correlation = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(supplied || '') ? supplied : crypto.randomUUID();
    const headers = new Headers(request.headers);
    headers.set('x-letsaimit-correlation', correlation);
    const started = clock();
    let ownerToken, serviceToken;
    const owner = () => {
      if (typeof acquireOwnerGscToken !== 'function') return Promise.reject(new Error('google_auth_unavailable'));
      ownerToken ??= Promise.resolve().then(() => acquireOwnerGscToken());
      return ownerToken;
    };
    const service = () => {
      if (typeof acquireToken !== 'function') return Promise.reject(new Error('google_auth_unavailable'));
      serviceToken ??= Promise.resolve().then(() => acquireToken());
      return serviceToken;
    };
    // Both existing handlers ignore the body. Do not duplicate or consume arbitrary input streams.
    const makeRequest = () => new Request(request.url, { method: request.method, headers });
    const common = { ...shared, clock, log };
    const results = await Promise.allSettled([
      Promise.resolve().then(() => analyticsFactory({ ...common, acquireToken: service,
        acquireGscToken: typeof acquireOwnerGscToken === 'function' ? owner : undefined })(makeRequest())),
      Promise.resolve().then(() => blogFactory({ ...common, acquireGscToken: owner })(makeRequest())),
      Promise.resolve().then(() => growthFactory({ ...common, acquireToken: service, acquireGscToken: owner })(makeRequest())),
    ]);
    const [analytics, blogIndexing, blogGrowth] = await Promise.all(results.map(summarize));
    const duties = [analytics, blogIndexing, blogGrowth];
    const ok = duties.every(duty => duty.ok);
    const statuses = duties.map(duty => duty.status);
    const status = ok ? 200 : statuses.every(value => value === 401) ? 401
      : statuses.every(value => value === 405) ? 405 : 503;
    try { log({ stage: 'reporting_monitor', correlation, status, code: ok ? 'ok' : 'worker_unavailable',
      counts: { succeeded: duties.filter(duty => duty.ok).length, failed: duties.filter(duty => !duty.ok).length },
      elapsedMs: Math.max(0, Math.floor(clock() - started)) }); } catch { /* best effort */ }
    return new Response(JSON.stringify({ ok, analytics, blogIndexing, blogGrowth }), { status,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Request-Id': correlation } });
  };
}
