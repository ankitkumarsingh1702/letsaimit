import test from 'node:test';
import assert from 'node:assert/strict';
import { createBlogIndexMonitorHandler } from '../supabase/functions/_shared/blog-index-monitor-worker.js';

const secret = 'synthetic-blog-index-monitor-secret-for-tests-only';
const origin = 'https://letsaimit.com';
const time = Date.parse('2026-12-26T03:30:00.000Z');
const paths = ['balance-coordination-games-kids', 'running-stopping-games-for-kids', 'outdoor-fitness-games-kids-little-equipment',
  'movement-games-siblings-different-ages', 'football-games-five-year-olds-at-home', 'catching-throwing-games-for-kids',
  'watching-kids-sports-trial-parent-checklist', 'asking-coach-one-practice-goal', 'football-turn-taking-games-five-year-olds',
  'checking-kids-football-coach-certificates'].map(id => '/blogs/' + id + '/');
const content = {subject: 'LetsAimIt indexing observations', text: 'Observed public status only.', html: '<p>Observed public status only.</p>'};
const job = {id: '11111111-1111-4111-8111-111111111111', leaseToken: '22222222-2222-4222-8222-222222222222', attempt: 1,
  logicalDate: '2026-12-26', settings: {targetOrigin: origin, weeklyReportDate: null}, history: []};
const report = {id: '33333333-3333-4333-8333-333333333333', leaseToken: '44444444-4444-4444-8444-444444444444', attempt: 1};
const request = (body = '{}', headers = {}) => new Request('https://example.invalid/functions/v1/analytics-monitor', {
  method: 'POST', headers: {authorization: 'Bearer ' + secret, ...headers}, body});
function snapshot({complete = false, inspectionCode = 'ok', liveCode = 'ok'} = {}) {
  return {version: 1, checkedAt: new Date(time).toISOString(), retryAfterAt: null, pages: paths.map(path => ({path, inspectionCode,
    verdict: inspectionCode === 'ok' ? complete ? 'PASS' : 'NEUTRAL' : 'UNAVAILABLE', coverage: inspectionCode === 'ok' ? complete ? 'indexed' : 'unknown' : 'unavailable',
    googleCanonical: complete ? 'expected' : 'missing', userCanonical: complete ? 'expected' : 'missing', lastCrawlTime: null,
    liveCode, httpStatus: 200, canonicalMatches: true, indexingAllowed: true, robotsAllowed: true, sitemapContains: true,
    indexed: complete && inspectionCode === 'ok' && liveCode === 'ok'}))};
}
function factory(overrides = {}) {
  return createBlogIndexMonitorHandler({secret, origin, clock: () => time, acquireGscToken: async () => 'synthetic-owner-token',
    collect: async () => snapshot(), buildReport: () => ({...content}), rpc: async () => null,
    sendEmail: () => assert.fail('No SMTP call is expected'), ...overrides});
}
function collectionRpc(calls, run = job, finished = {saved: true, reportsQueued: 0, completed: false}) {
  return async (name, args) => {
    calls.push([name, args]);
    if (name === 'claim_blog_index_monitor') return run;
    if (name === 'finish_blog_index_monitor') return finished;
    return null;
  };
}
function deliveryRpc(calls, options = {}) {
  let claims = 0;
  return async (name, args) => {
    calls.push([name, args]);
    if (name === 'claim_blog_index_monitor') return null;
    if (name === 'claim_blog_index_monitor_report') return claims++ === 0 ? report : null;
    if (name === 'prepare_blog_index_monitor_report') return options.ready === undefined ? {recipientEmail: 'admin@example.invalid', content} : options.ready;
    if (name === 'begin_blog_index_monitor_report_send') {
      if (options.beginError) throw options.beginError;
      return options.authorized !== false;
    }
    return true;
  };
}

test('method, configuration and bearer checks precede all DB, Google and SMTP work', async () => {
  let calls = 0; const logs = [];
  const dependencies = {rpc: () => calls++, acquireGscToken: () => calls++, collect: () => calls++, sendEmail: () => calls++, log: row => logs.push(row)};
  const handler = factory(dependencies);
  assert.equal((await handler(new Request('https://example.invalid'))).status, 405);
  assert.equal((await factory({...dependencies, secret: ''})(request())).status, 503);
  assert.equal((await handler(request('{"recipient":"private-parent@example.invalid"}', {authorization: 'Bearer private-invalid-token'}))).status, 401);
  assert.equal(calls, 0);
  assert.doesNotMatch(JSON.stringify(logs), /private-parent|private-invalid-token|Bearer/);
});

