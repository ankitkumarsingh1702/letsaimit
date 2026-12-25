import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import react from "@vitejs/plugin-react";
import { chromium } from "playwright";
import { PAGE_META } from "../src/lib/seo.js";
import { ACQUISITION_MAX_AGE_MS, ACQUISITION_SESSION_KEY } from "../src/lib/parentAcquisition.js";
import { BLOG_ATTRIBUTION_MAX_AGE_MS, BLOG_ATTRIBUTION_PATHS, BLOG_ATTRIBUTION_SESSION_KEY, BLOG_REFRESHED_ATTRIBUTION_PATHS, BLOG_REFRESHED_ATTRIBUTION_CONSENT_VERSION } from "../src/lib/blogAttribution.js";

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
const pageOrigins = new WeakMap();
let browser;
try {
  await server.listen();
  const localOrigin = `http://127.0.0.1:${server.httpServer.address().port}`;
  // Exercise the production guard without relaxing it: every request on this
  // virtual browser origin is served by local Vite, never the live website.
  const origin = "https://letsaimit.com";
  const channel = process.env.PLAYWRIGHT_CHANNEL === undefined ? "chrome" : process.env.PLAYWRIGHT_CHANNEL;
  browser = await chromium.launch({ headless: true, ...(channel ? { channel } : {}) });

  async function scenario(name, config, run) {
    if (process.env.ANALYTICS_CASE_FILTER && !name.includes(process.env.ANALYTICS_CASE_FILTER)) return;
    const viewport = config.viewport || { width: 1440, height: 900 };
    const virtualOrigin = config.origin || origin;
    const context = await browser.newContext({ viewport, isMobile: viewport.width < 700, hasTouch: viewport.width < 700, reducedMotion: "reduce", serviceWorkers: "block" });
    const scripts = [], external = [], mutations = [], errors = [], collections = [], routeFailures = [];
    const pendingRoutes = new Set();
    let cleanup = false, teardownBlockedRequests = 0;
    await context.route("**/*", route => {
      const pending = (async () => {
      if (cleanup) { teardownBlockedRequests++; return route.abort(); }
      const request = route.request(), url = new URL(request.url());
      if (url.origin === "https://www.googletagmanager.com" && url.pathname === "/gtag/js" && url.searchParams.get("id") === measurementId) {
        scripts.push(url.href);
        return route.fulfill({ contentType: "application/javascript", body: (realSdk || "") + ";window.analyticsFixtureScriptLoaded=true;" });
      }
      if (realSdk && url.origin !== virtualOrigin && /\/(?:g\/|ccm\/)?collect(?:\?|$)/.test(url.pathname)) {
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
      if (url.origin !== virtualOrigin) { external.push(url.origin + url.pathname); return route.abort(); }
      if (!["GET", "HEAD"].includes(request.method())) { mutations.push(request.method() + " " + url.pathname); return route.abort(); }
      const response = await route.fetch({ url: localOrigin + url.pathname + url.search, maxRedirects: 0 });
      return route.fulfill({ response });
      })().catch(error => {
        routeFailures.push(String(error?.message).includes('disposed') ? 'fixture_response_disposed' : 'fixture_route_failed');
      });
      pendingRoutes.add(pending);
      pending.then(() => pendingRoutes.delete(pending));
      return pending;
    });
    await context.addInitScript(({ consent, gpc, referrer, key }) => {
      if (consent) localStorage.setItem(key, consent);
      Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, get: () => gpc === true });
      Object.defineProperty(document, "referrer", { configurable: true, get: () => referrer || "" });
    }, { ...config, key: consentKey });
    const page = await context.newPage();
    pageOrigins.set(page, virtualOrigin);
    page.setDefaultTimeout(10000);
    page.on("pageerror", error => errors.push(error.message));
    let failure = null;
    try {
      await run({ page, context, scripts, origin: virtualOrigin, collections });
      assert.deepEqual(errors, [], name + ": no browser runtime errors");
      assert.deepEqual(mutations, [], name + ": no provider or form mutations");
      assert.equal(external.filter(url => /google-analytics\.com|analytics\.google\.com|supabase/i.test(url)).length, 0, name + ": no real analytics/backend request attempted");
    } catch (error) {
      if (artifacts) await page.screenshot({ path: join(artifacts, "analytics-failure.png"), fullPage: true });
      failure = error;
    } finally {
      // A pending route.fetch response belongs to the context's API request
      // lifetime. Closing that context first disposes the response before its
      // route.fulfill, even after the page assertions have finished. Block new
      // browser requests and drain every existing handler before closing it.
      cleanup = true;
      try {
        await context.setOffline(true);
        let timer;
        try {
          await Promise.race([
            (async () => { while (pendingRoutes.size) await Promise.all([...pendingRoutes]); })(),
            new Promise((_,reject) => { timer=setTimeout(()=>reject(new Error('Fixture route cleanup exceeded five seconds.')),5000); }),
          ]);
        } finally { clearTimeout(timer); }
      } catch (error) { failure ||= error; }
      await context.close();
    }
    assert.deepEqual(routeFailures, [], name + ': fixture route failures are not ignored');
    if (failure) throw failure;
    results.push({ name, passed: true, syntheticGoogleScriptRequests: scripts.length, interceptedCollectionEvents: collections.length, blockedExternalAssets: external.length, teardownBlockedRequests });
    console.log("PASS analytics: " + name);
  }

  async function visit(page, path, key) {
    await page.goto(pageOrigins.get(page) + path, { waitUntil: "networkidle" });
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
  for (const viewport of [{width:390,height:844},{width:1440,height:900}]) await scenario("first guide context needs analytics permission and keeps its original OAuth lifetime " + viewport.width + "px", {viewport}, async ({page,scripts}) => {
    const path=BLOG_ATTRIBUTION_PATHS[0], second=BLOG_ATTRIBUTION_PATHS[1];
    await visit(page,path+"?email=parent%40example.test#private-fixture","blog-balance-coordination-games-kids");
    await assertOff(page,scripts);assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),BLOG_ATTRIBUTION_SESSION_KEY),null);
    await allow(page);
    const initial=JSON.parse(await page.evaluate(key=>sessionStorage.getItem(key),BLOG_ATTRIBUTION_SESSION_KEY));
    assert.deepEqual(initial.attribution,{path,consentVersion:"2026-12-23"});
    assert.equal(initial.expiresAt-initial.createdAt,BLOG_ATTRIBUTION_MAX_AGE_MS);
    assert.doesNotMatch(JSON.stringify(initial),/parent@|example.test|private-fixture|email=|utm_/);
    await navigate(page,second,"blog-running-stopping-games-for-kids");
    assert.deepEqual(JSON.parse(await page.evaluate(key=>sessionStorage.getItem(key),BLOG_ATTRIBUTION_SESSION_KEY)),initial,"another guide cannot replace or renew the first label");
    await visit(page,"/parent/?code=private-fixture&state=private-fixture","parent");
    assert.deepEqual(await commands(page),[],"private OAuth return creates no Google commands");
    assert.deepEqual(JSON.parse(await page.evaluate(key=>sessionStorage.getItem(key),BLOG_ATTRIBUTION_SESSION_KEY)),initial);
    const expired=await page.evaluate(async expiresAt=>(await import('/src/lib/blogAttribution.js')).readConsentedBlogAttribution({now:expiresAt}),initial.expiresAt);
    assert.equal(expired,null);assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),BLOG_ATTRIBUTION_SESSION_KEY),null);
  });
  await scenario("approved QA campaign never captures a guide label", {consent:"yes"}, async ({page}) => {
    await visit(page,BLOG_ATTRIBUTION_PATHS[0]+"?utm_source=letsaimit&utm_medium=referral&utm_campaign=seo-attribution-check","blog-balance-coordination-games-kids");
    await page.waitForFunction(()=>window.analyticsFixtureScriptLoaded===true);
    assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),BLOG_ATTRIBUTION_SESSION_KEY),null);
    await navigate(page,BLOG_ATTRIBUTION_PATHS[1],"blog-running-stopping-games-for-kids");
    assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),BLOG_ATTRIBUTION_SESSION_KEY),null,"retained approved QA campaign remains excluded on clean navigation");
  });
  for(const path of BLOG_REFRESHED_ATTRIBUTION_PATHS) await scenario(`refreshed guide needs analytics permission and respects withdrawal ${path}`,{},async({page,scripts})=>{
    const key='blog-'+path.split('/')[2];
    await visit(page,path+'?email=parent%40example.test#private-fixture',key);
    await assertOff(page,scripts);assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),BLOG_ATTRIBUTION_SESSION_KEY),null);
    await allow(page);
    const initial=JSON.parse(await page.evaluate(key=>sessionStorage.getItem(key),BLOG_ATTRIBUTION_SESSION_KEY));
    assert.deepEqual(initial.attribution,{path,consentVersion:BLOG_REFRESHED_ATTRIBUTION_CONSENT_VERSION});
    assert.equal(initial.expiresAt-initial.createdAt,BLOG_ATTRIBUTION_MAX_AGE_MS);
    assert.doesNotMatch(JSON.stringify(initial),/parent@|example.test|private-fixture|email=|utm_/);
    const data=await commands(page);assert.doesNotMatch(JSON.stringify(data),/blogAttribution|consentVersion|acquisitionConsent|guardianConsent|parent@|example.test|private-fixture/);
    await navigate(page,BLOG_ATTRIBUTION_PATHS[0],'blog-balance-coordination-games-kids');
    assert.deepEqual(JSON.parse(await page.evaluate(key=>sessionStorage.getItem(key),BLOG_ATTRIBUTION_SESSION_KEY)),initial,'legacy navigation does not relabel or renew a new guide');
    await navigate(page,'/privacy/','privacy');
    await page.getByRole('complementary',{name:'Analytics preference',exact:true}).getByRole('button',{name:'No thanks',exact:true}).click();
    assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),BLOG_ATTRIBUTION_SESSION_KEY),null);
  });
  for(const path of BLOG_REFRESHED_ATTRIBUTION_PATHS) await scenario(`refreshed guide GPC suppresses source and analytics ${path}`,{consent:'yes',gpc:true},async({page,scripts})=>{
    await visit(page,path,'blog-'+path.split('/')[2]);
    await assertOff(page,scripts);assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),BLOG_ATTRIBUTION_SESSION_KEY),null);
    await navigate(page,'/programme/','programme');await assertOff(page,scripts);
  });
  await scenario("cross-tab Privacy withdrawal clears guide context without sending request metadata to Google", {consent:"yes"}, async ({page,context,origin}) => {
    await visit(page,BLOG_ATTRIBUTION_PATHS[0],"blog-balance-coordination-games-kids");
    await page.waitForFunction(()=>window.analyticsFixtureScriptLoaded===true);
    const other=await context.newPage();pageOrigins.set(other,origin);
    await visit(other,BLOG_ATTRIBUTION_PATHS[1],"blog-running-stopping-games-for-kids");
    await other.waitForFunction(()=>window.analyticsFixtureScriptLoaded===true);
    assert.ok(await other.evaluate(key=>sessionStorage.getItem(key),BLOG_ATTRIBUTION_SESSION_KEY));
    const before=await commands(other);
    assert.doesNotMatch(JSON.stringify(before),/blogAttribution|consentVersion|acquisitionConsent|guardianConsent/);
    await navigate(page,"/privacy/","privacy");
    await page.getByRole("complementary",{name:"Analytics preference",exact:true}).getByRole("button",{name:"No thanks",exact:true}).click();
    await other.waitForFunction(({key,id})=>sessionStorage.getItem(key)===null&&window["ga-disable-"+id]===true,{key:BLOG_ATTRIBUTION_SESSION_KEY,id:measurementId});
    assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),BLOG_ATTRIBUTION_SESSION_KEY),null);
    assert.deepEqual(await commands(other),before);
    await other.close();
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
  for (const otherOrigin of ["https://uat.letsaimit.com", "https://letsaimit-preview.vercel.app", "http://localhost:4173"]) {
    await scenario("origin guard blocks Google on " + new URL(otherOrigin).hostname, { consent: "yes", origin: otherOrigin }, async ({ page, scripts }) => {
      await visit(page, "/programme/?utm_source=whatsapp&utm_medium=social&utm_campaign=parent-onboarding", "programme");
      await assertOff(page, scripts);
      assert.equal(await page.evaluate(() => typeof window.gtag), "undefined");
      const saved = await page.evaluate(key => sessionStorage.getItem(key), ACQUISITION_SESSION_KEY);
      if (otherOrigin === "https://uat.letsaimit.com") assert.equal(JSON.parse(saved).campaign.source, "whatsapp", "approved staging first-party context is independent of Google collection");
      else assert.equal(saved, null, "preview/local cannot capture production campaign context");
    });
  }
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

  const redditCampaign = "?utm_source=reddit&utm_medium=social&utm_campaign=basketball-free-trial";
  await scenario("Reddit campaign remains private until analytics permission and separate request consent", { referrer: "https://www.reddit.com/r/private-thread/?email=parent%40example.test#private-fixture" }, async ({ page, scripts }) => {
    await visit(page, "/bengaluru/basketball-coaching/" + redditCampaign + "&email=parent%40example.test", "local-basketball");
    await assertOff(page, scripts);
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), ACQUISITION_SESSION_KEY), null);
    const data = await allow(page), config = configurations(data)[0];
    assert.equal(config.page_referrer, "https://www.reddit.com");
    assert.equal(config.campaign_source, "reddit"); assert.equal(config.campaign_medium, "social");
    assert.equal(config.campaign_name, "basketball-free-trial"); assertCanonical(config, "/bengaluru/basketball-coaching/");
    const saved = JSON.parse(await page.evaluate(key => sessionStorage.getItem(key), ACQUISITION_SESSION_KEY));
    assert.deepEqual(saved.campaign, { source: "reddit", medium: "social", campaign: "basketball-free-trial", consentVersion: "2026-12-20" });
    assert.equal(saved.expiresAt - saved.createdAt, ACQUISITION_MAX_AGE_MS);
    assert.doesNotMatch(JSON.stringify([data, saved]), /parent@|example\.test|private-thread|private-fixture|utm_|email=/);
    await page.locator(".local-hero").getByRole("button", { name: "Request a free basketball trial", exact: true }).click();
    const dialog = page.getByRole("dialog"); await dialog.waitFor();
    const optional = dialog.getByRole("checkbox", { name: /^Optional: save this campaign or guide source privately/ });
    assert.equal(await optional.isChecked(), false, "analytics permission never grants source-with-request consent");
    await dialog.getByRole("button", { name: "Close enquiry panel", exact: true }).click();
    await navigate(page, "/privacy/", "privacy");
    const before = await commands(page);
    await page.getByRole("complementary", { name: "Analytics preference", exact: true }).getByRole("button", { name: "No thanks", exact: true }).click();
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), ACQUISITION_SESSION_KEY), null);
    assert.deepEqual(await commands(page), before);
  });
  await scenario("Reddit natural referral never invents campaign consent", { referrer: "https://reddit.com/r/private-thread/?child=private-fixture" }, async ({ page }) => {
    await visit(page, "/bengaluru/basketball-coaching/", "local-basketball");
    const data = await allow(page);
    assert.equal(configurations(data)[0].page_referrer, "https://www.reddit.com");
    assertNoCampaign(data);
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), ACQUISITION_SESSION_KEY), null);
    assert.doesNotMatch(JSON.stringify(data), /private-thread|private-fixture|child=/);
  });
  for (const [name, config] of [["declined", { consent: "no" }], ["GPC", { consent: "yes", gpc: true }],
    ["UAT", { consent: "yes", origin: "https://uat.letsaimit.com" }]]) {
    await scenario("Reddit " + name + " respects existing Google and storage boundaries", config, async ({ page, scripts }) => {
      await visit(page, "/bengaluru/basketball-coaching/" + redditCampaign, "local-basketball");
      await assertOff(page, scripts);
      const saved = await page.evaluate(key => sessionStorage.getItem(key), ACQUISITION_SESSION_KEY);
      if (name === "UAT") assert.equal(JSON.parse(saved).campaign.source, "reddit", "first-party UAT capture is separate from disabled Google collection");
      else assert.equal(saved, null);
    });
  }
  await scenario("Reddit QA campaign remains excluded from saved guide attribution", {}, async ({ page }) => {
    await visit(page, BLOG_ATTRIBUTION_PATHS[0] + "?utm_source=reddit&utm_medium=social&utm_campaign=seo-attribution-check", "blog-balance-coordination-games-kids");
    const data = await allow(page);
    assert.equal(configurations(data)[0].campaign_source, "reddit");
    assert.equal(configurations(data)[0].campaign_name, "seo-attribution-check");
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), BLOG_ATTRIBUTION_SESSION_KEY), null);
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

  await scenario("consented campaign survives a simulated OAuth return without extending its lifetime", { consent: "yes", referrer: "https://accounts.google.com/o/oauth2?code=private-fixture" }, async ({ page, scripts }) => {
    await visit(page, "/bengaluru/basketball-coaching/" + campaign + "&email=parent%40example.test", "local-basketball");
    await page.waitForFunction(() => window.analyticsFixtureScriptLoaded === true);
    const initial = JSON.parse(await page.evaluate(key => sessionStorage.getItem(key), ACQUISITION_SESSION_KEY));
    assert.equal(initial.expiresAt - initial.createdAt, ACQUISITION_MAX_AGE_MS);
    assert.deepEqual(Object.keys(initial.campaign).sort(), ["campaign", "consentVersion", "medium", "source"]);
    assert.equal(initial.campaign.source, "whatsapp");
    assert.doesNotMatch(JSON.stringify(initial), /parent@|example.test|utm_|email=|code=/);

    await visit(page, "/parent/?code=private-fixture&state=private-fixture", "parent");
    assert.equal(scripts.length, 1, "private return does not load another Google script");
    assert.deepEqual(await commands(page), []);
    await visit(page, "/programme/", "programme");
    await page.waitForFunction(() => window.analyticsFixtureScriptLoaded === true);
    let data = await commands(page);
    assert.equal(configurations(data)[0].campaign_source, "whatsapp");
    assert.equal(configurations(data)[0].campaign_name, "basketball-free-trial");
    assert.equal(configurations(data)[0].page_referrer, "");
    assertCanonical(configurations(data)[0], "/programme/");
    const carried = JSON.parse(await page.evaluate(key => sessionStorage.getItem(key), ACQUISITION_SESSION_KEY));
    assert.equal(carried.createdAt, initial.createdAt); assert.equal(carried.expiresAt, initial.expiresAt, "clean navigation and reads never renew the30-minute grant");
    const expired = await page.evaluate(async expiresAt => {
      const acquisition = await import('/src/lib/parentAcquisition.js');
      return acquisition.readConsentedAcquisition({ now: expiresAt });
    }, initial.expiresAt);
    assert.equal(expired, null);
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), ACQUISITION_SESSION_KEY), null);
    await visit(page, "/bengaluru/basketball-coaching/", "local-basketball");
    await page.waitForFunction(() => window.analyticsFixtureScriptLoaded === true);
    data = await commands(page); assertNoCampaign(data);
    assert.doesNotMatch(JSON.stringify(data), /parent@|example.test|accounts\.google|private-fixture|code=|state=/);
  });

  await scenario("Privacy controls withdraw and reallow without another Google script", { consent: "yes" }, async ({ page, scripts }) => {
    await visit(page, "/programme/" + campaign, "programme");
    await page.waitForFunction(() => window.analyticsFixtureScriptLoaded === true);
    assert.ok(await page.evaluate(key => sessionStorage.getItem(key), ACQUISITION_SESSION_KEY));
    await navigate(page, "/privacy/", "privacy");
    const preference = page.getByRole("complementary", { name: "Analytics preference", exact: true });
    await preference.getByRole("status").filter({ hasText: "Analytics preference: allowed" }).waitFor();
    const before = await commands(page);
    await preference.getByRole("button", { name: "No thanks", exact: true }).click();
    await preference.getByRole("status").filter({ hasText: "Analytics preference: declined" }).waitFor();
    assert.equal(await page.evaluate(key => localStorage.getItem(key), consentKey), "no");
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), ACQUISITION_SESSION_KEY), null);
    assert.equal(await page.evaluate(id => window["ga-disable-" + id], measurementId), true);
    assert.deepEqual(await commands(page), before);
    await navigate(page, "/programme/", "programme");
    assert.deepEqual(await commands(page), before, "returning to a public page cannot resume a withdrawn choice");
    await navigate(page, "/privacy/", "privacy");
    await preference.getByRole("status").filter({ hasText: "Analytics preference: declined" }).waitFor();
    await preference.getByRole("button", { name: "Allow analytics", exact: true }).click();
    await preference.getByRole("status").filter({ hasText: "Analytics preference: allowed" }).waitFor();
    const resumed = await commands(page);
    assert.equal(await page.evaluate(key => localStorage.getItem(key), consentKey), "yes");
    assert.equal(await page.evaluate(id => window["ga-disable-" + id], measurementId), false);
    assert.equal(scripts.length, 1); assert.equal(configurations(resumed).length, 1);
    assert.equal(views(resumed).length, views(before).length + 1, "reallow resumes one canonical view on the current page");
    assertCanonical(views(resumed).at(-1), "/privacy/");
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), ACQUISITION_SESSION_KEY), null, "a clean privacy page does not recreate a withdrawn campaign");
    await preference.getByRole("button", { name: "Allow analytics", exact: true }).click();
    assert.deepEqual(await commands(page), resumed, "repeated approval is idempotent");
  });

  await scenario("cross-tab Privacy withdrawal immediately stops the other loaded tag", { consent: "yes" }, async ({ page, context, scripts, origin }) => {
    await visit(page, "/programme/" + campaign, "programme");
    await page.waitForFunction(() => window.analyticsFixtureScriptLoaded === true);
    const other = await context.newPage(), otherErrors = [];
    pageOrigins.set(other, origin); other.on("pageerror", error => otherErrors.push(error.message));
    await visit(other, "/bengaluru/basketball-coaching/?utm_source=instagram&utm_medium=social&utm_campaign=basketball-free-trial", "local-basketball");
    await other.waitForFunction(() => window.analyticsFixtureScriptLoaded === true);
    assert.equal(scripts.length, 2, "each tab has its own already-loaded local tag");
    const firstSession = JSON.parse(await page.evaluate(key => sessionStorage.getItem(key), ACQUISITION_SESSION_KEY));
    const otherSession = JSON.parse(await other.evaluate(key => sessionStorage.getItem(key), ACQUISITION_SESSION_KEY));
    assert.equal(firstSession.campaign.source, "whatsapp"); assert.equal(otherSession.campaign.source, "instagram");
    assert.equal(await other.evaluate(id => window["ga-disable-" + id], measurementId), false);
    const otherBefore = await commands(other);

    await navigate(page, "/privacy/", "privacy");
    const preference = page.getByRole("complementary", { name: "Analytics preference", exact: true });
    await preference.getByRole("status").filter({ hasText: "Analytics preference: allowed" }).waitFor();
    await preference.getByRole("button", { name: "No thanks", exact: true }).click();
    await other.waitForFunction(({ id, key }) => window["ga-disable-" + id] === true && sessionStorage.getItem(key) === null,
      { id: measurementId, key: ACQUISITION_SESSION_KEY });
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), ACQUISITION_SESSION_KEY), null);
    assert.equal(await other.evaluate(key => localStorage.getItem(key), consentKey), "no");
    assert.deepEqual(await commands(other), otherBefore, "the storage event alone pauses the second tag without emitting a hit");
    await other.locator(".local-hero").getByRole("button", { name: "Request a free basketball trial", exact: true }).click();
    await other.getByRole("dialog").waitFor();
    assert.deepEqual(await commands(other), otherBefore, "later second-tab interactions cannot resume analytics");
    assert.equal(scripts.length, 2); assert.deepEqual(otherErrors, []);
  });

  for (const [placement, path, key, selector] of [
    ["local-hero", "/bengaluru/basketball-coaching/", "local-basketball", ".local-hero"],
    ["local-footer", "/bengaluru/basketball-coaching/", "local-basketball", ".local-next"],
    ["fitness-article", "/blogs/kids-fitness-programmes-bangalore/", "blog-kids-fitness-programmes-bangalore", '[aria-labelledby="article-coaching-title"]'],
  ]) {
    await scenario("real basketball trial CTA retains safe placement " + placement, {}, async ({ page }) => {
      await visit(page, path, key); await allow(page);
      await page.locator(selector).getByRole("button", { name: "Request a free basketball trial", exact: true }).click();
      const dialog = page.getByRole("dialog"); await dialog.waitFor();
      assert.equal(await dialog.getByLabel("Sport", { exact: true }).inputValue(), "Basketball");
      const clicks = (await commands(page)).filter(item => item[0] === "event" && item[1] === "free_trial_click");
      assert.equal(clicks.length, 1); assert.equal(clicks[0][2].cta_placement, placement);
      assert.deepEqual(Object.keys(clicks[0][2]).sort(), ["cta_placement", "page_name"]);
      assert.equal((await commands(page)).some(item => item[0] === "event" && item[1] === "lead_saved"), false, "opening a trial is not a submitted enquiry");
    });
  }

  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await scenario("basketball presentation " + viewport.width + "px", { viewport }, async ({ page, scripts }) => {
      await visit(page, "/bengaluru/basketball-coaching/", "local-basketball");
      assert.match(await page.title(), /basketball/i);
      assert.equal(await page.locator("h1").count(), 1);
      assert.match(await page.locator("h1").innerText(), /basketball/i);
      assert.match(await page.locator('meta[name="description"]').getAttribute("content"), /trial/i);
      const heroCall = page.locator(".local-hero").getByRole("link", { name: "Call about basketball coaching", exact: true });
      await heroCall.waitFor({ state: "visible" });
      assert.equal(await heroCall.getAttribute("href"), "tel:+918868886074", "the hero retains the supplied official number without dialing it");
      const callBounds = await heroCall.boundingBox();
      assert.ok(callBounds && callBounds.y >= 0 && callBounds.y + callBounds.height <= viewport.height, "the call action appears in the first viewport before the scroll-triggered dock");
      const geometry = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
      assert.ok(geometry.scrollWidth <= geometry.width + 1, "basketball page has no horizontal overflow");
      await assertOff(page, scripts);
      if (artifacts) await page.screenshot({ path: join(artifacts, `basketball-${viewport.width}.png`), fullPage: true, animations: "disabled" });
    });
    await scenario("fitness trial presentation " + viewport.width + "px", { viewport }, async ({ page, scripts }) => {
      await visit(page, "/blogs/kids-fitness-programmes-bangalore/", "blog-kids-fitness-programmes-bangalore");
      const card = page.getByRole("complementary").filter({ has: page.locator("#article-coaching-title") });
      await card.getByRole("heading", { name: "Could basketball suit your child?", exact: true }).waitFor();
      assert.equal(await card.getByRole("link", { name: /^Explore basketball classes/ }).getAttribute("href"), "/bengaluru/basketball-coaching/");
      assert.equal(await card.getByRole("link", { name: "Call about a first session", exact: true }).getAttribute("href"), "tel:+918868886074");
      assert.equal(await card.getByRole("button", { name: "Request a free basketball trial", exact: true }).count(), 1);
      const geometry = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
      assert.ok(geometry.scrollWidth <= geometry.width + 1, "fitness contextual trial has no horizontal overflow");
      await assertOff(page, scripts);
      if (artifacts) await page.screenshot({ path: join(artifacts, `fitness-trial-${viewport.width}.png`), fullPage: true, animations: "disabled" });
    });
  }
  if (artifacts) await writeFile(join(artifacts, "analytics-browser-results.json"), JSON.stringify(results, null, 2));
  console.log(`PASS analytics: ${results.length} mounted cases; no real provider/Google collection`);
} finally {
  await browser?.close();
  await server.close();
  await rm(cacheDir, { recursive: true, force: true });
}
