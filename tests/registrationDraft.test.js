import test from "node:test";
import assert from "node:assert/strict";
import { authorizeTrialSubmissionIntent, clearRegistrationDraft, clearRegistrationDrafts, createRegistrationDraft, filterPhoneCountries, hasAwaitingTrialSubmissionIntent, matchingRegistrationRetryId, nationalPhoneLimit, readRegistrationDraft, readTrialSubmissionIntent, sanitizePhoneInput, storeRegistrationDraft, storeRegistrationRetry, storeTrialSubmissionIntent } from "../src/features/registration/registrationDraft.js";
import { parseRegistration } from "../src/lib/registrationSchema.js";
import { firstInvalidRegistrationField, parentRegistrationResolver } from "../src/features/registration/registrationResolver.js";
import { acquisitionForSubmission, rememberConsentedAcquisition, withdrawAcquisitionConsent } from "../src/lib/parentAcquisition.js";
import { BLOG_ATTRIBUTION_PATHS, BLOG_ATTRIBUTION_CONSENT_VERSION, BLOG_REFRESHED_ATTRIBUTION_PATHS, BLOG_REFRESHED_ATTRIBUTION_CONSENT_VERSION, BLOG_ATTRIBUTION_MAX_AGE_MS, rememberConsentedBlogAttribution, blogAttributionForSubmission } from "../src/lib/blogAttribution.js";

const complete = { ...createRegistrationDraft(), parentName: "Asha", email: "asha@example.com", phone: "9876543210", age: "8", sport: "Football", community: "Nambiar Ellegenza", consent: true };
const submissionId = "15b47060-105c-4b70-b734-3a6f00d1df26";
const guideSource = { path: BLOG_ATTRIBUTION_PATHS[0], consentVersion: BLOG_ATTRIBUTION_CONSENT_VERSION };
function tabStorage() {
  const entries = new Map();
  return { entries, getItem: key => entries.get(key), setItem: (key, value) => entries.set(key, value), removeItem: key => entries.delete(key) };
}

test("ordinary drafts never restore guide attribution or its separate source consent", () => {
  const storage = tabStorage();
  storeRegistrationDraft("trial", { ...complete, acquisitionConsent: true, blogAttribution: guideSource }, storage, 1000);
  const restored = readRegistrationDraft("trial", storage, 1100);
  assert.equal(restored.acquisitionConsent, false); assert.equal(restored.blogAttribution, undefined);
});

test("explicit trial intent can carry only its original consented guide and TTL withdrawal never invalidates the contact intent", () => {
  const storage = tabStorage();
  rememberConsentedBlogAttribution({ href: "https://letsaimit.com" + guideSource.path, consent: true, storage, now: 1000, gpc: false });
  storeTrialSubmissionIntent({ ...complete, acquisitionConsent: true }, submissionId, storage, 1000, { blogAttribution: guideSource });
  authorizeTrialSubmissionIntent("parent-a", storage, 1100);
  const intent = readTrialSubmissionIntent("parent-a", storage, 1200);
  const options = { storage, now: 1200, origin: "https://letsaimit.com", choice: "yes", gpc: false };
  assert.deepEqual(intent.blogAttribution, guideSource); assert.equal(intent.acquisition, undefined);
  assert.equal(intent.acquisitionConsent, true); assert.equal(intent.values.acquisitionConsent, false);
  assert.deepEqual(blogAttributionForSubmission(intent.blogAttribution, intent.acquisitionConsent, options), guideSource);
  assert.equal(blogAttributionForSubmission(intent.blogAttribution, intent.acquisitionConsent, { ...options, now: 1000 + BLOG_ATTRIBUTION_MAX_AGE_MS }), null);
  assert.equal(readTrialSubmissionIntent("parent-a", storage, 1300).guardianConsent, true);
});

