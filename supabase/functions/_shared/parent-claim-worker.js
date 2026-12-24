import { createHash, randomBytes } from "node:crypto";
import { buildParentClaimEmail } from "./parent-claim-email.js";
import { isSingleMailbox } from "./notification-worker.js";
import { isDefiniteSmtpRejection } from "./smtp-delivery.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const validJob = job => typeof job?.id === "string" && UUID.test(job.id) && typeof job?.leaseToken === "string" && UUID.test(job.leaseToken);
const counts = () => ({ processed: 0, sent: 0, skipped: 0, failedAttempts: 0, unconfirmed: 0 });

/** Called only inside the existing authenticated notification handler and its shared job/time budget. */
export async function drainParentClaimEmails({ rpc, sendEmail, dashboardOrigin, clock = Date.now, deadline, maxJobs = 4 }) {
  const result = counts();
  const limit = Math.min(4, Math.max(0, Number.isFinite(maxJobs) ? Math.trunc(maxJobs) : 0));
  const stopAt = Math.min(Number.isFinite(deadline) ? deadline : clock() + 90000, clock() + 90000);
  for (let index = 0; index < limit && clock() < stopAt; index += 1) {
    let job;
    try { job = await rpc("claim_parent_claim_email", {}); }
    catch (error) {
      // Compatible worker-first rollout: only the absent initial claim RPC is optional.
      if (index === 0 && error?.code === "PGRST202") return { ...result, notInstalled: true };
      throw new Error("claim_worker_unavailable");
    }
    if (!job) break;
    if (!validJob(job)) throw new Error("invalid_claim_job");
    result.processed += 1;
    const args = { p_id: job.id, p_lease_token: job.leaseToken };
    let outcome = "not_sent", sendStarted = false, accepted = false;
    try {
      const prepared = await rpc("prepare_parent_claim_email", args);
      if (!prepared) { result.skipped += 1; continue; }
      if (prepared.id !== job.id || !isSingleMailbox(prepared.recipientEmail)
        || !prepared.invitation || typeof prepared.invitation !== "object"
        || Object.keys(prepared.invitation).length !== 2
        || Object.keys(prepared.invitation).some(key => !["parentName", "expiresAt"].includes(key))
        || Date.parse(prepared.invitation.expiresAt) <= clock()) throw new Error("invalid_claim_job");
      // Only the digest is persisted. Raw invitation capability lives in this invocation/email.
      const token = randomBytes(32).toString("hex");
      const message = buildParentClaimEmail({ invitation: { ...prepared.invitation, token }, dashboardOrigin });
      const tokenHash = createHash("sha256").update(token).digest("hex");
      if (await rpc("set_parent_claim_email_token", { ...args, p_token_hash: tokenHash }) !== true) throw new Error("claim_token_not_confirmed");
      // This fresh read/lock rechecks current gate, recipient, eligibility and token immediately before SMTP.
      if (await rpc("begin_parent_claim_email_send", { ...args, p_expected_recipient_email: prepared.recipientEmail }) !== true) throw new Error("claim_send_not_authorized");
      sendStarted = true; outcome = "unconfirmed";
      const delivered = await sendEmail({ ...message, recipientEmail: prepared.recipientEmail, messageId: `<parent-claim-${job.id}@letsaimit.com>` });
      if (delivered?.accepted !== true) {
        if (delivered?.accepted === false) outcome = "not_sent";
        throw new Error("claim_transport_failure");
      }
      accepted = true; outcome = "sent";
      const saved = await rpc("finish_parent_claim_email", { ...args, p_outcome: "sent", p_failure_code: "" });
      if (saved === true) result.sent += 1; else result.unconfirmed += 1;
    } catch (error) {
      if (!sendStarted) outcome = "not_sent";
      if (!accepted) result.failedAttempts += 1;
      if (!accepted && outcome === "unconfirmed" && isDefiniteSmtpRejection(error)) outcome = "not_sent";
      try {
        const saved = await rpc("finish_parent_claim_email", { ...args, p_outcome: outcome, p_failure_code: outcome === "sent" ? "" : outcome === "unconfirmed" ? "delivery_unconfirmed" : "transport_failure" });
        if (accepted && saved === true) result.sent += 1;
        else if (saved !== true || outcome === "unconfirmed") result.unconfirmed += 1;
      } catch { result.unconfirmed += 1; }
    }
  }
  return result;
}