test('target configuration fails closed before the first claim', async () => {
  let calls = 0;
  for (const options of [{origin: 'https://unapproved.invalid'}, {assertReady: () => { throw new Error('private-provider-details'); }}]) {
    const res = await factory({...options, rpc: () => calls++})(request());
    assert.equal(res.status, 503); assert.equal((await res.json()).error, 'not_configured');
  }
  assert.equal(calls, 0);
});

test('caller selectors are ignored; a due SQL claim controls dates, content and the durable receipt', async () => {
  const calls = [], reports = [], logs = []; let collections = 0;
  const run = {...job, settings: {...job.settings, weeklyReportDate: '2026-12-26'}, history: [{date: '2026-12-25', indexed: 0}]};
  const handler = factory({rpc: collectionRpc(calls, run, {saved: true, reportsQueued: 4, completed: false}),
    collect: async args => {collections++; assert.equal(args.accessToken, 'synthetic-owner-token'); assert.equal(args.authError, ''); assert.equal(args.now.toISOString(), new Date(time).toISOString()); return snapshot();},
    buildReport: (value, options) => {reports.push([value, options]); return {...content};}, log: row => logs.push(row)});
  const res = await handler(request('{"urls":["https://attacker.invalid"],"recipient":"private-parent@example.invalid","date":"2099-01-01","accessToken":"caller-token"}'));
  assert.equal(res.status, 200); const body = await res.json();
  assert.equal(collections, 1); assert.equal(body.collected, 1); assert.equal(body.inspected, 10); assert.equal(body.indexed, 0);
  assert.equal(body.reportsQueued, 4); assert.equal(body.completed, 0);
  const saved = calls.find(([name]) => name === 'finish_blog_index_monitor')[1];
  assert.deepEqual(saved.p_snapshot, snapshot()); assert.deepEqual(saved.p_weekly_content, content); assert.equal(saved.p_completion_content, null); assert.equal(saved.p_failure_code, '');
  assert.deepEqual(reports[0][1], {kind: 'weekly', reportDate: '2026-12-26', history: run.history});
  assert.doesNotMatch(JSON.stringify([calls, reports, logs, body]), /attacker|private-parent|2099-01-01|caller-token|synthetic-owner-token/);
});

test('pending Google indexing is a successful daily observation, with no completion report', async () => {
  const calls = [];
  const res = await factory({rpc: collectionRpc(calls), buildReport: () => assert.fail('no report is due')})(request());
  assert.equal(res.status, 200); assert.equal((await res.json()).indexed, 0);
  assert.equal(calls.find(([name]) => name === 'finish_blog_index_monitor')[1].p_failure_code, '');
});

test('SQL daily dedupe skips subsequent Google/HTTP work without suppressing the report drain', async () => {
  let claims = 0, collections = 0, tokens = 0, reportClaims = 0;
  const handler = factory({acquireGscToken: async () => {tokens++; return 'synthetic-owner-token';}, collect: async () => {collections++; return snapshot();},
    rpc: async name => name === 'claim_blog_index_monitor' ? (claims++ === 0 ? job : null)
      : name === 'finish_blog_index_monitor' ? {saved: true, reportsQueued: 0, completed: false}
        : name === 'claim_blog_index_monitor_report' ? (reportClaims++, null) : null});
  await handler(request()); const second = await (await handler(request())).json();
  assert.equal(collections, 1); assert.equal(tokens, 1); assert.equal(reportClaims, 2); assert.equal(second.skipped, 1);
});

test('owner auth failure keeps public checks, saves unavailable inspections and never uses caller credentials', async () => {
  for (const token of [undefined, null, '', 'token with spaces', 'x'.repeat(8193)]) {
    const calls = []; let collections = 0;
    const res = await factory({rpc: collectionRpc(calls), acquireGscToken: async () => token, collect: async args => {
      collections++; assert.equal(args.accessToken, ''); assert.equal(args.authError, 'google_auth_unavailable');
      return snapshot({inspectionCode: 'google_auth_unavailable'});
    }})(request('{"accessToken":"caller-fallback-token"}'));
    assert.equal(res.status, 503); assert.equal(collections, 1);
    const saved = calls.find(([name]) => name === 'finish_blog_index_monitor')[1];
    assert.equal(saved.p_failure_code, 'google_auth_unavailable'); assert.equal(saved.p_snapshot.pages.length, 10);
    const body = await res.json(); assert.equal(body.collected, 1); assert.equal(body.inspected, 0); assert.equal(body.liveIssues, 0);
    assert.doesNotMatch(JSON.stringify([calls, body]), /caller-fallback-token|token with spaces/);
  }
});