test("new guide consent survives an explicit OAuth intent only with its exact new version and current permission", () => {
  for(const path of BLOG_REFRESHED_ATTRIBUTION_PATHS) {
    const storage=tabStorage(),source={path,consentVersion:BLOG_REFRESHED_ATTRIBUTION_CONSENT_VERSION};
    const options={storage,now:1200,origin:'https://letsaimit.com',choice:'yes',gpc:false};
    rememberConsentedBlogAttribution({href:'https://letsaimit.com'+path,consent:true,storage,now:1000,gpc:false});
    storeTrialSubmissionIntent({...complete,acquisitionConsent:true},submissionId,storage,1000,{blogAttribution:source});
    authorizeTrialSubmissionIntent('parent-a',storage,1100);
    const intent=readTrialSubmissionIntent('parent-a',storage,1200);
    assert.deepEqual(intent.blogAttribution,source);
    assert.deepEqual(blogAttributionForSubmission(intent.blogAttribution,intent.acquisitionConsent,options),source);
    assert.equal(blogAttributionForSubmission(intent.blogAttribution,intent.acquisitionConsent,{...options,gpc:true}),null);
    assert.equal(readTrialSubmissionIntent('parent-a',storage,1300).guardianConsent,true,'source suppression does not revoke the authorized contact request');
    storeRegistrationDraft('trial',{...complete,acquisitionConsent:true,blogAttribution:source},storage,1400);
    const draft=readRegistrationDraft('trial',storage,1500);
    assert.equal(draft.acquisitionConsent,false);assert.equal(draft.blogAttribution,undefined);
  }
});

test("malformed or absent optional guide metadata never manufactures consent or blocks the original trial intent", () => {
  for (const blogAttribution of [undefined, { ...guideSource, privateUrl: "https://private.invalid" }, { ...guideSource, path: "/parent/" }]) {
    const storage = tabStorage();
    assert.equal(storeTrialSubmissionIntent({ ...complete, acquisitionConsent: true }, submissionId, storage, 1000, { blogAttribution }), true);
    authorizeTrialSubmissionIntent("parent-a", storage, 1100);
    const intent = readTrialSubmissionIntent("parent-a", storage, 1200);
    assert.equal(intent.guardianConsent, true); assert.equal(intent.blogAttribution, undefined); assert.equal(intent.acquisitionConsent, undefined);
  }
});

test("uncertain registration retries survive refresh for the same actor and identical canonical request only", () => {
  for (const mode of ["trial", "enroll"]) {
    const storage = tabStorage();
    const values = { ...complete, childName: "Dev", address: "Elm West", terms: true, billingConsent: true };
    const data = { ...parseRegistration(mode, values), ...(mode === "enroll" ? { billingConsent: true, billingTermsVersion: "billing-current", billingPricingMode: "custom_quote" } : {}) };
    assert.equal(storeRegistrationRetry(mode, values, { userId: "parent-a", submissionId, data }, storage, 1000), true);
    const restored = readRegistrationDraft(mode, storage, 1100, "parent-a");
    assert.equal(restored.parentName, values.parentName);
    assert.equal(restored.consent, false);
    assert.equal(restored.terms, false);
    assert.equal(restored.billingConsent, false);
    assert.equal(matchingRegistrationRetryId(mode, "parent-a", data, storage, 1200), submissionId);
    assert.equal(matchingRegistrationRetryId(mode, "parent-a", { ...data, email: data.email.toUpperCase() }, storage, 1200), submissionId, "mailbox casing follows the backend normalization");
    assert.equal(matchingRegistrationRetryId(mode, "parent-a", { ...data, parentName: "Another parent" }, storage, 1300), null);
    if (mode === "enroll") assert.equal(matchingRegistrationRetryId(mode, "parent-a", { ...data, billingTermsVersion: "billing-new" }, storage, 1300), null);
    assert.equal(matchingRegistrationRetryId(mode, "parent-a", data, storage, 1400), submissionId, "mere re-confirmation does not create a new request");
    clearRegistrationDraft(mode, storage);
    assert.equal(matchingRegistrationRetryId(mode, "parent-a", data, storage, 1500), null);
    assert.equal(storage.entries.size, 0);
  }
});

