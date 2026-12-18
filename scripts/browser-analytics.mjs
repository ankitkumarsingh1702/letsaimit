import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import react from "@vitejs/plugin-react";
import { chromium } from "playwright";
import { PAGE_META } from "../src/lib/seo.js";

// Real App, consent controls, analytics module and CSS; only the backend and
// Google's script are replaced. These cases never open an operator profile or
// send a Google Analytics hit, registration, email or provider request.
const root = fileURLToPath(new URL("../", import.meta.url));
const realSdkPath = process.env.REAL_GA_SDK_FIXTURE;
const realSdk = realSdkPath ? await readFile(realSdkPath, "utf8") : null;
const measurementId = realSdk ? "G-59G8BK3LH9" : "G-TEST123456";
const consentKey = "letsaimit-analytics-consent-v1";
const artifacts = process.env.BROWSER_ARTIFACT_DIR;
const cacheDir = await mkdtemp(join(tmpdir(), "letsaimit-analytics-"));
if (artifacts) await mkdir(artifacts, { recursive: true });

const server = await createServer({
  root, cacheDir, configFile: false, envDir: false, appType: "custom",
  define: {
    "import.meta.env.VITE_GA4_ID": JSON.stringify(measurementId),
    "import.meta.env.VITE_GA4_MANUAL_EVENTS_ONLY_CONFIRMED": JSON.stringify("true"),
  },
  plugins: [{
    name: "analytics-browser-fixture", enforce: "pre",
    resolveId(id) {
      if (id.endsWith("/lib/supabase.js") || id === "./supabase.js") return "\0analytics-null-provider";
    },
    load(id) {
      if (id === "\0analytics-null-provider") return "export const getSupabaseClient=()=>null;";
    },
    configureServer(vite) {
      vite.middlewares.use(async (request, response, next) => {
        const path = new URL(request.url, "http://fixture.invalid").pathname;
        if (path.startsWith("/@") || path.startsWith("/src/") || path.startsWith("/node_modules/") || /\.[a-z0-9]+$/i.test(path)) return next();
        response.setHeader("Content-Type", "text/html");
        response.end(await vite.transformIndexHtml(request.url, '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content=""><title>Analytics browser regression</title></head><body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body></html>'));
      });
    },
  }, react()],
  server: { host: "127.0.0.1", port: 0, hmr: false },
});

