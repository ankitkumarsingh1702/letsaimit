import { AsYouType, getCountries, getCountryCallingCode, Metadata, parsePhoneNumberFromString } from "libphonenumber-js/max";
import { CONSENT_VERSION, PARENT_CONSENT_VERSION } from "../../lib/leadCapture.js";
import { parseRegistration } from "../../lib/registrationSchema.js";
import { normalizeAcquisition } from "../../lib/parentAcquisition.js";
import { normalizeBlogAttribution } from "../../lib/blogAttribution.js";

export function createRegistrationDraft() {
  return { childName: "", parentName: "", phone: "", phoneCountry: "IN", age: "", community: "", otherCommunity: "", sport: "", email: "", address: "", note: "", consent: false, terms: false, billingConsent: false, billingTermsVersion: "", acquisitionConsent: false };
}

const DRAFT_AGE_MS = 30 * 60 * 1000;
const TRIAL_INTENT_KEY = "letsaimit.parent.trial-intent.v1";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const draftLimits = { childName: 80, parentName: 80, phone: 40, phoneCountry: 2, age: 10, community: 120, otherCommunity: 120, sport: 40, email: 254, address: 500, note: 500 };
function draftStorage() { try { return typeof window === "undefined" ? null : window.sessionStorage; } catch { return null; } }
function draftKey(mode) { return ["trial", "enrol", "enroll"].includes(mode) ? `letsaimit.parent.draft.${mode === "trial" ? "trial" : "enrol"}.v1` : null; }
function retryKey(mode) { return draftKey(mode)?.replace(".draft.", ".retry.") || null; }
function validDraftOwner(userId) { return typeof userId === "string" && userId.length > 0 && userId.length <= 200; }
function boundedDraft(values) {
  if (!values || typeof values !== "object" || Array.isArray(values)) return null;
  const clean = createRegistrationDraft();
  for (const [key, max] of Object.entries(draftLimits)) {
    if (typeof values[key] !== "string" || values[key].length > max) return null;
    clean[key] = values[key];
  }
  if (!getCountries().includes(clean.phoneCountry)) return null;
  // Draft answers never authorize a send. The separate explicit trial intent
  // carries its original affirmative consent through the verified Google return.
  clean.consent = false; clean.terms = false; clean.billingConsent = false; clean.billingTermsVersion = ""; clean.acquisitionConsent = false;
  return clean;
}

/** Preserve only bounded answers in this tab; never an auth token or a prior consent/save. */
export function storeRegistrationDraft(mode, values, storage = draftStorage(), now = Date.now(), userId = null) {
  const key = draftKey(mode); const draft = boundedDraft(values);
  if (!key || !draft || !storage || !Number.isFinite(now) || userId !== null && !validDraftOwner(userId)) return false;
  try { storage.setItem(key, JSON.stringify({ savedAt: now, expiresAt: now + DRAFT_AGE_MS, ...(userId ? { userId } : {}), values: draft })); return true; }
  catch { return false; }
}

function getRegistrationDraft(mode, storage, now, consume, userId) {
  const key = draftKey(mode);
  if (!key) return null;
  try {
    const raw = storage?.getItem(key);
    if (consume) storage?.removeItem(key);
    if (!raw || !Number.isFinite(now)) return null;
    const entry = JSON.parse(raw);
    if (entry?.userId && entry.userId !== userId) {
      if (userId) clearRegistrationDraft(mode, storage);
      return null;
    }
    const validTime = entry && Number.isFinite(entry.savedAt) && entry.expiresAt === entry.savedAt + DRAFT_AGE_MS && now >= entry.savedAt && now < entry.expiresAt;
    const draft = validTime ? boundedDraft(entry.values) : null;
    if (!draft && !consume) clearRegistrationDraft(mode, storage);
    return draft;
  } catch {
    if (!consume) clearRegistrationDraft(mode, storage);
    return null;
  }
}

export function readRegistrationDraft(mode, storage = draftStorage(), now = Date.now(), userId = null) {
  return getRegistrationDraft(mode, storage, now, false, userId);
}

export function consumeRegistrationDraft(mode, storage = draftStorage(), now = Date.now()) {
  return getRegistrationDraft(mode, storage, now, true);
}

function registrationRetrySignature(mode, data) {
  if (!draftKey(mode)) return null;
  try {
    const enrol = mode !== "trial";
    const normalized = parseRegistration(mode, data);
    normalized.email = normalized.email.toLowerCase();
    if (enrol && (typeof data.billingConsent !== "boolean" || typeof data.billingTermsVersion !== "string" ||
      data.billingTermsVersion.length > 160 || data.billingPricingMode !== "custom_quote")) return null;
    return JSON.stringify({ mode: enrol ? "enrol" : "trial", consentVersion: PARENT_CONSENT_VERSION,
      termsVersion: enrol ? CONSENT_VERSION : "", data: { ...normalized, ...(enrol ? {
        billingConsent: data.billingConsent, billingTermsVersion: data.billingTermsVersion, billingPricingMode: "custom_quote",
      } : {}) } });
  } catch { return null; }
}