test('an owner-refresh exception is sanitized while public HTTP collection still proceeds', async () => {
  const calls = [], logs = [];
  const res = await factory({rpc: collectionRpc(calls), acquireGscToken: async () => {throw new Error('private-refresh-token-details');},
    collect: async ({authError, accessToken}) => {assert.equal(authError, 'google_auth_unavailable'); assert.equal(accessToken, ''); return snapshot({inspectionCode: authError});},
    log: row => logs.push(row)})(request());
  assert.equal(res.status, 503);
  assert.doesNotMatch(JSON.stringify([calls, logs]) + await res.text(), /private-refresh-token-details/);
});

test('a mismatched database target cannot start Google or public collection', async () => {
  const calls = [];
  const run = {...job, settings: {...job.settings, targetOrigin: 'https://uat.letsaimit.com'}};
  const res = await factory({rpc: collectionRpc(calls, run), acquireGscToken: () => assert.fail('wrong target'), collect: () => assert.fail('wrong target')})(request());
  assert.equal(res.status, 503);
  const saved = calls.find(([name]) => name === 'finish_blog_index_monitor')[1];
  assert.equal(saved.p_snapshot, null); assert.equal(saved.p_failure_code, 'not_configured');
});

test('partial results and a provider retry timestamp survive the single finish call', async () => {
  const calls = [], value = snapshot();
  value.pages[3] = {...value.pages[3], inspectionCode: 'provider_throttled', verdict: 'UNAVAILABLE', coverage: 'unavailable'};
  value.retryAfterAt = '2026-12-26T04:30:00.000Z';
  const res = await factory({rpc: collectionRpc(calls), collect: async () => value})(request());
  assert.equal(res.status, 503); const body = await res.json(); assert.equal(body.inspected, 9);
  const finishes = calls.filter(([name]) => name === 'finish_blog_index_monitor'); assert.equal(finishes.length, 1);
  assert.equal(finishes[0][1].p_failure_code, 'provider_throttled'); assert.deepEqual(finishes[0][1].p_snapshot, value);
});

test('a live HTTP issue prevents completion even with ten PASS inspections', async () => {
  const calls = [], value = snapshot({complete: true});
  value.pages[0] = {...value.pages[0], liveCode: 'noindex', indexingAllowed: false, indexed: false};
  const res = await factory({rpc: collectionRpc(calls), collect: async () => value, buildReport: () => assert.fail('no completion')})(request());
  assert.equal(res.status, 503); const body = await res.json(); assert.equal(body.indexed, 9); assert.equal(body.liveIssues, 1);
  const saved = calls.find(([name]) => name === 'finish_blog_index_monitor')[1];
  assert.equal(saved.p_completion_content, null); assert.equal(saved.p_failure_code, 'public_health_unavailable');
});

test('a total collector failure can still queue a truthful due weekly error report', async () => {
  const calls = [], reports = [], logs = [];
  const run = {...job, settings: {...job.settings, weeklyReportDate: '2026-12-26'}};
  const res = await factory({rpc: collectionRpc(calls, run, {saved: true, reportsQueued: 4, completed: false}),
    collect: () => {throw new Error('private-html-provider-exception');}, buildReport: (value, options) => {reports.push([value, options]); return {...content};}, log: row => logs.push(row)})(request());
  assert.equal(res.status, 503); assert.equal((await res.json()).collected, 0);
  assert.equal(reports.length, 1); assert.equal(reports[0][0], null); assert.equal(reports[0][1].kind, 'weekly');
  const saved = calls.find(([name]) => name === 'finish_blog_index_monitor')[1]; assert.deepEqual(saved.p_weekly_content, content); assert.equal(saved.p_failure_code, 'provider_unavailable');
  assert.doesNotMatch(JSON.stringify([calls, logs]), /private-html-provider-exception/);
});

test('completion content uses the SQL logical date and finish receipt owns deduped queue counts', async () => {
  const calls = [], reports = [];
  const run = {...job, settings: {...job.settings, weeklyReportDate: '2026-12-26'}};
  const res = await factory({rpc: collectionRpc(calls, run, {saved: true, reportsQueued: 4, completed: true}), collect: async () => snapshot({complete: true}),
    buildReport: (value, options) => {reports.push(options); return {...content, subject: 'LetsAimIt ' + options.kind};}})(request());
  const body = await res.json(); assert.equal(res.status, 200); assert.equal(body.indexed, 10); assert.equal(body.completed, 1); assert.equal(body.reportsQueued, 4);
  assert.deepEqual(reports.map(r => [r.kind, r.reportDate]), [['complete', '2026-12-26'], ['weekly', '2026-12-26']]);
  const saved = calls.find(([name]) => name === 'finish_blog_index_monitor')[1]; assert.ok(saved.p_completion_content); assert.ok(saved.p_weekly_content);
});

