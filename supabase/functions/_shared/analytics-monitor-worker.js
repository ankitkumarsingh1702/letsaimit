import { timingSafeEqual } from 'node:crypto';
import { collectAnalytics, buildMonitorReport, monitorSchedule } from './analytics-monitor.js';
import { isSingleMailbox } from './notification-worker.js';
import { isDefiniteSmtpRejection } from './smtp-delivery.js';

const ORIGINS = new Set(['https://letsaimit.com', 'https://uat.letsaimit.com']);
const PAGE = '/bengaluru/basketball-coaching/';
function googlebotAllowed(robots) {
  const groups = []; let current = null;
  for (const line of robots.split(/\r?\n/)) {
    const match = line.replace(/#.*$/, '').trim().match(/^(user-agent|allow|disallow)\s*:\s*(.*)$/i);
    if (!match) continue;
    const key = match[1].toLowerCase(), value = match[2].trim();
    if (key === 'user-agent') {
      if (!current || current.rules.length) { current = { agents: [], rules: [] }; groups.push(current); }
      current.agents.push(value.toLowerCase());
    } else if (current && value) current.rules.push({ allow: key === 'allow', path: value });
  }
  const specific = groups.filter(group => group.agents.includes('googlebot'));
  const selected = specific.length ? specific : groups.filter(group => group.agents.includes('*'));
  let best = null;
  for (const rule of selected.flatMap(group => group.rules)) {
    const pattern = rule.path.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$');
    if (!new RegExp(`^${pattern}`).test(PAGE)) continue;
    const length = rule.path.replace(/[\*$]/g, '').length;
    if (!best || length > best.length || length === best.length && rule.allow) best = { length, allow: rule.allow };
  }
  return best?.allow !== false;
}
const json = (status, body, correlation) => new Response(JSON.stringify(body), { status,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Request-Id': correlation } });
const authorized = (value, secret) => {
  if (typeof secret !== 'string' || secret.length < 32 || typeof value !== 'string') return false;
  const expected = new TextEncoder().encode(`Bearer ${secret}`), received = new TextEncoder().encode(value);
  return expected.length === received.length && timingSafeEqual(expected, received);
};

/** Fixed public HTTP checks execute no JS and never generate GA4 activity. */
export async function inspectMonitorPublicPage({ origin, fetchFn = fetch }) {
  if (!ORIGINS.has(origin)) throw new Error('configuration_error');
  const health = { status: 'error', code: 'public_health_unavailable', basketballStatus: 0,
    canonicalMatches: false, robotsAllowed: false, sitemapContains: false };
  try {
    const results = await Promise.all([PAGE, '/robots.txt', '/sitemap.xml'].map(path => fetchFn(origin + path,
      { redirect: 'error', signal: AbortSignal.timeout(8000), headers: { Accept: path.endsWith('.xml') ? 'application/xml' : 'text/html,text/plain' } })));
    health.basketballStatus = results[0].status;
    if (results.some(r => !r.ok)) return health;
    const values = await Promise.all(results.map(async r => {
      const value = await r.text(); if (value.length > 2_000_000) throw new Error(); return value;
    }));
    health.canonicalMatches = values[0].includes(`rel="canonical" href="${origin + PAGE}"`) || values[0].includes(`href="${origin + PAGE}" rel="canonical"`);
    const staging = origin === 'https://uat.letsaimit.com';
    const noindex = /<meta\s[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(values[0]);
    health.robotsAllowed = staging ? noindex : !noindex && googlebotAllowed(values[1]);
    health.sitemapContains = staging ? !/<loc>/i.test(values[2]) : values[2].includes(`<loc>${origin + PAGE}</loc>`);
    health.status = health.canonicalMatches && health.robotsAllowed && health.sitemapContains ? 'ok' : 'error';
    health.code = health.status === 'ok' ? 'ok' : 'public_contract_mismatch';
  } catch { /* Never retain raw HTML, provider exceptions or redirected URLs. */ }
  return health;
}

/** Backend-only, fixed scope. Bodies cannot select properties, dates or recipients. */
export function createAnalyticsMonitorHandler({ secret, origin, rpc, acquireToken, sendEmail,
  acquireGscToken = accessToken => accessToken,
  assertReady = () => {}, assertMailReady = () => {}, fetchFn = fetch,
  collect = collectAnalytics, buildReport = buildMonitorReport, schedule = monitorSchedule,
  inspectPublic = inspectMonitorPublicPage, clock = Date.now, log = _entry => {} }) {
  return async request => {
    const supplied = request.headers.get('x-letsaimit-correlation');
    const correlation = /^[0-9a-f-]{36}$/i.test(supplied || '') ? supplied : crypto.randomUUID();
    const started = clock(), counts = { collected: 0, providersOk: 0, reportsQueued: 0, sent: 0, failed: 0, unconfirmed: 0, skipped: 0 };
    let status = 200, code = 'ok';
    try {
      if (request.method !== 'POST') { status = 405; code = 'method_not_allowed'; return json(status, { ok: false, error: code }, correlation); }
      if (typeof secret !== 'string' || secret.length < 32) { status = 503; code = 'not_configured'; return json(status, { ok: false, error: code }, correlation); }
      if (!authorized(request.headers.get('authorization'), secret)) { status = 401; code = 'unauthorized'; return json(status, { ok: false, error: code }, correlation); }
      if (!ORIGINS.has(origin)) throw new Error('configuration_error');
      await assertReady();
      const job = await rpc('claim_analytics_monitor', {});
      if (job) {
        let snapshot = null, reports = [], failure = '';
        try {
          if (job.settings?.targetOrigin !== origin) throw new Error('configuration_error');
          const token = await acquireToken();
          const gscToken = await acquireGscToken(token);
          if (typeof gscToken !== 'string' || !gscToken || gscToken.length > 8192 || /\s/.test(gscToken)) throw new Error('google_auth_unavailable');
          snapshot = await collect({ accessToken: token, gscAccessToken: gscToken, fetchFn, now: new Date(clock()) });
          snapshot.health = await inspectPublic({ origin, fetchFn });
          counts.collected = 1;
          counts.providersOk = Number(snapshot.gsc?.status === 'ok') + Number(snapshot.ga4?.status === 'ok');
          if (counts.providersOk !== 2 || snapshot.health.status !== 'ok') failure = 'provider_unavailable';
          const plan = schedule(new Date(clock()));
          reports = plan.dueReports.map(due => ({ ...due, content: buildReport(snapshot, { reportDate: due.reportDate, origin, kind: 'weekly' }) }));
          if (plan.finalEligible) {
            const final = buildReport(snapshot, { reportDate: plan.localDate, origin, kind: 'final' });
            if (final.complete || plan.hardStopReached) reports.push({ reportKey: 'final-2027-01-01', reportDate: plan.localDate, content: final });
          }
        } catch (error) {
          failure = error?.message === 'configuration_error' ? 'not_configured'
            : ['google_not_configured', 'google_auth_unavailable'].includes(error?.message) ? error.message : 'provider_unavailable';
          counts.failed += 1;
        }
        const saved = await rpc('finish_analytics_monitor', { p_id: job.id, p_lease_token: job.leaseToken,
          p_snapshot: snapshot, p_reports: reports, p_failure_code: failure });
        if (saved !== true) throw new Error('worker_unavailable');
        counts.reportsQueued = reports.length;
        if (failure) { status = 503; code = failure; }
      } else counts.skipped += 1;

      // Delivery remains independently drainable after the last collection.
      for (let index = 0; index < 8 && clock() - started < 80000; index++) {
        const job = await rpc('claim_analytics_monitor_report', {});
        if (!job) break;
        let outcome = 'not_sent', accepted = false;
        try {
          const ready = await rpc('prepare_analytics_monitor_report', { p_id: job.id, p_lease_token: job.leaseToken });
          if (!ready) { counts.skipped += 1; continue; }
          await assertMailReady();
          if (!isSingleMailbox(ready.recipientEmail) || !ready.content?.subject || !ready.content?.text || !ready.content?.html) throw new Error('invalid_report');
          if (await rpc('begin_analytics_monitor_report_send', { p_id: job.id, p_lease_token: job.leaseToken }) !== true) throw new Error('send_not_authorized');
          outcome = 'unconfirmed';
          const result = await sendEmail({ recipientEmail: ready.recipientEmail, ...ready.content, messageId: `<${job.id}@letsaimit.com>` });
          if (result?.accepted !== true) { if (result?.accepted === false) outcome = 'not_sent'; throw new Error('transport_failure'); }
          accepted = true;
          if (await rpc('finish_analytics_monitor_report', { p_id: job.id, p_lease_token: job.leaseToken, p_outcome: 'sent', p_failure_code: '' })) counts.sent += 1;
          else counts.unconfirmed += 1;
        } catch (error) {
          if (!accepted) counts.failed += 1;
          if (!accepted && outcome === 'unconfirmed' && isDefiniteSmtpRejection(error)) outcome = 'not_sent';
          try {
            const saved = await rpc('finish_analytics_monitor_report', { p_id: job.id, p_lease_token: job.leaseToken,
              p_outcome: outcome, p_failure_code: outcome === 'unconfirmed' ? 'delivery_unconfirmed' : 'transport_failure' });
            if (!saved || outcome === 'unconfirmed') counts.unconfirmed += 1;
          } catch { counts.unconfirmed += 1; }
        }
      }
      return json(status, { ok: status === 200, ...(code !== 'ok' ? { error: code } : {}), ...counts }, correlation);
    } catch { status = 503; code = 'worker_unavailable'; return json(status, { ok: false, error: code, ...counts }, correlation); }
    finally {
      // No reports, identities, query strings, OAuth material or exception text.
      try { log({ stage: 'analytics_monitor', correlation, status, code, counts, elapsedMs: Math.max(0, Math.floor(clock() - started)) }); } catch { /* best effort */ }
    }
  };
}
