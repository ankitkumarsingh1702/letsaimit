import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { captureParentClaimIntent, readParentClaimIntent, clearParentClaimIntent, PARENT_CLAIM_INTENT_MS } from "../src/lib/parentClaimIntent.js";
import { previewParentProfileClaim, confirmParentProfileClaim, fetchMyParentProfiles, saveMyParentProfile, parentProfileFamily, parentProfileDraft, canonicalParentProfile, CLAIM_CONSENT_VERSION, CLAIM_TERMS_VERSION } from "../src/features/parent/parentProfiles.js";
import { readRoute } from "../src/lib/routes.js";
import { validateAuthReturnTarget } from "../src/lib/authReturn.js";
import { PAGE_META, PUBLIC_PAGES, robotsForPage } from "../src/lib/seo.js";

const token = "a".repeat(64);
const family = { id: "a1000000-0000-4000-8000-000000000001", revision: 1, parentName: "Fixture guardian", email: "guardian@example.test", phone: "+919876543210", phoneCountry: "IN", community: "", address: "Fixture address", profileComplete: true,
  children: [{ id: "a1000000-0000-4000-8000-000000000002", childName: "Fixture child", age: "8", school: "", sport: "", community: "" }] };
const user = { id: "fixture-google-user", email: family.email, isGoogle: true };
const claimedAt = "2026-12-24T10:00:00Z";
const preview = () => ({ family: structuredClone(family), expiresAt: "2026-12-31T00:00:00Z", consentVersion: CLAIM_CONSENT_VERSION, termsVersion: CLAIM_TERMS_VERSION, claimed: false });
const storage = () => { const map = new Map(); return { getItem: key => map.get(key) || null, setItem: (key, value) => map.set(key, value), removeItem: key => map.delete(key), map }; };
const options = (data, calls = []) => ({ userId: user.id, verifyGoogleUser: async () => user, token, client: { rpc: async (name, parameters) => { calls.push({ name, parameters }); return { data }; } } });

test("claim fragment is scrubbed before its bounded session intent is used; arbitrary queries cannot authorize", () => {
  const tab = storage(), writes = [];
  const history = { state: null, replaceState: (...args) => writes.push(args[2]) };
  assert.equal(captureParentClaimIntent({ location: { pathname: "/parent/claim/", search: "", hash: "#token=" + token }, history, storage: tab, now: 1000 }), token);
  assert.deepEqual(writes, ["/parent/claim/"]);
  assert.equal(readParentClaimIntent(tab, 1001), token);
  assert.equal(readParentClaimIntent(tab, 1000 + PARENT_CLAIM_INTENT_MS), null);
  captureParentClaimIntent({ location: { pathname: "/parent/claim/", search: "", hash: "#token=" + token }, history, storage: tab, now: 1000 });
  assert.equal(readParentClaimIntent(tab, 999), null);
  for (const fragment of ["#token=bad", "#token=" + token + "&email=private", "#token=" + "A".repeat(64), "#access_token=secret"]) {
    assert.equal(captureParentClaimIntent({ location: { pathname: "/parent/claim/", search: "", hash: fragment }, history, storage: tab, now: 1000 }), null);
    assert.equal(readParentClaimIntent(tab, 1001), null);
  }
  assert.equal(captureParentClaimIntent({ location: { pathname: "/parent/claim/", search: "?token=" + token, hash: "" }, history, storage: tab, now: 1000 }), null);
  assert.equal(captureParentClaimIntent({ location: { pathname: "/parent/", search: "", hash: "#token=" + token }, history, storage: tab, now: 1000 }), null);
});

test("OAuth return contains only the exact private claim destination, never invitation tokens", () => {
  assert.equal(validateAuthReturnTarget("/parent/claim/"), "/parent/claim/");
  assert.equal(validateAuthReturnTarget("/parent/?view=profile"), "/parent/?view=profile");
  for (const unsafe of ["/parent/claim/#token=" + token, "/parent/claim/?token=" + token, "/parent/claim/?next=evil", "/parent/claim/other/"]) assert.equal(validateAuthReturnTarget(unsafe), null);
  assert.equal(readRoute({ pathname: "/parent/claim/", hash: "#token=" + token }), "parentclaim");
  assert.equal(PAGE_META.parentclaim.kind, "private");
  assert.equal(robotsForPage("parentclaim"), "noindex, follow");
  assert.ok(!PUBLIC_PAGES.some(page => page.page === "parentclaim"));
  const analytics = readFileSync(new URL("../src/lib/analytics.js", import.meta.url), "utf8");
  assert.match(analytics, /ALLOWED_PAGES = new Set\(\[\.\.\.PUBLIC_PAGES/);
  assert.doesNotMatch(analytics, /"parentclaim"/);
  const main = readFileSync(new URL("../src/main.jsx", import.meta.url), "utf8");
  assert.ok(main.indexOf("captureParentClaimIntent();") < main.indexOf("hydrateRoot"));
});

test("corrupt or blocked storage has no durable fallback and clear removes invitation authority", () => {
  const tab = storage(); tab.map.set("letsaimit.parent-claim.intent.v1", '{"token":"bad"}');
  assert.equal(readParentClaimIntent(tab, 1000), null);
  const blocked = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); }, removeItem() { throw new Error("blocked"); } };
  assert.equal(readParentClaimIntent(blocked, 1000), null);
  assert.doesNotThrow(() => clearParentClaimIntent(blocked));
  captureParentClaimIntent({ location: { pathname: "/parent/claim/", search: "", hash: "#token=" + token }, history: { replaceState() {} }, storage: tab, now: 1000 });
  clearParentClaimIntent(tab); assert.equal(readParentClaimIntent(tab, 1001), null);
});

