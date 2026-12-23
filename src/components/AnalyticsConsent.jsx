import * as React from "react";
import { declineAnalytics, installClickAnalytics, startAnalytics } from "../lib/analytics.js";
import { acquisitionOriginAllowed, withdrawAcquisitionConsent } from "../lib/parentAcquisition.js";
import { withdrawBlogAttributionConsent } from "../lib/blogAttribution.js";
export default function AnalyticsConsent({ inline = false, manage = false }) {
  const [show, setShow] = React.useState(false);
  const [choice, setChoice] = React.useState(null);
  React.useEffect(() => {
    const removeClicks = installClickAnalytics();
    function preferenceChanged(event) {
      if (event.key !== "letsaimit-analytics-consent-v1" || event.newValue !== "no") return;
      declineAnalytics();
      setChoice("no");
      setShow(false);
    }
    window.addEventListener("storage", preferenceChanged);
    const cleanup = () => { removeClicks(); window.removeEventListener("storage", preferenceChanged); };
    if (!acquisitionOriginAllowed(window.location.origin) || navigator.globalPrivacyControl) {
      if (navigator.globalPrivacyControl) { withdrawAcquisitionConsent(); withdrawBlogAttributionConsent(); }
      return cleanup;
    }
    let saved;
    try { saved = localStorage.getItem("letsaimit-analytics-consent-v1"); } catch { /* Preferences may be unavailable. */ }
    setChoice(saved);
    if (saved === "yes") startAnalytics();
    else if (!saved) setShow(true);
    return cleanup;
  }, []);
  function choose(yes) {
    try { localStorage.setItem("letsaimit-analytics-consent-v1", yes ? "yes" : "no"); } catch { /* Keep this choice for the current visit. */ }
    if (yes) startAnalytics({ consent: true });
    else declineAnalytics();
    setChoice(yes ? "yes" : "no");
    setShow(false);
  }
  if (typeof window === "undefined" || (!show && !manage) || !acquisitionOriginAllowed(window.location.origin) || navigator.globalPrivacyControl) return null;
  return <aside className="analytics-consent" data-inline={inline || undefined} aria-label="Analytics preference">
    <p>Help us improve? Allow page, traffic-source and usage analytics without form details. Approved campaign and guide labels may stay in this tab for 30 minutes. <a href="/privacy/">Privacy</a></p>
    {manage && <p role="status">Analytics preference: {choice === "yes" ? "allowed" : choice === "no" ? "declined" : "not chosen"}. You can change this choice here.</p>}
    <div><button type="button" onClick={() => choose(false)}>No thanks</button><button type="button" className="btn btn-lime" onClick={() => choose(true)}>Allow analytics</button></div>
  </aside>;
}
