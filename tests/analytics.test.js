import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { PUBLIC_PAGES, PAGE_META } from "../src/lib/seo.js";
import { readRoute } from "../src/lib/routes.js";
import { approvedAttribution, ANALYTICS_CAMPAIGNS } from "../src/lib/analyticsAttribution.js";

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

async function runtime({ href = "https://letsaimit.com/bengaluru/basketball-coaching/", choice = null, gpc = false, referrer = "https://www.google.com/search?q=private" } = {}) {
  const scripts = [];
  const storage = new Map(choice == null ? [] : [["letsaimit-analytics-consent-v1", choice]]);
  const window = { location: new URL(href) };
  const document = { referrer, head: { appendChild: script => scripts.push(script) }, createElement: () => ({}), body: { dataset: { page: readRoute(window.location) } } };
  const navigator = { globalPrivacyControl: gpc };
  const source = (await readFile(new URL("../src/lib/analytics.js", import.meta.url), "utf8"))
    .replace(/^import .*;\n/gm, "")
    .replaceAll("import.meta.env", '({VITE_GA4_ID:"G-TEST123456",VITE_GA4_MANUAL_EVENTS_ONLY_CONFIRMED:"true"})')
    .replace(/export /g, "");
  const api = runInNewContext(`(function(){${source};return {startAnalytics,trackPageView,trackEvent};})()`, {
    PUBLIC_PAGES, PAGE_META, readRoute, approvedAttribution, window, document, navigator,
    localStorage: { getItem: key => storage.get(key) ?? null }, Date,
  });
  return { ...api, window, navigator, scripts, storage, calls: () => (window.dataLayer || []).map(args => Array.from(args)) };
}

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
