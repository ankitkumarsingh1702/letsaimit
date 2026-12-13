import { BILLING_VALIDATION_REASONS, BILLING_REQUEST_STAGES } from './razorpay-billing.js';
const STAGES = new Set(['notification_worker', 'billing_worker', 'coaching_worker']);
const REASONS = new Set(['method_not_allowed', 'unauthorized', 'not_configured', 'dynamic_email_not_enabled', 'worker_unavailable']);
const JOB_REASONS = new Set(['provider_unavailable', 'configuration_error', 'send_failure', 'invoice_missing', 'provider_mismatch', 'creation_ambiguous']);
const COUNTS = ['processed', 'sent', 'failedAttempts', 'skipped', 'unconfirmed', 'completed', 'deferred'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PROVIDER_OPERATIONS = new Set(['create', 'save_created', 'reconcile', 'cancel']);
const VALIDATION_REASONS = new Set(BILLING_VALIDATION_REASONS);
const REQUEST_STAGES = new Set(BILLING_REQUEST_STAGES);
const PROVIDER_CODES = new Set(['provider_rejected', 'provider_retry', 'provider_ambiguous', 'provider_unavailable', 'provider_not_configured', 'invalid_bill', 'invalid_provider_snapshot', 'provider_duplicate_invoice']);
const bounded = value => Number.isSafeInteger(value) && value >= 0 ? Math.min(value, 1000000) : 0;

/** A terminal diagnostic for an existing worker, never a payload/provider error log. */
export function withWorkerDiagnostics(stage, handler, { log = (_entry) => {}, clock = Date.now } = {}) {
  if (!STAGES.has(stage)) throw new TypeError('invalid_diagnostic_stage');
  return async request => {
    const supplied = request.headers.get('x-letsaimit-correlation');
    const correlation = UUID.test(supplied || '') ? supplied.toLowerCase() : crypto.randomUUID();
    const started = clock();
    const jobReasons = new Set();
    const providerFailures = new Map();
    let response;
    let data = {};
    try {
      response = await handler(request, {
        reason: value => { if (JOB_REASONS.has(value)) jobReasons.add(value); },
        providerFailure: (operation, error) => {
          if (stage !== 'billing_worker' || !PROVIDER_OPERATIONS.has(operation) || !PROVIDER_CODES.has(error?.code)) return;
          const status = Number.isInteger(error.status) && error.status >= 400 && error.status <= 599 ? error.status : 0;
          const validationReason = VALIDATION_REASONS.has(error.validationReason) ? error.validationReason : "";
          const requestStage = REQUEST_STAGES.has(error.requestStage) ? error.requestStage : "";
          const key = `${operation}:${error.code}:${status}:${validationReason}:${requestStage}`;
          const previous = providerFailures.get(key);
          if (previous) previous.count = bounded(previous.count + 1);
          else if (providerFailures.size < 6) providerFailures.set(key, { operation, code: error.code, status, ...(validationReason ? { validationReason } : {}), ...(requestStage ? { requestStage } : {}), count: 1 });
        },
      });
      // Worker response DTOs contain counts and fixed errors. Select only the
      // allowlisted numeric fields even if a future DTO accidentally adds PII.
      try { data = await response.clone().json(); } catch { /* A malformed DTO is never logged. */ }
      return new Response(response.body, { status: response.status, statusText: response.statusText,
        headers: new Headers([...response.headers, ['X-Request-Id', correlation]]) });
    } finally {
      const counts = Object.fromEntries(COUNTS.map(name => [name, bounded(data?.[name])]));
      if (stage === 'coaching_worker') {
        for (const name of ['claimed', 'sent', 'unconfirmed']) counts[`parent${name[0].toUpperCase()}${name.slice(1)}`] = bounded(data?.parentAttendance?.[name]);
      }
      const reasons = [];
      if (REASONS.has(data?.error)) reasons.push(data.error);
      reasons.push(...jobReasons);
      if (counts.failedAttempts) reasons.push('delivery_attempt_failed');
      if (counts.deferred) reasons.push('job_deferred');
      if (counts.skipped) reasons.push('job_ineligible');
      if (counts.unconfirmed || counts.parentUnconfirmed) reasons.push('acknowledgement_unconfirmed');
      if (!response) reasons.push('worker_unavailable');
      const entry = { stage, correlation, outcome: !response || response.status >= 500 ? 'unavailable'
        : response.status >= 400 ? 'rejected' : reasons.some(reason => reason !== 'job_ineligible') ? 'partial' : 'completed',
      reasons, counts, elapsedMs: bounded(Math.max(0, Math.floor(clock() - started))) };
      if (providerFailures.size) entry.providerFailures = [...providerFailures.values()];
      // Diagnostics cannot reject a save/send or turn logger failure into a retry.
      try { const pending = log(entry); pending?.catch?.(() => {}); } catch { /* Logging is best effort. */ }
    }
  };
}
