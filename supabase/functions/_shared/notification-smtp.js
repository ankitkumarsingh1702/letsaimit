import { parentClaimEnvelope, classifyParentClaimSmtp } from "./parent-claim-cc.js";

/** Existing Gmail transport; only parent claims supply an explicit, validated CC role list. */
export function createNotificationSmtpSender({ createTransport, config, timeoutMs = 20000 }) {
  return async message => {
    const cc = message.ccEmails === undefined ? null : parentClaimEnvelope(message.recipientEmail, message.ccEmails);
    const transport = createTransport({
      host: config.smtpHost, port: 465, secure: true,
      auth: { user: config.smtpUser, pass: config.smtpPassword },
      connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000,
      tls: { minVersion: "TLSv1.2", rejectUnauthorized: true },
      disableFileAccess: true, disableUrlAccess: true, logger: false, debug: false,
    });
    let timer;
    try {
      const options = { from: { name: "LetsAimIt", address: config.senderEmail }, to: message.recipientEmail,
        ...(cc ? { cc: cc.ccHeaderEmails.map(address => ({ address })) } : {}),
        subject: message.subject, html: message.html, text: message.text, messageId: message.messageId };
      const result = await Promise.race([
        transport.sendMail(options),
        new Promise((_resolve, reject) => { timer = setTimeout(() => { transport.close(); reject(new Error("transport_timeout")); }, timeoutMs); }),
      ]);
      if (cc) { const deliveryReceipt = classifyParentClaimSmtp({ recipientEmail: message.recipientEmail, ccEmails: cc.ccEmails, result }); return { accepted: deliveryReceipt.parent === "accepted", deliveryReceipt }; }
      return { accepted: Array.isArray(result.accepted) && result.accepted.some(email => typeof email === "string" && email.toLowerCase() === message.recipientEmail.toLowerCase()) };
    } catch (error) {
      if (!cc) throw error;
      const deliveryReceipt = classifyParentClaimSmtp({ recipientEmail: message.recipientEmail, ccEmails: cc.ccEmails, error });
      return { accepted: deliveryReceipt.parent === "accepted", deliveryReceipt };
    } finally { if (timer) clearTimeout(timer); transport.close(); }
  };
}
