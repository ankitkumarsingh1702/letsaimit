import test from "node:test";
import assert from "node:assert/strict";
import { parseParentClaimCc, parentClaimEnvelope, classifyParentClaimSmtp, validateParentClaimReceipt, parentClaimOutcome, unattemptedParentClaimReceipt } from "../supabase/functions/_shared/parent-claim-cc.js";
import { createNotificationSmtpSender } from "../supabase/functions/_shared/notification-smtp.js";
import { drainParentClaimEmails } from "../supabase/functions/_shared/parent-claim-worker.js";
import { createNotificationHandler } from "../supabase/functions/_shared/notification-worker.js";

const to = "guardian@example.test", copies = ["owner@example.test", "staff@example.test"], ccConfiguration = JSON.stringify(copies);
const id = "10000000-0000-4000-8000-000000000001", leaseToken = "20000000-0000-4000-8000-000000000001";
const now = Date.parse("2026-12-24T12:00:00Z"), config = { smtpHost: "smtp.gmail.com", smtpPort: 465, smtpUser: "sender@example.test", smtpPassword: "synthetic-password", senderEmail: "sender@example.test" };
const receipt = (parent, cc) => ({ phase: "smtp", parent, cc, uniqueEnvelopeCount: 3 });

test("CC configuration accepts exactly two canonical distinct mailboxes and rejects ambiguous headers or missing configuration", () => {
  assert.deepEqual(parseParentClaimCc('["STAFF@example.test","owner@example.test","staff@example.test"]'), copies);
  for (const value of [undefined, "", "owner@example.test,staff@example.test", "{}", "[]", '["owner@example.test"]', '["owner@example.test","owner@example.test"]', '["owner@example.test","staff@example.test","third@example.test"]', '["Display <owner@example.test>","staff@example.test"]', '["owner@example.test\\r\\nBcc:other@example.test","staff@example.test"]', '[" owner@example.test","staff@example.test"]', '["a..b@example.test","staff@example.test"]']) assert.throws(() => parseParentClaimCc(value), /^Error: claim_cc_not_configured$/);
  const overlap = parentClaimEnvelope(copies[0], copies);
  assert.deepEqual(overlap, { ccEmails: copies, ccHeaderEmails: [copies[1]], uniqueEnvelopeCount: 2 });
  assert.throws(() => parentClaimEnvelope(to, [...copies].reverse()));
});

test("SMTP completion classifies every required role, including partial acceptance and deduplicated To/CC", () => {
  const result = classifyParentClaimSmtp({ recipientEmail: to, ccEmails: copies, result: { accepted: [to, copies[0]], rejected: [copies[1]] } });
  assert.deepEqual(result, receipt("accepted", ["accepted", "rejected"]));
  assert.equal(parentClaimOutcome(result), "sent");
  const reverse = classifyParentClaimSmtp({ recipientEmail: to, ccEmails: copies, result: { accepted: copies, rejected: [to] } });
  assert.deepEqual(reverse, receipt("rejected", ["accepted", "accepted"])); assert.equal(parentClaimOutcome(reverse), "unconfirmed");
  const overlapping = classifyParentClaimSmtp({ recipientEmail: copies[0], ccEmails: copies, result: { accepted: copies, rejected: [] } });
  assert.equal(overlapping.uniqueEnvelopeCount, 2); assert.equal(overlapping.parent, "accepted"); assert.deepEqual(overlapping.cc, ["accepted", "accepted"]);
  const contradictory = classifyParentClaimSmtp({ recipientEmail: to, ccEmails: copies, result: { accepted: [to], rejected: [to] } });
  assert.equal(contradictory.parent, "unknown"); assert.deepEqual(contradictory.cc, ["unknown", "unknown"]);
});