test("profile projection strips token, internal provenance, payment and permission fields", () => {
  const safe = parentProfileFamily({ ...family, token: "secret", providerCustomerId: "private", isAdmin: true, source: { email: "private" }, invoices: ["private"] });
  assert.equal(safe.token, undefined); assert.equal(safe.source, undefined); assert.equal(safe.invoices, undefined); assert.equal(safe.isAdmin, undefined);
  assert.throws(() => parentProfileFamily({ ...family, children: [family.children[0], family.children[0]] }), /confirmed/);
  assert.throws(() => parentProfileFamily({ ...family, revision: -1 }), /confirmed/);
  assert.deepEqual(canonicalParentProfile(parentProfileDraft(safe)), { parentName: family.parentName, phone: family.phone, phoneCountry: "IN", community: "", address: family.address, children: family.children });
});

test("profile payload keeps fixed child identities, normalizes phone and rejects invalid ages/country", () => {
  const draft = parentProfileDraft(family); draft.phone = "98765 43210";
  assert.equal(canonicalParentProfile(draft).phone, "+919876543210");
  for (const change of [{ phone: "+14155552671" }, { phoneCountry: "XX" }, { children: [{ ...draft.children[0], age: "18" }] }, { parentName: "x".repeat(121) }]) assert.throws(() => canonicalParentProfile({ ...draft, ...change }), /check your profile/);
  for (const change of [{ parentName: "" }, { phone: "" }, { children: [{ ...draft.children[0], age: "" }] }, { children: [{ ...draft.children[0], childName: "" }] }]) assert.throws(() => canonicalParentProfile({ ...draft, ...change }), /check your profile/);
});

test("address textarea whitespace is flattened before validation without changing the draft or unrelated fields", () => {
  const address = "House 12, Example Road Bengaluru 560001";
  for (const separator of ["\r\n", "\n", "\r", "\n\n", " \t\r\n\t "]) {
    const draft = parentProfileDraft(family);
    draft.address = ` \tHouse 12,${separator}Example Road${separator}Bengaluru 560001 \r\n`;
    const before = structuredClone(draft);
    const canonical = canonicalParentProfile(draft);
    assert.equal(canonical.address, address);
    assert.deepEqual(draft, before, "the editable draft keeps the parent's original formatting");
    assert.deepEqual(canonical.children, draft.children);
  }
  const draft = parentProfileDraft(family);
  assert.equal(canonicalParentProfile({ ...draft, address: " \t\r\n " }).address, "");
  assert.equal(canonicalParentProfile({ ...draft, address: ` \r\n${"x".repeat(500)}\n ` }).address.length, 500);
  assert.throws(() => canonicalParentProfile({ ...draft, address: "x".repeat(501) }), error => error.code === "validation");
  for (const control of ["\u0000", "\u000b", "\u000c", "\u001f", "\u007f"]) {
    assert.throws(() => canonicalParentProfile({ ...draft, address: `House${control}Road` }), error => error.code === "validation");
  }
});

