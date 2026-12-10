import { useEffect } from "react";
import { useAdminAuth } from "../../context/AdminAuth.jsx";

function safeWhatsAppHref(url) {
  return typeof url === "string" && /^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(url) ? url : "";
}

/** A save confirmation survives modal closure without retaining submitted details. */
export default function RegistrationNotice({ notice, onDismiss }) {
  const auth = useAdminAuth();
  const userId = auth.user?.isGoogle ? auth.user.id : null;
  const isSociety = notice?.mode === "society";
  const authorized = isSociety || Boolean(notice && notice.userId === userId);
  useEffect(() => {
    if (!notice) return;
    if (!authorized) { onDismiss(); return; }
    const timer = window.setTimeout(onDismiss, 10000);
    return () => window.clearTimeout(timer);
  }, [notice, authorized, onDismiss]);
  if (!notice || !authorized) return null;
  if (isSociety) {
    const whatsappHref = safeWhatsAppHref(notice.handoffUrl);
    return <div className="registration-notice" role="status">
      <span>
        <strong>{notice.saved ? "Society enquiry received" : "WhatsApp message ready"}</strong><br />
        {notice.saved ? "We’ll be in touch to confirm the next step." : "Review and send your message in WhatsApp."}
      </span>
      {whatsappHref && <a href={whatsappHref} target="_blank" rel="noopener noreferrer">{notice.saved ? "Continue in WhatsApp" : "Open WhatsApp"}</a>}
      <button type="button" aria-label="Dismiss confirmation" onClick={onDismiss}>×</button>
    </div>;
  }
  return <div className="registration-notice" role="status">
    <span><strong>Trial request received</strong><br />We’ll contact you to confirm a time.</span>
    <a href="/parent/">My requests</a>
    <button type="button" aria-label="Dismiss confirmation" onClick={onDismiss}>×</button>
  </div>;
}