const results = [];
let browser;
try {
  await server.listen();
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  const channel = process.env.PLAYWRIGHT_CHANNEL === undefined ? "chrome" : process.env.PLAYWRIGHT_CHANNEL;
  browser = await chromium.launch({ headless: true, ...(channel ? { channel } : {}) });

  async function scenario(name, config, run) {
    if (process.env.ANALYTICS_CASE_FILTER && !name.includes(process.env.ANALYTICS_CASE_FILTER)) return;
    const viewport = config.viewport || { width: 1440, height: 900 };
    const context = await browser.newContext({ viewport, isMobile: viewport.width < 700, hasTouch: viewport.width < 700, reducedMotion: "reduce" });
    const scripts = [], external = [], mutations = [], errors = [], collections = [];
    await context.route("**/*", route => {
      const request = route.request(), url = new URL(request.url());
      if (url.origin === "https://www.googletagmanager.com" && url.pathname === "/gtag/js" && url.searchParams.get("id") === measurementId) {
        scripts.push(url.href);
        return route.fulfill({ contentType: "application/javascript", body: (realSdk || "") + ";window.analyticsFixtureScriptLoaded=true;" });
      }
      if (realSdk && url.origin !== origin && /\/(?:g\/|ccm\/)?collect(?:\?|$)/.test(url.pathname)) {
        const query = url.searchParams, body = request.postData() || "";
        // Retain complete synthetic transport only in memory for assertions.
        // Never print or write SDK-generated client/session identifiers.
        for (const line of body.split("\n")) {
          const fields = new URLSearchParams(query);
          for (const [key, value] of new URLSearchParams(line)) fields.append(key, value);
          collections.push(fields);
        }
        return route.fulfill({ status: 204, headers: { "Access-Control-Allow-Origin": "*" }, body: "" });
      }
      if (url.origin !== origin) { external.push(url.origin + url.pathname); return route.abort(); }
      if (!["GET", "HEAD"].includes(request.method())) { mutations.push(request.method() + " " + url.pathname); return route.abort(); }
      return route.continue();
    });
    await context.addInitScript(({ consent, gpc, referrer, key }) => {
      if (consent) localStorage.setItem(key, consent);
      Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, get: () => gpc === true });
      Object.defineProperty(document, "referrer", { configurable: true, get: () => referrer || "" });
    }, { ...config, key: consentKey });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on("pageerror", error => errors.push(error.message));
    try {
      await run({ page, context, scripts, origin, collections });
      assert.deepEqual(errors, [], name + ": no browser runtime errors");
      assert.deepEqual(mutations, [], name + ": no provider or form mutations");
      assert.equal(external.filter(url => /google-analytics\.com|analytics\.google\.com|supabase/i.test(url)).length, 0, name + ": no real analytics/backend request attempted");
      results.push({ name, passed: true, syntheticGoogleScriptRequests: scripts.length, interceptedCollectionEvents: collections.length, blockedExternalAssets: external.length });
      console.log("PASS analytics: " + name);
    } catch (error) {
      if (artifacts) await page.screenshot({ path: join(artifacts, "analytics-failure.png"), fullPage: true });
      throw error;
    } finally { await context.close(); }
  }

  async function visit(page, path, key) {
    await page.goto(origin + path, { waitUntil: "networkidle" });
    await page.locator(`body[data-page="${key}"]`).waitFor();
  }
  async function navigate(page, path, key) {
    await page.evaluate(path => { history.pushState(null, "", path); window.dispatchEvent(new PopStateEvent("popstate")); }, path);
    await page.locator(`body[data-page="${key}"]`).waitFor();
  }
  const commands = page => page.evaluate(() => Array.from(window.dataLayer || [], item => Array.from(item)));
  const configurations = data => data.filter(item => item[0] === "config").map(item => item[2]);
  const views = data => data.filter(item => item[0] === "event" && item[1] === "page_view").map(item => item[2]);
  async function allow(page) {
    await page.getByRole("button", { name: "Allow analytics", exact: true }).click();
    await page.waitForFunction(() => window.analyticsFixtureScriptLoaded === true);
    const data = await commands(page);
    assert.equal(configurations(data).length, 1, "StrictMode initializes the tag once");
    return data;
  }
  async function assertOff(page, scripts) {
    assert.equal(scripts.length, 0, "Google script is not loaded");
    assert.deepEqual(await commands(page), [], "no commands or acquisition capture before consent");
  }
  function assertCanonical(meta, path) {
    const location = new URL(meta.page_location);
    assert.equal(location.origin, origin);
    assert.equal(location.pathname, path);
    assert.equal(location.search, "");
    assert.equal(location.hash, "");
  }
  function assertNoCampaign(data) {
    for (const value of [...configurations(data), ...views(data)]) {
      assert.equal(Object.keys(value).some(key => key.startsWith("campaign_")), false, "unknown campaign never becomes analytics metadata");
    }
  }

  if (realSdk) {
    for (const [name, query, campaignExpected] of [
      ["approved campaign", "?utm_source=whatsapp&utm_medium=social&utm_campaign=basketball-free-trial&utm_content=discarded-qa&utm_term=discarded-qa&email=parent%40example.test#discarded-qa", true],
      ["PII campaign", "?utm_source=parent%40example.test&utm_medium=social&utm_campaign=discarded-qa&utm_content=discarded-qa&utm_term=discarded-qa&token=discarded-qa", false],
    ]) {
      await scenario("real SDK " + name + " emits one canonical page view", { referrer: "https://www.google.com/search?q=discarded-qa&email=parent%40example.test" }, async ({ page, scripts, collections }) => {
        await visit(page, "/bengaluru/basketball-coaching/" + query, "local-basketball");
        await assertOff(page, scripts);
        await allow(page);
        await page.waitForFunction(() => window.analyticsFixtureScriptLoaded === true);
        await page.waitForTimeout(2000);
        assert.equal(scripts.length, 1, "one local-served SDK instance");
        const pageViews = collections.filter(fields => fields.get("en") === "page_view");
        console.log("INFO real SDK: " + name + ", intercepted page_view count " + pageViews.length);
        assert.equal(pageViews.length, 1, "actual SDK must emit exactly one initial manual page_view");
        for (const fields of collections) {
          const complete = JSON.stringify([...fields]);
          assert.equal(/discarded-qa|parent@|example\.test|utm_content|utm_term|\?email|token=/i.test(complete), false, "complete collect query/body excludes unapproved synthetic details");
          if (fields.has("dl")) assertCanonical({ page_location: fields.get("dl") }, "/bengaluru/basketball-coaching/");
          if (fields.get("dr")) {
            const referrer = new URL(fields.get("dr"));
            assert.equal(referrer.origin, "https://www.google.com");
            assert.equal(referrer.pathname, "/");
            assert.equal(referrer.search, "");
            assert.equal(referrer.hash, "");
          }
        }
        const fields = pageViews[0];
        if (campaignExpected) {
          assert.equal(fields.get("cs"), "whatsapp");
          assert.equal(fields.get("cm"), "social");
          assert.equal(fields.get("cn"), "basketball-free-trial");
        } else {
          for (const key of ["cs", "cm", "cn"]) assert.equal(fields.has(key), false, "unknown source/campaign is discarded by actual SDK transport");
        }
        assert.equal(fields.get("npa"), "1", "ads personalisation remains disabled");
        assert.equal(fields.get("gcs"), "G101", "analytics consent is granted while ad storage remains denied");
      });
    }
  }

  await scenario("no choice keeps analytics off", {}, async ({ page, scripts }) => {
    await visit(page, "/programme/?utm_source=whatsapp&utm_medium=social&utm_campaign=basketball-free-trial", "programme");
    await page.getByRole("button", { name: "Allow analytics", exact: true }).waitFor();
    await assertOff(page, scripts);
    assert.equal(await page.evaluate(key => localStorage.getItem(key), consentKey), null);
  });
  await scenario("decline survives reload without analytics", {}, async ({ page, scripts }) => {
    await visit(page, "/programme/", "programme");
    await page.getByRole("button", { name: "No thanks", exact: true }).click();
    await page.reload({ waitUntil: "networkidle" });
    await page.locator('body[data-page="programme"]').waitFor();
    await assertOff(page, scripts);
    assert.equal(await page.evaluate(key => localStorage.getItem(key), consentKey), "no");
  });
  await scenario("GPC overrides stored consent", { consent: "yes", gpc: true }, async ({ page, scripts }) => {
    await visit(page, "/programme/", "programme");
    await assertOff(page, scripts);
    assert.equal(await page.getByRole("button", { name: "Allow analytics", exact: true }).count(), 0);
  });
  for (const key of ["parent", "coaching", "admin", "signin"]) {
    await scenario("private " + key + " never initializes", { consent: "yes" }, async ({ page, scripts }) => {
      await visit(page, `${PAGE_META[key].path}?email=parent%40example.test&token=private-fixture`, key);
      await assertOff(page, scripts);
    });
  }

  await scenario("approved Google referral survives without search/private details", { referrer: "https://www.google.com/search?q=parent%40example.test#private-fixture" }, async ({ page, scripts }) => {
    await visit(page, "/bengaluru/basketball-coaching/?email=parent%40example.test#private-fixture", "local-basketball");
    await assertOff(page, scripts);
    const data = await allow(page), config = configurations(data)[0], pageViews = views(data);
    assert.equal(new URL(config.page_referrer).origin, "https://www.google.com");
    assert.equal(new URL(config.page_referrer).pathname, "/");
    assert.equal(new URL(config.page_referrer).search, "");
    assert.equal(new URL(config.page_referrer).hash, "");
    assertCanonical(config, "/bengaluru/basketball-coaching/");
    assert.equal(pageViews.length, 1);
    assertCanonical(pageViews[0], "/bengaluru/basketball-coaching/");
    assert.equal(config.allow_google_signals, false);
    assert.equal(config.allow_ad_personalization_signals, false);
    assert.doesNotMatch(JSON.stringify(data), /parent|example\.test|private-fixture|\?email|search\?q=/);
  });

  const campaign = "?utm_source=whatsapp&utm_medium=social&utm_campaign=basketball-free-trial";
  await scenario("approved campaign is constant across public SPA and private transitions", { referrer: "https://www.google.com/search?q=private-fixture" }, async ({ page, scripts }) => {
    await visit(page, "/bengaluru/basketball-coaching/" + campaign, "local-basketball");
    let data = await allow(page), config = configurations(data)[0];
    assert.equal(config.campaign_source, "whatsapp");
    assert.equal(config.campaign_medium, "social");
    assert.equal(config.campaign_name, "basketball-free-trial");
    await navigate(page, "/parent/?email=parent%40example.test&token=private-fixture", "parent");
    assert.equal(await page.evaluate(id => window["ga-disable-" + id], measurementId), true);
    assert.deepEqual(await commands(page), data, "entering private workspace queues no analytics");
    await page.evaluate(() => {
      const button = document.createElement("button"); button.textContent = "Fixture analytics action"; button.dataset.action = "trial"; document.body.append(button);
    });
    await page.getByRole("button", { name: "Fixture analytics action", exact: true }).click();
    assert.deepEqual(await commands(page), data, "private actions cannot create public analytics events");
    await navigate(page, "/programme/?utm_source=parent%40example.test&utm_campaign=private-fixture", "programme");
    data = await commands(page);
    assert.equal(await page.evaluate(id => window["ga-disable-" + id], measurementId), false);
    assert.equal(configurations(data).length, 1, "SPA does not create another configuration/campaign");
    assert.equal(views(data).length, 2);
    assertCanonical(views(data).at(-1), "/programme/");
    assert.equal(scripts.length, 1);
    assert.doesNotMatch(JSON.stringify(data), /parent@|example\.test|private-fixture|token=/);
  });

  for (const [name, query] of [
    ["PII source", "?utm_source=parent%40example.test&utm_medium=social&utm_campaign=basketball-free-trial"],
    ["PII campaign", "?utm_source=whatsapp&utm_medium=social&utm_campaign=parent%40example.test"],
    ["duplicate source", "?utm_source=whatsapp&utm_source=google&utm_medium=social&utm_campaign=basketball-free-trial"],
    ["unknown campaign", "?utm_source=whatsapp&utm_medium=social&utm_campaign=unapproved-fixture"],
  ]) {
    await scenario(name + " is discarded", {}, async ({ page }) => {
      await visit(page, "/programme/" + query, "programme");
      const data = await allow(page);
      assertNoCampaign(data);
      assertCanonical(configurations(data)[0], "/programme/");
      assert.doesNotMatch(JSON.stringify(data), /parent@|example\.test|unapproved-fixture|utm_/);
    });
  }
  await scenario("unknown route reports canonical 404 without raw identity path", {}, async ({ page }) => {
    await visit(page, "/parent@example.test/private-fixture/?token=private-fixture", "notfound");
    const data = await allow(page);
    assertCanonical(configurations(data)[0], "/404/");
    assertCanonical(views(data)[0], "/404/");
    assert.doesNotMatch(JSON.stringify(data), /parent@|example\.test|private-fixture|token=/);
  });
  await scenario("saved consent resumes private to public without auth attribution", { consent: "yes", referrer: "https://accounts.google.com/o/oauth2?token=private-fixture" }, async ({ page, scripts }) => {
    await visit(page, "/parent/" + campaign, "parent");
    await assertOff(page, scripts);
    await navigate(page, "/programme/", "programme");
    await page.waitForFunction(() => window.analyticsFixtureScriptLoaded === true);
    const data = await commands(page);
    assert.equal(configurations(data).length, 1);
    assert.equal(views(data).length, 1);
    assertCanonical(configurations(data)[0], "/programme/");
    assert.equal(configurations(data)[0].page_referrer, "");
    assertNoCampaign(data);
    assert.doesNotMatch(JSON.stringify(data), /accounts\.google|private-fixture|token=/);
  });

  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await scenario("basketball presentation " + viewport.width + "px", { viewport }, async ({ page, scripts }) => {
      await visit(page, "/bengaluru/basketball-coaching/", "local-basketball");
      assert.match(await page.title(), /basketball/i);
      assert.equal(await page.locator("h1").count(), 1);
      assert.match(await page.locator("h1").innerText(), /basketball/i);
      assert.match(await page.locator('meta[name="description"]').getAttribute("content"), /trial/i);
      const geometry = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
      assert.ok(geometry.scrollWidth <= geometry.width + 1, "basketball page has no horizontal overflow");
      await assertOff(page, scripts);
      if (artifacts) await page.screenshot({ path: join(artifacts, `basketball-${viewport.width}.png`), fullPage: true, animations: "disabled" });
    });
  }
  if (artifacts) await writeFile(join(artifacts, "analytics-browser-results.json"), JSON.stringify(results, null, 2));
  console.log(`PASS analytics: ${results.length} mounted cases; no real provider/Google collection`);
} finally {
  await browser?.close();
  await server.close();
  await rm(cacheDir, { recursive: true, force: true });
}
