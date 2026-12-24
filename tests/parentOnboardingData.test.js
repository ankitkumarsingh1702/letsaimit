import test from "node:test";
import assert from "node:assert/strict";
import { parseParentOnboarding, fetchParentOnboarding, createParentInvitation, cancelParentInvitation, parentOnboardingLabel, parentInvitationState, hasActiveParentInvitation, canPrepareParentInvitation, parentClaimCopyStatus } from "../src/features/admin/parentOnboardingData.js";
import { readAdminNavigation } from "../src/features/admin/register-navigation.js";

const id = "10000000-0000-4000-8000-000000000001", invitationId = "30000000-0000-4000-8000-000000000001";
const child = { id: "20000000-0000-4000-8000-000000000001", childName: "Synthetic child", age: "9", school: "", sport: "", community: "Synthetic community", linkedRegistrationId: null };
const family = () => ({ id, revision: 1, parentName: "Synthetic guardian", email: "guardian@example.test", phone: "+919876543210", phoneCountry: "IN", community: "Synthetic community", address: "", children: [{ ...child }], claimedAt: null, profileComplete: true, eligible: true, holdReason: "", source: { spreadsheetId: "synthetic-sheet", sheetId: 123, rowNumber: 5 }, state: "unclaimed", readinessIssues: [], invitation: null });
const snapshot = () => ({ dispatchEnabled: false, families: [family()] });
const invitation = () => ({ id: invitationId, state: "pending", expiresAt: "2026-12-31T12:00:00Z", sentAt: null, attempts: 0, failureCode: "" });

test("admin CC progress preserves historical and unrecorded states and reports partial SMTP role acceptance truthfully", () => {
  const value = snapshot(); value.families[0].invitation = invitation();
  assert.equal(parseParentOnboarding(value), value);
  assert.equal(parentClaimCopyStatus(value.families[0].invitation), "No CC receipt recorded on this invitation.");
  Object.assign(value.families[0].invitation, { ccRequired: false, ccRecipients: null, deliveryReceipt: null });
  assert.equal(parseParentOnboarding(value), value);
  Object.assign(value.families[0].invitation, { ccRequired: true });
  assert.equal(parseParentOnboarding(value), value);
  assert.match(parentClaimCopyStatus(value.families[0].invitation), /no recorded SMTP result/);
  assert.doesNotMatch(parentClaimCopyStatus(value.families[0].invitation), /0 SMTP accepted/);
  Object.assign(value.families[0].invitation, { state: "sent", ccRecipients: ["staff-a@example.test", "staff-b@example.test"], deliveryReceipt: { version: 1, attempt: 1, phase: "smtp", parent: "accepted", cc: ["accepted", "unknown"], uniqueEnvelopeCount: 3 } });
  assert.equal(parseParentOnboarding(value), value);
  assert.equal(parentOnboardingLabel(value.families[0].invitation.state), "SMTP accepted");
  assert.match(parentClaimCopyStatus(value.families[0].invitation), /1 SMTP accepted, 0 rejected, 1 unknown/);
  assert.match(parentClaimCopyStatus(value.families[0].invitation), /3 unique message recipients including the guardian/);
  assert.match(parentClaimCopyStatus(value.families[0].invitation), /Inbox delivery is unverified/);
  value.families[0].invitation.deliveryReceipt = { version: 1, attempt: 1, phase: "not_attempted", parent: "not_attempted", cc: ["not_attempted", "not_attempted"], uniqueEnvelopeCount: null };
  assert.equal(parseParentOnboarding(value), value);
  assert.match(parentClaimCopyStatus(value.families[0].invitation), /not attempted/);
});

test("admin projection rejects malformed or private CC receipts without exposing provider details", () => {
  const baseline = { ...invitation(), ccRequired: true, ccRecipients: ["staff-a@example.test", "staff-b@example.test"], deliveryReceipt: { version: 1, attempt: 1, phase: "smtp", parent: "accepted", cc: ["accepted", "rejected"], uniqueEnvelopeCount: 3 } };
  for (const modify of [i => { i.ccRequired = "true"; }, i => { i.ccRecipients = ["display <staff-a@example.test>", "staff-b@example.test"]; }, i => { i.ccRecipients.reverse(); }, i => { i.deliveryReceipt.cc = ["accepted"]; }, i => { i.deliveryReceipt.parent = "delivered"; }, i => { i.deliveryReceipt.response = "Private provider detail"; }, i => { i.deliveryReceipt.uniqueEnvelopeCount = 0; }, i => { i.deliveryReceipt.phase = "not_attempted"; }, i => { i.ccRequired = false; }, i => { i.ccRecipients = null; }]) {
    const value = snapshot(); value.families[0].invitation = structuredClone(baseline); modify(value.families[0].invitation);
    assert.throws(() => parseParentOnboarding(value), /^Error: invalid_onboarding_response$/);
  }
});

