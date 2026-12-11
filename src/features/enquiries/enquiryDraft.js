import { boundedEnquiryValues, ENQUIRY_CONSENT_VERSION, ENQUIRY_FIELDS, normalizeEnquiryData } from "../../lib/publicEnquiry.js";

export const ENQUIRY_DRAFT_TTL_MS = 30 * 60 * 1000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function tabStorage() { try { return typeof window === "undefined" ? null : window.sessionStorage; } catch { return null; } }
function draftKey(formType) { return Object.hasOwn(ENQUIRY_FIELDS, formType) ? `letsaimit.enquiry.draft.${formType}.v1` : null; }
export function createEnquiryMemoryStorage() {
  const entries = new Map();
  return { getItem: key => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value), removeItem: key => entries.delete(key) };
}
export function createEnquiryDraft(formType) {
  return Object.fromEntries(Object.keys(ENQUIRY_FIELDS[formType] || {}).map(field => [field, ""]));
}
function signature(formType, values) {
  try { return JSON.stringify({ formType, consentVersion: ENQUIRY_CONSENT_VERSION, data: normalizeEnquiryData(formType, values) }); }
  catch { return null; }
}
export function clearEnquiryDraft(formType, storage = tabStorage()) {
  try { const key = draftKey(formType); if (key) storage?.removeItem(key); } catch { /* Storage is optional; in-memory forms still work. */ }
}

/** Drafts carry no consent or automatic send authority, and expire in this tab. */
export function storeEnquiryDraft(formType, values, { submissionId = null, step = 1 } = {}, storage = tabStorage(), now = Date.now()) {
  const key = draftKey(formType), bounded = boundedEnquiryValues(formType, values);
  if (!key || !bounded || !storage || !Number.isFinite(now) || submissionId !== null && !UUID.test(submissionId)) return false;
  const fingerprint = submissionId ? signature(formType, bounded) : null;
  if (submissionId && !fingerprint) return false;
  try {
    storage.setItem(key, JSON.stringify({ values: bounded, submissionId: submissionId?.toLowerCase() || null, signature: fingerprint,
      step: formType === "society" && step === 2 ? 2 : 1, savedAt: now, expiresAt: now + ENQUIRY_DRAFT_TTL_MS }));
    return true;
  } catch { return false; }
}

export function readEnquiryDraft(formType, storage = tabStorage(), now = Date.now()) {
  const key = draftKey(formType);
  if (!key) return null;
  try {
    const raw = storage?.getItem(key);
    if (!raw) return null;
    const entry = JSON.parse(raw), values = boundedEnquiryValues(formType, entry?.values);
    if (!values || !Number.isFinite(now) || !Number.isFinite(entry.savedAt) || entry.expiresAt !== entry.savedAt + ENQUIRY_DRAFT_TTL_MS || now < entry.savedAt || now >= entry.expiresAt) {
      clearEnquiryDraft(formType, storage); return null;
    }
    const submissionId = UUID.test(entry.submissionId) && signature(formType, values) === entry.signature ? entry.submissionId.toLowerCase() : null;
    return { values, submissionId, step: formType === "society" && entry.step === 2 ? 2 : 1, savedAt: entry.savedAt, expiresAt: entry.expiresAt };
  } catch { clearEnquiryDraft(formType, storage); return null; }
}

/** A readable but unwritable tab store must not replace a newer in-memory edit. */
export function freshestEnquiryDraft(formType, memoryStorage, storage = tabStorage(), now = Date.now()) {
  const persisted = readEnquiryDraft(formType, storage, now);
  const memory = readEnquiryDraft(formType, memoryStorage, now);
  return memory && (!persisted || memory.savedAt >= persisted.savedAt) ? memory : persisted;
}

/** Reuse only an unchanged request's identity; editing never grants another send. */
export function matchingEnquirySubmissionId(formType, values, storage = tabStorage(), now = Date.now()) {
  const entry = readEnquiryDraft(formType, storage, now);
  return entry?.submissionId && signature(formType, values) === signature(formType, entry.values) ? entry.submissionId : null;
}
