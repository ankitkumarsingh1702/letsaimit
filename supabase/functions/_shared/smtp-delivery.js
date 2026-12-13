// SMTP rejection before acceptance is safe to retry. A timeout, lost connection,
// unknown command or failed post-DATA/QUIT acknowledgement is not evidence that
// the server did not accept the message. Never inspect/log provider error text.
const REJECTABLE_COMMANDS = new Set(['CONN', 'AUTH', 'AUTH PLAIN', 'AUTH LOGIN', 'AUTH XOAUTH2', 'MAIL FROM', 'RCPT TO', 'DATA']);

export function isDefiniteSmtpRejection(error) {
  return Number.isInteger(error?.responseCode) && error.responseCode >= 400 && error.responseCode <= 599
    && typeof error.command === 'string' && REJECTABLE_COMMANDS.has(error.command.toUpperCase());
}
