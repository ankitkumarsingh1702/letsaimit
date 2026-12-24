const KEY = "letsaimit.parent-claim.intent.v1";
export const PARENT_CLAIM_PATH = "/parent/claim/";
export const PARENT_CLAIM_INTENT_MS = 30 * 60 * 1000;
const TOKEN = /^[0-9a-f]{64}$/;

function session() {
  try { return typeof window === "undefined" ? null : window.sessionStorage; } catch { return null; }
}
export function validParentClaimToken(value) { return typeof value === "string" && TOKEN.test(value); }
export function clearParentClaimIntent(storage = session()) {
  try { storage?.removeItem(KEY); } catch { /* No persistent fallback. */ }
}
export function readParentClaimIntent(storage = session(), now = Date.now()) {
  try {
    const value = JSON.parse(storage?.getItem(KEY) || "null");
    if (validParentClaimToken(value?.token) && Number.isFinite(value.createdAt) && Number.isFinite(now)
      && value.expiresAt === value.createdAt + PARENT_CLAIM_INTENT_MS && now >= value.createdAt && now < value.expiresAt) return value.token;
  } catch { /* Invalid or blocked session storage never authorizes a claim. */ }
  clearParentClaimIntent(storage);
  return null;
}

/** Capture a fragment once, before React/Auth/analytics. Tokens never enter a return URL. */
export function captureParentClaimIntent({ location = globalThis.window?.location, history = globalThis.window?.history,
  storage = session(), now = Date.now() } = {}) {
  if (!location || !/^\/parent\/claim\/?$/.test(location.pathname)) return null;
  let token = null;
  const fragment = typeof location.hash === "string" ? location.hash : "";
  if (fragment) {
    clearParentClaimIntent(storage);
    const match = /^#token=([0-9a-f]{64})$/.exec(fragment);
    token = match?.[1] || null;
    // Preserve only a provider callback code; no arbitrary queries or fragment survive.
    const params = new URLSearchParams(location.search || "");
    const code = params.size === 1 ? params.get("code") : null;
    const clean = PARENT_CLAIM_PATH + (code ? `?code=${encodeURIComponent(code)}` : "");
    try { history?.replaceState(history.state, "", clean); } catch { token = null; }
    if (token && Number.isFinite(now)) {
      try { storage?.setItem(KEY, JSON.stringify({ token, createdAt: now, expiresAt: now + PARENT_CLAIM_INTENT_MS })); }
      catch { /* No durable fallback: a reload/OAuth return will need a reopened invitation. */ }
    }
    return token;
  }
  const params = new URLSearchParams(location.search || "");
  if ([...params.keys()].some(key => key !== "code")) {
    clearParentClaimIntent(storage);
    try { history?.replaceState(history.state, "", PARENT_CLAIM_PATH); } catch { /* UI stays unavailable. */ }
    return null;
  }
  return readParentClaimIntent(storage, now);
}
