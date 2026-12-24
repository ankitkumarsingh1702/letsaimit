import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { buildParentClaimEmail } from "../supabase/functions/_shared/parent-claim-email.js";
import { drainParentClaimEmails } from "../supabase/functions/_shared/parent-claim-worker.js";
import { createNotificationHandler } from "../supabase/functions/_shared/notification-worker.js";

const origin = "https://letsaimit.com", now = Date.parse("2026-12-24T12:00:00Z");
const id = "10000000-0000-4000-8000-000000000001", leaseToken = "20000000-0000-4000-8000-000000000001";
const invitation = { parentName: "Guardian & Adult", expiresAt: "2026-12-31T12:00:00Z", token: "a".repeat(64) };

function fixture({ job = { id, leaseToken }, prepared = { id, recipientEmail: "guardian@example.test", invitation: { parentName: invitation.parentName, expiresAt: invitation.expiresAt } }, begin = true, setToken = true, finish = true, send = () => ({ accepted: true }), claimError = null, count = 1, maxJobs = 4 } = {}) {
  const calls = [], messages = [];
  let claimed = 0;
  const rpc = async (name, args) => {
    calls.push({ name, args });
    if (name === "claim_parent_claim_email") { if (claimError) throw claimError; return claimed++ < count ? job : null; }
    if (name === "prepare_parent_claim_email") return prepared;
    if (name === "set_parent_claim_email_token") return typeof setToken === "function" ? setToken(args) : setToken;
    if (name === "begin_parent_claim_email_send") return typeof begin === "function" ? begin(args) : begin;
    if (name === "finish_parent_claim_email") return typeof finish === "function" ? finish(args) : finish;
    throw new Error("unexpected_rpc");
  };
  return { calls, messages, run: (options = {}) => drainParentClaimEmails({ rpc, sendEmail: async message => { messages.push(message); return send(message); }, dashboardOrigin: origin, clock: () => now, deadline: now + 90000, maxJobs, ...options }) };
}