test("errors do not promote accepted RCPTs to message delivery, and pre-envelope authentication is not a recipient rejection", () => {
  const unknown = classifyParentClaimSmtp({ recipientEmail: to, ccEmails: copies, error: { accepted: [to, ...copies], command: "DATA", code: "ETIMEDOUT", message: "Private provider response" } });
  assert.deepEqual(unknown, receipt("unknown", ["unknown", "unknown"]));
  const before = classifyParentClaimSmtp({ recipientEmail: to, ccEmails: copies, error: { command: "AUTH PLAIN", responseCode: 535 } });
  assert.deepEqual(before, unattemptedParentClaimReceipt()); assert.equal(parentClaimOutcome(before), "not_sent");
  assert.deepEqual(classifyParentClaimSmtp({ recipientEmail: to, ccEmails: copies, error: { command: "auth plain", responseCode: 535 } }), before);
  assert.deepEqual(classifyParentClaimSmtp({ recipientEmail: to, ccEmails: copies, error: { command: "MAIL FROM", responseCode: 550 } }), before);
  const rejected = classifyParentClaimSmtp({ recipientEmail: to, ccEmails: copies, error: { command: "DATA", responseCode: 550 } });
  assert.deepEqual(rejected, receipt("rejected", ["rejected", "rejected"])); assert.equal(parentClaimOutcome(rejected), "not_sent");
  assert.ok(!JSON.stringify(unknown).includes("Private provider"));
});

test("a bounded receipt cannot fabricate extra addresses, successful copies, counts or inconsistent overlap roles", () => {
  const plan = parentClaimEnvelope(to, copies), valid = receipt("accepted", ["accepted", "unknown"]);
  assert.equal(validateParentClaimReceipt(valid, plan, to), valid);
  for (const candidate of [{ ...valid, token: "private" }, { ...valid, cc: ["accepted"] }, { ...valid, cc: ["accepted", "invented"] }, { ...valid, uniqueEnvelopeCount: 2 }, { ...valid, cc: [{ email: copies[0] }, "accepted"] }, { ...valid, phase: null }]) assert.throws(() => validateParentClaimReceipt(candidate, plan, to), /^Error: invalid_claim_cc_receipt$/);
  assert.throws(() => validateParentClaimReceipt({ ...valid, uniqueEnvelopeCount: 2 }, parentClaimEnvelope(copies[1], copies), copies[1]), /^Error: invalid_claim_cc_receipt$/);
});

function smtpFixture({ result = { accepted: [to, ...copies], rejected: [] }, failure = null, hangs = false, timeoutMs = 20000 } = {}) {
  const connections = [], options = []; let closed = 0;
  const send = createNotificationSmtpSender({ config, timeoutMs, createTransport: connection => {
    connections.push(connection); return { close() { closed += 1; }, async sendMail(value) { options.push(value); if (failure) throw failure; if (hangs) await new Promise(() => {}); return result; } };
  } });
  return { send, connections, options, closed: () => closed };
}
const message = { recipientEmail: to, ccEmails: copies, subject: "Synthetic claim", html: "<p>Body</p>", text: "Body", messageId: "<synthetic@letsaimit.com>" };

test("actual SMTP adapter uses the existing sender/TLS transport, exact To and validated Cc headers with deduplication", async () => {
  const f = smtpFixture(); const result = await f.send(message);
  assert.equal(result.accepted, true); assert.deepEqual(result.deliveryReceipt, receipt("accepted", ["accepted", "accepted"]));
  assert.equal(f.options[0].to, to); assert.deepEqual(f.options[0].cc, copies.map(address => ({ address })));
  assert.deepEqual(f.options[0].from, { name: "LetsAimIt", address: config.senderEmail });
  assert.equal(f.connections[0].host, "smtp.gmail.com"); assert.equal(f.connections[0].port, 465); assert.equal(f.connections[0].secure, true);
  assert.equal(f.connections[0].disableFileAccess, true); assert.equal(f.connections[0].disableUrlAccess, true); assert.equal(f.connections[0].logger, false); assert.equal(f.connections[0].debug, false); assert.equal(f.closed(), 1);
  const overlap = smtpFixture({ result: { accepted: copies, rejected: [] } }); const answer = await overlap.send({ ...message, recipientEmail: copies[0] });
  assert.deepEqual(overlap.options[0].cc, [{ address: copies[1] }]); assert.equal(answer.deliveryReceipt.uniqueEnvelopeCount, 2); assert.deepEqual(answer.deliveryReceipt.cc, ["accepted", "accepted"]);
});

