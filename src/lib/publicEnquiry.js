import { getSupabaseClient } from "./supabase.js";
import { trackEvent } from "./analytics.js";

export const ENQUIRY_CONSENT_VERSION = "2026-12-11";
export const ENQUIRY_FIELDS = Object.freeze({
  school: Object.freeze({ schoolName: 120, contactName: 80, city: 100, phone: 24, role: 80, needs: 500 }),
  society: Object.freeze({ societyName: 120, locality: 120, contactName: 80, phone: 24, role: 80, childrenCount: 20, space: 120, message: 500 }),
});
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const messages = Object.freeze({
  validation_error: "Please check your enquiry details and consent, then retry.",
  consent_required: "Please agree to use of your details before sending.",
  conflict: "This request changed. Edit the form and send it as a new enquiry.",
  rate_limit: "Too many enquiries. Please wait before sending another request.",
  unavailable: "We couldn’t confirm the enquiry was saved. Your answers are still here. Please retry.",
  timeout: "The save took too long to confirm. Your answers are still here. Retry safely.",
});
export class PublicEnquiryError extends Error {
  constructor(code = "unavailable", { field, uncertain = false } = {}) {
    const safeCode = Object.hasOwn(messages, code) ? code : "unavailable";
    super(messages[safeCode]);
    this.name = "PublicEnquiryError";
    this.code = safeCode;
    this.uncertain = uncertain;
    if (field === "consent" || Object.values(ENQUIRY_FIELDS).some(fields => Object.hasOwn(fields, field))) this.field = field;
  }
}

/** Only adult enquiry fields belong in these tab drafts and public requests. */
export function boundedEnquiryValues(formType, values) {
  const fields = Object.hasOwn(ENQUIRY_FIELDS, formType) ? ENQUIRY_FIELDS[formType] : null;
  if (!fields || !values || typeof values !== "object" || Array.isArray(values)) return null;
  const clean = {};
  for (const [field, maximum] of Object.entries(fields)) {
    const value = values[field] ?? "";
    if (typeof value !== "string" || value.length > maximum) return null;
    clean[field] = value;
  }
  return clean;
}

/** Match the native RPC's deterministic normalization; it remains authoritative. */
export function normalizeEnquiryData(formType, values) {
  const bounded = boundedEnquiryValues(formType, values);
  if (!bounded) throw new PublicEnquiryError("validation_error");
  const data = Object.fromEntries(Object.entries(bounded).map(([field, value]) => [field, value.trim()]));
  for (const [field, value] of Object.entries(data)) {
    const optional = field === "message" || field === "needs" || formType === "school" && field === "role";
    if (!optional && !value) throw new PublicEnquiryError("validation_error", { field });
  }
  if (!/^\+?[0-9 ()-]+$/.test(data.phone)) throw new PublicEnquiryError("validation_error", { field: "phone" });
  const digits = data.phone.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) throw new PublicEnquiryError("validation_error", { field: "phone" });
  data.phone = (data.phone.startsWith("+") ? "+" : "") + digits;
  if (formType === "society") {
    if (/^not sure$/i.test(data.childrenCount)) data.childrenCount = "Not sure";
    if (!/^(?:[1-9]\d{0,3}|Not sure)$/.test(data.childrenCount)) throw new PublicEnquiryError("validation_error", { field: "childrenCount" });
  }
  return data;
}

function rpcError(error) {
  if (error?.code === "22023") return new PublicEnquiryError("validation_error", { field: error.details });
  if (["23505", "PT409"].includes(error?.code)) return new PublicEnquiryError("conflict");
  if (error?.code === "PT429") return new PublicEnquiryError("rate_limit");
  return new PublicEnquiryError("unavailable", { uncertain: !["42501", "PGRST301", "PGRST302", "PGRST303"].includes(error?.code) });
}

/** Anonymous adult-contact submission; Google remains exclusive to parent registration. */
export async function submitEnquiry({ formType, data, consent, submissionId }, {
  client = getSupabaseClient(), timeoutMs = 25000, onSaved = kind => trackEvent("lead_saved", { kind }),
} = {}) {
  if (!UUID.test(submissionId)) throw new PublicEnquiryError("validation_error");
  if (consent?.agreed !== true || consent.version !== undefined && consent.version !== ENQUIRY_CONSENT_VERSION) throw new PublicEnquiryError("consent_required", { field: "consent" });
  const normalized = normalizeEnquiryData(formType, data);
  if (typeof client?.rpc !== "function") throw new PublicEnquiryError("unavailable");
  const id = submissionId.toLowerCase();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const { data: receipt, error } = await client.rpc("submit_enquiry", { payload: {
      formType, submissionId: id, consent: { agreed: true, version: ENQUIRY_CONSENT_VERSION }, data: normalized,
    } }).abortSignal(controller.signal);
    if (controller.signal.aborted) throw new PublicEnquiryError("timeout", { uncertain: true });
    if (error) throw rpcError(error);
    if (receipt?.ok !== true || !UUID.test(receipt.id) || receipt.submissionId !== id || receipt.formType !== formType ||
      typeof receipt.duplicate !== "boolean" || typeof receipt.savedAt !== "string" || !Number.isFinite(Date.parse(receipt.savedAt))) {
      throw new PublicEnquiryError("unavailable", { uncertain: true });
    }
    if (!receipt.duplicate) {
      try { onSaved(formType); } catch { /* Analytics cannot undo a confirmed database receipt. */ }
    }
    return receipt;
  } catch (error) {
    if (controller.signal.aborted || error?.name === "AbortError") throw new PublicEnquiryError("timeout", { uncertain: true });
    if (error instanceof PublicEnquiryError) throw error;
    throw new PublicEnquiryError("unavailable", { uncertain: true });
  } finally { clearTimeout(timeout); }
}
