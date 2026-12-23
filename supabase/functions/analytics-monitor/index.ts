import nodemailer from 'npm:nodemailer@10.4.0';
import { acquireReportingToken } from '../_shared/analytics-monitor-auth.js';
import { acquireGscOwnerReportingToken } from '../_shared/analytics-monitor-gsc-auth.js';
import { createReportingMonitorHandler } from '../_shared/reporting-monitor-worker.js';
import { validateMailConfiguration } from '../_shared/notification-worker.js';

const env = (name: string) => Deno.env.get(name) || '';
const supabaseUrl = env('SUPABASE_URL'), serviceKey = env('SUPABASE_SERVICE_ROLE_KEY');
const origin = env('ADMIN_DASHBOARD_ORIGIN');
const gscOwnerCredential = Deno.env.get('GOOGLE_MONITOR_GSC_OWNER_OAUTH_JSON');
const config = { smtpHost: env('SMTP_HOST'), smtpPort: Number(env('SMTP_PORT') || '465'),
  smtpUser: env('SMTP_USER'), smtpPassword: env('SMTP_PASSWORD').replace(/ /g, ''),
  senderEmail: env('SMTP_FROM_EMAIL'), dashboardOrigin: origin };

async function rpc(name: string, body: Record<string, unknown>) {
  const result = await fetch(`${supabaseUrl}/rest/v1/rpc/${name}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
    body: JSON.stringify(body), signal: AbortSignal.timeout(8000), redirect: 'error',
  });
  if (!result.ok) throw new Error('rpc_failed');
  return result.json();
}

async function sendEmail(message: { recipientEmail: string; subject: string; html: string; text: string; messageId: string }) {
  const transport = nodemailer.createTransport({ host: config.smtpHost, port: 465, secure: true,
    auth: { user: config.smtpUser, pass: config.smtpPassword }, connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000,
    tls: { minVersion: 'TLSv1.2', rejectUnauthorized: true }, disableFileAccess: true, disableUrlAccess: true, logger: false, debug: false });
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const result = await Promise.race([transport.sendMail({ from: { name: 'LetsAimIt', address: config.senderEmail },
      to: message.recipientEmail, subject: message.subject, html: message.html, text: message.text, messageId: message.messageId }),
    new Promise<never>((_resolve, reject) => { timer = setTimeout(() => { transport.close(); reject(new Error('transport_timeout')); }, 20000); })]);
    return { accepted: Array.isArray(result.accepted) && result.accepted.some((email: unknown) => typeof email === 'string' && email.toLowerCase() === message.recipientEmail.toLowerCase()) };
  } finally { if (timer) clearTimeout(timer); transport.close(); }
}

Deno.serve(createReportingMonitorHandler({ secret: env('ANALYTICS_MONITOR_CRON_SECRET'), origin, rpc, sendEmail,
  acquireToken: () => acquireReportingToken({ credential: env('GOOGLE_MONITOR_SERVICE_ACCOUNT_JSON'), environment: origin === 'https://letsaimit.com' ? 'production' : 'uat' }),
  acquireOwnerGscToken: gscOwnerCredential === undefined ? undefined
    : () => acquireGscOwnerReportingToken({ credential: gscOwnerCredential, origin }),
  assertReady: () => {
    const target = origin === 'https://letsaimit.com' ? 'ktsrkjfysdqxangssrbf' : origin === 'https://uat.letsaimit.com' ? 'nlgfcmywgwibvmbsgkox' : '';
    if (!target || supabaseUrl !== `https://${target}.supabase.co` || !serviceKey) throw new Error('configuration_error');
  },
  assertMailReady: () => validateMailConfiguration(config), log: (entry: unknown) => console.info(JSON.stringify(entry)),
}));