test('an unacknowledged or legacy boolean collection receipt is not reported as a saved observation', async () => {
  for (const receipt of [false, true, {saved: false, reportsQueued: 0, completed: false}, {saved: true, reportsQueued: -1, completed: false}]) {
    const calls = [];
    const res = await factory({rpc: collectionRpc(calls, job, receipt)})(request());
    assert.equal(res.status, 503); const body = await res.json(); assert.equal(body.error, 'worker_unavailable'); assert.equal(body.collected, 0);
    assert.equal(calls.filter(([name]) => name === 'claim_blog_index_monitor_report').length, 0);
  }
});

test('delivery-only invocation rechecks admin membership immediately before SMTP with a stable row MessageId', async () => {
  const calls = [], events = []; let sent;
  const rpc = deliveryRpc(calls);
  const handler = factory({acquireGscToken: () => assert.fail('completion drain requires no Google'), collect: () => assert.fail('no collection claim'),
    assertMailReady: () => events.push('mail_ready'), rpc: async (name, args) => {events.push(name); return rpc(name, args);},
    sendEmail: async message => {events.push('smtp'); sent = message; return {accepted: true};}});
  const res = await handler(request()); const body = await res.json();
  assert.equal(res.status, 200); assert.equal(body.sent, 1); assert.equal(body.skipped, 1);
  assert.equal(events[events.indexOf('smtp') - 1], 'begin_blog_index_monitor_report_send');
  assert.equal(sent.messageId, '<blog-index-' + report.id + '@letsaimit.com>'); assert.deepEqual(sent, {recipientEmail: 'admin@example.invalid', ...content, messageId: sent.messageId});
  assert.equal(calls.find(([name]) => name === 'finish_blog_index_monitor_report')[1].p_outcome, 'sent');
});

test('revoked recipients at prepare or final authorization cannot reach SMTP', async () => {
  for (const options of [{ready: null}, {authorized: false}]) {
    const calls = []; let sent = 0;
    const res = await factory({rpc: deliveryRpc(calls, options), sendEmail: async () => {sent++;}})(request());
    assert.equal(res.status, 200); assert.equal(sent, 0);
    if (options.authorized === false) assert.equal(calls.find(([name]) => name === 'finish_blog_index_monitor_report')[1].p_outcome, 'not_sent');
  }
});

test('invalid recipient or report headers are rejected before the final send transition', async () => {
  for (const ready of [{recipientEmail: 'admin@example.invalid,other@example.invalid', content},
    {recipientEmail: 'admin@example.invalid', content: {...content, subject: 'Header\r\nBcc: private@example.invalid'}},
    {recipientEmail: 'admin@example.invalid', content: {...content, arbitrary: 'private-extra'}}]) {
    const calls = [];
    await factory({rpc: deliveryRpc(calls, {ready})})(request());
    assert.equal(calls.some(([name]) => name === 'begin_blog_index_monitor_report_send'), false);
    assert.equal(calls.find(([name]) => name === 'finish_blog_index_monitor_report')[1].p_outcome, 'not_sent');
  }
});

test('a lost begin acknowledgement is proven unsent because SMTP was never invoked', async () => {
  const calls = [];
  await factory({rpc: deliveryRpc(calls, {beginError: new Error('private-database-ack-lost')})})(request());
  const saved = calls.find(([name]) => name === 'finish_blog_index_monitor_report')[1];
  assert.equal(saved.p_outcome, 'not_sent'); assert.equal(saved.p_failure_code, 'transport_failure');
});

test('only definite pre-acceptance SMTP rejection is retryable; uncertain delivery is quarantined', async () => {
  const cases = [
    [Object.assign(new Error('private SMTP rejection'), {responseCode: 550, command: 'RCPT TO'}), 'not_sent'],
    [new Error('private SMTP timeout'), 'unconfirmed'],
    [Object.assign(new Error('private QUIT acknowledgement'), {responseCode: 550, command: 'QUIT'}), 'unconfirmed'],
  ];
  for (const [error, outcome] of cases) {
    const calls = [], logs = [];
    const res = await factory({rpc: deliveryRpc(calls), sendEmail: async () => {throw error;}, log: row => logs.push(row)})(request());
    const saved = calls.find(([name]) => name === 'finish_blog_index_monitor_report')[1];
    assert.equal(saved.p_outcome, outcome); assert.equal(saved.p_failure_code, outcome === 'unconfirmed' ? 'delivery_unconfirmed' : 'transport_failure');
    const body = await res.json(); assert.equal(body.failed, 1); assert.equal(body.unconfirmed, Number(outcome === 'unconfirmed'));
    assert.doesNotMatch(JSON.stringify([logs, body]), /private|admin@example|Observed public/);
  }
});

