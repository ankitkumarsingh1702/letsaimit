import nodemailer from "npm:nodemailer@10.4.0";
import { createNotificationHandler, validateMailConfiguration } from "../_shared/notification-worker.js";
import { drainParentClaimEmails } from "../_shared/parent-claim-worker.js";
import { createNotificationSmtpSender } from "../_shared/notification-smtp.js";

const env = (name: string) => Deno.env.get(name) || "";
const config = {
  smtpHost: env("SMTP_HOST"), smtpPort: Number(env("SMTP_PORT") || "465"),
  smtpUser: env("SMTP_USER"), smtpPassword: env("SMTP_PASSWORD").replace(/ /g, ""),
  senderEmail: env("SMTP_FROM_EMAIL"), dashboardOrigin: env("ADMIN_DASHBOARD_ORIGIN"),
};
const supabaseUrl = env("SUPABASE_URL");
const serviceKey = env("SUPABASE_SERVICE_ROLE_KEY");

async function rpc(name: string, body: Record<string, unknown>) {
  const result = await fetch(`${supabaseUrl}/rest/v1/rpc/${name}`, {
    method: "POST", headers: { "Content-Type": "application/json", apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
    body: JSON.stringify(body), signal: AbortSignal.timeout(8000),
  });
  if (!result.ok) {
    let code = "";
    try { const body = await result.json(); if (body?.code === "PGRST202") code = body.code; } catch { /* Provider details stay private. */ }
    throw Object.assign(new Error("rpc_failed"), { code });
  }
  return result.json();
}

const sendEmail = createNotificationSmtpSender({ createTransport: options => nodemailer.createTransport(options), config });

Deno.serve(createNotificationHandler({
  secret: env("NOTIFICATION_CRON_SECRET"), dashboardOrigin: config.dashboardOrigin,
  assertReady: () => {
    validateMailConfiguration(config);
    if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(supabaseUrl) || !serviceKey) throw new Error("configuration_error");
  },
  rpc, sendEmail,
  drainParentClaims: (budget: { deadline: number; maxJobs: number }) => drainParentClaimEmails({ rpc, sendEmail, dashboardOrigin: config.dashboardOrigin, ccConfiguration: env("PARENT_CLAIM_CC_EMAILS"), ...budget }),
  log: (entry: unknown) => console.info(JSON.stringify(entry)),
}));