test("claim and profile save send a single-line address and accept its exact persisted receipt", async () => {
  for (const separator of ["\r\n", "\n"]) {
    const profile = parentProfileDraft(family);
    profile.address = ` House 12,${separator} \tExample Road${separator}Bengaluru 560001 `;
    const expectedAddress = "House 12, Example Road Bengaluru 560001";
    const sent = [];
    const o = options(null);
    o.client.rpc = async (name, parameters) => {
      sent.push({ name, parameters: structuredClone(parameters) });
      // SQL38 rejects address control characters before it can save anything.
      assert.doesNotMatch(parameters.p_profile.address, /[\u0000-\u001f\u007f]/u);
      assert.equal(parameters.p_profile.address, expectedAddress);
      return { data: { ok: true, family: { ...family, ...parameters.p_profile, revision: 2, claimedAt },
        ...(name === "confirm_parent_profile_claim" ? { claimedAt, duplicate: false } : {}) } };
    };
    const target = { ...o, familyId: family.id, revision: 1, profile };
    const claim = await confirmParentProfileClaim({ ...target, consent: { guardianConsent: true, termsAccepted: true } });
    const save = await saveMyParentProfile(target);
    assert.equal(claim.family.address, expectedAddress);
    assert.equal(save.address, expectedAddress);
    assert.deepEqual(sent.map(call => call.name), ["confirm_parent_profile_claim", "save_my_parent_profile"]);
    assert.equal(profile.address.includes(separator), true, "serialization never rewrites the editable draft");
  }
});

test("authenticated preview does one read-only ownership RPC and requires exact consent versions", async () => {
  const calls = [];
  const result = await previewParentProfileClaim(options(preview(), calls));
  assert.equal(result.family.email, family.email);
  assert.deepEqual(calls, [{ name: "preview_parent_profile_claim", parameters: { p_token: token } }]);
  await assert.rejects(previewParentProfileClaim(options({ ...preview(), consentVersion: "old" })), /confirmed/);
  const denied = options(null); denied.client.rpc = async () => ({ error: { code: "PT410", message: "hidden email/token" } });
  await assert.rejects(previewParentProfileClaim(denied), error => error.code === "invitation_unavailable" && !error.message.includes("hidden"));
});

test("Google identity is verified before and after every read; another family's email never renders", async () => {
  const calls = [], before = options(preview(), calls); before.verifyGoogleUser = async () => ({ ...user, id: "other" });
  await assert.rejects(previewParentProfileClaim(before), error => error.code === "identity_changed"); assert.equal(calls.length, 0);
  const changed = options(preview()); let reads = 0;
  changed.verifyGoogleUser = async () => ++reads === 1 ? user : { ...user, id: "other" };
  await assert.rejects(previewParentProfileClaim(changed), error => error.code === "identity_changed");
  await assert.rejects(previewParentProfileClaim(options({ ...preview(), family: { ...family, email: "other@example.test" } })), error => error.code === "identity_changed");
});

test("claim requires explicit unchecked confirmations and sends no inferred billing/acquisition consent", async () => {
  const calls = [], receipt = { ok: true, family: { ...family, revision: 2, claimedAt }, claimedAt, duplicate: false };
  const base = { ...options(receipt, calls), familyId: family.id, revision: 1, profile: parentProfileDraft(family) };
  for (const consent of [{}, { guardianConsent: true }, { termsAccepted: true }]) await assert.rejects(confirmParentProfileClaim({ ...base, consent }), error => error.code === "consent_required");
  assert.equal(calls.length, 0);
  await confirmParentProfileClaim({ ...base, consent: { guardianConsent: true, termsAccepted: true, billingConsent: true, acquisitionConsent: true } });
  assert.equal(calls.length, 1); assert.equal(calls[0].name, "confirm_parent_profile_claim");
  assert.deepEqual(calls[0].parameters.p_consent, { guardianConsent: true, termsAccepted: true, consentVersion: CLAIM_CONSENT_VERSION, termsVersion: CLAIM_TERMS_VERSION });
  assert.deepEqual(calls[0].parameters.p_profile.children.map(child => child.id), family.children.map(child => child.id));
});

test("owned profiles use dedicated scoped RPCs; conflicts preserve a retryable distinction from ambiguous saves", async () => {
  const calls = [], read = await fetchMyParentProfiles(options({ families: [{ ...family, claimedAt }] }, calls));
  assert.equal(read.length, 1); assert.equal(calls[0].name, "list_my_parent_profiles");
  const saved = await saveMyParentProfile({ ...options({ ok: true, family: { ...family, revision: 2, claimedAt } }, calls), familyId: family.id, revision: 1, profile: parentProfileDraft(family) });
  assert.equal(saved.revision, 2); assert.equal(calls[1].name, "save_my_parent_profile");
  for (const [code, expected] of [["PT409", "conflict"], ["22023", "validation"], ["42501", "identity_changed"], ["upstream_failure", "saved_unverified"]]) {
    const o = options(null); o.client.rpc = async () => ({ error: { code, message: "hidden payload" } });
    await assert.rejects(saveMyParentProfile({ ...o, familyId: family.id, revision: 1, profile: parentProfileDraft(family) }), error => error.code === expected && error.mayHaveSaved === (expected === "saved_unverified") && !error.message.includes("hidden"));
  }
});

