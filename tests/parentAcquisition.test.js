import test from "node:test";
import assert from "node:assert/strict";
import { approvedAttribution } from "../src/lib/analyticsAttribution.js";
import { ACQUISITION_CONSENT_VERSION, ACQUISITION_SESSION_KEY, ACQUISITION_MAX_AGE_MS,
  PARENT_CAMPAIGN_LINKS, acquisitionOriginAllowed, googleAnalyticsOriginAllowed,
  normalizeAcquisition, rememberConsentedAcquisition, readConsentedAcquisition,
  withdrawAcquisitionConsent, acquisitionForSubmission } from "../src/lib/parentAcquisition.js";

const campaign = { source: "whatsapp", medium: "social", campaign: "basketball-free-trial", consentVersion: ACQUISITION_CONSENT_VERSION };
function storage() {
  const map = new Map();
  return { map, getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value), removeItem: key => map.delete(key) };
}
const context = (store, now = 100) => ({ storage: store, now, origin: "https://letsaimit.com", choice: "yes" });
function capture(store, options = {}) {
  return rememberConsentedAcquisition({ href: PARENT_CAMPAIGN_LINKS.whatsappBasketball, consent: true, storage: store, now: 100, ...options });
}

test("campaign source capture requires affirmative permission and an exact owned origin", () => {
  const store = storage();
  const unreadable = { toString() { throw new Error("must not read before consent"); } };
  assert.equal(capture(store, { href: unreadable, consent: false }), null);
  assert.equal(capture(store, { gpc: true }), null);
  for (const href of ["https://preview.vercel.app/?utm_source=whatsapp", "https://letsaimit.com.evil.test/", "http://letsaimit.com/", "https://user:password@letsaimit.com/", "not a url"]) assert.equal(capture(store, { href }), null);
  assert.equal(store.map.size, 0);
  assert.deepEqual(capture(store), campaign);
  const envelope = JSON.parse(store.getItem(ACQUISITION_SESSION_KEY));
  assert.deepEqual(Object.keys(envelope).sort(), ["campaign", "createdAt", "expiresAt"]);
  assert.equal(envelope.expiresAt, 100 + ACQUISITION_MAX_AGE_MS);
  assert.doesNotMatch(JSON.stringify(envelope), /https|utm_|referrer|userId|email/);
});

test("optional source is exactly the finite contract, never raw or malformed fields", () => {
  assert.deepEqual(normalizeAcquisition(campaign), campaign);
  for (const value of [null, [], { ...campaign, email: "parent@example.test" }, { ...campaign, source: "parent@example.test" },
    { ...campaign, medium: "cpc" }, { ...campaign, campaign: "child-name" }, { ...campaign, consentVersion: "older" }, { source: "whatsapp" }]) assert.equal(normalizeAcquisition(value), null);
  for (const query of ["utm_source=whatsapp&utm_source=instagram&utm_medium=social&utm_campaign=basketball-free-trial",
    "utm_source=whatsapp&utm_medium=social&utm_campaign=child-name", "utm_source=whatsapp&utm_medium=social"]) {
    const store = storage();
    assert.equal(capture(store, { href: "https://letsaimit.com/?" + query }), null);
    assert.equal(store.map.size, 0);
  }
});

test("reads and repeated initialization never extend a valid tab campaign's lifetime", () => {
  const store = storage(); capture(store);
  const original = store.getItem(ACQUISITION_SESSION_KEY);
  assert.deepEqual(readConsentedAcquisition(context(store, 110)), campaign);
  assert.deepEqual(capture(store, { now: 1000 }), campaign);
  assert.equal(store.getItem(ACQUISITION_SESSION_KEY), original);
  assert.deepEqual(readConsentedAcquisition(context(store, 100 + ACQUISITION_MAX_AGE_MS - 1)), campaign);
  assert.equal(readConsentedAcquisition(context(store, 100 + ACQUISITION_MAX_AGE_MS)), null);
  assert.equal(store.map.size, 0);
});