test("private retry drafts require their original actor and expire without authorizing a send", () => {
  const data = parseRegistration("trial", complete);
  for (const boundary of ["unknown", "switch", "expiry", "signout"]) {
    const storage = tabStorage();
    storeRegistrationRetry("trial", complete, { userId: "parent-a", submissionId, data }, storage, 1000);
    if (boundary === "unknown") {
      assert.equal(readRegistrationDraft("trial", storage, 1100), null, "wait for identity rather than revealing a bound draft");
      assert.equal(readRegistrationDraft("trial", storage, 1200, "parent-a").parentName, complete.parentName);
      continue;
    }
    if (boundary === "signout") clearRegistrationDrafts(storage);
    const actor = boundary === "switch" ? "parent-b" : "parent-a";
    const now = boundary === "expiry" ? 1000 + 30 * 60 * 1000 : 1100;
    assert.equal(matchingRegistrationRetryId("trial", actor, data, storage, now), null, boundary);
    assert.equal(readRegistrationDraft("trial", storage, now, actor), null, boundary);
  }
});

test("an ordinary trial draft survives repeated resume reads without granting send consent", () => {
  const storage = tabStorage();
  assert.equal(storeRegistrationDraft("trial", complete, storage, 1000), true);
  for (const now of [1100, 1200, 1300]) {
    const restored = readRegistrationDraft("trial", storage, now);
    assert.equal(restored.parentName, complete.parentName);
    assert.equal(restored.consent, false);
    assert.equal(readTrialSubmissionIntent("parent-a", storage, now), null);
  }
  assert.equal(authorizeTrialSubmissionIntent("parent-a", storage, 1400), false, "Google alone cannot authorize a saved draft");
  clearRegistrationDraft("trial", storage);
  assert.equal(readRegistrationDraft("trial", storage, 1500), null);
});

test("ordinary and uncertain drafts never restore optional acquisition consent or context", () => {
  const storage = tabStorage();
  const values = { ...complete, acquisitionConsent: true, acquisition: { source: "private" } };
  storeRegistrationDraft("trial", values, storage, 1000);
  let restored = readRegistrationDraft("trial", storage, 1100);
  assert.equal(restored.acquisitionConsent, false); assert.equal(restored.acquisition, undefined);
  storeRegistrationRetry("trial", values, { userId: "parent-a", submissionId, data: parseRegistration("trial", values) }, storage, 1200);
  restored = readRegistrationDraft("trial", storage, 1300, "parent-a");
  assert.equal(restored.acquisitionConsent, false); assert.equal(restored.acquisition, undefined);
  assert.equal(matchingRegistrationRetryId("trial", "parent-a", parseRegistration("trial", { ...values, acquisitionConsent: false }), storage, 1300), submissionId);
});

test("only the explicit optional consent can accompany a Google-bound trial intent and live permission is rechecked", () => {
  for (const source of ["whatsapp", "reddit"]) {
    const campaign = { source, medium: "social", campaign: "basketball-free-trial", consentVersion: "2026-12-20" };
    for (const optionalConsent of [false, true]) {
      const storage = tabStorage();
      rememberConsentedAcquisition({ href: `https://letsaimit.com/?utm_source=${source}&utm_medium=social&utm_campaign=basketball-free-trial`, consent: true, storage, now: 500, gpc: false });
      assert.equal(storeTrialSubmissionIntent({ ...complete, acquisitionConsent: optionalConsent }, submissionId, storage, 1000, { acquisition: campaign }), true);
      authorizeTrialSubmissionIntent("parent-a", storage, 1100);
      const intent = readTrialSubmissionIntent("parent-a", storage, 1200);
      assert.equal(intent.guardianConsent, true); assert.equal(intent.values.acquisitionConsent, false);
      assert.deepEqual(intent.acquisition, optionalConsent ? campaign : undefined);
      const options = { storage, now: 1200, origin: "https://letsaimit.com", choice: "yes", gpc: false };
      assert.deepEqual(acquisitionForSubmission(intent.acquisition, intent.acquisitionConsent, options), optionalConsent ? campaign : null);
      assert.equal(acquisitionForSubmission(intent.acquisition, intent.acquisitionConsent, { ...options, gpc: true }), null);
      withdrawAcquisitionConsent(storage);
      assert.equal(acquisitionForSubmission(intent.acquisition, intent.acquisitionConsent, { ...options, choice: "no" }), null);
      assert.equal(readTrialSubmissionIntent("parent-a", storage, 1300).guardianConsent, true, "optional withdrawal does not invent or invalidate business send authority");
    }
  }
});

