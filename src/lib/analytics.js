import { PUBLIC_PAGES, PAGE_META } from "./seo.js";
import { readRoute } from "./routes.js";
import { approvedAttribution } from "./analyticsAttribution.js";

const ALLOWED_EVENTS = new Set([
  "page_view",
  "free_trial_click",
  "enrol_click",
  "whatsapp_click",
  "call_click",
  "lead_saved",
  "society_enquiry_click",
  "school_enquiry_click",
  "video_play",
  "planner_interact",
  "checklist_print",
]);
const ALLOWED_PAGES = new Set([...PUBLIC_PAGES.map(page => page.page), "register", "notfound"]);
const GA_ID = import.meta.env?.VITE_GA4_ID || "";
let analyticsReady = false;
let consentGiven = false;
let acquisition = null;
let lastTrackedPage = null;
export const analyticsConfigured = /^G-[A-Z0-9]+$/.test(GA_ID) && import.meta.env?.VITE_GA4_MANUAL_EVENTS_ONLY_CONFIRMED === "true";

function savedChoice() {
  try { return localStorage.getItem("letsaimit-analytics-consent-v1"); }
  catch { return null; }
}

function currentPage() {
  const key = readRoute(window.location);
  return ALLOWED_PAGES.has(key) ? key : null;
}

function trackingPage() {
  const page = currentPage();
  const allowed = analyticsConfigured && analyticsReady && consentGiven && page
    && !navigator.globalPrivacyControl && savedChoice() !== "no";
  if (analyticsConfigured) window[`ga-disable-${GA_ID}`] = !allowed;
  if (!allowed) lastTrackedPage = null;
  return allowed ? page : null;
}

function pageMetadata(page) {
  return {
    ...acquisition,
    page_location: window.location.origin + PAGE_META[page].path,
    page_title: `${PAGE_META[page].title} — LetsAimIt`,
  };
}

export function startAnalytics({ consent = false } = {}) {
  if (!analyticsConfigured) return;
  if (navigator.globalPrivacyControl || !currentPage()
    || (!consent && !consentGiven && savedChoice() !== "yes")) {
    window[`ga-disable-${GA_ID}`] = true;
    return;
  }
  if (analyticsReady) { trackPageView(); return; }
  consentGiven = true;
  // Consent-time, in-memory acquisition only; no pre-consent storage or capture.
  acquisition = approvedAttribution(window.location.href, document.referrer);
  analyticsReady = true;
  const page = trackingPage();
  if (!page) return;
  window.dataLayer ||= [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("consent", "default", {
    analytics_storage: "granted", ad_storage: "denied",
    ad_user_data: "denied", ad_personalization: "denied",
  });
  // Global defaults must precede SDK initialisation, including any automatic hit.
  window.gtag("set", {
    send_page_view: false, allow_google_signals: false,
    allow_ad_personalization_signals: false, ...pageMetadata(page),
  });
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, {
    send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
    ...pageMetadata(page),
  });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(script);
  trackPageView();
}
export function trackPageView(page) {
  const key = trackingPage();
  if (!key || (page !== undefined && page !== key) || lastTrackedPage === key) return;
  lastTrackedPage = key;
  const metadata = pageMetadata(key);
  // Update automatic engagement metadata too, without exposing the current raw URL/title.
  window.gtag("set", metadata);
  window.gtag("event", "page_view", {
    page_name: key,
    ...metadata,
  });
}
export function trackEvent(name, { page, kind } = {}) {
  const safePage = trackingPage();
  if (!safePage || !ALLOWED_EVENTS.has(name) || name === "page_view") return;
  const meta = { page_name: safePage };
  if (["trial", "enrol", "society", "school"].includes(kind)) meta.form_kind = kind;
  // Never send field values, parent/child details, full URLs or WhatsApp message text.
  window.gtag("event", name, meta);
}
export function installClickAnalytics() {
  function handleClick(event) {
    const target = event.target.closest?.("a,button");
    if (!target) return;
    const action = target.dataset.action;
    const href = target.getAttribute("href") || "";
    if (href.startsWith("tel:")) trackEvent("call_click");
    else if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) trackEvent("whatsapp_click");
    else if (action === "trial") trackEvent("free_trial_click");
    else if (action === "enroll" || action === "enrol") trackEvent("enrol_click");
    else if (action === "society") trackEvent("society_enquiry_click");
    else if (action === "school") trackEvent("school_enquiry_click");
    else if (action === "print") trackEvent("checklist_print");
    else if (target.classList?.contains("tool-pill")) trackEvent("planner_interact");
    else if (target.classList?.contains("yt-short-poster") || target.classList?.contains("yt-short-btn-play")) trackEvent("video_play");
  }
  document.addEventListener("click", handleClick);
  return () => document.removeEventListener("click", handleClick);
}