/** Keep an uncertain save's deduplication identity across refresh; it grants no consent or automatic send. */
export function storeRegistrationRetry(mode, values, { userId, submissionId, data }, storage = draftStorage(), now = Date.now()) {
  const key = retryKey(mode); const signature = registrationRetrySignature(mode, data);
  if (!key || !signature || !validDraftOwner(userId) || !UUID.test(submissionId) || !storage || !Number.isFinite(now)) return false;
  if (!storeRegistrationDraft(mode, values, storage, now, userId)) return false;
  try { storage.setItem(key, JSON.stringify({ userId, submissionId, signature, savedAt: now, expiresAt: now + DRAFT_AGE_MS })); return true; }
  catch { return false; }
}

export function matchingRegistrationRetryId(mode, userId, data, storage = draftStorage(), now = Date.now()) {
  const key = retryKey(mode); const signature = registrationRetrySignature(mode, data);
  if (!key || !signature || !validDraftOwner(userId)) return null;
  try {
    const raw = storage?.getItem(key);
    if (!raw) return null;
    const entry = JSON.parse(raw);
    if (!UUID.test(entry?.submissionId) || !Number.isFinite(now) || !Number.isFinite(entry?.savedAt) ||
      entry.expiresAt !== entry.savedAt + DRAFT_AGE_MS || now < entry.savedAt || now >= entry.expiresAt ||
      typeof entry.signature !== "string" || entry.signature.length > 5000 || !validDraftOwner(entry.userId)) {
      storage.removeItem(key); return null;
    }
    if (entry.userId !== userId) { clearRegistrationDraft(mode, storage); return null; }
    return entry.signature === signature ? entry.submissionId : null;
  } catch { return null; }
}

/** A trial send is authorized by the explicit consent + Google-and-send action, not by a restored draft. */
export function storeTrialSubmissionIntent(values, submissionId, storage = draftStorage(), now = Date.now(), { acquisition, blogAttribution } = {}) {
  const draft = boundedDraft(values);
  if (!storage || !draft || values.consent !== true || !UUID.test(submissionId) || !Number.isFinite(now)) return false;
  try {
    parseRegistration("trial", draft);
    const source = values.acquisitionConsent === true ? normalizeAcquisition(acquisition) : null;
    const blog = values.acquisitionConsent === true ? normalizeBlogAttribution(blogAttribution) : null;
    storage.setItem(TRIAL_INTENT_KEY, JSON.stringify({ mode: "trial", createdAt: now, expiresAt: now + DRAFT_AGE_MS,
      consentVersion: PARENT_CONSENT_VERSION, guardianConsent: true, submissionId, userId: null, values: draft,
      ...(source || blog ? { acquisitionConsent: true, ...(source ? { acquisition: source } : {}), ...(blog ? { blogAttribution: blog } : {}) } : {}) }));
    return true;
  } catch { return false; }
}

export function clearTrialSubmissionIntent(storage = draftStorage()) {
  try { storage?.removeItem(TRIAL_INTENT_KEY); } catch { /* No persistent fallback. */ }
}

function trialSubmissionIntent(storage, now) {
  try {
    const raw = storage?.getItem(TRIAL_INTENT_KEY);
    if (!raw) return null;
    const entry = JSON.parse(raw);
    const values = boundedDraft(entry?.values);
    if (!values || entry.mode !== "trial" || entry.guardianConsent !== true || entry.consentVersion !== PARENT_CONSENT_VERSION ||
      !UUID.test(entry.submissionId) || !Number.isFinite(now) || !Number.isFinite(entry.createdAt) ||
      entry.expiresAt !== entry.createdAt + DRAFT_AGE_MS || now < entry.createdAt || now >= entry.expiresAt ||
      !(entry.userId === null || typeof entry.userId === "string" && entry.userId.length > 0 && entry.userId.length <= 200)) {
      clearTrialSubmissionIntent(storage); return null;
    }
    parseRegistration("trial", values);
    const source = entry.acquisitionConsent === true ? normalizeAcquisition(entry.acquisition) : null;
    const blog = entry.acquisitionConsent === true ? normalizeBlogAttribution(entry.blogAttribution) : null;
    return { mode: "trial", createdAt: entry.createdAt, expiresAt: entry.expiresAt,
      consentVersion: PARENT_CONSENT_VERSION, guardianConsent: true, submissionId: entry.submissionId, userId: entry.userId, values,
      ...(source || blog ? { acquisitionConsent: true, ...(source ? { acquisition: source } : {}), ...(blog ? { blogAttribution: blog } : {}) } : {}) };
  } catch { clearTrialSubmissionIntent(storage); return null; }
}