test("expired campaign or malformed source does not invalidate an otherwise authorized contact intent", () => {
  const storage = tabStorage();
  const campaign = rememberConsentedAcquisition({ href: "https://letsaimit.com/?utm_source=instagram&utm_medium=social&utm_campaign=basketball-free-trial", consent: true, storage, now: 500, gpc: false });
  storeTrialSubmissionIntent({ ...complete, acquisitionConsent: true }, submissionId, storage, 1000, { acquisition: campaign });
  authorizeTrialSubmissionIntent("parent-a", storage, 1100);
  const now = 500 + 30 * 60 * 1000;
  const intent = readTrialSubmissionIntent("parent-a", storage, now);
  assert.equal(intent.guardianConsent, true);
  assert.equal(acquisitionForSubmission(intent.acquisition, intent.acquisitionConsent, { storage, now, origin: "https://letsaimit.com", choice: "yes", gpc: false }), null);
  const key = "letsaimit.parent.trial-intent.v1";
  storage.setItem(key, JSON.stringify({ ...JSON.parse(storage.getItem(key)), acquisition: { ...campaign, url: "https://private.invalid/child" } }));
  const malformed = readTrialSubmissionIntent("parent-a", storage, now + 1);
  assert.equal(malformed.guardianConsent, true); assert.equal(malformed.acquisition, undefined); assert.equal(malformed.acquisitionConsent, undefined);
});

test("only an explicit valid trial send intent bound by verified OAuth can resume with the same submission id", () => {
  const storage = tabStorage();
  assert.equal(storeRegistrationDraft("trial", complete, storage, 1000), true);
  assert.equal(storeTrialSubmissionIntent({ ...complete, consent: false }, submissionId, storage, 1000), false);
  assert.equal(storeTrialSubmissionIntent({ ...complete, phone: "123" }, submissionId, storage, 1000), false);
  assert.equal(storeTrialSubmissionIntent(complete, "invalid-id", storage, 1000), false);
  assert.equal(storeTrialSubmissionIntent(complete, submissionId, storage, 1000), true);
  assert.equal(hasAwaitingTrialSubmissionIntent(submissionId, storage, 1100), true);
  assert.equal(hasAwaitingTrialSubmissionIntent("another-submission", storage, 1100), false);
  assert.equal(readTrialSubmissionIntent("parent-a", storage, 1100), null, "a generic signed-in session is insufficient");
  assert.equal(authorizeTrialSubmissionIntent("parent-a", storage, 1200), true);
  assert.equal(hasAwaitingTrialSubmissionIntent(submissionId, storage, 1250), false, "re-authentication cannot carry an already bound intent");
  const first = readTrialSubmissionIntent("parent-a", storage, 1300);
  const refreshed = readTrialSubmissionIntent("parent-a", storage, 1400);
  assert.equal(first.submissionId, submissionId);
  assert.deepEqual(refreshed, first, "refresh retries retain the same authorization and deduplication id");
  assert.equal(first.guardianConsent, true);
  assert.equal(first.values.consent, false, "ordinary draft answers never carry an unchecked consent as affirmative");
  assert.equal(readRegistrationDraft("trial", storage, 1400).consent, false);
  clearRegistrationDraft("trial", storage);
  assert.equal(readTrialSubmissionIntent("parent-a", storage, 1500), null, "receipt-backed clear removes both draft and send intent");
});