test("fresh claim receipts must prove the selected family, one revision, claim timestamp and exact saved corrections", async () => {
  const profile = parentProfileDraft(family); profile.children[0].school = "Corrected school";
  const savedFamily = { ...family, ...structuredClone(profile), revision: 2, claimedAt };
  const receipt = { ok: true, family: savedFamily, claimedAt, duplicate: false };
  const base = { familyId: family.id, revision: 1, profile, consent: { guardianConsent: true, termsAccepted: true } };
  const confirmed = await confirmParentProfileClaim({ ...options(receipt), ...base });
  assert.equal(confirmed.family.children[0].school, "Corrected school");
  const malformed = [
    { ...receipt, family: { ...savedFamily, id: "a1000000-0000-4000-8000-000000000099" } },
    { ...receipt, family: { ...savedFamily, revision: 1 } },
    { ...receipt, family: { ...savedFamily, revision: 3 } },
    { ...receipt, family: { ...savedFamily, claimedAt: null } },
    { ...receipt, family: { ...savedFamily, claimedAt: "2026-12-24T10:00:01Z" } },
    { ...receipt, family: { ...savedFamily, parentName: "Unchanged old name" } },
    { ...receipt, family: { ...savedFamily, phone: "+919876543211" } },
    { ...receipt, family: { ...savedFamily, children: [{ ...savedFamily.children[0], school: "" }] } },
    { ...receipt, family: { ...savedFamily, children: [{ ...savedFamily.children[0], id: "a1000000-0000-4000-8000-000000000099" }] } },
    { ...receipt, family: { ...savedFamily, children: [...savedFamily.children, { ...savedFamily.children[0], id: "a1000000-0000-4000-8000-000000000099" }] } },
    { ...receipt, family: { ...savedFamily, profileComplete: false } },
  ];
  for (const data of malformed) await assert.rejects(confirmParentProfileClaim({ ...options(data), ...base }), error => error.code === "saved_unverified" && error.mayHaveSaved);
});

test("exact duplicate claim may return later edited owned fields but must retain family, child identities and claim time", async () => {
  const profile = parentProfileDraft(family);
  const later = { ...family, parentName: "Later corrected guardian", revision: 4, claimedAt, children: [{ ...family.children[0], school: "Later school" }] };
  const receipt = { ok: true, family: later, claimedAt, duplicate: true };
  const base = { familyId: family.id, revision: 1, profile, consent: { guardianConsent: true, termsAccepted: true } };
  const saved = await confirmParentProfileClaim({ ...options(receipt), ...base });
  assert.equal(saved.duplicate, true); assert.equal(saved.family.children[0].school, "Later school");
  for (const change of [{ revision: 1 }, { id: "a1000000-0000-4000-8000-000000000099" }, { claimedAt: null }, { children: [{ ...later.children[0], id: "a1000000-0000-4000-8000-000000000099" }] }]) {
    await assert.rejects(confirmParentProfileClaim({ ...options({ ...receipt, family: { ...later, ...change } }), ...base }), error => error.code === "saved_unverified");
  }
});

test("save receipts require the exact next revision, fixed children and persisted corrections before closing an editor", async () => {
  const profile = parentProfileDraft(family); profile.address = "Corrected address";
  const savedFamily = { ...family, ...structuredClone(profile), revision: 2, claimedAt };
  const base = { familyId: family.id, revision: 1, profile };
  const saved = await saveMyParentProfile({ ...options({ ok: true, family: savedFamily }), ...base });
  assert.equal(saved.address, "Corrected address");
  for (const change of [{ id: "a1000000-0000-4000-8000-000000000099" }, { revision: 1 }, { revision: 3 }, { address: family.address }, { claimedAt: null }, { children: [{ ...savedFamily.children[0], childName: "Wrong child" }] }, { children: [{ ...savedFamily.children[0], id: "a1000000-0000-4000-8000-000000000099" }] }]) {
    await assert.rejects(saveMyParentProfile({ ...options({ ok: true, family: { ...savedFamily, ...change } }), ...base }), error => error.code === "saved_unverified" && error.mayHaveSaved);
  }
});

test("an account switch is still checked when a mutation returns a malformed receipt", async () => {
  const receipt = { ok: true, family, claimedAt, duplicate: false };
  const o = options(receipt); let identities = 0;
  o.verifyGoogleUser = async () => ++identities === 1 ? user : { ...user, id: "another-user" };
  await assert.rejects(confirmParentProfileClaim({ ...o, familyId: family.id, revision: 1, profile: parentProfileDraft(family), consent: { guardianConsent: true, termsAccepted: true } }), error => error.code === "identity_changed");
  assert.equal(identities, 2);
});
