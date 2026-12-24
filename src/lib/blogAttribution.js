import { approvedAttribution } from "./analyticsAttribution.js";
import { readConsentedAcquisition } from "./parentAcquisition.js";

export const BLOG_ATTRIBUTION_CONSENT_VERSION = "2026-12-23";
export const BLOG_REFRESHED_ATTRIBUTION_CONSENT_VERSION = "2026-12-24";
export const BLOG_ATTRIBUTION_SESSION_KEY = "letsaimit.blog-source.v1";
export const BLOG_ATTRIBUTION_MAX_AGE_MS = 30 * 60 * 1000;
export const BLOG_LEGACY_ATTRIBUTION_PATHS = Object.freeze([
  "/blogs/balance-coordination-games-kids/",
  "/blogs/running-stopping-games-for-kids/",
  "/blogs/outdoor-fitness-games-kids-little-equipment/",
  "/blogs/movement-games-siblings-different-ages/",
  "/blogs/football-games-five-year-olds-at-home/",
  "/blogs/catching-throwing-games-for-kids/",
  "/blogs/watching-kids-sports-trial-parent-checklist/",
  "/blogs/asking-coach-one-practice-goal/",
  "/blogs/football-turn-taking-games-five-year-olds/",
  "/blogs/checking-kids-football-coach-certificates/",
]);
export const BLOG_REFRESHED_ATTRIBUTION_PATHS = Object.freeze([
  "/blogs/how-to-learn-basketball-for-beginners-and-kids-bangalore/",
  "/blogs/choosing-basketball-coaching-bengaluru/",
  "/blogs/football-coaching-by-age-5-to-14-bangalore/",
  "/blogs/kids-fitness-programmes-bangalore/",
]);
export const BLOG_ATTRIBUTION_PATHS = Object.freeze([
  ...BLOG_LEGACY_ATTRIBUTION_PATHS,
  ...BLOG_REFRESHED_ATTRIBUTION_PATHS,
]);
const PATHS = new Set(BLOG_ATTRIBUTION_PATHS);
const REFRESHED_PATHS = new Set(BLOG_REFRESHED_ATTRIBUTION_PATHS);
const consentVersionForPath = path => REFRESHED_PATHS.has(path) ? BLOG_REFRESHED_ATTRIBUTION_CONSENT_VERSION : BLOG_ATTRIBUTION_CONSENT_VERSION;
const ORIGINS = new Set(["https://letsaimit.com", "https://uat.letsaimit.com"]);
let visitConsent = false;
const tabStorage = () => { try { return typeof window === "undefined" ? null : window.sessionStorage; } catch { return null; } };
const preference = () => { try { return typeof localStorage === "undefined" ? null : localStorage.getItem("letsaimit-analytics-consent-v1"); } catch { return null; } };
const currentOrigin = () => typeof window === "undefined" ? "" : window.location.origin;
const gpcEnabled = () => typeof navigator !== "undefined" && navigator.globalPrivacyControl === true;

/** A voluntarily shared public guide label, never verified causation or identity. */
export function normalizeBlogAttribution(value) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value) || Object.keys(value).length !== 2
      || !Object.hasOwn(value, "path") || !Object.hasOwn(value, "consentVersion")) return null;
    const path = value.path, consentVersion = value.consentVersion;
    if (typeof path !== "string" || path.length > 200 || !PATHS.has(path)
      || consentVersion !== consentVersionForPath(path)) return null;
    return { path, consentVersion };
  } catch { return null; }
}
export function clearBlogAttribution(storage = tabStorage()) {
  try { storage?.removeItem(BLOG_ATTRIBUTION_SESSION_KEY); } catch { /* No persistent fallback. */ }
}
export function withdrawBlogAttributionConsent(storage = tabStorage()) {
  visitConsent = false;
  clearBlogAttribution(storage);
}
function qaCampaign(storage, now, origin, gpc) {
  return readConsentedAcquisition({storage, now, origin, choice: "yes", gpc})?.campaign === "seo-attribution-check";
}

/** Reads do not inspect URLs, capture another guide or extend the original expiry. */
export function readConsentedBlogAttribution(options = {}) {
  const storage = options.storage ?? tabStorage();
  const gpc = options.gpc ?? gpcEnabled(), choice = options.choice === undefined ? preference() : options.choice;
  if (gpc || choice === "no" || !(choice === "yes" || (options.currentVisitConsent ?? visitConsent))) {
    clearBlogAttribution(storage); return null;
  }
  const origin = options.origin ?? currentOrigin(), now = options.now ?? Date.now();
  if (!ORIGINS.has(origin) || qaCampaign(storage, now, origin, gpc)) { clearBlogAttribution(storage); return null; }
  try {
    const raw = storage?.getItem(BLOG_ATTRIBUTION_SESSION_KEY);
    if (!raw || raw.length > 1024) { if (raw) clearBlogAttribution(storage); return null; }
    const value = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value) || Object.keys(value).sort().join() !== "attribution,createdAt,expiresAt"
      || !Number.isFinite(now) || !Number.isFinite(value.createdAt) || value.expiresAt !== value.createdAt + BLOG_ATTRIBUTION_MAX_AGE_MS
      || now < value.createdAt || now >= value.expiresAt) { clearBlogAttribution(storage); return null; }
    const result = normalizeBlogAttribution(value.attribution);
    if (!result) clearBlogAttribution(storage);
    return result;
  } catch { clearBlogAttribution(storage); return null; }
}

/** The href getter itself is not read before affirmative analytics permission. */
export function rememberConsentedBlogAttribution(options = {}) {
  const storage = options.storage ?? tabStorage(), gpc = options.gpc ?? gpcEnabled();
  if (options.consent !== true || gpc) { if (gpc) withdrawBlogAttributionConsent(storage); return null; }
  let url;
  try { url = new URL(options.href); } catch { return null; }
  if (!ORIGINS.has(url.origin) || url.username || url.password) return null;
  const now = options.now ?? Date.now();
  if (approvedAttribution(url.href).campaign_name === "seo-attribution-check" || qaCampaign(storage, now, url.origin, gpc)) {
    clearBlogAttribution(storage); return null;
  }
  visitConsent = true;
  const existing = readConsentedBlogAttribution({storage, now, origin: url.origin, choice: "yes", gpc});
  if (existing) return existing;
  if (!PATHS.has(url.pathname) || !storage || !Number.isFinite(now)) return null;
  const attribution = {path: url.pathname, consentVersion: consentVersionForPath(url.pathname)};
  try {
    storage.setItem(BLOG_ATTRIBUTION_SESSION_KEY, JSON.stringify({createdAt: now, expiresAt: now + BLOG_ATTRIBUTION_MAX_AGE_MS, attribution}));
    return attribution;
  } catch { return null; }
}

/** Form-purpose consent remains separate and must still match a live tab label. */
export function blogAttributionForSubmission(candidate, consent, options) {
  if (consent !== true) return null;
  const live = readConsentedBlogAttribution(options), normalized = normalizeBlogAttribution(candidate);
  return live && normalized && live.path === normalized.path ? normalized : null;
}