test("generic notification messages retain their old no-CC options and parent-only acceptance result", async () => {
  const f = smtpFixture({ result: { accepted: [to], rejected: [] } }), generic = { ...message }; delete generic.ccEmails;
  assert.deepEqual(await f.send(generic), { accepted: true }); assert.equal(Object.hasOwn(f.options[0], "cc"), false);
  const failed = smtpFixture({ failure: new Error("private SMTP failure") }); await assert.rejects(() => failed.send(generic), /private SMTP failure/); assert.equal(failed.closed(), 1);
});

test("adapter timeout is unknown delivery and does not leak provider errors or silently claim CC success", async () => {
  const f = smtpFixture({ hangs: true, timeoutMs: 5 }); const result = await f.send(message);
  assert.equal(result.accepted, false); assert.deepEqual(result.deliveryReceipt, receipt("unknown", ["unknown", "unknown"]));
  assert.ok(f.closed() >= 1);
  const bad = smtpFixture(); await assert.rejects(() => bad.send({ ...message, ccEmails: ["name <owner@example.test>", copies[1]] })); assert.equal(bad.options.length, 0);
  const senderRejected = smtpFixture({ failure: { command: "MAIL FROM", responseCode: 550 } });
  assert.deepEqual((await senderRejected.send(message)).deliveryReceipt, unattemptedParentClaimReceipt());
});

function workerFixture({ response = { accepted: true, deliveryReceipt: receipt("accepted", ["accepted", "accepted"]) }, configValue = ccConfiguration, begin = true, finish = true, throws = null } = {}) {
  const calls = [], sent = []; let state = "pending", claims = 0;
  const rpc = async (name, args) => {
    calls.push({ name, args });
    if (name === "claim_parent_claim_email") { if (state !== "pending" || claims++) return null; state = "processing"; return { id, leaseToken }; }
    if (name === "prepare_parent_claim_email") return { id, recipientEmail: to, ccRequired: true, invitation: { parentName: "Synthetic guardian", expiresAt: "2026-12-31T12:00:00Z" } };
    if (name === "set_parent_claim_email_token") return true;
    if (name === "begin_parent_claim_email_send_cc") { if (!begin) return null; state = "sending"; return { ok: true, ...parentClaimEnvelope(to, copies) }; }
    if (name === "finish_parent_claim_email_cc") { state = parentClaimOutcome(args.p_receipt) === "sent" ? "sent" : parentClaimOutcome(args.p_receipt) === "not_sent" ? "pending" : "unconfirmed"; if (typeof finish === "function") return finish(args); return finish; }
    throw new Error("unexpected_legacy_or_private_rpc");
  };
  return { calls, sent, state: () => state, run: () => drainParentClaimEmails({ rpc, sendEmail: async m => { sent.push(m); if (throws) throw throws; return response; }, dashboardOrigin: "https://letsaimit.com", ccConfiguration: configValue, clock: () => now, maxJobs: 1 }) };
}

