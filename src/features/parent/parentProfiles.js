import { parsePhoneNumberFromString, isSupportedCountry } from "libphonenumber-js/max";
import { validParentClaimToken } from "../../lib/parentClaimIntent.js";

export const CLAIM_CONSENT_VERSION = "2026-12-24";
export const CLAIM_TERMS_VERSION = "2026-11-05";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fields = { parentName: 120, phone: 40, phoneCountry: 2, community: 160, address: 500 };
const childFields = { childName: 120, age: 2, school: 160, sport: 80, community: 160 };
const denied = new Set(["42501", "PGRST301", "PGRST302", "PGRST303"]);

export class ParentProfileError extends Error {
  constructor(code = "request_failed", options = {}) {
    const messages = {
      identity_changed: "Your Google account changed. Sign in again to continue.",
      invitation_unavailable: "This invitation is unavailable for this account. Use the Google account that received it, or ask LetsAimIt for a fresh invitation.",
      conflict: "These details changed. Load the latest profile before saving again. Your draft is kept.",
      validation: "Please check your profile details and required confirmations.",
      consent_required: "Confirm that you are the parent or guardian and accept the terms to claim your profile.",
      saved_unverified: "Your profile may have been saved. Keep this page open and retry the same request to confirm.",
      request_failed: "Your profile could not be checked. Please retry.",
      invalid_response: "The saved profile could not be confirmed. Please retry.",
    };
    super(messages[code] || messages.request_failed);
    this.name = "ParentProfileError"; this.code = code;
    this.mayHaveSaved = Boolean(options.mayHaveSaved || code === "saved_unverified");
  }
}
function cleanText(value, limit) {
  if (typeof value !== "string" || value.length > limit || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(value)) throw new ParentProfileError("invalid_response");
  return value;
}
export function parentProfileFamily(raw) {
  if (!raw || !UUID.test(raw.id || "") || !Number.isSafeInteger(raw.revision) || raw.revision < 1
    || !Array.isArray(raw.children) || raw.children.length < 1 || raw.children.length > 10) throw new ParentProfileError("invalid_response");
  const family = { id: raw.id, revision: raw.revision };
  for (const [key, limit] of Object.entries(fields)) family[key] = cleanText(raw[key] ?? "", limit);
  family.email = cleanText(raw.email, 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(family.email)) throw new ParentProfileError("invalid_response");
  family.children = raw.children.map(child => {
    if (!UUID.test(child?.id || "")) throw new ParentProfileError("invalid_response");
    return { id: child.id, ...Object.fromEntries(Object.entries(childFields).map(([key, limit]) => [key, cleanText(child[key] ?? "", limit)])) };
  });
  if (new Set(family.children.map(child => child.id)).size !== family.children.length) throw new ParentProfileError("invalid_response");
  family.claimedAt = raw.claimedAt == null ? null : cleanText(raw.claimedAt, 50);
  if (family.claimedAt && !Number.isFinite(Date.parse(family.claimedAt))) throw new ParentProfileError("invalid_response");
  family.profileComplete = raw.profileComplete === true;
  return family;
}
export function parentProfileDraft(family) {
  return { ...Object.fromEntries(Object.keys(fields).map(key => [key, family[key] || ""])),
    children: family.children.map(child => ({ id: child.id, ...Object.fromEntries(Object.keys(childFields).map(key => [key, child[key] || ""])) })) };
}
export function canonicalParentProfile(draft) {
  const normalized = { ...draft, children: draft.children?.map(child => ({ ...child })) };
  try {
    for (const [key, limit] of Object.entries(fields)) {
      // The address textarea accepts line breaks; the saved profile uses one line.
      const value = key === "address" && typeof draft[key] === "string"
        ? draft[key].replace(/[ \t\r\n]+/g, " ").trim() : draft[key] ?? "";
      normalized[key] = cleanText(value, limit).trim();
    }
    if (normalized.phone) {
      if (!isSupportedCountry(normalized.phoneCountry)) throw new Error("country");
      const phone = parsePhoneNumberFromString(normalized.phone, { defaultCountry: normalized.phoneCountry, extract: false });
      if (!phone?.isPossible() || (phone.country && phone.country !== normalized.phoneCountry)) throw new Error("phone");
      normalized.phone = phone.number;
    }
    if (normalized.phoneCountry && !isSupportedCountry(normalized.phoneCountry)) throw new Error("country");
    if (!normalized.parentName || !normalized.phone) throw new Error("required");
    if (!Array.isArray(normalized.children) || !normalized.children.length || normalized.children.length > 10) throw new Error("children");
    normalized.children = normalized.children.map(child => {
      if (!UUID.test(child.id || "")) throw new Error("child");
      const next = { id: child.id };
      for (const [key, limit] of Object.entries(childFields)) next[key] = cleanText(child[key] ?? "", limit).trim();
      if (!next.childName || !/^(?:[1-9]|1[0-7])$/.test(next.age)) throw new Error("age");
      return next;
    });
    return Object.fromEntries([...Object.keys(fields).map(key => [key, normalized[key]]), ["children", normalized.children]]);
  } catch { throw new ParentProfileError("validation"); }
}
async function verify(options) {
  const user = await options.verifyGoogleUser();
  if (!user?.isGoogle || user.id !== options.userId) throw new ParentProfileError("identity_changed");
  return user;
}
function rpcError(error, mutation) {
  if (error?.code === "PT410") return new ParentProfileError("invitation_unavailable");
  if (error?.code === "PT409") return new ParentProfileError("conflict");
  if (error?.code === "22023") return new ParentProfileError("validation");
  if (denied.has(error?.code)) return new ParentProfileError("identity_changed");
  return new ParentProfileError(mutation ? "saved_unverified" : "request_failed");
}
async function request(options, name, parameters, parse, mutation = false) {
  const before = await verify(options);
  let response;
  try { response = await options.client.rpc(name, parameters); }
  catch { throw new ParentProfileError(mutation ? "saved_unverified" : "request_failed"); }
  if (response.error) throw rpcError(response.error, mutation);
  try { await verify(options); }
  catch (error) { throw error?.code === "identity_changed" ? error : new ParentProfileError(mutation ? "saved_unverified" : "request_failed"); }
  let parsed;
  try { parsed = parse(response.data); }
  catch { throw new ParentProfileError(mutation ? "saved_unverified" : "invalid_response"); }
  const families = Array.isArray(parsed) ? parsed : parsed.family ? [parsed.family] : parsed.id ? [parsed] : [];
  if (families.some(family => family.email !== String(before.email || "").trim().toLowerCase())) throw new ParentProfileError("identity_changed");
  return parsed;
}
function claimToken(token) { if (!validParentClaimToken(token)) throw new ParentProfileError("invitation_unavailable"); return token; }
function mutationTarget(options) {
  if (!UUID.test(options.familyId || "") || !Number.isSafeInteger(options.revision) || options.revision < 1 || options.revision >= Number.MAX_SAFE_INTEGER) throw new ParentProfileError("validation");
}
function sameChildIdentities(family, profile) {
  return family.children.length === profile.children.length
    && family.children.every(child => profile.children.some(expected => expected.id === child.id));
}
function savedCorrectionsMatch(family, profile) {
  return Object.keys(fields).every(key => family[key] === profile[key]) && sameChildIdentities(family, profile)
    && family.children.every(child => {
      const expected = profile.children.find(item => item.id === child.id);
      return Object.keys(childFields).every(key => child[key] === expected[key]);
    });
}
export async function previewParentProfileClaim(options) {
  return request(options, "preview_parent_profile_claim", { p_token: claimToken(options.token) }, data => {
    if (!data || data.consentVersion !== CLAIM_CONSENT_VERSION || data.termsVersion !== CLAIM_TERMS_VERSION || data.claimed !== false
      || !Number.isFinite(Date.parse(data.expiresAt))) throw new ParentProfileError("invalid_response");
    return { family: parentProfileFamily(data.family), expiresAt: data.expiresAt, consentVersion: data.consentVersion, termsVersion: data.termsVersion };
  });
}
export async function confirmParentProfileClaim(options) {
  if (options.consent?.guardianConsent !== true || options.consent?.termsAccepted !== true) throw new ParentProfileError("consent_required");
  mutationTarget(options);
  const profile = canonicalParentProfile(options.profile);
  return request(options, "confirm_parent_profile_claim", {
    p_token: claimToken(options.token), p_expected_revision: options.revision,
    p_consent: { guardianConsent: true, termsAccepted: true, consentVersion: CLAIM_CONSENT_VERSION, termsVersion: CLAIM_TERMS_VERSION }, p_profile: profile,
  }, data => {
    if (data?.ok !== true || !Number.isFinite(Date.parse(data.claimedAt)) || typeof data.duplicate !== "boolean") throw new ParentProfileError("invalid_response");
    const family = parentProfileFamily(data.family);
    if (family.id !== options.familyId || family.claimedAt !== data.claimedAt || !family.profileComplete || !sameChildIdentities(family, profile)
      || (data.duplicate ? family.revision < options.revision + 1 : family.revision !== options.revision + 1 || !savedCorrectionsMatch(family, profile))) throw new ParentProfileError("invalid_response");
    return { family, claimedAt: data.claimedAt, duplicate: data.duplicate };
  }, true);
}
export async function fetchMyParentProfiles(options) {
  return request(options, "list_my_parent_profiles", {}, data => {
    if (!data || !Array.isArray(data.families) || data.families.length > 20) throw new ParentProfileError("invalid_response");
    return data.families.map(parentProfileFamily);
  });
}
export async function saveMyParentProfile(options) {
  mutationTarget(options);
  const profile = canonicalParentProfile(options.profile);
  return request(options, "save_my_parent_profile", { p_family_id: options.familyId, p_expected_revision: options.revision, p_profile: profile }, data => {
    if (data?.ok !== true) throw new ParentProfileError("invalid_response");
    const family = parentProfileFamily(data.family);
    if (family.id !== options.familyId || family.revision !== options.revision + 1 || !family.claimedAt || !family.profileComplete
      || !savedCorrectionsMatch(family, profile)) throw new ParentProfileError("invalid_response");
    return family;
  }, true);
}