test("withdrawal, GPC, corrupt storage and expired context omit source without a persistent fallback", () => {
  for (const change of [{ choice: "no" }, { choice: null, currentVisitConsent: false }, { gpc: true }, { origin: "https://preview.vercel.app" }, { now: 99 }]) {
    const store = storage(); capture(store);
    assert.equal(readConsentedAcquisition({ ...context(store), ...change }), null);
    assert.equal(store.map.size, 0);
  }
  for (const raw of ["broken", "null", "[]", "x".repeat(1025), JSON.stringify({ createdAt: 100, expiresAt: 99999999, campaign }),
    JSON.stringify({ createdAt: 100, expiresAt: 100 + ACQUISITION_MAX_AGE_MS, campaign, rawUrl: "private" })]) {
    const store = storage(); store.setItem(ACQUISITION_SESSION_KEY, raw);
    assert.equal(readConsentedAcquisition(context(store)), null);
    assert.equal(store.map.size, 0);
  }
  const blocked = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); }, removeItem() { throw new Error("blocked"); } };
  assert.equal(capture(blocked), null);
  assert.equal(readConsentedAcquisition(context(blocked)), null);
  const store = storage(); capture(store); withdrawAcquisitionConsent(store);
  assert.equal(readConsentedAcquisition(context(store)), null);
});

test("first-party request source requires a separate explicit consent and the unchanged live context after OAuth", () => {
  const store = storage(); capture(store);
  assert.equal(acquisitionForSubmission(campaign, false, context(store)), null);
  assert.equal(acquisitionForSubmission(campaign, "true", context(store)), null);
  assert.deepEqual(acquisitionForSubmission(campaign, true, context(store)), campaign);
  assert.deepEqual(acquisitionForSubmission(campaign, true, { ...context(store), origin: "https://uat.letsaimit.com" }), campaign);
  assert.equal(acquisitionForSubmission({ ...campaign, source: "instagram" }, true, context(store)), null);
  assert.equal(acquisitionForSubmission(campaign, true, { ...context(store), gpc: true }), null);
  capture(store);
  assert.equal(acquisitionForSubmission(campaign, true, context(store, 100 + ACQUISITION_MAX_AGE_MS)), null);
});

test("Reddit source stays optional, expires and is withdrawn without retaining its raw URL", () => {
  for (const medium of ["social", "referral"]) {
    const store = storage(), href = `https://letsaimit.com/bengaluru/basketball-coaching/?utm_source=reddit&utm_medium=${medium}&utm_campaign=basketball-free-trial&email=parent@example.test#private-fixture`;
    const reddit = { ...campaign, source: "reddit", medium };
    assert.equal(capture(store, { href, consent: false }), null);
    assert.equal(capture(store, { href, gpc: true }), null);
    assert.equal(store.map.size, 0);
    assert.deepEqual(capture(store, { href }), reddit);
    assert.equal(acquisitionForSubmission(reddit, false, context(store)), null);
    assert.deepEqual(acquisitionForSubmission(reddit, true, context(store)), reddit);
    assert.doesNotMatch([...store.map.values()].join(), /parent@|private-fixture|email=|utm_|https:/);
    assert.equal(readConsentedAcquisition(context(store, 100 + ACQUISITION_MAX_AGE_MS)), null);
    capture(store, { href }); withdrawAcquisitionConsent(store);
    assert.equal(readConsentedAcquisition(context(store)), null);
  }
});

test("all four native share links use canonical public routes and approved campaign tuples", () => {
  for (const [key, link] of Object.entries(PARENT_CAMPAIGN_LINKS)) {
    const url = new URL(link), parsed = approvedAttribution(link);
    assert.equal(url.origin, "https://letsaimit.com");
    assert.deepEqual([...url.searchParams.keys()].sort(), ["utm_campaign", "utm_medium", "utm_source"]);
    assert.equal(url.pathname, key.endsWith("Basketball") ? "/bengaluru/basketball-coaching/" : "/programme/");
    assert.equal(parsed.campaign_source, key.startsWith("whatsapp") ? "whatsapp" : "instagram");
    assert.equal(parsed.campaign_medium, "social");
    assert.equal(parsed.campaign_name, key.endsWith("Basketball") ? "basketball-free-trial" : "parent-onboarding");
  }
});

test("Google collection is production-only while the same first-party consent contract is testable on UAT", () => {
  for (const origin of ["https://uat.letsaimit.com", "http://127.0.0.1:1234", "https://preview.vercel.app", "https://letsaimit.com.evil.test", "http://letsaimit.com"]) assert.equal(googleAnalyticsOriginAllowed(origin), false);
  assert.equal(googleAnalyticsOriginAllowed("https://letsaimit.com"), true);
  assert.equal(acquisitionOriginAllowed("https://uat.letsaimit.com"), true);
  assert.equal(acquisitionOriginAllowed("https://preview.vercel.app"), false);
});
