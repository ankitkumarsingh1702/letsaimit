import { isSingleMailbox } from "./notification-worker.js";
import { isDefiniteSmtpRejection } from "./smtp-delivery.js";

export function parseParentClaimCc(value) {
  if (typeof value !== "string" || value.length > 2048) throw new Error("claim_cc_not_configured");
  let list; try { list = JSON.parse(value); } catch { throw new Error("claim_cc_not_configured"); }
  if (!Array.isArray(list) || list.length < 2 || list.length > 4
    || list.some(email => !isSingleMailbox(email) || email !== email.trim())) throw new Error("claim_cc_not_configured");
  const result = [...new Set(list.map(email => email.toLowerCase()))].sort();
  if (result.length !== 2) throw new Error("claim_cc_not_configured");
  return result;
}

export function parentClaimEnvelope(recipientEmail, ccEmails) {
  if (!isSingleMailbox(recipientEmail) || !Array.isArray(ccEmails) || ccEmails.length !== 2) throw new Error("invalid_claim_cc_envelope");
  const canonical = parseParentClaimCc(JSON.stringify(ccEmails));
  if (canonical.some((email, index) => email !== ccEmails[index])) throw new Error("invalid_claim_cc_envelope");
  const ccHeaderEmails = canonical.filter(email => email !== recipientEmail.toLowerCase());
  return { ccEmails: canonical, ccHeaderEmails, uniqueEnvelopeCount: 1 + ccHeaderEmails.length };
}

export const unattemptedParentClaimReceipt = () => ({ phase: "not_attempted", parent: "not_attempted", cc: ["not_attempted", "not_attempted"], uniqueEnvelopeCount: null });
export function unknownParentClaimReceipt(plan) {
  return { phase: "smtp", parent: "unknown", cc: ["unknown", "unknown"], uniqueEnvelopeCount: plan.uniqueEnvelopeCount };
}

/** Only resolved SMTP completion supports accepted delivery. Errors never promote RCPT acceptance to message acceptance. */
export function classifyParentClaimSmtp({ recipientEmail, ccEmails, result = null, error = null }) {
  const plan = parentClaimEnvelope(recipientEmail, ccEmails);
  if (error && isDefiniteSmtpRejection(error)) {
    if (["CONN", "AUTH", "AUTH PLAIN", "AUTH LOGIN", "AUTH XOAUTH2", "MAIL FROM"].includes(error.command.toUpperCase())) return unattemptedParentClaimReceipt();
    return { phase: "smtp", parent: "rejected", cc: ["rejected", "rejected"], uniqueEnvelopeCount: plan.uniqueEnvelopeCount };
  }
  const values = list => new Set(Array.isArray(list) ? list.filter(isSingleMailbox).map(email => email.toLowerCase()) : []);
  const accepted = error ? new Set() : values(result?.accepted), rejected = values(error?.rejected || result?.rejected);
  const state = email => {
    const key = email.toLowerCase();
    return accepted.has(key) && rejected.has(key) ? "unknown" : accepted.has(key) ? "accepted" : rejected.has(key) ? "rejected" : "unknown";
  };
  return { phase: "smtp", parent: state(recipientEmail), cc: ccEmails.map(state), uniqueEnvelopeCount: plan.uniqueEnvelopeCount };
}

export function validateParentClaimReceipt(receipt, plan, recipientEmail) {
  if (!receipt || typeof receipt !== "object" || Array.isArray(receipt) || Object.keys(receipt).length !== 4
    || Object.keys(receipt).some(key => !["phase", "parent", "cc", "uniqueEnvelopeCount"].includes(key))
    || !Array.isArray(receipt.cc) || receipt.cc.length !== 2) throw new Error("invalid_claim_cc_receipt");
  if (receipt.phase === "not_attempted") {
    if (receipt.parent !== "not_attempted" || receipt.cc.some(state => state !== "not_attempted") || receipt.uniqueEnvelopeCount !== null) throw new Error("invalid_claim_cc_receipt");
  } else if (receipt.phase !== "smtp" || ![receipt.parent, ...receipt.cc].every(state => ["accepted", "rejected", "unknown"].includes(state)) || receipt.uniqueEnvelopeCount !== plan.uniqueEnvelopeCount) throw new Error("invalid_claim_cc_receipt");
  if (plan.ccEmails.some((email, index) => email === recipientEmail.toLowerCase() && receipt.cc[index] !== receipt.parent)) throw new Error("invalid_claim_cc_receipt");
  return receipt;
}

export function parentClaimOutcome(receipt) {
  if (receipt.phase === "not_attempted") return "not_sent";
  if (receipt.parent === "accepted") return "sent";
  return receipt.parent === "rejected" && receipt.cc.every(state => state === "rejected") ? "not_sent" : "unconfirmed";
}