test("claim email is minimal, escaped and uses only the fixed private fragment route", () => {
  const mail = buildParentClaimEmail({ dashboardOrigin: origin, invitation: { ...invitation, parentName: '<script>Guardian & Adult</script>' } });
  assert.equal(mail.subject, "Your LetsAimIt parent profile is ready to review");
  assert.match(mail.html, /&lt;script&gt;Guardian &amp; Adult&lt;\/script&gt;/);
  assert.doesNotMatch(mail.html, /<script|<img|<form/);
  const links = [...mail.html.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(links, [`${origin}/parent/claim/#token=${invitation.token}`]);
  assert.equal(new URL(links[0]).search, "");
  assert.match(mail.text, /Opening the link does not claim your profile/);
  assert.match(mail.text, /does not start a payment/);
  assert.match(mail.text, /31 Dec 2026/);
  assert.ok(mail.html.length < 10000 && mail.text.length < 4000);
  assert.deepEqual(Object.keys(mail).sort(), ["html", "subject", "text"]);
});

test("renderer rejects unbounded or private additions, token/origin redirection and header controls without echoing values", () => {
  const invalid = [
    { invitation: { ...invitation, childName: "Private child" } }, { invitation: { ...invitation, token: "a".repeat(63) } },
    { invitation: { ...invitation, token: "A".repeat(64) } }, { invitation: { ...invitation, token: "a".repeat(64) + "&redirect=private" } },
    { invitation: { ...invitation, parentName: "Private\r\nBcc:private@example.test" } }, { invitation: { ...invitation, parentName: "🏀".repeat(121) } },
    { invitation: { ...invitation, expiresAt: "2026-02-30T12:00:00Z" } }, { invitation: { ...invitation, expiresAt: "invalid-private" } },
    ...["https://letsaimit.com/", "http://letsaimit.com", "https://letsaimit.com.evil.test", "https://user@letsaimit.com", "https://letsaimit.com?private"].map(dashboardOrigin => ({ dashboardOrigin })),
  ];
  for (const patch of invalid) assert.throws(() => buildParentClaimEmail({ dashboardOrigin: origin, invitation, ...patch }), error => error instanceof TypeError && !error.message.includes("Private") && !error.message.includes("private"));
  assert.match(buildParentClaimEmail({ dashboardOrigin: "https://uat.letsaimit.com", invitation }).text, /https:\/\/uat\.letsaimit\.com\/parent\/claim\/#token=/);
});

test("eligible delivery stores only a fresh token digest, checks begin immediately before SMTP and records accepted separately", async () => {
  const f = fixture();
  assert.deepEqual(await f.run(), { processed: 1, sent: 1, skipped: 0, failedAttempts: 0, unconfirmed: 0 });
  assert.deepEqual(f.calls.map(c => c.name), ["claim_parent_claim_email", "prepare_parent_claim_email", "set_parent_claim_email_token", "begin_parent_claim_email_send", "finish_parent_claim_email", "claim_parent_claim_email"]);
  const token = f.messages[0].text.match(/#token=([a-f0-9]{64})/)[1];
  const persisted = f.calls.find(c => c.name === "set_parent_claim_email_token").args;
  assert.equal(persisted.p_token_hash, createHash("sha256").update(token).digest("hex"));
  assert.notEqual(persisted.p_token_hash, token);
  assert.ok(!JSON.stringify(f.calls).includes(token));
  assert.equal(f.messages[0].recipientEmail, "guardian@example.test");
  assert.equal(f.messages[0].messageId, `<parent-claim-${id}@letsaimit.com>`);
  assert.equal(f.calls.find(c => c.name === "finish_parent_claim_email").args.p_outcome, "sent");
});

test("a disabled, cancelled, inactive or expired prepared job sends nothing", async () => {
  const revoked = fixture({ prepared: null });
  assert.equal((await revoked.run()).skipped, 1);
  assert.equal(revoked.messages.length, 0);
  assert.equal(revoked.calls.some(c => c.name === "set_parent_claim_email_token" || c.name === "begin_parent_claim_email_send" || c.name === "finish_parent_claim_email"), false);
  for (const prepared of [
    { id, recipientEmail: "guardian@example.test", invitation: { parentName: "Guardian", expiresAt: "2026-12-24T12:00:00Z" } },
    { id, recipientEmail: "guardian@example.test\r\nBcc:other@example.test", invitation: { parentName: "Guardian", expiresAt: invitation.expiresAt } },
    { id, recipientEmail: "guardian@example.test", invitation: { parentName: "Guardian", expiresAt: invitation.expiresAt, childName: "Private child" } },
  ]) {
    const f = fixture({ prepared }); assert.equal((await f.run()).failedAttempts, 1); assert.equal(f.messages.length, 0);
    assert.equal(f.calls.find(c => c.name === "finish_parent_claim_email").args.p_outcome, "not_sent");
  }
});

test("revocation at final begin or missing token acknowledgement prevents SMTP", async () => {
  for (const override of [{ begin: false }, { setToken: false }, { setToken: () => { throw new Error("private-provider-detail"); } }, { begin: () => { throw new Error("private-provider-detail"); } }]) {
    const f = fixture(override); const result = await f.run();
    assert.equal(f.messages.length, 0); assert.equal(result.failedAttempts, 1); assert.ok(!JSON.stringify(result).includes("private-provider-detail"));
    assert.equal(f.calls.find(c => c.name === "finish_parent_claim_email").args.p_outcome, "not_sent");
  }
});

test("ambiguous SMTP/acknowledgement quarantines rather than reporting sent or duplicating", async () => {
  const f = fixture({ send: () => { throw new Error("private socket failure"); } });
  const result = await f.run(); assert.equal(result.sent, 0); assert.equal(result.unconfirmed, 1); assert.equal(f.messages.length, 1);
  assert.equal(f.calls.find(c => c.name === "finish_parent_claim_email").args.p_outcome, "unconfirmed");
  const accepted = fixture({ finish: false }); const acceptedResult = await accepted.run();
  assert.equal(acceptedResult.sent, 0); assert.equal(acceptedResult.unconfirmed, 1); assert.equal(accepted.messages.length, 1);
  assert.equal(accepted.calls.filter(c => c.name === "finish_parent_claim_email").length, 1);
  const lostFinish = fixture({ finish: () => { throw new Error("private finish timeout"); } }); const lostResult = await lostFinish.run();
  assert.equal(lostResult.sent, 0); assert.equal(lostResult.unconfirmed, 1); assert.equal(lostFinish.messages.length, 1);
  assert.ok(lostFinish.calls.filter(c => c.name === "finish_parent_claim_email").every(c => c.args.p_outcome === "sent"));
});

test("explicit SMTP rejection is safe not_sent; a fresh delivery receives a different token", async () => {
  const rejected = fixture({ send: () => ({ accepted: false }) });
  assert.equal((await rejected.run()).sent, 0);
  assert.equal(rejected.calls.find(c => c.name === "finish_parent_claim_email").args.p_outcome, "not_sent");
  const definite = fixture({ send: () => { throw Object.assign(new Error("private rejection"), { responseCode: 550, command: "RCPT TO" }); } });
  await definite.run(); assert.equal(definite.calls.find(c => c.name === "finish_parent_claim_email").args.p_outcome, "not_sent");
  const a = fixture(), b = fixture(); await a.run(); await b.run();
  assert.notEqual(a.calls.find(c => c.name === "set_parent_claim_email_token").args.p_token_hash, b.calls.find(c => c.name === "set_parent_claim_email_token").args.p_token_hash);
});

test("worker-first rollout tolerates only an absent initial claim RPC and does not hide permission/server failures", async () => {
  for (const code of ["PGRST202"]) {
    const f = fixture({ claimError: { code } }); assert.equal((await f.run()).notInstalled, true); assert.equal(f.messages.length, 0);
  }
  for (const code of ["42883", "42501", "PGRST301", "503", undefined]) {
    const f = fixture({ claimError: { code, message: "private SQL details" } }); await assert.rejects(() => f.run(), /^Error: claim_worker_unavailable$/); assert.equal(f.messages.length, 0);
  }
});

test("claim duty honours the shared hard job/time budget", async () => {
  const large = fixture({ count: 20, maxJobs: 100 }); assert.equal((await large.run()).processed, 4); assert.equal(large.messages.length, 4);
  const none = fixture({ count: 20, maxJobs: 0 }); assert.equal((await none.run()).processed, 0); assert.equal(none.calls.length, 0);
  const expired = fixture(); assert.equal((await expired.run({ deadline: now })).processed, 0); assert.equal(expired.calls.length, 0);
});

test("new duty runs only behind existing method, bearer and configuration gates", async () => {
  let drains = 0; const calls = [], secret = "fixture-notification-secret-long-enough-32";
  const handler = createNotificationHandler({ secret, dashboardOrigin: origin, clock: () => now, rpc: async name => { calls.push(name); return null; }, sendEmail: async () => { throw new Error("unexpected SMTP"); }, drainParentClaims: budget => { drains += 1; assert.equal(budget.maxJobs, 8); assert.equal(budget.deadline, now + 90000); return { sent: 0, processed: 0 }; } });
  for (const req of [new Request(origin, { method: "GET" }), new Request(origin, { method: "POST" })]) assert.ok([401, 405].includes((await handler(req)).status));
  assert.equal(drains, 0); assert.equal(calls.length, 0);
  const result = await handler(new Request(origin, { method: "POST", headers: { authorization: `Bearer ${secret}` } }));
  assert.equal(result.status, 200); assert.equal(drains, 1); assert.deepEqual((await result.json()).parentClaims, { sent: 0, processed: 0 });
});

test("shared terminal counters include the real claim duty within the remaining legacy budget", async () => {
  const secret = "fixture-notification-secret-long-enough-32";
  const handler = createNotificationHandler({ secret, dashboardOrigin: origin, clock: () => now, maxJobs: 3,
    rpc: async () => null, sendEmail: async () => { throw new Error("unexpected SMTP"); },
    drainParentClaims: async budget => { assert.equal(budget.maxJobs, 3); return { processed: 3, sent: 2, skipped: 0, failedAttempts: 0, unconfirmed: 1 }; } });
  const result = await handler(new Request(origin, { method: "POST", headers: { authorization: `Bearer ${secret}` } }));
  const body = await result.json();
  assert.equal(body.processed, 3); assert.equal(body.sent, 2); assert.equal(body.unconfirmed, 1);
  assert.deepEqual(body.parentClaims, { processed: 3, sent: 2, skipped: 0, failedAttempts: 0, unconfirmed: 1 });
});
