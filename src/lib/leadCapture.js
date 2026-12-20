import { trackEvent } from "./analytics.js";
import { getSupabaseClient } from "./supabase.js";
import { submitEnquiry } from "./publicEnquiry.js";
import { acquisitionForSubmission, normalizeAcquisition } from "./parentAcquisition.js";
export { submitEnquiry, ENQUIRY_CONSENT_VERSION } from "./publicEnquiry.js";
export const CONSENT_VERSION = "2026-11-05";
export const PARENT_CONSENT_VERSION = "2026-11-09";
export function newSubmissionId() { return crypto.randomUUID(); }

/** Parent registration stays in the site; only a saved database receipt succeeds. */
export async function saveRegistration(formType, data, consent, submissionId, { acquisition } = {}) {
  const approved = acquisitionForSubmission(acquisition, consent?.acquisition);
  return submitRegistration({ formType, data, consent, submissionId, acquisition: approved }, { client: getSupabaseClient() });
}

export async function submitRegistration({ formType, data, consent, submissionId, acquisition }, {
  client, timeoutMs = 25000, onSaved = kind => trackEvent("lead_saved", { kind }),
} = {}) {
  if (!client) {
    throw new Error("We couldn’t connect to registration. Please try again shortly or contact the coach.");
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const source = consent?.acquisition === true ? normalizeAcquisition(acquisition) : null;
    // Marketing context has a separate explicit caller contract. Form data may
    // never smuggle it into a request, and analytics receives only the form kind.
    const { acquisition: _untrustedSource, acquisitionConsent: _untrustedConsent, ...registrationData } = data;
    const { data: receipt, error } = await client.rpc("submit_registration", { payload: {
        full_name: data.parentName, email: data.email, phone: data.phone,
        metadata: { ...registrationData, submissionId, formType, guardianConsent: consent.agreed === true && consent.guardian === true,
          termsAccepted: consent.terms === true, termsVersion: consent.terms ? CONSENT_VERSION : "", consentVersion: PARENT_CONSENT_VERSION,
          ...(source ? { acquisitionConsent: true, acquisition: source } : {}) },
      } }).abortSignal(controller.signal);
    if (controller.signal.aborted) throw new DOMException("Aborted", "AbortError");
    if (error) {
      if (["42501", "PGRST301", "PGRST302", "PGRST303"].includes(error.code)) throw new Error("Please sign in with Google before sending. Your answers are still here.");
      if (error.code === "PT412") throw Object.assign(new Error("Payment details changed. Review the updated details and confirm them again."), { code: "billing_terms_changed", field: "billingConsent" });
      if (error.code === "22023" && error.details === "billingConsent") throw Object.assign(new Error("Please read and accept the monthly payment details."), { field: "billingConsent" });
      throw new Error(["23505", "PT409"].includes(error.code) ? "These details changed. Edit the form and submit again." : "We couldn’t save your details. Please retry.");
    }
    if (receipt?.ok !== true || receipt.submissionId !== submissionId || typeof receipt.duplicate !== "boolean" ||
      typeof receipt.id !== "string" || !receipt.id || !Number.isFinite(Date.parse(receipt.savedAt))) {
      throw new Error("We couldn’t confirm the save. Please retry safely.");
    }
    if (!receipt.duplicate) {
      try { onSaved(formType); } catch { /* Analytics cannot undo a confirmed database receipt. */ }
    }
    return receipt;
  } catch (error) {
    if (controller.signal.aborted || error?.name === "AbortError") throw new Error("The save took too long to confirm. Your answers are kept. Retry safely.");
    if (error instanceof TypeError || error instanceof SyntaxError) throw new Error("We couldn’t confirm the save. Check your connection and retry.");
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

/** Public school/society enquiries save in the target database, without Google sign-in. */
export async function saveLead(formType, data, consent, submissionId) {
  return submitEnquiry({ formType, data, consent, submissionId }, { client: getSupabaseClient() });
}