test("native onboarding projection retains sibling records and unavailable details without inventing completeness or a delivery", () => {
  const value = snapshot(); value.families[0].children.push({ ...child, id: "20000000-0000-4000-8000-000000000002", age: "7" });
  assert.equal(parseParentOnboarding(value).families[0].children.length, 2);
  assert.equal(value.families[0].children[0].sport, "");
  value.families[0].invitation = invitation(); assert.equal(parseParentOnboarding(value).dispatchEnabled, false);
  assert.equal(parentOnboardingLabel("sent"), "SMTP accepted");
  assert.equal(parentOnboardingLabel("unconfirmed"), "Delivery unconfirmed");
  assert.equal(parentOnboardingLabel("unknown"), "Needs review");
});

test("projection rejects invitation capabilities, invalid IDs/revisions and malformed or duplicate rows", () => {
  for (const modify of [
    v => { v.families[0].token = "private-capability"; },
    v => { v.families[0].invitation = { ...invitation(), tokenHash: "private-capability" }; },
    v => { v.families[0].children[0].leaseToken = "private-capability"; },
    v => { v.families[0].revision = 0; }, v => { v.families[0].id = "wrong"; },
    v => { v.families[0].children[0].linkedRegistrationId = "wrong"; }, v => { v.families[0].source.rowNumber = 1; },
    v => { v.families.push(structuredClone(v.families[0])); }, v => { v.dispatchEnabled = "false"; },
    v => { v.families[0].invitation = { ...invitation(), attempts: 999 }; },
  ]) {
    const value = snapshot(); modify(value);
    assert.throws(() => parseParentOnboarding(value), error => error.message === "invalid_onboarding_response" && !error.message.includes("private-capability"));
  }
});

test("read transport uses only the current-admin RPC projection and never queries private tables", async () => {
  const calls = [], value = snapshot();
  const client = { rpc: async (name, args) => { calls.push({ name, args }); return { data: value, error: null }; }, from: () => { throw new Error("direct private-table read"); } };
  assert.equal(await fetchParentOnboarding(client), value);
  assert.deepEqual(calls, [{ name: "list_parent_profile_onboarding", args: {} }]);
  await assert.rejects(() => fetchParentOnboarding({ rpc: async () => ({ data: null, error: { code: "42501" } }) }), error => error.code === "42501");
});

test("prepare/cancel need correlated saved receipts, exact profile revision and no recipient override or gate toggle", async () => {
  const calls = [], expiresAt = "2026-12-31T12:00:00Z", value = family();
  const client = { rpc: async (name, args) => { calls.push({ name, args }); return { data: { ok: true, family: value, invitation: invitation() }, error: null }; } };
  assert.equal((await createParentInvitation(client, value, expiresAt)).ok, true);
  assert.equal((await cancelParentInvitation(client, value)).ok, true);
  assert.deepEqual(calls, [
    { name: "create_parent_profile_invitation", args: { p_family_id: id, p_expected_revision: 1, p_expires_at: expiresAt } },
    { name: "cancel_parent_profile_invitation", args: { p_family_id: id, p_expected_revision: 1 } },
  ]);
  for (const receipt of [{ ok: true, family: { ...value, id: invitationId }, invitation: invitation() }, { ok: false, family: value, invitation: invitation() }, { ok: true, family: { ...value, revision: 0 }, invitation: invitation() }, { ok: true, family: value, invitation: { ...invitation(), token: "private" } }]) {
    await assert.rejects(() => createParentInvitation({ rpc: async () => ({ data: receipt, error: null }) }, value, expiresAt), /^Error: unconfirmed_invitation$/);
  }
  await assert.rejects(() => createParentInvitation({ rpc: async () => ({ data: null, error: { code: "PT409" } }) }, value, expiresAt), error => error.code === "PT409");
});

