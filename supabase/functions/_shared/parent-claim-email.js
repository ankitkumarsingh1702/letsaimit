/** Private-profile invitation content. No child, fee, address or medical data belongs in this DTO. */
const TOKEN = /^[a-f0-9]{64}$/;
const CONTROL = /[\u0000-\u001f\u007f-\u009f]/u;
const INSTANT = /^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,6})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;
const formatter = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
const escape = value => String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const PARENT_CLAIM_EMAIL_COPY = Object.freeze({
  subject: "Your LetsAimIt parent profile is ready to review",
  intro: "We’re bringing your existing LetsAimIt details into the Parent Portal. Please review and claim your profile using the link below.",
  instruction: "Sign in with the Google account associated with the email receiving this invitation, review your details, and confirm to finish.",
  note: "Opening the link does not claim your profile. Your profile is linked only after you sign in and confirm. This invitation does not start a payment or change your existing coaching arrangement.",
  support: "If your sign-in email is different, or the link has expired, reply to this email for help.",
});

function validateInvitation(invitation) {
  if (!invitation || typeof invitation !== "object" || Array.isArray(invitation)
    || Object.keys(invitation).some(key => !["parentName", "token", "expiresAt"].includes(key))
    || Object.keys(invitation).length !== 3) throw new TypeError("invalid_claim_invitation");
  const { parentName, token, expiresAt } = invitation;
  if (typeof parentName !== "string" || !parentName.trim() || [...parentName].length > 120 || CONTROL.test(parentName)
    || typeof token !== "string" || token.length !== 64 || !TOKEN.test(token)
    || typeof expiresAt !== "string" || !INSTANT.test(expiresAt)) throw new TypeError("invalid_claim_invitation");
  const date = new Date(`${expiresAt.slice(0, 10)}T00:00:00Z`), ms = Date.parse(expiresAt);
  if (!Number.isFinite(ms) || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== expiresAt.slice(0, 10)) throw new TypeError("invalid_claim_invitation");
  return { parentName: parentName.trim(), token, expiresAt: `${formatter.format(ms)} IST` };
}

/** The fragment stays out of HTTP requests; only authenticated explicit confirmation claims a profile. */
export function buildParentClaimEmail({ invitation, dashboardOrigin } = {}) {
  if (!["https://letsaimit.com", "https://uat.letsaimit.com"].includes(dashboardOrigin)) throw new TypeError("invalid_claim_origin");
  const data = validateInvitation(invitation);
  const link = `${dashboardOrigin}/parent/claim/#token=${data.token}`;
  const { subject, intro, instruction, note, support } = PARENT_CLAIM_EMAIL_COPY;
  return {
    subject,
    text: [`Hi ${data.parentName},`, "", intro, "", `Review and claim my profile: ${link}`, "", instruction, "", `Link expires: ${data.expiresAt}`, "", note, "", support, "", "Thank you,", "Team LetsAimIt"].join("\n"),
    html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title></head><body style="margin:0;padding:24px 12px;background:#f5f7f5;color:#143e35;font-family:Arial,Helvetica,sans-serif"><main style="max-width:560px;margin:0 auto;padding:24px;background:#fff;border:1px solid #e4e9e6;border-radius:8px"><p style="margin:0 0 20px;font-size:14px;font-weight:700">LetsAimIt</p><h1 style="margin:0 0 18px;font-size:21px;line-height:1.35;font-weight:600">Your parent profile is ready to review</h1><p style="font-size:14px;line-height:1.6">Hi ${escape(data.parentName)},</p><p style="font-size:14px;line-height:1.6">${intro}</p><p style="margin:22px 0"><a href="${link}" style="display:inline-block;padding:12px 18px;background:#143e35;color:#fff;border-radius:5px;font-size:14px;line-height:20px;font-weight:600;text-decoration:none">Review and claim my profile</a></p><p style="font-size:14px;line-height:1.6">${instruction}</p><p style="font-size:14px;line-height:1.6">Link expires: ${escape(data.expiresAt)}</p><p style="color:#60736c;font-size:12px;line-height:1.6">${note}</p><p style="font-size:14px;line-height:1.6">${support}</p><p style="font-size:14px;line-height:1.6">Thank you,<br>Team LetsAimIt</p></main></body></html>`,
  };
}