/** Only the affirmative form caller may carry this newly created intent into Google sign-in. */
export function hasAwaitingTrialSubmissionIntent(submissionId, storage = draftStorage(), now = Date.now()) {
  const entry = trialSubmissionIntent(storage, now);
  return Boolean(entry && entry.userId === null && entry.submissionId === submissionId);
}

/** Call only after a successful PKCE SIGNED_IN callback and matching remotely verified Google actor. */
export function authorizeTrialSubmissionIntent(userId, storage = draftStorage(), now = Date.now()) {
  if (typeof userId !== "string" || !userId || userId.length > 200) return false;
  const entry = trialSubmissionIntent(storage, now);
  if (!entry) return false;
  if (entry.userId && entry.userId !== userId) { clearTrialSubmissionIntent(storage); return false; }
  try { storage.setItem(TRIAL_INTENT_KEY, JSON.stringify({ ...entry, userId })); return true; }
  catch { clearTrialSubmissionIntent(storage); return false; }
}

/** An ordinary draft or generic Google session never authorizes an automatic send. */
export function readTrialSubmissionIntent(userId, storage = draftStorage(), now = Date.now()) {
  const entry = trialSubmissionIntent(storage, now);
  if (!entry || !entry.userId) return null;
  if (entry.userId !== userId) { clearTrialSubmissionIntent(storage); return null; }
  return entry;
}

export function clearRegistrationDraft(mode, storage = draftStorage()) {
  try { const key = draftKey(mode); if (key) { storage?.removeItem(key); storage?.removeItem(retryKey(mode)); } } catch { /* No persistent fallback. */ }
  if (mode === "trial") clearTrialSubmissionIntent(storage);
}
export function clearRegistrationDrafts(storage = draftStorage()) {
  clearRegistrationDraft("trial", storage); clearRegistrationDraft("enrol", storage);
}
export function shouldClearBoundRegistration(previousUserId, nextGoogleUserId) {
  return Boolean(previousUserId && previousUserId !== nextGoogleUserId);
}

/** A saved response belongs only to the still-active submission and freshly verified Google actor. */
export function canConfirmRegistrationReceipt({ submittedUserId, verifiedUser, generation, currentGeneration, active }) {
  return active === true && Boolean(submittedUserId) && verifiedUser?.isGoogle === true &&
    verifiedUser.id === submittedUserId && generation === currentGeneration;
}

const limits = new Map();
export function nationalPhoneLimit(country = "IN") {
  if (!limits.has(country)) {
    // Read significant-number lengths directly. Parsing a fabricated number can
    // remove national/calling prefixes and overestimate the allowed digit count.
    const metadata = new Metadata();
    metadata.selectNumberingPlan(country);
    const maximum = country === "IN" ? 10 : Math.min(
      Math.max(...metadata.numberingPlan.possibleLengths()),
      15 - getCountryCallingCode(country).length,
    );
    limits.set(country, maximum);
  }
  return limits.get(country);
}

/** Strip formatting, recognise international pastes, then mask the national part. */
export function sanitizePhoneInput(raw, country = "IN", { preserveOverflow = false } = {}) {
  const input = String(raw || "").trim();
  let digits = input.replace(/\D/g, "");
  let phoneCountry = country;
  const internationalInput = input.startsWith("00") ? `+${input.slice(2)}` : input;
  // Parse before masking: country/trunk prefixes are not national-number digits.
  const complete = parsePhoneNumberFromString(internationalInput, { defaultCountry: country, extract: false });
  if (complete?.isValid()) {
    phoneCountry = complete.country || country;
    digits = complete.nationalNumber;
  } else if (/^\+/.test(internationalInput)) {
    const international = parsePhoneNumberFromString(internationalInput, { extract: false });
    if (international?.country) {
      phoneCountry = international.country;
      digits = international.nationalNumber;
    } else {
      const callingCode = getCountryCallingCode(country);
      if (digits.startsWith(callingCode)) digits = digits.slice(callingCode.length);
    }
  }
  // An unrecognised paste must stay invalid, rather than become someone else's number.
  digits = digits.slice(0, preserveOverflow ? 16 : nationalPhoneLimit(phoneCountry));
  return { phoneCountry, phone: new AsYouType(phoneCountry).input(digits) };
}

const displayNames = new Intl.DisplayNames(["en"], { type: "region" });
export const PHONE_COUNTRIES = Object.freeze(getCountries().map(code => ({
  code,
  name: displayNames.of(code),
  dialCode: `+${getCountryCallingCode(code)}`,
  flag: String.fromCodePoint(...code.split("").map(letter => 127397 + letter.charCodeAt(0))),
})).sort((a, b) => a.name.localeCompare(b.name, "en")));

export function filterPhoneCountries(query) {
  const needle = query.trim().toLocaleLowerCase("en");
  return PHONE_COUNTRIES.filter(country => `${country.name} ${country.code} ${country.dialCode}`.toLocaleLowerCase("en").includes(needle));
}
