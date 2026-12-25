import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { PUBLIC_PAGES, PAGE_META } from "../src/lib/seo.js";
import { readRoute } from "../src/lib/routes.js";
import { approvedAttribution, approvedCampaign, ANALYTICS_CAMPAIGNS } from "../src/lib/analyticsAttribution.js";

test("analytics page allowlist covers all public blog and local routes while excluding private pages and PII", async () => {
  for (const page of PUBLIC_PAGES) {
    assert.ok(page.page.length <= 100, `GA4 page_name exceeds 100 chars: ${page.page}`);
    assert.ok(!["admin", "parent", "coaching", "signin"].includes(page.page));
  }

  const source = await readFile(new URL("../src/lib/analytics.js", import.meta.url), "utf8");
  assert.match(source, /import \{ PUBLIC_PAGES, PAGE_META \} from "\.\/seo\.js";/);
  assert.match(source, /PUBLIC_PAGES\.map\(page => page\.page\)/);
  assert.match(source, /export function trackPageView\(page\)/);
  assert.match(source, /"page_view"/);
  assert.match(source, /"video_play"/);
  assert.match(source, /"planner_interact"/);
  assert.match(source, /"checklist_print"/);
  assert.match(source, /allow_google_signals: false/);
  assert.match(source, /allow_ad_personalization_signals: false/);
  assert.doesNotMatch(source, /"admin"|"parent"|"coaching"|"signin"/);

  const allowed = new Set([...PUBLIC_PAGES.map(page => page.page), "register", "notfound"]);
  for (const key of [
    "blogs",
    "blog-kids-fitness-programmes-bangalore",
    "blog-personal-trainer-and-physical-training-for-kids-bangalore",
    "local-basketball",
    "local-football",
    "coach",
    "register",
  ]) {
    assert.equal(allowed.has(key), true, `Expected public key to be allowed: ${key}`);
  }
  for (const denied of [
    "admin",
    "parent",
    "coaching",
    "signin",
    "parent@example.com",
    "https://letsaimit.com/?token=secret",
    "+919876543210",
  ]) {
    assert.equal(allowed.has(denied), false, `Expected private/PII value to be rejected: ${denied}`);
  }
});

test("approved attribution preserves known search origins and finite campaign labels only", () => {
  assert.deepEqual(approvedAttribution("https://letsaimit.com/?email=parent@example.com", "https://www.google.co.in/search?q=child+name#private"), { page_referrer: "https://www.google.com" });
  assert.deepEqual(approvedAttribution("https://letsaimit.com/?utm_source=whatsapp&utm_medium=social&utm_campaign=basketball-free-trial&utm_content=parent@example.com&gclid=secret", "https://www.google.com/search?q=private"), {
    page_referrer: "https://www.google.com", campaign_source: "whatsapp", campaign_medium: "social", campaign_name: "basketball-free-trial",
  });
  assert.ok(ANALYTICS_CAMPAIGNS.includes("basketball-free-trial"));
  for (const referrer of ["https://parent.example/private", "https://www.google.com.evil.test/", "https://accounts.google.com/", "https://letsaimit.com/parent/", "http://www.google.com/", "https://user:password@www.google.com/", "https://www.google.com:8443/", "not a url"]) {
    assert.deepEqual(approvedAttribution("https://letsaimit.com/", referrer), { page_referrer: "" }, referrer);
  }
  for (const query of [
    "utm_source=parent@example.com&utm_medium=social&utm_campaign=basketball-free-trial",
    "utm_source=whatsapp&utm_medium=social&utm_campaign=child-name",
    "utm_source=whatsapp&utm_medium=cpc&utm_campaign=basketball-free-trial",
    "utm_source=whatsapp&utm_source=google&utm_medium=social&utm_campaign=basketball-free-trial",
    "utm_source=whatsapp&utm_medium=social&utm_campaign=basketball-free-trial&utm_campaign=child-name",
    "utm_source=whatsapp&utm_medium=social",
    "utm_source=%00whatsapp&utm_medium=social&utm_campaign=basketball-free-trial",
    "utm_source=whatsapp&utm_medium=social&utm_campaign=%E0%A4%A",
  ]) assert.deepEqual(approvedAttribution(`https://letsaimit.com/?${query}`), { page_referrer: "" });
  assert.deepEqual(approvedAttribution("not a url", "https://www.google.com/"), { page_referrer: "" });
});