test("expired, changed-policy, switched-account and signed-out trial intents cannot send", () => {
  for (const boundary of ["expired", "policy", "account", "signout"]) {
    const storage = tabStorage();
    storeRegistrationDraft("trial", complete, storage, 1000);
    storeTrialSubmissionIntent(complete, submissionId, storage, 1000);
    authorizeTrialSubmissionIntent("parent-a", storage, 1100);
    if (boundary === "policy") {
      const key = "letsaimit.parent.trial-intent.v1";
      storage.setItem(key, JSON.stringify({ ...JSON.parse(storage.getItem(key)), consentVersion: "obsolete" }));
    }
    if (boundary === "signout") clearRegistrationDrafts(storage);
    const now = boundary === "expired" ? 1000 + 30 * 60 * 1000 : 1200;
    assert.equal(readTrialSubmissionIntent(boundary === "account" ? "parent-b" : "parent-a", storage, now), null, boundary);
    assert.equal(storage.getItem("letsaimit.parent.trial-intent.v1"), undefined, boundary);
    if (boundary !== "signout" && boundary !== "expired") assert.equal(readRegistrationDraft("trial", storage, now).parentName, complete.parentName, "an invalid send intent does not destroy the safe unsent draft");
  }
});
test("enrolment handoff preserves its details through review while trial has its own draft", () => {
  const entries = new Map();
  const storage = { getItem: key => entries.get(key), setItem: (key, value) => entries.set(key, value), removeItem: key => entries.delete(key) };
  const values = { ...complete, childName: "Dev", address: "Elm West", community: "Another community", otherCommunity: "Elm West", terms: true, billingConsent: true };
  assert.equal(storeRegistrationDraft("trial", complete, storage, 1000), true);
  assert.equal(readRegistrationDraft("enrol", storage, 1100), null);
  assert.equal(storeRegistrationDraft("enrol", values, storage, 1100), true);
  const resumed = readRegistrationDraft("enrol", storage, 1200);
  assert.equal(resumed.childName, "Dev");
  assert.equal(resumed.otherCommunity, "Elm West");
  assert.equal(resumed.consent, false);
  assert.equal(resumed.terms, false);
  assert.equal(resumed.billingConsent, false);
  assert.deepEqual(readRegistrationDraft("enroll", storage, 1300), resumed);
  clearRegistrationDraft("enrol", storage);
  assert.equal(readRegistrationDraft("enrol", storage, 1400), null);
  assert.equal(readRegistrationDraft("trial", storage, 1400).parentName, "Asha");
  assert.equal(readRegistrationDraft("trial", storage, 1000 + 30 * 60 * 1000), null);
  assert.equal(entries.size, 0, "expired private draft is discarded");
});
test("fresh drafts are independent, memory-only and start with an Indian country selection", () => {
  const first = createRegistrationDraft(); first.parentName = "Asha";
  assert.equal(createRegistrationDraft().parentName, ""); assert.equal(createRegistrationDraft().phoneCountry, "IN");
});
test("phone masking strips formatting and letters and caps India at ten national digits", () => {
  assert.equal(sanitizePhoneInput("98a765-43210more99").phone.replace(/\D/g, ""), "9876543210");
  assert.equal(nationalPhoneLimit("IN"), 10);
  assert.deepEqual(sanitizePhoneInput(""), { phoneCountry: "IN", phone: "" });
});
test("country digit caps use actual significant-number lengths, not parsed dummy prefixes", () => {
  for (const country of ["US", "CA", "GB", "IN"]) assert.equal(nationalPhoneLimit(country), 10, country);
  assert.equal(nationalPhoneLimit("BR"), 11);
  assert.equal(nationalPhoneLimit("AT"), 13);
  assert.equal(nationalPhoneLimit("DE"), 13, "Germany remains within the 15-digit E.164 total including +49");
});
test("US and Canadian masks cap national input at ten digits while valid dial-code pastes normalize", () => {
  for (const [country, national, international] of [["US", "2025550123", "+1 202 555 0123"], ["CA", "4165550123", "+1 416 555 0123"]]) {
    assert.equal(sanitizePhoneInput(national + "99", country).phone.replace(/\D/g, ""), national, country);
    const pasted = sanitizePhoneInput(international, "IN", { preserveOverflow: true });
    assert.equal(pasted.phoneCountry, country);
    assert.equal(pasted.phone.replace(/\D/g, ""), national);
  }
});
test("international paste removes the dial code without losing the national digits", () => {
  assert.equal(sanitizePhoneInput("+91 (98765) 43210").phone.replace(/\D/g, ""), "9876543210");
  const british = sanitizePhoneInput("+44 7400 123456", "IN");
  assert.equal(british.phoneCountry, "GB"); assert.equal(british.phone.replace(/\D/g, ""), "7400123456");
  assert.equal(nationalPhoneLimit("DE") > 10, true);
});
test("country search understands dial codes, names and ISO country codes", () => {
  assert.equal(filterPhoneCountries("+91")[0].code, "IN");
  assert.equal(filterPhoneCountries("United Kingdom")[0].code, "GB");
  assert.equal(filterPhoneCountries("impossiblecountry").length, 0);
});
test("full pasted numbers normalize domestic trunk and international prefixes before masking", () => {
  for (const input of ["07400 123456", "0044 7400 123456"]) {
    const result = sanitizePhoneInput(input, "GB", { preserveOverflow: true });
    assert.equal(result.phoneCountry, "GB");
    assert.equal(result.phone.replace(/\D/g, ""), "7400123456");
  }
  for (const input of ["91 98765 43210", "0091 98765 43210", "+91 98765 43210"]) {
    const result = sanitizePhoneInput(input, "IN", { preserveOverflow: true });
    assert.equal(result.phone.replace(/\D/g, ""), "9876543210");
  }
});
test("ambiguous overlong paste is kept invalid instead of silently becoming a different number", () => {
  const result = sanitizePhoneInput("98765432101", "IN", { preserveOverflow: true });
  assert.equal(result.phone.replace(/\D/g, ""), "98765432101");
  assert.ok(parentRegistrationResolver("trial")({ ...complete, ...result }).errors.phone);
});
test("resolver blocks unchecked consent and enrolment terms and reports field errors", () => {
  const resolver = parentRegistrationResolver("trial");
  assert.deepEqual(resolver(complete).errors, {});
  assert.ok(resolver({ ...complete, consent: false }).errors.consent);
  const invalid = resolver({ ...complete, phone: "987" });
  assert.ok(invalid.errors.phone); assert.deepEqual(invalid.values, {});
  const enrol = parentRegistrationResolver("enroll")({ ...complete, childName: "Dev", address: "Elm West" });
  assert.ok(enrol.errors.terms);
  assert.deepEqual(parentRegistrationResolver("enroll")({ ...complete, childName: "Dev", address: "Elm West", terms: true }).errors, {});
});
test("enrolment details can continue to Google without consent and review requires fresh consent", () => {
  const values = { ...complete, childName: "Dev", address: "Elm West", consent: false };
  const details = parentRegistrationResolver("enroll", { requireConsent: false, billingRequired: true });
  const review = parentRegistrationResolver("enroll", { billingRequired: true });
  assert.deepEqual(details(values).errors, {});
  assert.ok(details({ ...values, childName: "" }).errors.childName);
  assert.deepEqual(Object.keys(review(values).errors).sort(), ["billingConsent", "consent", "terms"]);
  assert.deepEqual(review({ ...values, consent: true, terms: true, billingConsent: true }).errors, {});
});
test("first invalid focus follows visible form order, regardless of error insertion order", () => {
  assert.equal(firstInvalidRegistrationField("trial", { phone: {}, email: {}, parentName: {} }), "parentName");
  assert.equal(firstInvalidRegistrationField("enroll", { terms: {}, parentName: {}, childName: {} }), "childName");
  assert.equal(firstInvalidRegistrationField("enroll", { address: {}, age: {}, email: {} }), "age");
  assert.equal(firstInvalidRegistrationField("trial", { phone: {}, phoneCountry: {} }), "phoneCountry");
  assert.equal(firstInvalidRegistrationField("trial", { sport: {}, otherCommunity: {} }), "otherCommunity");
  assert.equal(firstInvalidRegistrationField("trial", { consent: {} }), "consent");
  assert.equal(firstInvalidRegistrationField("enroll", { terms: {} }), "terms");
  assert.equal(firstInvalidRegistrationField("enroll", { terms: {}, consent: {} }), "consent");
  assert.equal(firstInvalidRegistrationField("trial", {}), undefined);
});