test('a definite empty acceptance is unsent, while an unknown transport result stays unconfirmed', async () => {
  for (const [result, outcome] of [[{accepted: false}, 'not_sent'], [undefined, 'unconfirmed']]) {
    const calls = [];
    await factory({rpc: deliveryRpc(calls), sendEmail: async () => result})(request());
    assert.equal(calls.find(([name]) => name === 'finish_blog_index_monitor_report')[1].p_outcome, outcome);
  }
});

test('SMTP timeout quarantine prevents a second invocation from resending the row', async () => {
  let state = 'pending', sends = 0;
  const handler = factory({rpc: async (name, args) => {
    if (name === 'claim_blog_index_monitor') return null;
    if (name === 'claim_blog_index_monitor_report') {if (state !== 'pending') return null; state = 'processing'; return report;}
    if (name === 'prepare_blog_index_monitor_report') return {recipientEmail: 'admin@example.invalid', content};
    if (name === 'begin_blog_index_monitor_report_send') {state = 'sending'; return true;}
    if (name === 'finish_blog_index_monitor_report') {state = args.p_outcome; return true;}
    return null;
  }, sendEmail: async () => {sends++; throw new Error('synthetic connection loss');}});
  await handler(request()); await handler(request()); assert.equal(state, 'unconfirmed'); assert.equal(sends, 1);
});

test('accepted mail with a failed durable acknowledgement is recorded as uncertain without exposing content', async () => {
  const calls = [], rpc = deliveryRpc(calls); let sentFinishes = 0;
  const res = await factory({rpc: async (name, args) => {
    if (name === 'finish_blog_index_monitor_report' && args.p_outcome === 'sent') {sentFinishes++; throw new Error('private-ack-details');}
    return rpc(name, args);
  }, sendEmail: async () => ({accepted: true})})(request());
  const body = await res.json(); assert.equal(sentFinishes, 1); assert.equal(body.sent, 0); assert.equal(body.unconfirmed, 1); assert.equal(body.failed, 0);
  assert.equal(calls.find(([name]) => name === 'finish_blog_index_monitor_report')[1].p_outcome, 'unconfirmed');
  assert.doesNotMatch(JSON.stringify(body), /private|admin@example|Observed public/);
});

test('delivery claims are bounded to eight rows per invocation', async () => {
  let claims = 0, sends = 0;
  const handler = factory({rpc: async name => name === 'claim_blog_index_monitor' ? null : name === 'claim_blog_index_monitor_report' ? {...report, id: 'row-' + ++claims}
    : name === 'prepare_blog_index_monitor_report' ? {recipientEmail: 'admin@example.invalid', content} : true,
  sendEmail: async () => {sends++; return {accepted: true};}});
  const body = await (await handler(request())).json(); assert.equal(claims, 8); assert.equal(sends, 8); assert.equal(body.sent, 8);
});

test('the 80-second budget stops new claims and never starts SMTP after an awaited boundary exhausts it', async () => {
  for (const stage of ['prepare_blog_index_monitor_report', 'begin_blog_index_monitor_report_send']) {
    let now = time, sends = 0; const calls = [], rpc = deliveryRpc(calls);
    const res = await factory({clock: () => now, rpc: async (name, args) => {const value = await rpc(name, args); if (name === stage) now += 80000; return value;},
      sendEmail: async () => {sends++; return {accepted: true};}})(request());
    assert.equal(sends, 0); assert.equal(calls.filter(([name]) => name === 'claim_blog_index_monitor_report').length, 1);
    assert.equal(calls.find(([name]) => name === 'finish_blog_index_monitor_report')[1].p_outcome, 'not_sent');
    assert.equal((await res.json()).sent, 0);
  }
});

test('failed SQL claim is bounded and sanitized; logging failure never changes a completed response', async () => {
  const logs = [];
  const failed = await factory({rpc: () => {throw new Error('private SQL token');}, log: row => logs.push(row)})(request());
  assert.equal(failed.status, 503); assert.doesNotMatch(await failed.text() + JSON.stringify(logs), /private SQL|token/);
  const passed = await factory({log: () => {throw new Error('synthetic logger failure');}})(request());
  assert.equal(passed.status, 200);
});