async function runtime({ href = "https://letsaimit.com/bengaluru/basketball-coaching/", choice = null, gpc = false, referrer = "https://www.google.com/search?q=private", measurementId = "G-TEST123456" } = {}) {
  const scripts = [];
  const storage = new Map(choice == null ? [] : [["letsaimit-analytics-consent-v1", choice]]);
  const session = new Map();
  const sessionStorage = { getItem: key => session.get(key) ?? null, setItem: (key, value) => session.set(key, value), removeItem: key => session.delete(key) };
  const window = { location: new URL(href), sessionStorage };
  const document = { referrer, head: { appendChild: script => scripts.push(script) }, createElement: () => ({}), body: { dataset: { page: readRoute(window.location) } } };
  const navigator = { globalPrivacyControl: gpc };
  const acquisitionSource = (await readFile(new URL("../src/lib/parentAcquisition.js", import.meta.url), "utf8"))
    .replace(/^import .*;\n/gm, "").replace(/export /g, "");
  const blogSource = (await readFile(new URL("../src/lib/blogAttribution.js", import.meta.url), "utf8"))
    .replace(/^import .*;\n/gm, "").replace(/export /g, "");
  const source = (await readFile(new URL("../src/lib/analytics.js", import.meta.url), "utf8"))
    .replace(/^import .*;\n/gm, "")
    .replaceAll("import.meta.env", JSON.stringify({ VITE_GA4_ID: measurementId, VITE_GA4_MANUAL_EVENTS_ONLY_CONFIRMED: "true" }))
    .replace(/export /g, "");
  const api = runInNewContext(`(function(){${acquisitionSource};const {rememberConsentedBlogAttribution,withdrawBlogAttributionConsent,readConsentedBlogAttribution,BLOG_ATTRIBUTION_SESSION_KEY}=(function(){${blogSource};return {rememberConsentedBlogAttribution,withdrawBlogAttributionConsent,readConsentedBlogAttribution,BLOG_ATTRIBUTION_SESSION_KEY};})();${source};return {startAnalytics,declineAnalytics,trackPageView,trackEvent,readConsentedAcquisition,ACQUISITION_SESSION_KEY,readConsentedBlogAttribution,BLOG_ATTRIBUTION_SESSION_KEY};})()`, {
    PUBLIC_PAGES, PAGE_META, readRoute, approvedAttribution, approvedCampaign, window, document, navigator,
    localStorage: { getItem: key => storage.get(key) ?? null }, Date, URL, URLSearchParams,
  });
  return { ...api, window, navigator, scripts, storage, session, calls: () => (window.dataLayer || []).map(args => Array.from(args)) };
}

