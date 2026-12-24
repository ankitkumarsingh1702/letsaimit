const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isRecord = value => value && typeof value === "object" && !Array.isArray(value);
const text = (value, max = 500) => typeof value === "string" && [...value].length <= max && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/u.test(value);
const instant = value => value === null || typeof value === "string" && Number.isFinite(Date.parse(value));
const hasPrivateCapability = value => isRecord(value) && Object.keys(value).some(key => /token|hash|lease|secret/i.test(key));

export const PARENT_ONBOARDING_LABELS = Object.freeze({
  unclaimed: "Ready for review", ready: "Ready for review", held: "On hold", claimed: "Claimed",
  pending: "Prepared", processing: "Sending", sent: "SMTP accepted", unconfirmed: "Delivery unconfirmed",
  failed: "Needs review", cancelled: "Cancelled", expired: "Expired", sending: "Sending",
});
export function parentOnboardingLabel(state) { return PARENT_ONBOARDING_LABELS[state] || "Needs review"; }

/** Delivery history remains real, while pending/sent claim links stop being active at their exact expiry. */
export function parentInvitationState(invitation, now = Date.now()) {
  const expiry = Date.parse(invitation?.expiresAt);
  return ["pending", "sent"].includes(invitation?.state) && Number.isFinite(expiry) && Number.isFinite(now) && expiry <= now
    ? "expired" : invitation?.state || null;
}

/** In-flight and uncertain sends stay quarantined even when their claim link expires. */
export function hasActiveParentInvitation(family, now = Date.now()) {
  if (!family?.invitation) return false;
  return !["failed", "cancelled", "expired"].includes(parentInvitationState(family.invitation, now));
}

function singleMailbox(value) {
  if (typeof value !== "string" || value.length > 254 || !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9.-]+$/i.test(value)) return false;
  const [local, domain] = value.split("@");
  return local.length <= 64 && !local.startsWith(".") && !local.endsWith(".") && !local.includes("..")
    && /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(domain);
}

function familyValid(family) {
  return isRecord(family) && !hasPrivateCapability(family) && UUID.test(family.id || "")
    && Number.isSafeInteger(family.revision) && family.revision > 0
    && ["parentName", "email", "phone", "phoneCountry", "community", "address"].every(key => text(family[key]))
    && typeof family.profileComplete === "boolean" && instant(family.claimedAt)
    && Array.isArray(family.children) && family.children.length >= 1 && family.children.length <= 10
    && family.children.every(child => isRecord(child) && !hasPrivateCapability(child) && UUID.test(child.id || "")
      && ["childName", "age", "school", "sport", "community"].every(key => text(child[key]))
      && (child.linkedRegistrationId === null || UUID.test(child.linkedRegistrationId || "")));
}

/** An invitation lets a verified guardian finish the draft; it never certifies a complete confirmed profile. */
export function canPrepareParentInvitation(family, now = Date.now()) {
  return Boolean(familyValid(family) && family.eligible === true && family.state === "unclaimed" && family.claimedAt === null
    && singleMailbox(family.email) && family.parentName.trim() && /^\+[1-9][0-9]{6,14}$/.test(family.phone)
    && family.children.every(child => child.childName.trim()) && !hasActiveParentInvitation(family, now));
}

export function parseParentOnboarding(value) {
  if (!isRecord(value) || typeof value.dispatchEnabled !== "boolean" || !Array.isArray(value.families) || value.families.length > 500) throw new Error("invalid_onboarding_response");
  for (const family of value.families) {
    if (!familyValid(family) || typeof family.eligible !== "boolean" || !text(family.holdReason, 200)
      || !text(family.state, 40) || !Array.isArray(family.readinessIssues) || family.readinessIssues.length > 20
      || !family.readinessIssues.every(issue => text(issue, 160)) || !isRecord(family.source)
      || !text(family.source.spreadsheetId, 100) || !Number.isSafeInteger(family.source.sheetId) || family.source.sheetId < 0
      || !Number.isSafeInteger(family.source.rowNumber) || family.source.rowNumber < 2) throw new Error("invalid_onboarding_response");
    const invitation = family.invitation;
    if (invitation !== null && (!isRecord(invitation) || hasPrivateCapability(invitation)
      || !UUID.test(invitation.id || "") || !text(invitation.state, 40)
      || !instant(invitation.expiresAt) || invitation.expiresAt === null || !instant(invitation.sentAt)
      || !Number.isSafeInteger(invitation.attempts) || invitation.attempts < 0 || invitation.attempts > 5
      || !text(invitation.failureCode, 60))) throw new Error("invalid_onboarding_response");
  }
  if (new Set(value.families.map(f => f.id)).size !== value.families.length) throw new Error("invalid_onboarding_response");
  return value;
}

export async function fetchParentOnboarding(client) {
  const { data, error } = await client.rpc("list_parent_profile_onboarding", {});
  if (error) throw error;
  return parseParentOnboarding(data);
}

export async function createParentInvitation(client, family, expiresAt) {
  if (!familyValid(family) || typeof expiresAt !== "string" || !Number.isFinite(Date.parse(expiresAt))) throw new Error("invalid_invitation_request");
  const { data, error } = await client.rpc("create_parent_profile_invitation", { p_family_id: family.id, p_expected_revision: family.revision, p_expires_at: expiresAt });
  if (error) throw error;
  if (data?.ok !== true || data.family?.id !== family.id || !Number.isSafeInteger(data.family?.revision) || data.family.revision < family.revision
    || !isRecord(data.invitation) || !UUID.test(data.invitation.id || "") || hasPrivateCapability(data.invitation)) throw new Error("unconfirmed_invitation");
  return data;
}

export async function cancelParentInvitation(client, family) {
  if (!familyValid(family)) throw new Error("invalid_invitation_request");
  const { data, error } = await client.rpc("cancel_parent_profile_invitation", { p_family_id: family.id, p_expected_revision: family.revision });
  if (error) throw error;
  if (data?.ok !== true || data.family?.id !== family.id || !Number.isSafeInteger(data.family?.revision) || data.family.revision < family.revision) throw new Error("unconfirmed_invitation");
  return data;
}
