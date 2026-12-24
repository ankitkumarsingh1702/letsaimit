import test from "node:test";
import assert from "node:assert/strict";
import { parseParentOnboarding, fetchParentOnboarding, createParentInvitation, cancelParentInvitation, parentOnboardingLabel } from "../src/features/admin/parentOnboardingData.js";
import { readAdminNavigation } from "../src/features/admin/register-navigation.js";

const id = "10000000-0000-4000-8000-000000000001", invitationId = "30000000-0000-4000-8000-000000000001";
const child = { id: "20000000-0000-4000-8000-000000000001", childName: "Synthetic child", age: "9", school: "", sport: "", community: "Synthetic community", linkedRegistrationId: null };
const family = () => ({ id, revision: 1, parentName: "Synthetic guardian", email: "guardian@example.test", phone: "+919876543210", phoneCountry: "IN", community: "Synthetic community", address: "", children: [{ ...child }], claimedAt: null, profileComplete: true, eligible: true, holdReason: "", source: { spreadsheetId: "synthetic-sheet", sheetId: 123, rowNumber: 5 }, state: "unclaimed", readinessIssues: [], invitation: null });
const snapshot = () => ({ dispatchEnabled: false, families: [family()] });
const invitation = () => ({ id: invitationId, state: "pending", expiresAt: "2026-12-31T12:00:00Z", sentAt: null, attempts: 0, failureCode: "" });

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