test("Reddit attribution keeps only approved campaign labels and exact public origins", async () => {
  const base = "https://letsaimit.com/bengaluru/basketball-coaching/";
  for (const medium of ["social", "referral"]) {
    const href = base + `?utm_source=reddit&utm_medium=${medium}&utm_campaign=basketball-free-trial&email=parent@example.test`;
    assert.equal(approvedCampaign("reddit", medium, "basketball-free-trial"), true);
    for (const host of ["reddit.com", "www.reddit.com"]) {
      const referrer = `https://${host}/r/private-thread/?email=parent@example.test#private-fixture`;
      assert.deepEqual(approvedAttribution(href, referrer), { page_referrer: "https://www.reddit.com",
        campaign_source: "reddit", campaign_medium: medium, campaign_name: "basketball-free-trial" });
    }
    for (const options of [{ choice: "yes" }, { choice: "no" }, { choice: "yes", gpc: true }]) {
      const app = await runtime({ ...options, href, referrer: "https://www.reddit.com/r/private-thread/?child=private-fixture" });
      app.startAnalytics();
      if (options.choice === "yes" && !options.gpc) {
        assert.equal(app.scripts.length, 1);
        const config = app.calls().find(call => call[0] === "config")[2];
        assert.equal(config.page_referrer, "https://www.reddit.com");
        assert.equal(config.campaign_source, "reddit"); assert.equal(config.campaign_medium, medium);
        assert.equal(app.readConsentedAcquisition().source, "reddit");
        assert.doesNotMatch(JSON.stringify(app.calls()), /parent@|private-thread|private-fixture|email=/);
      } else {
        assert.equal(app.scripts.length, 0); assert.deepEqual(app.calls(), []); assert.equal(app.session.size, 0);
      }
    }
  }
  for (const referrer of ["https://reddit.com.evil.test/", "https://notreddit.com/", "http://www.reddit.com/",
    "https://user:password@www.reddit.com/", "https://www.reddit.com:8443/"]) {
    assert.deepEqual(approvedAttribution(base, referrer), { page_referrer: "" });
  }
  assert.equal(approvedCampaign("reddit", "paid_social", "basketball-free-trial"), false);
  const natural = await runtime({ choice: "yes", href: base, referrer: "https://www.reddit.com/r/private-thread/?child=private-fixture" });
  natural.startAnalytics();
  assert.equal(natural.calls().find(call => call[0] === "config")[2].page_referrer, "https://www.reddit.com");
  assert.equal(natural.readConsentedAcquisition(), null, "a referrer alone never invents request campaign labels");
});

test("real GA4 ID never initializes outside the exact production origin", async () => {
  for (const origin of ["https://uat.letsaimit.com", "https://letsaimit-preview.vercel.app", "http://localhost:4173", "http://127.0.0.1:4173", "https://letsaimit.com.evil.test", "http://letsaimit.com"]) {
    const app = await runtime({ choice: "yes", href: origin + "/programme/?utm_source=whatsapp&utm_medium=social&utm_campaign=basketball-free-trial", measurementId: "G-59G8BK3LH9" });
    app.startAnalytics({ consent: true }); app.trackPageView("programme"); app.trackEvent("free_trial_click", { context: "local-hero" });
    assert.equal(app.scripts.length, 0, origin); assert.deepEqual(app.calls(), [], origin);
    assert.equal(app.window.gtag, undefined, origin); assert.equal(app.window["ga-disable-G-59G8BK3LH9"], true, origin);
    assert.equal(app.session.size, origin === "https://uat.letsaimit.com" ? 1 : 0, "only the approved UAT origin may retain separately consented first-party campaign context");
  }
  const app = await runtime({ choice: "yes", measurementId: "G-59G8BK3LH9" });
  app.startAnalytics(); assert.equal(app.scripts.length, 1);
});

test("runtime collection requires affirmative consent, eligible current route and no GPC", async () => {
  for (const options of [{}, { choice: "no" }, { choice: "yes", gpc: true }, { choice: "yes", href: "https://letsaimit.com/parent/?email=parent@example.com" }, { choice: "yes", href: "https://letsaimit.com/sign-in/?token=secret" }]) {
    const app = await runtime(options);
    app.startAnalytics(); app.trackPageView("home"); app.trackEvent("lead_saved", { page: "home" });
    assert.equal(app.scripts.length, 0);
    assert.deepEqual(app.calls(), []);
    assert.equal(app.window["ga-disable-G-TEST123456"], true);
  }
  const app = await runtime();
  app.startAnalytics({ consent: true });
  assert.equal(app.scripts.length, 1);
  const consent = app.calls().find(call => call[0] === "consent")[2];
  assert.equal(consent.analytics_storage, "granted");
  for (const key of ["ad_storage", "ad_user_data", "ad_personalization"]) assert.equal(consent[key], "denied");
  const defaults = app.calls().findIndex(call => call[0] === "set");
  const initialise = app.calls().findIndex(call => call[0] === "js");
  assert.ok(defaults >= 0 && defaults < initialise, "safe defaults precede SDK initialisation and its automatic events");
  assert.equal(app.calls()[defaults][1].send_page_view, false);
  assert.equal(app.calls()[defaults][1].page_location, "https://letsaimit.com/bengaluru/basketball-coaching/");
  assert.equal(app.calls().filter(call => call[0] === "event" && call[1] === "page_view").length, 1);
});