test("parent-profile navigation is private view selection and cannot bring register attribution or follow-up scope with it", () => {
  assert.deepEqual(readAdminNavigation("?view=parents&table=trial&blog=/blogs/kids-fitness-programmes-bangalore/&followUp=open"), { view: "parents", table: "enrol", blog: null, followUp: null });
  assert.equal(readAdminNavigation("?view=parents&view=register").view, "overview");
});

test("expired pending/sent invitations allow reviewed replacement while in-flight or uncertain delivery remains quarantined", () => {
  const now = Date.parse("2026-12-24T12:00:00Z");
  for (const state of ["pending", "sent"]) {
    const value = family(); value.invitation = { ...invitation(), state, expiresAt: new Date(now + 1).toISOString() };
    assert.equal(hasActiveParentInvitation(value, now), true);
    assert.equal(canPrepareParentInvitation(value, now), false);
    value.invitation.expiresAt = new Date(now).toISOString();
    assert.equal(parentInvitationState(value.invitation, now), "expired");
    assert.equal(hasActiveParentInvitation(value, now), false);
    assert.equal(canPrepareParentInvitation(value, now), true);
  }
  for (const state of ["processing", "sending", "unconfirmed"]) {
    const value = family(); value.invitation = { ...invitation(), state, expiresAt: new Date(now - 1).toISOString() };
    assert.equal(parentInvitationState(value.invitation, now), state);
    assert.equal(hasActiveParentInvitation(value, now), true);
    assert.equal(canPrepareParentInvitation(value, now), false);
  }
  const invalidExpiry = family(); invalidExpiry.invitation = { ...invitation(), state: "sent", expiresAt: "invalid" };
  assert.equal(hasActiveParentInvitation(invalidExpiry, now), true, "malformed expiry cannot authorise another invitation");
});

test("eligible staged families may receive an invitation before age confirmation without being labelled complete", () => {
  const value = snapshot();
  value.families[0].children[0].age = "";
  value.families[0].profileComplete = false;
  value.families[0].readinessIssues = ["child_age_missing", "programme_pending"];
  const saved = parseParentOnboarding(value).families[0];
  assert.equal(canPrepareParentInvitation(saved), true);
  assert.equal(saved.profileComplete, false);
  assert.equal(saved.children[0].age, "");
  assert.deepEqual(saved.readinessIssues, ["child_age_missing", "programme_pending"]);
  for (const modify of [
    f => { f.eligible = false; f.state = "held"; }, f => { f.state = "claimed"; f.claimedAt = "2026-12-24T12:00:00Z"; },
    f => { f.state = "held"; }, f => { f.email = ""; }, f => { f.email = "parent@example.test,other@example.test"; },
    f => { f.email = "a..b@example.test"; }, f => { f.parentName = " "; }, f => { f.phone = ""; },
    f => { f.phone = "not-a-phone"; }, f => { f.children[0].childName = " "; }, f => { f.revision = 0; },
  ]) {
    const invalid = structuredClone(saved); modify(invalid);
    assert.equal(canPrepareParentInvitation(invalid), false, "age flexibility cannot bypass recipient, hold or ownership checks");
  }
});

test("a replacement for an expired sent invitation is a new explicit correlated RPC, not an automatic resend", async () => {
  const now = Date.parse("2026-12-24T12:00:00Z"), value = family(), calls = [];
  value.invitation = { ...invitation(), state: "sent", expiresAt: new Date(now - 1).toISOString(), sentAt: new Date(now - 86400000).toISOString() };
  assert.equal(canPrepareParentInvitation(value, now), true);
  assert.equal(calls.length, 0, "checking eligibility never queues another invitation");
  const expiry = new Date(now + 6 * 86400000).toISOString(), next = { ...invitation(), id: "30000000-0000-4000-8000-000000000002", expiresAt: expiry };
  const client = { rpc: async (name, args) => { calls.push({ name, args }); return { data: { ok: true, family: { ...value, revision: 2 }, invitation: next }, error: null }; } };
  const result = await createParentInvitation(client, value, expiry);
  assert.equal(result.invitation.id, next.id);
  assert.deepEqual(calls, [{ name: "create_parent_profile_invitation", args: { p_family_id: value.id, p_expected_revision: 1, p_expires_at: expiry } }]);
  assert.equal(value.invitation.state, "sent", "the original delivery history was not overwritten locally");
});
