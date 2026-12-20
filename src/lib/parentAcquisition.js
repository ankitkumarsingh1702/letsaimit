import { approvedAttribution, approvedCampaign } from "./analyticsAttribution.js";

export const ACQUISITION_CONSENT_VERSION = "2026-12-20";
export const ACQUISITION_SESSION_KEY = "letsaimit.campaign-session.v1";
export const ACQUISITION_MAX_AGE_MS = 30 * 60 * 1000;
const FIELDS = ["source", "medium", "campaign", "consentVersion"];
const ORIGINS = new Set(["https://letsaimit.com", "https://uat.letsaimit.com"]);
let visitConsent = false;

export function acquisitionOriginAllowed(origin) { return ORIGINS.has(origin); }
export function googleAnalyticsOriginAllowed(origin) { return origin === "https://letsaimit.com"; }

/** A link label is self-reported context, never identity, consent or customer proof. */
export function normalizeAcquisition(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)
    || Object.keys(value).length !== FIELDS.length || FIELDS.some(field => !Object.hasOwn(value, field))
    || value.consentVersion !== ACQUISITION_CONSENT_VERSION
    || !approvedCampaign(value.source, value.medium, value.campaign)) return null;
  return Object.fromEntries(FIELDS.map(field => [field, value[field]]));
}

function tabStorage() { try { return typeof window === "undefined" ? null : window.sessionStorage; } catch { return null; } }
function preference() { try { return typeof localStorage === "undefined" ? null : localStorage.getItem("letsaimit-analytics-consent-v1"); } catch { return null; } }
function currentOrigin() { return typeof window === "undefined" ? "" : window.location.origin; }
function privacyControl() { return typeof navigator !== "undefined" && navigator.globalPrivacyControl === true; }

export function clearAcquisition(storage = tabStorage()) {
  try { storage?.removeItem(ACQUISITION_SESSION_KEY); } catch { /* No persistent fallback. */ }
}
export function withdrawAcquisitionConsent(storage = tabStorage()) {
  visitConsent = false;
  clearAcquisition(storage);
}

/** No URL/context read before affirmative analytics consent; no raw URL is stored. */
export function rememberConsentedAcquisition({ href, consent = false, storage = tabStorage(), now = Date.now(), gpc = privacyControl() } = {}) {
  if (!consent || gpc) { if (gpc) withdrawAcquisitionConsent(storage); return null; }
  let url;
  try { url = new URL(href); } catch { return null; }
  if (!acquisitionOriginAllowed(url.origin) || url.username || url.password) return null;
  visitConsent = true;
  const parsed = approvedAttribution(href);
  const campaign = normalizeAcquisition({ source: parsed.campaign_source, medium: parsed.campaign_medium,
    campaign: parsed.campaign_name, consentVersion: ACQUISITION_CONSENT_VERSION });
  if (!campaign || !storage || !Number.isFinite(now)) return null;
  const existing = readConsentedAcquisition({ storage, now, origin: url.origin, choice: "yes", gpc });
  if (existing && JSON.stringify(existing) === JSON.stringify(campaign)) return existing;
  try {
    storage.setItem(ACQUISITION_SESSION_KEY, JSON.stringify({ createdAt: now, expiresAt: now + ACQUISITION_MAX_AGE_MS, campaign }));
    return campaign;
  } catch { return null; }
}

/** A normal read never extends the 30-minute lifetime or manufactures a source. */
export function readConsentedAcquisition({ storage = tabStorage(), now = Date.now(), origin = currentOrigin(),
  choice = preference(), gpc = privacyControl(), currentVisitConsent = visitConsent } = {}) {
  if (!acquisitionOriginAllowed(origin) || gpc || choice === "no" || !(choice === "yes" || currentVisitConsent)) {
    clearAcquisition(storage); return null;
  }
  try {
    const raw = storage?.getItem(ACQUISITION_SESSION_KEY);
    if (!raw || raw.length > 1024) { if (raw) clearAcquisition(storage); return null; }
    const value = JSON.parse(raw);
    if (Object.keys(value).sort().join() !== "campaign,createdAt,expiresAt" || !Number.isFinite(now)
      || !Number.isFinite(value.createdAt) || value.expiresAt !== value.createdAt + ACQUISITION_MAX_AGE_MS
      || now < value.createdAt || now >= value.expiresAt) { clearAcquisition(storage); return null; }
    const result = normalizeAcquisition(value.campaign);
    if (!result) clearAcquisition(storage);
    return result;
  } catch { clearAcquisition(storage); return null; }
}

/** Form-purpose consent is separate; current permission/TTL must still hold after OAuth. */
export function acquisitionForSubmission(candidate, consent, options) {
  if (consent !== true) return null;
  const live = readConsentedAcquisition(options), normalized = normalizeAcquisition(candidate);
  return live && normalized && JSON.stringify(live) === JSON.stringify(normalized) ? normalized : null;
}

function campaignLink(path, source, campaign) {
  const url = new URL(path, "https://letsaimit.com");
  url.search = new URLSearchParams({ utm_source: source, utm_medium: "social", utm_campaign: campaign }).toString();
  return url.href;
}
export const PARENT_CAMPAIGN_LINKS = Object.freeze({
  whatsappBasketball: campaignLink("/bengaluru/basketball-coaching/", "whatsapp", "basketball-free-trial"),
  instagramBasketball: campaignLink("/bengaluru/basketball-coaching/", "instagram", "basketball-free-trial"),
  whatsappProgramme: campaignLink("/programme/", "whatsapp", "parent-onboarding"),
  instagramProgramme: campaignLink("/programme/", "instagram", "parent-onboarding"),
});