test("runtime uses canonical public metadata, stable acquisition and excludes unknown-path PII", async () => {
  const app = await runtime({ choice: "yes", href: "https://letsaimit.com/?utm_source=whatsapp&utm_medium=social&utm_campaign=basketball-free-trial&email=parent@example.com" });
  app.startAnalytics(); app.trackPageView("home");
  app.window.location = new URL("https://letsaimit.com/bengaluru/basketball-coaching/?utm_source=google&utm_medium=cpc&utm_campaign=football-free-trial");
  app.trackPageView("local-basketball");
  const views = app.calls().filter(call => call[0] === "event" && call[1] === "page_view");
  assert.equal(views.length, 2, "route hook and consent initialization do not duplicate views");
  for (const call of views) {
    assert.equal(call[2].campaign_source, "whatsapp");
    assert.equal(call[2].campaign_name, "basketball-free-trial");
    assert.equal(call[2].page_referrer, "https://www.google.com");
    assert.ok(!call[2].page_location.includes("?"));
  }
  app.window.location = new URL("https://letsaimit.com/child/parent@example.com?token=secret");
  app.trackPageView("notfound");
  const final = app.calls().at(-1)[2];
  assert.equal(final.page_location, "https://letsaimit.com/404/");
  assert.equal(final.page_title, "Page not found — LetsAimIt");
  assert.doesNotMatch(JSON.stringify(app.calls()), /parent@example|secret|child-name/);
});

test("runtime pauses the loaded tag on private routes/GPC and resumes consented public pages", async () => {
  const app = await runtime({ choice: "yes" });
  app.startAnalytics();
  for (const privatePath of ["/parent/", "/admin/", "/coach-dashboard/", "/sign-in/"]) {
    app.window.location = new URL(`https://letsaimit.com${privatePath}?token=secret`);
    const count = app.calls().length;
    app.trackPageView("home"); app.trackEvent("lead_saved", { page: "home", kind: "trial" });
    assert.equal(app.window["ga-disable-G-TEST123456"], true);
    assert.equal(app.calls().length, count);
  }
  app.window.location = new URL("https://letsaimit.com/bengaluru/basketball-coaching/");
  app.trackPageView("local-basketball");
  assert.equal(app.window["ga-disable-G-TEST123456"], false);
  assert.equal(app.scripts.length, 1);
  app.navigator.globalPrivacyControl = true;
  const count = app.calls().length;
  app.trackEvent("whatsapp_click");
  assert.equal(app.window["ga-disable-G-TEST123456"], true);
  assert.equal(app.calls().length, count);
  app.navigator.globalPrivacyControl = false;
  app.storage.set("letsaimit-analytics-consent-v1", "no");
  app.trackEvent("whatsapp_click");
  assert.equal(app.calls().length, count);
});

test("decline and GPC withdraw actual consented acquisition storage and suppress later commands", async () => {
  for (const privacy of ["decline", "gpc"]) {
    const app = await runtime({ choice: "yes", href: "https://letsaimit.com/programme/?utm_source=whatsapp&utm_medium=social&utm_campaign=parent-onboarding&email=parent@example.test" });
    app.startAnalytics();
    assert.equal(app.session.size, 1);
    assert.equal(app.readConsentedAcquisition().source, "whatsapp");
    assert.doesNotMatch([...app.session.values()].join(), /parent@|example.test|utm_|email=/);
    const count = app.calls().length;
    if (privacy === "decline") { app.storage.set("letsaimit-analytics-consent-v1", "no"); app.declineAnalytics(); }
    else { app.navigator.globalPrivacyControl = true; app.startAnalytics(); }
    assert.equal(app.session.size, 0, privacy); assert.equal(app.readConsentedAcquisition(), null);
    app.trackPageView("programme"); app.trackEvent("free_trial_click", { context: "fitness-article" });
    assert.equal(app.calls().length, count); assert.equal(app.window["ga-disable-G-TEST123456"], true);
  }
});