test("parent accepted with a rejected/unknown CC is durably parent-sent and is never automatically retried", async () => {
  for (const cc of [["accepted", "rejected"], ["accepted", "unknown"]]) {
    const f = workerFixture({ response: { accepted: true, deliveryReceipt: receipt("accepted", cc) } }); const result = await f.run();
    assert.equal(f.state(), "sent"); assert.equal(result.sent, 1); assert.equal(result.ccAccepted, 1); assert.equal(result[cc[1] === "rejected" ? "ccRejected" : "ccUnknown"], 1);
    assert.deepEqual(f.sent[0].ccEmails, copies); assert.equal((await f.run()).processed, 0); assert.equal(f.sent.length, 1);
    const saved = f.calls.find(c => c.name === "finish_parent_claim_email_cc").args.p_receipt; assert.deepEqual(saved.cc, cc);
    assert.ok(!JSON.stringify(f.calls).includes("#token="));
  }
});

test("CC accepted while parent rejected quarantines the job, while proven all-rejected may retry", async () => {
  const partial = workerFixture({ response: { accepted: false, deliveryReceipt: receipt("rejected", ["accepted", "accepted"]) } });
  const result = await partial.run(); assert.equal(partial.state(), "unconfirmed"); assert.equal(result.sent, 0); assert.equal(result.ccAccepted, 2); assert.equal(result.unconfirmed, 1); assert.equal((await partial.run()).processed, 0); assert.equal(partial.sent.length, 1);
  const rejected = workerFixture({ response: { accepted: false, deliveryReceipt: receipt("rejected", ["rejected", "rejected"]) } });
  assert.equal((await rejected.run()).ccRejected, 2); assert.equal(rejected.state(), "pending");
});

test("required CC configuration or current-admin authorization failure prevents SMTP and records not_attempted", async () => {
  for (const f of [workerFixture({ configValue: "" }), workerFixture({ begin: false })]) {
    const result = await f.run(); assert.equal(f.sent.length, 0); assert.equal(result.ccNotAttempted, 2);
    assert.deepEqual(f.calls.find(c => c.name === "finish_parent_claim_email_cc").args.p_receipt, unattemptedParentClaimReceipt());
    assert.equal(f.calls.some(c => c.name === "begin_parent_claim_email_send" || c.name === "finish_parent_claim_email"), false);
  }
});

test("a parent-only boolean, malformed receipt or lost durable acknowledgement never establishes CC acceptance", async () => {
  for (const response of [{ accepted: true }, { accepted: true, deliveryReceipt: { ...receipt("accepted", ["accepted", "accepted"]), uniqueEnvelopeCount: 900 } }]) {
    const f = workerFixture({ response }); const result = await f.run(); assert.equal(f.state(), "unconfirmed"); assert.equal(result.sent, 0); assert.equal(result.ccAccepted, 0); assert.equal(result.ccUnknown, 2);
  }
  const lost = workerFixture({ finish: false }); const result = await lost.run(); assert.equal(result.sent, 0); assert.equal(result.unconfirmed, 1); assert.equal(lost.sent.length, 1); assert.equal(lost.state(), "sent"); assert.equal((await lost.run()).processed, 0);
});

test("CC counts remain bounded and correlate with the existing worker receipt without logging identities or capabilities", async () => {
  const f = workerFixture({ response: { accepted: true, deliveryReceipt: receipt("accepted", ["accepted", "rejected"]) } }), log = [], secret = "synthetic-worker-secret-longer-than-32";
  const handler = createNotificationHandler({ secret, dashboardOrigin: "https://letsaimit.com", rpc: async () => null, sendEmail: async () => { throw new Error("unexpected generic mail"); }, drainParentClaims: () => f.run(), log: entry => log.push(entry) });
  const reply = await handler(new Request("https://letsaimit.com", { method: "POST", headers: { authorization: `Bearer ${secret}` } }));
  const body = await reply.json(); assert.equal(body.parentClaims.ccAccepted, 1); assert.equal(body.parentClaims.ccRejected, 1); assert.equal(body.parentClaims.ccUniqueEnvelopeRecipients, 3);
  assert.equal(reply.headers.get("X-Request-Id"), log[0].correlation); assert.equal(log[0].outcome, "partial");
  assert.ok(![to, ...copies, "#token="].some(value => JSON.stringify(log).includes(value)));
});