test("CTA measurement accepts only bounded placement and form labels", async () => {
  const app = await runtime({ choice: "yes" }); app.startAnalytics();
  for (const context of ["local-hero", "local-footer", "fitness-article"]) {
    app.trackEvent("free_trial_click", { kind: "trial", context });
    const meta = app.calls().at(-1)[2];
    assert.equal(meta.cta_placement, context); assert.equal(meta.form_kind, "trial");
    assert.deepEqual(Object.keys(meta).sort(), ["cta_placement", "form_kind", "page_name"]);
  }
  for (const context of ["parent@example.test", "https://private.test/?child=name", "fitness-article-private", "", null]) {
    app.trackEvent("free_trial_click", { kind: "private-child-name", context });
    assert.deepEqual(Object.keys(app.calls().at(-1)[2]), ["page_name"]);
  }
  assert.doesNotMatch(JSON.stringify(app.calls()), /parent@|private.test|private-child-name|fitness-article-private/);
});

test("guide context follows real analytics permission and withdrawal without adding request metadata to Google", async () => {
  const path = "/blogs/balance-coordination-games-kids/";
  for (const privacy of ["decline", "gpc"]) {
    const app = await runtime({choice:"yes",href:`https://letsaimit.com${path}?utm_source=whatsapp&utm_medium=social&utm_campaign=parent-onboarding&email=parent@example.test#secret`});
    app.startAnalytics();
    assert.equal(app.readConsentedBlogAttribution()?.path,path);
    assert.equal(app.session.size,2);
    assert.doesNotMatch([...app.session.values()].join(),/parent@|example.test|email=|secret|utm_/);
    const data=JSON.stringify(app.calls());
    assert.doesNotMatch(data,/blogAttribution|consentVersion|guardianConsent|acquisitionConsent|parent@|example.test|secret/);
    app.window.location=new URL("https://letsaimit.com/parent/?code=secret");
    const before=app.calls().length;app.startAnalytics();app.trackEvent("lead_saved",{kind:"trial"});
    assert.equal(app.calls().length,before);assert.equal(app.readConsentedBlogAttribution()?.path,path);
    if(privacy==="decline"){app.storage.set("letsaimit-analytics-consent-v1","no");app.declineAnalytics();}
    else{app.navigator.globalPrivacyControl=true;app.startAnalytics();}
    assert.equal(app.session.size,0);assert.equal(app.readConsentedBlogAttribution(),null);
  }
});

test("reallowing after withdrawal resumes the existing tag without a second configuration or duplicate view", async () => {
  const app = await runtime({ choice: "yes" }); app.startAnalytics();
  app.storage.set("letsaimit-analytics-consent-v1", "no"); app.declineAnalytics();
  const before = app.calls().length;
  app.window.location = new URL("https://letsaimit.com/privacy/"); app.trackPageView("privacy");
  assert.equal(app.calls().length, before);
  app.storage.set("letsaimit-analytics-consent-v1", "yes"); app.startAnalytics({ consent: true });
  assert.equal(app.window["ga-disable-G-TEST123456"], false);
  assert.equal(app.scripts.length, 1); assert.equal(app.calls().filter(call => call[0] === "config").length, 1);
  assert.equal(app.calls().filter(call => call[0] === "event" && call[1] === "page_view").length, 2);
  assert.equal(app.calls().at(-1)[2].page_location, "https://letsaimit.com/privacy/");
  const count = app.calls().length; app.startAnalytics({ consent: true });
  assert.equal(app.calls().length, count);
});
