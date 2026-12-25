import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import react from "@vitejs/plugin-react";
import { chromium } from "playwright";
import { BLOG_ATTRIBUTION_PATHS, BLOG_REFRESHED_ATTRIBUTION_PATHS, BLOG_REFRESHED_ATTRIBUTION_CONSENT_VERSION } from "../src/lib/blogAttribution.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const cacheDir = await mkdtemp(join(tmpdir(),"letsaimit-registration-"));
const main = String.raw`
import React from "react";
import { createRoot } from "react-dom/client";
import App from "/src/App.jsx";
import { createRegistrationDraft, storeRegistrationDraft, storeTrialSubmissionIntent } from "/src/features/registration/registrationDraft.js";
import { ACQUISITION_SESSION_KEY, rememberConsentedAcquisition, withdrawAcquisitionConsent } from "/src/lib/parentAcquisition.js";
import { BLOG_ATTRIBUTION_SESSION_KEY, rememberConsentedBlogAttribution, withdrawBlogAttributionConsent } from "/src/lib/blogAttribution.js";
import "/src/styles/site.css";
import "/src/styles/responsive-footer.css";
import "/src/features/schools/schools.css";
import "/src/features/events/events.css";
import "/src/styles/navigation.css";
import "/src/styles/social-dock.css";
import "/src/features/stories/parent-stories.css";
import "/src/features/stories/coach-story.css";
import "/src/styles/site-updates.css";
import "/src/styles/type-scale.css";
import "/src/styles/home-typography.css";
import "/src/styles/registration-typography.css";
const config = window.registrationFixtureConfig;
const identity = id => id ? {id, email: id + "@example.test", app_metadata: {provider: "google"}} : null;
const values = {...createRegistrationDraft(), parentName:"Fixture parent", email:"parent@example.test", phone:"9876543210", age:"9", community:"Nambiar Ellegenza", sport:"Basketball", consent:true};
if (!sessionStorage.getItem("fixture.initialized")) {
  sessionStorage.setItem("fixture.initialized", "true");
  sessionStorage.setItem("fixture.user", config.signedIn ? "parent-a" : "");
  if (config.acquisition) {
    localStorage.setItem("letsaimit-analytics-consent-v1","yes");
    rememberConsentedAcquisition({href:"https://letsaimit.com/bengaluru/basketball-coaching/?utm_source=whatsapp&utm_medium=social&utm_campaign=basketball-free-trial",consent:true});
  }
  if (config.blog || config.blogPath) {
    localStorage.setItem("letsaimit-analytics-consent-v1","yes");
    rememberConsentedBlogAttribution({href:"https://letsaimit.com"+(config.blogPath || "/blogs/balance-coordination-games-kids/"),consent:true});
  }
  if (config.draftSourceConsent) values.acquisitionConsent=true;
  if (config.draftSport) values.sport=config.draftSport;
  if (config.draft || config.intent) storeRegistrationDraft("trial", values);
  if (config.intent) storeTrialSubmissionIntent(values,"6af6ab40-f11e-4825-b3fd-99304de950ed");
}
const listeners = new Set();
const callback = new URL(location.href).searchParams.has("code");
if (callback && config.expireAcquisitionOnCallback) {
  const entry=JSON.parse(sessionStorage.getItem(ACQUISITION_SESSION_KEY)||"null");
  if(entry){entry.createdAt=Date.now()-30*60*1000-1000;entry.expiresAt=entry.createdAt+30*60*1000;sessionStorage.setItem(ACQUISITION_SESSION_KEY,JSON.stringify(entry));}
}
if (callback && config.withdrawAcquisitionOnCallback) {
  localStorage.setItem("letsaimit-analytics-consent-v1","no");withdrawAcquisitionConsent();
}
if (callback && config.expireBlogOnCallback) {
  const entry=JSON.parse(sessionStorage.getItem(BLOG_ATTRIBUTION_SESSION_KEY)||"null");
  if(entry){entry.createdAt=Date.now()-30*60*1000-1000;entry.expiresAt=entry.createdAt+30*60*1000;sessionStorage.setItem(BLOG_ATTRIBUTION_SESSION_KEY,JSON.stringify(entry));}
}
if (callback && config.withdrawBlogOnCallback) {
  localStorage.setItem("letsaimit-analytics-consent-v1","no");withdrawBlogAttributionConsent();
}
let releaseIdentity;
const identityReady = callback ? new Promise(resolve => {releaseIdentity=resolve;}) : Promise.resolve();
let eventScheduled = false;
const emit = event => { const user=identity(sessionStorage.getItem("fixture.user")); for (const listener of [...listeners]) listener(event,user ? {user} : null); };
window.registrationFixture = {
  saveMode: config.saveMode || "success", ids:JSON.parse(sessionStorage.getItem("fixture.ids") || "[]"),payloads:[],
  user: () => sessionStorage.getItem("fixture.user"),
  count: () => Number(sessionStorage.getItem("fixture.saveCount") || 0),
  switchUser(id) { sessionStorage.setItem("fixture.user",id); emit("SIGNED_IN"); },
};
const fixture = window.registrationFixture;
window.registrationFixtureClient = {
  auth: {
    async getUser() { await identityReady; return {data:{user:identity(fixture.user())}}; },
    onAuthStateChange(listener) {
      listeners.add(listener);
      if (!eventScheduled) { eventScheduled=true; setTimeout(()=>{emit(callback && config.callbackEvent !== false ? "SIGNED_IN" : "INITIAL_SESSION");releaseIdentity?.();},0); }
      return {data:{subscription:{unsubscribe:()=>listeners.delete(listener)}}};
    },
    async signInWithOAuth(options) { sessionStorage.setItem("fixture.user","parent-a"); location.assign(options.options.redirectTo+"?code=fixture-success"); return {data:{},error:null}; },
    async signOut() { sessionStorage.setItem("fixture.user","");emit("SIGNED_OUT");return {error:null}; },
  },
  rpc(name,args) {
    if (name === "is_admin" && config.adminAccessFailure) return Promise.reject(new Error("fixture_admin_access_unavailable"));
    if (name === "is_admin" || name === "has_coaching_assignments") return Promise.resolve({data:false});
    if (name === "get_billing_terms") return Promise.resolve({data:{enabled:true,pricing_model:"custom_quote",default_amount_paise:600000,due_day:5,late_fees_enabled:false,version:"billing-2026-12-11-"+"a".repeat(64)}});
    if (name === "submit_registration") {
      fixture.payloads.push(structuredClone(args.payload));
      const actor=fixture.user(); const id=args.payload.metadata.submissionId;
      fixture.ids.push(id);
      sessionStorage.setItem("fixture.ids",JSON.stringify(fixture.ids));
      sessionStorage.setItem("fixture.saveCount",String(fixture.count()+1));
      const complete=()=>{
        if (fixture.saveMode === "failure") return {data:null,error:{code:"network_error"}};
        const existing=JSON.parse(sessionStorage.getItem("fixture.rows")||"[]");
        const duplicate=existing.some(row=>row.submission_id===id && row.owner===actor);
        const savedAt="2026-12-11T12:00:00.000Z";
        if (!duplicate) existing.push({id:"fixture-request",owner:actor,submission_id:id,created:savedAt,review_decision:"pending",metadata:args.payload.metadata});
        sessionStorage.setItem("fixture.rows",JSON.stringify(existing));
        if (fixture.saveMode === "lost_ack" && fixture.count() === 1) throw new TypeError("fixture_ack_lost_after_commit");
        return {data:{ok:true,id:"fixture-request",submissionId:id,savedAt,duplicate}};
      };
      return {abortSignal:signal=>fixture.saveMode === "hold" ? new Promise((resolve,reject)=>{fixture.releaseSave=()=>resolve(complete());signal.addEventListener("abort",()=>reject(new DOMException("Aborted","AbortError")),{once:true});}) : Promise.resolve(complete())};
    }
    if (name === "list_my_parent_profiles") return Promise.resolve({data:{families:[]}});
    if (name === "list_my_registrations") return Promise.resolve({data:JSON.parse(sessionStorage.getItem("fixture.rows")||"[]").filter(row=>row.owner===fixture.user())});
    return Promise.resolve({data:[]});
  },
};
createRoot(document.getElementById("root")).render(React.createElement(React.StrictMode,null,React.createElement(App)));
`;

const fixturePlugin = {
  name: "registration-browser-fixture", enforce: "pre",
  resolveId(id) {
    if (id.endsWith("/lib/supabase.js") || id === "./supabase.js") return "\0registration-fixture-supabase";
    if (id.endsWith("/lib/analytics.js") || id === "./analytics.js") return "\0registration-fixture-analytics";
    if (id.endsWith("/lib/parentAcquisition.js") || id === "./parentAcquisition.js") return "\0registration-fixture-acquisition";
    if (id.endsWith("/lib/blogAttribution.js") || id === "./blogAttribution.js") return "\0registration-fixture-blog";
    if (id === "/registration-fixture.mjs") return id;
  },
  load(id) {
    if (id === "\0registration-fixture-supabase") return "export const getSupabaseClient=()=>window.registrationFixtureClient;";
    if (id === "\0registration-fixture-acquisition") return `
      export * from '/src/lib/parentAcquisition.js?registration-fixture-source';
      import {readConsentedAcquisition as read,acquisitionForSubmission as submit,acquisitionOriginAllowed as allowed} from '/src/lib/parentAcquisition.js?registration-fixture-source';
      // Run the real privacy/TTL/allowlist helper against an approved-origin fixture.
      // Only the origin boundary is adapted for localhost; all network is blocked.
      export const readConsentedAcquisition=options=>read({...options,origin:'https://letsaimit.com'});
      export const acquisitionForSubmission=(candidate,consent,options)=>submit(candidate,consent,{...options,origin:'https://letsaimit.com'});
      export const acquisitionOriginAllowed=origin=>origin===window.location.origin ? Boolean(window.registrationFixtureConfig.analyticsConfigured||window.registrationFixtureConfig.acquisition||window.registrationFixtureConfig.blog||window.registrationFixtureConfig.blogPath) : allowed(origin);`;
    if (id === "\0registration-fixture-blog") return `
      export * from '/src/lib/blogAttribution.js?registration-fixture-source';
      import {readConsentedBlogAttribution as read,blogAttributionForSubmission as submit} from '/src/lib/blogAttribution.js?registration-fixture-source';
      export const readConsentedBlogAttribution=options=>read({...options,origin:'https://letsaimit.com'});
      export const blogAttributionForSubmission=(candidate,consent,options)=>submit(candidate,consent,{...options,origin:'https://letsaimit.com'});`;
    if (id === "\0registration-fixture-analytics") return `export const analyticsConfigured=window.registrationFixtureConfig.analyticsConfigured === true;
      export const startAnalytics=()=>{ window.registrationFixture.analyticsStarts=(window.registrationFixture.analyticsStarts || 0)+1; };
      export const declineAnalytics=()=>{};
      export const installClickAnalytics=()=>()=>{}; export const trackPageView=()=>{};
      export function trackEvent(name) { if (name === 'lead_saved') { window.registrationFixture.analyticsSavedCalls = (window.registrationFixture.analyticsSavedCalls || 0) + 1; if (window.registrationFixtureConfig.analyticsThrow) throw new Error('synthetic analytics failure'); } }`;
    if (id === "/registration-fixture.mjs") return main;
  },
  configureServer(server) {
    server.middlewares.use((request,response,next) => {
      if (!["/programme/","/societies/","/register/","/parent/","/admin/","/bengaluru/basketball-coaching/",...BLOG_ATTRIBUTION_PATHS].includes(new URL(request.url,"http://fixture.invalid").pathname)) return next();
      response.setHeader("Content-Type","text/html");
      response.end('<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Registration browser regression</title></head><body><div id="root"></div><script type="module" src="/registration-fixture.mjs"></script></body></html>');
    });
  },
};

const server = await createServer({configFile:false,root,cacheDir,plugins:[fixturePlugin,react()],server:{host:"127.0.0.1",port:0,hmr:false},appType:"custom"});
let browser;
try {
  await server.listen();
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  const channel = process.env.PLAYWRIGHT_CHANNEL === undefined ? "chrome" : process.env.PLAYWRIGHT_CHANNEL;
  browser = await chromium.launch({headless:true,...(channel ? {channel} : {})});
  const artifactDirectory = process.env.BROWSER_ARTIFACT_DIR;
  if (artifactDirectory) await mkdir(artifactDirectory,{recursive:true});
  async function scenario(name,config,run) {
    if (process.env.REGISTRATION_CASE_FILTER && !name.includes(process.env.REGISTRATION_CASE_FILTER)) return;
    const context = await browser.newContext({viewport:config.viewport || {width:1440,height:900},isMobile:config.mobile === true,hasTouch:config.mobile === true});
    const page = await context.newPage(); const errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await page.route("**/*",route=>new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await page.addInitScript(value=>{window.registrationFixtureConfig=value;},config);
    try { await run(page,origin); assert.deepEqual(errors,[],name+" has no browser runtime errors"); console.log("PASS registration: "+name); }
    catch(error) { if(errors.length) console.error("Fixture browser errors: "+JSON.stringify(errors)); throw error; }
    finally { await context.close(); }
  }
  async function assertContactHeadingClear(page) {
    const dialog=page.locator("#contact-dialog[open]");
    await dialog.evaluate(async element=>{
      await document.fonts.ready;
      await Promise.all(element.getAnimations({subtree:true}).map(animation=>animation.finished));
      element.scrollTop=0;
    });
    const geometry=await dialog.evaluate(element=>{
      const close=element.querySelector(".fm-close").getBoundingClientRect();
      const rect=value=>({left:value.left,right:value.right,top:value.top,bottom:value.bottom});
      const text=[];
      for (const heading of element.querySelectorAll(".fm-title,.fm-aside-label")) {
        const nodes=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);
        for(let node=nodes.nextNode();node;node=nodes.nextNode()) {
          if(!node.textContent.trim())continue;
          const range=document.createRange();range.selectNodeContents(node);
          text.push(...[...range.getClientRects()].filter(value=>value.width&&value.height).map(rect));
        }
      }
      return {mode:element.dataset.mode,close:rect(close),text,overlap:text.some(value=>value.left<close.right&&value.right>close.left&&value.top<close.bottom&&value.bottom>close.top)};
    });
    if (artifactDirectory) {
      const name=`${geometry.mode}-header-${page.viewportSize().width}`;
      await writeFile(join(artifactDirectory,name+".json"),JSON.stringify(geometry,null,2));
      await page.screenshot({path:join(artifactDirectory,name+".png"),animations:"disabled"});
    }
    assert.equal(geometry.overlap,false,"contact heading text clears the close button: "+JSON.stringify(geometry));
  }
  async function beginTrial(page,origin,signedIn=false,{acquisitionConsent=false}={}) {
    await page.goto(origin+"/programme/");
    await page.getByRole("button",{name:"Try a free session",exact:true}).first().click();
    await page.locator("#fm-trial-parentName").fill("Fixture parent");
    await page.locator("#fm-trial-email").fill("parent@example.test");
    await page.locator("#fm-trial-phone").fill("9876543210");
    await page.locator("#fm-trial-age").selectOption("9");
    await page.locator("#fm-trial-community").selectOption("Nambiar Ellegenza");
    await page.locator("#fm-trial-sport").selectOption("Basketball");
    await page.locator("#fm-trial-consent").check();
    if (acquisitionConsent) await page.locator("#fm-trial-acquisitionConsent").check();
    if (artifactDirectory) await page.screenshot({path:join(artifactDirectory,`trial-before-google-${page.viewportSize().width}.png`),animations:"disabled"});
    await page.getByRole("button",{name:signedIn ? "Send trial request" : "Continue with Google and send",exact:true}).click();
  }
  async function beginEnrolment(page,origin,signedIn=false) {
    await page.goto(origin+"/register/");
    await page.locator("#fm-enroll-childName").fill("Fixture child");
    await page.locator("#fm-enroll-age").selectOption("9");
    await page.locator("#fm-enroll-sport").selectOption("Basketball");
    await page.locator("#fm-enroll-community").selectOption("Nambiar Ellegenza");
    await page.locator("#fm-enroll-address").fill("Fixture address");
    await page.locator("#fm-enroll-parentName").fill("Fixture parent");
    await page.locator("#fm-enroll-email").fill("parent@example.test");
    await page.locator("#fm-enroll-phone").fill("9876543210");
    await page.getByRole("button",{name:signedIn ? "Review registration" : "Continue with Google",exact:true}).click();
    await page.getByRole("heading",{name:"Review registration",exact:true}).waitFor();
    await page.locator("#fm-enroll-billingConsent").waitFor();
  }
  async function consentToEnrolment(page) {
    await page.locator("#fm-enroll-consent").check();
    await page.locator("#fm-enroll-terms").check();
    await page.locator("#fm-enroll-billingConsent").check();
  }
  async function savedAndClosed(page) {
    await page.waitForFunction(()=>window.registrationFixture?.count()===1 && document.querySelector("#contact-dialog") && !document.querySelector("#contact-dialog").open && Boolean(document.querySelector(".registration-notice")));
    assert.equal(await page.locator("#fm-trial-parentName").inputValue(),"");
    assert.equal(await page.locator("#fm-trial-consent").isChecked(),false);
    assert.equal(await page.evaluate(()=>sessionStorage.getItem("letsaimit.parent.trial-intent.v1")),null);
    assert.equal(await page.evaluate(()=>sessionStorage.getItem("letsaimit.parent.draft.trial.v1")),null);
    assert.equal(new URL(page.url()).search,"");
  }
  async function preferredText(page, scale) {
    await page.evaluate(async scale => {
      document.documentElement.style.fontSize = `${scale * 100}%`;
      await document.fonts.ready;
      await Promise.all(document.getAnimations().filter(animation => Number.isFinite(animation.effect?.getComputedTiming().endTime)).map(animation => animation.finished.catch(() => {})));
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }, scale);
  }
  async function assertReadingTypography(page, scale, stage, modal = false) {
    const geometry = await page.locator(modal ? '#contact-dialog[open]' : '.registration-page').evaluate((container, { scale, stage, modal }) => {
      const box = element => { const r = element.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; };
      const visible = element => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden';
      const style = element => { const s = getComputedStyle(element); return { size: parseFloat(s.fontSize), line: parseFloat(s.lineHeight), weight: s.fontWeight, font: s.fontFamily }; };
      const roles = {
        reading: '.fm-consent, .fm-handoff-note, .fm-save-error, .fm-error:not(:empty), .registration-billing p, .registration-billing .fm-consent > span',
        labels: '.fm-field > label',
        inputs: '.fm-field input:not([type="checkbox"]), .fm-field select, .fm-field textarea',
        headings: '.registration-detail-groups h2, .registration-review-summary h2, .fm-main-heading',
        primary: '.fm-primary',
      };
      const values = Object.fromEntries(Object.entries(roles).map(([role, selector]) => [role, [...container.querySelectorAll(selector)].filter(visible).map(element => ({ style: style(element), selector: element.className || element.id, box: box(element) }))]));
      const text = [...container.querySelectorAll('.fm-consent > span, .fm-handoff-note, .fm-save-error p, .fm-error:not(:empty), .registration-billing p, .registration-review-summary p, .registration-detail-groups h2, .registration-review-summary h2, .fm-main-heading, .fm-primary > span, .fm-title, .registration-page > h1')].filter(visible).map(element => {
        const bounds = element.getBoundingClientRect(), walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT), ranges = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (!node.textContent.trim()) continue;
          const range = document.createRange(); range.selectNodeContents(node); ranges.push(...[...range.getClientRects()].filter(r => r.width && r.height));
        }
        return { selector: element.className || element.id, fits: ranges.every(r => r.left >= bounds.left - 1 && r.right <= bounds.right + 1) };
      });
      const summary = container.querySelector('.registration-review-summary p');
      const luminance = value => {
        const channels = value.match(/[\d.]+/g).slice(0,3).map(Number).map(channel => channel / 255).map(channel => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
        return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
      };
      let contrast = null;
      if (summary) { const foreground = luminance(getComputedStyle(summary).color), background = luminance(getComputedStyle(summary.closest('.registration-review-summary')).backgroundColor); contrast = (Math.max(foreground, background) + .05) / (Math.min(foreground, background) + .05); }
      const title = modal ? container.querySelector('.fm-title') : container.querySelector(':scope > h1');
      return { scale, stage, modal, viewport: document.documentElement.clientWidth, documentWidth: document.documentElement.scrollWidth, container: box(container), title: style(title), values, text, contrast,
        fontLoaded: [...document.fonts].some(face => face.family.includes('Plus Jakarta Sans') && face.status === 'loaded') };
    }, { scale, stage, modal });
    const near = (actual, expected) => Math.abs(actual - expected) < .2;
    assert.equal(geometry.fontLoaded, true, 'registration uses the loaded Plus Jakarta Sans face');
    assert.ok(geometry.documentWidth <= geometry.viewport + 1, 'registration does not expand the document viewport');
    assert.ok(geometry.container.left >= -1 && geometry.container.right <= geometry.viewport + 1, 'registration container fits the viewport');
    const expected = { reading: [16,24,'400'], labels: [14,20,'600'], inputs: [16,24,'400'], headings: [20,28,'600'], primary: [16,24,'600'] };
    for (const [role, values] of Object.entries(geometry.values)) {
      for (const value of values) {
        const [size,line,weight] = expected[role];
        assert.ok(near(value.style.size,size*scale) && near(value.style.line,line*scale), `${stage} ${role} retains scalable ${size}/${line}: ${JSON.stringify(value.style)}`);
        assert.equal(value.style.weight,weight,stage+' '+role+' weight');
        assert.ok(value.style.font.includes('Plus Jakarta Sans'),stage+' '+role+' font');
      }
    }
    assert.ok(geometry.values.primary.length === 1, 'the real registration submit control is checked');
    for (const value of geometry.text) assert.equal(value.fits,true,stage+' reading text stays inside its own box: '+value.selector);
    if (geometry.contrast !== null) assert.ok(geometry.contrast >= 4.5,'review summary contrast is at least 4.5: '+geometry.contrast);
    const width = geometry.viewport;
    const [titleSize,titleLine] = modal ? width <= 700 ? [36,42] : width <= 1023 ? [44,50] : [56,62] : width <= 700 ? [28,36] : width <= 1023 ? [36,42] : [44,50];
    assert.ok(near(geometry.title.size,titleSize*scale) && near(geometry.title.line,titleLine*scale),'registration title uses its own editorial/modal role');
    assert.equal(geometry.title.weight,'700','registration title retains a declared heading weight');
    if (artifactDirectory) await writeFile(join(artifactDirectory,`registration-typography-${modal?'trial':'enrol'}-${width}-${scale*100}-${stage}.json`),JSON.stringify(geometry,null,2));
  }
  async function assertUncoveredRegistrationAction(page, name) {
    await page.evaluate(async () => {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    const geometry = await page.locator('.fm-primary').evaluate(button => {
      const box = element => { const r = element.getBoundingClientRect(); return { left:r.left, right:r.right, top:r.top, bottom:r.bottom }; };
      const action = box(button), preference = box(document.querySelector('.analytics-consent'));
      return { action, preference, overlaps: action.left < preference.right && action.right > preference.left && action.top < preference.bottom && action.bottom > preference.top,
        viewport: document.documentElement.clientWidth, documentWidth: document.documentElement.scrollWidth };
    });
    assert.equal(geometry.overlaps,false,'unselected analytics preferences never cover the registration action: '+JSON.stringify(geometry));
    assert.ok(geometry.documentWidth <= geometry.viewport + 1,'analytics preferences fit enlarged/mobile registration');
    await page.locator('.fm-primary').scrollIntoViewIfNeeded();
    const clickable = await page.locator('.fm-primary').evaluate(button => {
      const r = button.getBoundingClientRect();
      return [.15,.5,.85].every(fraction => button.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height * fraction)));
    });
    assert.equal(clickable,true,'the native registration action receives pointer input without an analytics choice');
    assert.equal(await page.evaluate(()=>registrationFixture.analyticsStarts || 0),0,'analytics remain off before an affirmative choice');
    assert.equal(await page.evaluate(()=>localStorage.getItem('letsaimit-analytics-consent-v1')),null,'registration does not choose analytics for the parent');
    if (artifactDirectory) {
      await writeFile(join(artifactDirectory,name+'.json'),JSON.stringify(geometry,null,2));
      await page.screenshot({path:join(artifactDirectory,name+'.png'),animations:'disabled'});
    }
  }
  for (const viewport of [{width:1440,height:900},{width:390,height:844},{width:1440,height:900,scale:2},{width:320,height:780,scale:2}]) {
    const scale = viewport.scale || 1;
    await scenario(`first-visit analytics leaves registration usable ${viewport.width}px ${scale*100}%`,{signedIn:true,analyticsConfigured:true,viewport:{width:viewport.width,height:viewport.height},mobile:viewport.width<700},async(page,origin)=>{
      await page.goto(origin+'/register/');
      await page.getByRole('complementary',{name:'Analytics preference'}).waitFor();
      await preferredText(page,scale);
      await assertUncoveredRegistrationAction(page,`analytics-register-${viewport.width}-${scale*100}-details`);
      await page.getByRole('button',{name:'Review registration',exact:true}).click();
      await page.waitForFunction(()=>document.activeElement?.id==='fm-enroll-childName');
      assert.equal(await page.evaluate(()=>registrationFixture.count()),0,'invalid details never submit');
      for (const [field,value] of Object.entries({childName:'Fixture child',address:'Fixture address',parentName:'Fixture parent',email:'parent@example.test',phone:'9876543210'})) await page.locator('#fm-enroll-'+field).fill(value);
      for (const [field,value] of Object.entries({age:'9',sport:'Basketball',community:'Nambiar Ellegenza'})) await page.locator('#fm-enroll-'+field).selectOption(value);
      await page.getByRole('button',{name:'Review registration',exact:true}).click();
      await page.getByRole('heading',{name:'Review registration',exact:true}).waitFor();
      await page.locator('#fm-enroll-billingConsent').waitFor();
      await assertUncoveredRegistrationAction(page,`analytics-register-${viewport.width}-${scale*100}-review`);
      for (const field of ['consent','terms','billingConsent']) assert.equal(await page.locator('#fm-enroll-'+field).isChecked(),false);
      await page.getByRole('button',{name:'Send registration',exact:true}).click();
      await page.waitForFunction(()=>document.activeElement?.id==='fm-enroll-consent');
      assert.equal(await page.evaluate(()=>registrationFixture.count()),0,'unchecked registration consents never submit');
      assert.equal(await page.evaluate(()=>registrationFixture.analyticsStarts || 0),0,'details/review/validation never activate analytics');
      assert.equal(await page.locator('.analytics-consent').count(),1,'the optional analytics choice remains available');
    });
  }
  await scenario('first-visit analytics keeps public placement and explicit opt-in choices',{signedIn:false,analyticsConfigured:true},async(page,origin)=>{
    await page.goto(origin+'/programme/');
    await page.locator('.analytics-consent').waitFor();
    assert.equal(await page.locator('.analytics-consent').evaluate(element=>getComputedStyle(element).position),'fixed','public-page placement stays unchanged');
    assert.equal(await page.evaluate(()=>registrationFixture.analyticsStarts || 0),0);
    await page.getByRole('button',{name:'No thanks',exact:true}).click();
    assert.equal(await page.locator('.analytics-consent').count(),0);
    assert.equal(await page.evaluate(()=>registrationFixture.analyticsStarts || 0),0,'declining does not activate analytics');
    await page.reload();
    assert.equal(await page.evaluate(()=>localStorage.getItem('letsaimit-analytics-consent-v1')),'no');
    assert.equal(await page.locator('.analytics-consent').count(),0,'the declined preference is retained');
    await page.evaluate(()=>localStorage.removeItem('letsaimit-analytics-consent-v1'));
    await page.reload();
    await page.getByRole('button',{name:'Allow analytics',exact:true}).click();
    assert.equal(await page.evaluate(()=>registrationFixture.analyticsStarts || 0),1,'only affirmative consent activates analytics');
    assert.equal(await page.evaluate(()=>localStorage.getItem('letsaimit-analytics-consent-v1')),'yes');
  });
  for (const viewport of [{width:360,height:780},{width:390,height:844},{width:768,height:1024},{width:1440,height:900},{width:320,height:780,scale:2},{width:1440,height:900,scale:2}]) {
    const scale = viewport.scale || 1;
    await scenario(`typography trial ${viewport.width}px ${scale*100}% keeps consent and failures readable, then resets on receipt`,{signedIn:true,saveMode:'failure',viewport:{width:viewport.width,height:viewport.height},mobile:viewport.width<768},async(page,origin)=>{
      await page.goto(origin+'/programme/');
      const opener = page.getByRole('button',{name:'Try a free session',exact:true}).first();
      await opener.click(); await preferredText(page,scale);
      await assertContactHeadingClear(page); await assertReadingTypography(page,scale,'details',true);
      const country = page.locator('#fm-trial-phoneCountry'); await country.click();
      const popup = page.getByRole('listbox',{name:'Phone country',exact:true}); await popup.waitFor();
      const inputBox = await country.boundingBox(), popupBox = await popup.boundingBox();
      assert.ok(popupBox.y >= inputBox.y + inputBox.height - 1,'country suggestions follow the enlarged input');
      await page.keyboard.press('Escape');
      await page.locator('.fm-close').click(); await page.locator('#contact-dialog[open]').waitFor({state:'hidden'});
      await page.waitForFunction(()=>document.activeElement?.textContent.includes('Try a free session'));
      await opener.click();
      await page.locator('#fm-trial-parentName').fill('Fixture parent'); await page.locator('#fm-trial-email').fill('parent@example.test');
      await page.locator('#fm-trial-phone').fill('9876543210'); await page.locator('#fm-trial-age').selectOption('9');
      await page.locator('#fm-trial-community').selectOption('Nambiar Ellegenza'); await page.locator('#fm-trial-sport').selectOption('Basketball');
      await page.locator('#fm-trial-consent').check(); await page.getByRole('button',{name:'Send trial request',exact:true}).click();
      await page.locator('.fm-save-error').waitFor(); await assertReadingTypography(page,scale,'error',true);
      await page.waitForFunction(()=>document.activeElement?.classList.contains('fm-save-error'));
      assert.equal(await page.locator('#fm-trial-parentName').inputValue(),'Fixture parent','failure preserves the entered draft');
      await page.evaluate(()=>{registrationFixture.saveMode='hold';}); await page.getByRole('button',{name:'Try again',exact:true}).click();
      await page.waitForFunction(()=>Boolean(registrationFixture.releaseSave));
      assert.equal(await page.locator('.fm-close').isDisabled(),true,'close stays locked while saving');
      await page.keyboard.press('Escape'); assert.equal(await page.locator('#contact-dialog[open]').count(),1,'Escape cannot discard the pending request');
      await page.evaluate(()=>{registrationFixture.saveMode='success';registrationFixture.releaseSave();});
      await page.locator('#contact-dialog[open]').waitFor({state:'hidden'}); await page.locator('.registration-notice').waitFor();
      await page.waitForFunction(()=>document.activeElement?.textContent.includes('Try a free session'));
      await opener.click();
      assert.equal(await page.locator('#fm-trial-parentName').inputValue(),''); assert.equal(await page.locator('#fm-trial-consent').isChecked(),false);
      await assertReadingTypography(page,scale,'reset',true);
      if (artifactDirectory) await page.screenshot({path:join(artifactDirectory,`trial-typography-${viewport.width}-${scale*100}.png`),animations:'disabled'});
    });
    await scenario(`typography enrol ${viewport.width}px ${scale*100}% keeps details and review consent readable`,{signedIn:true,viewport:{width:viewport.width,height:viewport.height},mobile:viewport.width<768},async(page,origin)=>{
      await page.goto(origin+'/register/'); await preferredText(page,scale); await assertReadingTypography(page,scale,'details');
      await page.locator('#fm-enroll-childName').fill('Fixture child'); await page.locator('#fm-enroll-age').selectOption('9');
      await page.locator('#fm-enroll-sport').selectOption('Basketball'); await page.locator('#fm-enroll-community').selectOption('Nambiar Ellegenza');
      await page.locator('#fm-enroll-address').fill('Fixture address'); await page.locator('#fm-enroll-parentName').fill('Fixture parent');
      await page.locator('#fm-enroll-email').fill('parent@example.test'); await page.locator('#fm-enroll-phone').fill('9876543210');
      await page.getByRole('button',{name:'Review registration',exact:true}).click(); await page.locator('#fm-enroll-billingConsent').waitFor();
      await assertReadingTypography(page,scale,'review');
      assert.equal(await page.locator('#fm-enroll-consent').isChecked(),false,'review keeps affirmative consent unchecked');
      assert.equal(await page.evaluate(()=>registrationFixture.count()),0,'reading the registration review performs no submission');
      if (artifactDirectory) await page.screenshot({path:join(artifactDirectory,`enrol-typography-${viewport.width}-${scale*100}.png`),animations:'disabled',fullPage:true});
    });
  }
  await scenario('typography Google return keeps the parent-route trial scalable and retries the authorized receipt safely',{signedIn:true,intent:true,saveMode:'hold',viewport:{width:320,height:780},mobile:true},async(page,origin)=>{
    await page.goto(origin+'/parent/?resume=trial&code=fixture-success');
    await page.waitForFunction(()=>Boolean(registrationFixture.releaseSave));
    await preferredText(page,2);
    const parentLayout = await page.locator('.parent-app').evaluate(container=>{
      const bounds=element=>{const r=element.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width};};
      const nav=container.querySelector('.parent-dashboard-nav');
      return {viewport:document.documentElement.clientWidth,documentWidth:document.documentElement.scrollWidth,navigation:bounds(nav),links:[...nav.querySelectorAll('a')].map(element=>({path:element.getAttribute('href'),...bounds(element)})),overflow:[...container.querySelectorAll('*')].filter(element=>element.getClientRects().length&&element.getBoundingClientRect().right>document.documentElement.clientWidth+1).slice(0,20).map(element=>({tag:element.tagName,className:element.className,...bounds(element)}))};
    });
    if(artifactDirectory)await writeFile(join(artifactDirectory,'parent-google-return-navigation-320-200.json'),JSON.stringify(parentLayout,null,2));
    if(parentLayout.documentWidth>parentLayout.viewport+1)console.error('Parent callback layout: '+JSON.stringify(parentLayout));
    await assertReadingTypography(page,2,'google-return',true);
    assert.equal(parentLayout.links.length,5,'all five parent destinations remain available');
    assert.ok(parentLayout.links.every(link=>link.left>=parentLayout.navigation.left-1&&link.right<=parentLayout.navigation.right+1),'parent navigation wraps every destination inside its own width');
    assert.equal(await page.locator('body').getAttribute('data-page'),'parent','the real callback uses the Parent route');
    assert.equal(await page.locator('.fm-close').isDisabled(),true,'authorized callback is saving before any success is claimed');
    await page.evaluate(()=>{registrationFixture.saveMode='failure';registrationFixture.releaseSave();});
    await page.locator('.fm-save-error').waitFor(); await assertReadingTypography(page,2,'google-return-error',true);
    await page.evaluate(()=>{registrationFixture.saveMode='success';});
    await page.getByRole('button',{name:'Try again',exact:true}).click();
    await page.locator('#contact-dialog[open]').waitFor({state:'hidden'}); await page.locator('.registration-notice').waitFor();
    assert.equal(await page.locator('#fm-trial-parentName').inputValue(),'');
    assert.equal(await page.locator('#fm-trial-consent').isChecked(),false);
    assert.equal(await page.evaluate(()=>registrationFixture.ids[0]===registrationFixture.ids[1]),true,'return failure retains the authorized submission identity');
    assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('fixture.rows')).length),1,'retry has one confirmed local row');
  });
  for (const viewport of [{width:390,height:844},{width:1440,height:900}]) await scenario(`acquisition basketball CTA prefills a new trial and keeps optional consent unchecked ${viewport.width}px`,{signedIn:true,acquisition:true,viewport,mobile:viewport.width<700},async(page,origin)=>{
    await page.goto(origin+'/bengaluru/basketball-coaching/');
    await page.locator('button[data-action="trial"]').first().click();
    await page.locator('#fm-trial-acquisitionConsent').waitFor();
    assert.equal(await page.locator('#fm-trial-sport').inputValue(),'Basketball');
    assert.equal(await page.locator('#fm-trial-acquisitionConsent').isChecked(),false);
    assert.equal(await page.locator('#fm-trial-acquisitionConsent').getAttribute('required'),null);
    assert.equal(await page.locator('#fm-trial-consent').isChecked(),false);
    await page.locator('#fm-trial-acquisitionConsent').scrollIntoViewIfNeeded();
    const size=await page.locator('#contact-dialog[open]').evaluate(element=>({overflow:element.scrollWidth-element.clientWidth,page:document.documentElement.scrollWidth-innerWidth}));
    assert.ok(size.overflow<=1&&size.page<=1,'optional consent fits the actual modal');
    await page.locator('#fm-trial-acquisitionConsent').check();
    await page.evaluate(()=>registrationFixture.switchUser('parent-b'));
    await page.waitForFunction(()=>document.body.textContent.includes('parent-b@example.test'));
    assert.equal(await page.locator('#fm-trial-acquisitionConsent').isChecked(),false,'account switches do not reuse source consent');
    assert.equal(await page.evaluate(()=>registrationFixture.count()),0);
  });
  await scenario('acquisition basketball CTA preserves a restored sport and never restores optional source consent',{signedIn:true,acquisition:true,draft:true,draftSourceConsent:true,draftSport:'Football'},async(page,origin)=>{
    await page.goto(origin+'/bengaluru/basketball-coaching/');await page.locator('button[data-action="trial"]').first().click();
    await page.locator('#fm-trial-acquisitionConsent').waitFor();
    assert.equal(await page.locator('#fm-trial-sport').inputValue(),'Football');
    assert.equal(await page.locator('#fm-trial-acquisitionConsent').isChecked(),false);
    assert.equal(await page.evaluate(()=>registrationFixture.count()),0);
  });
  await scenario('acquisition remains optional when a genuine trial saves without source consent',{signedIn:true,acquisition:true},async(page,origin)=>{
    await beginTrial(page,origin,true);await savedAndClosed(page);
    const metadata=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('fixture.rows'))[0].metadata);
    assert.equal(metadata.acquisition,undefined);assert.equal(metadata.acquisitionConsent,undefined);
    assert.equal(metadata.guardianConsent,true);
  });
  await scenario('acquisition explicit consent survives Google only to the existing private saved receipt',{signedIn:false,acquisition:true},async(page,origin)=>{
    await beginTrial(page,origin,false,{acquisitionConsent:true});await savedAndClosed(page);
    assert.equal(new URL(page.url()).pathname,'/parent/');
    const metadata=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('fixture.rows'))[0].metadata);
    assert.deepEqual(metadata.acquisition,{source:'whatsapp',medium:'social',campaign:'basketball-free-trial',consentVersion:'2026-12-20'});
    assert.equal(metadata.acquisitionConsent,true);assert.equal(metadata.guardianConsent,true);
    assert.equal(await page.locator('script[src*="googletagmanager"]').count(),0,'the fixture sends no Google traffic');
  });
  for (const boundary of ['expireAcquisitionOnCallback','withdrawAcquisitionOnCallback']) await scenario(`acquisition ${boundary} omits optional labels without blocking the authorized trial`,{signedIn:false,acquisition:true,[boundary]:true},async(page,origin)=>{
    await beginTrial(page,origin,false,{acquisitionConsent:true});await savedAndClosed(page);
    const metadata=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('fixture.rows'))[0].metadata);
    assert.equal(metadata.acquisition,undefined);assert.equal(metadata.acquisitionConsent,undefined);assert.equal(metadata.guardianConsent,true);
  });
  await scenario('acquisition source toggle after ACK loss preserves the same receipt retry identity',{signedIn:true,acquisition:true,saveMode:'lost_ack'},async(page,origin)=>{
    await beginTrial(page,origin,true,{acquisitionConsent:true});await page.locator('.fm-save-error').waitFor();
    await page.locator('#fm-trial-acquisitionConsent').uncheck();
    await page.getByRole('button',{name:'Try again',exact:true}).click();
    await page.waitForFunction(()=>registrationFixture.count()===2&&!document.querySelector('#contact-dialog').open);
    const result=await page.evaluate(()=>({ids:registrationFixture.ids,rows:JSON.parse(sessionStorage.getItem('fixture.rows')),payloads:registrationFixture.payloads}));
    assert.equal(result.ids[0],result.ids[1]);assert.equal(result.rows.length,1);
    assert.equal(result.rows[0].metadata.acquisitionConsent,true,'first committed source remains immutable');
    assert.equal(result.payloads[1].metadata.acquisition,undefined,'unchecked retry sends no fresh marketing context');
  });
  for (const viewport of [{width:390,height:844},{width:1440,height:900}]) await scenario(`guide source is separately optional and unchecked ${viewport.width}px`,{signedIn:true,blog:true,viewport,mobile:viewport.width<700},async(page,origin)=>{
    await page.goto(origin+'/blogs/balance-coordination-games-kids/');
    await page.getByRole('button',{name:'Request a free first session',exact:true}).first().click();
    const checkbox=page.locator('#fm-trial-acquisitionConsent');await checkbox.waitFor();
    assert.equal(await checkbox.isChecked(),false);assert.equal(await checkbox.getAttribute('required'),null);
    await checkbox.scrollIntoViewIfNeeded();assert.match(await page.locator('label[for="fm-trial-acquisitionConsent"]').innerText(),/campaign or guide source/);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    if(artifactDirectory) await page.screenshot({path:join(artifactDirectory,`guide-source-consent-${viewport.width}.png`),animations:'disabled'});
    await checkbox.check();await page.evaluate(()=>registrationFixture.switchUser('parent-b'));
    await page.waitForFunction(()=>document.querySelector('#fm-trial-acquisitionConsent')?.checked===false);
  });
  await scenario('guide without campaign survives affirmative Google handoff only to the private saved receipt',{signedIn:false,blog:true},async(page,origin)=>{
    await beginTrial(page,origin,false,{acquisitionConsent:true});await savedAndClosed(page);
    const metadata=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('fixture.rows'))[0].metadata);
    assert.deepEqual(metadata.blogAttribution,{path:'/blogs/balance-coordination-games-kids/',consentVersion:'2026-12-23'});
    assert.equal(metadata.acquisition,undefined);assert.equal(metadata.acquisitionConsent,true);assert.equal(metadata.guardianConsent,true);
    assert.equal(new URL(page.url()).pathname,'/parent/');assert.equal(await page.locator('script[src*="googletagmanager"]').count(),0);
  });
  for(const [index,path] of BLOG_REFRESHED_ATTRIBUTION_PATHS.entries()) await scenario(`refreshed guide has unchecked source consent and exact OAuth receipt ${path}`,{signedIn:false,blogPath:path,viewport:index%2?{width:1440,height:900}:{width:390,height:844},mobile:index%2===0},async(page,origin)=>{
    await page.goto(origin+path);
    await page.locator('.blog-closing-cta [data-action="trial"]').click();
    const checkbox=page.locator('#fm-trial-acquisitionConsent');await checkbox.waitFor();
    assert.equal(await checkbox.isChecked(),false);assert.equal(await checkbox.getAttribute('required'),null);
    assert.equal(await page.locator('#fm-trial-consent').isChecked(),false);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await checkbox.scrollIntoViewIfNeeded();
    if(artifactDirectory) await page.screenshot({path:join(artifactDirectory,`refreshed-guide-source-${index}.png`),animations:'disabled'});
    await page.getByRole('button',{name:'Close enquiry panel',exact:true}).click();
    await beginTrial(page,origin,false,{acquisitionConsent:true});await savedAndClosed(page);
    const metadata=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('fixture.rows'))[0].metadata);
    assert.deepEqual(metadata.blogAttribution,{path,consentVersion:BLOG_REFRESHED_ATTRIBUTION_CONSENT_VERSION});
    assert.equal(metadata.acquisition,undefined);assert.equal(metadata.acquisitionConsent,true);assert.equal(metadata.guardianConsent,true);
    assert.equal(new URL(page.url()).pathname,'/parent/');assert.equal(await page.locator('script[src*="googletagmanager"]').count(),0);
  });
  for(const path of BLOG_REFRESHED_ATTRIBUTION_PATHS) await scenario(`refreshed guide saves a contact request without source permission ${path}`,{signedIn:true,blogPath:path},async(page,origin)=>{
    await beginTrial(page,origin,true);await savedAndClosed(page);
    const metadata=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('fixture.rows'))[0].metadata);
    assert.equal(metadata.blogAttribution,undefined);assert.equal(metadata.acquisitionConsent,undefined);assert.equal(metadata.guardianConsent,true);
  });
  for(const boundary of ['expireBlogOnCallback','withdrawBlogOnCallback']) await scenario(`refreshed guide ${boundary} preserves contact consent and drops optional source`,{signedIn:false,blogPath:BLOG_REFRESHED_ATTRIBUTION_PATHS[0],[boundary]:true},async(page,origin)=>{
    await beginTrial(page,origin,false,{acquisitionConsent:true});await savedAndClosed(page);
    const metadata=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('fixture.rows'))[0].metadata);
    assert.equal(metadata.blogAttribution,undefined);assert.equal(metadata.acquisitionConsent,undefined);assert.equal(metadata.guardianConsent,true);
  });
  await scenario('guide without separate source consent still saves an ordinary trial',{signedIn:true,blog:true},async(page,origin)=>{
    await beginTrial(page,origin,true);await savedAndClosed(page);
    const metadata=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('fixture.rows'))[0].metadata);
    assert.equal(metadata.blogAttribution,undefined);assert.equal(metadata.acquisitionConsent,undefined);
  });
  for (const boundary of ['expireBlogOnCallback','withdrawBlogOnCallback']) await scenario(`guide ${boundary} keeps the Google-authorized contact request and omits source`,{signedIn:false,blog:true,[boundary]:true},async(page,origin)=>{
    await beginTrial(page,origin,false,{acquisitionConsent:true});await savedAndClosed(page);
    const metadata=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('fixture.rows'))[0].metadata);
    assert.equal(metadata.blogAttribution,undefined);assert.equal(metadata.acquisitionConsent,undefined);assert.equal(metadata.guardianConsent,true);
  });
  await scenario('guide consent withdrawal after an uncertain save reuses the original retry identity',{signedIn:true,blog:true,saveMode:'lost_ack'},async(page,origin)=>{
    await beginTrial(page,origin,true,{acquisitionConsent:true});await page.locator('.fm-save-error').waitFor();
    await page.locator('#fm-trial-acquisitionConsent').uncheck();await page.getByRole('button',{name:'Try again',exact:true}).click();
    await page.waitForFunction(()=>registrationFixture.count()===2&&!document.querySelector('#contact-dialog').open);
    const result=await page.evaluate(()=>({ids:registrationFixture.ids,rows:JSON.parse(sessionStorage.getItem('fixture.rows')),payloads:registrationFixture.payloads}));
    assert.equal(result.ids[0],result.ids[1]);assert.equal(result.rows.length,1);
    assert.deepEqual(result.rows[0].metadata.blogAttribution,{path:'/blogs/balance-coordination-games-kids/',consentVersion:'2026-12-23'});
    assert.equal(result.payloads[1].metadata.blogAttribution,undefined);
  });
  await scenario("a confirmed Google-return trial closes and resets even when the analytics observer throws",{signedIn:false,analyticsThrow:true},async(page,origin)=>{
    await beginTrial(page,origin); await savedAndClosed(page);
    assert.equal(await page.evaluate(()=>registrationFixture.analyticsSavedCalls),1,'the real transport reached its failing observer once');
    assert.equal(await page.locator('.fm-save-error').count(),0,'the observer cannot turn a saved receipt into a form error');
    await page.goto(origin+'/programme/'); await page.getByRole('button',{name:'Try a free session',exact:true}).first().click();
    assert.equal(await page.locator('#fm-trial-parentName').inputValue(),'');
    assert.equal(await page.locator('#fm-trial-consent').isChecked(),false);
  });
  await scenario("explicit consent + Google callback saves once, closes, resets and confirms",{signedIn:false},async(page,origin)=>{
    await beginTrial(page,origin); await savedAndClosed(page);
    await page.goto(origin+"/programme/"); await page.getByRole("button",{name:"Try a free session",exact:true}).first().click();
    assert.equal(await page.locator("#fm-trial-parentName").inputValue(),"");
    assert.equal(await page.locator("#fm-trial-consent").isChecked(),false);
    assert.equal(await page.evaluate(()=>registrationFixture.count()),1);
  });
  await scenario("fresh Google callback sends the parent trial when the admin-only check is unavailable",{signedIn:false,adminAccessFailure:true},async(page,origin)=>{
    await beginTrial(page,origin); await savedAndClosed(page);
    assert.equal(await page.evaluate(()=>registrationFixture.user()),"parent-a");
    assert.equal(await page.evaluate(()=>registrationFixture.count()),1);
  });
  await scenario("ordinary draft and edits survive refresh with unchecked consent and no send",{signedIn:true,draft:true},async(page,origin)=>{
    await page.goto(origin+"/parent/?resume=trial"); await page.waitForSelector("#contact-dialog[open]");
    assert.equal(await page.locator("#fm-trial-consent").isChecked(),false);
    await page.locator("#fm-trial-parentName").fill("Updated fixture parent");
    await page.reload(); await page.waitForSelector("#contact-dialog[open]");
    assert.equal(await page.locator("#fm-trial-parentName").inputValue(),"Updated fixture parent");
    assert.equal(await page.locator("#fm-trial-consent").isChecked(),false);
    assert.equal(await page.evaluate(()=>registrationFixture.count()),0);
  });
  await scenario("generic signed-in session cannot activate awaiting-Google intent",{signedIn:true,intent:true},async(page,origin)=>{
    await page.goto(origin+"/parent/?resume=trial"); await page.waitForSelector("#contact-dialog[open]");
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(()=>registrationFixture.count()),0);
    assert.equal(await page.locator("#fm-trial-consent").isChecked(),false);
  });
  await scenario("generic Google sign-in clears an older awaiting submission intent",{signedIn:false,intent:true},async(page,origin)=>{
    await page.goto(origin+"/parent/?resume=trial");
    await page.getByRole("button",{name:"Continue with Google",exact:true}).click();
    await page.waitForSelector("#contact-dialog[open]"); await page.waitForTimeout(100);
    assert.equal(await page.evaluate(()=>registrationFixture.count()),0);
    assert.equal(await page.evaluate(()=>sessionStorage.getItem("letsaimit.parent.trial-intent.v1")),null);
    assert.equal(await page.locator("#fm-trial-consent").isChecked(),false);
  });
  await scenario("callback code without successful SIGNED_IN cannot authorize submission",{signedIn:true,intent:true,callbackEvent:false},async(page,origin)=>{
    await page.goto(origin+"/parent/?resume=trial&code=not-a-success"); await page.waitForSelector("#contact-dialog[open]");
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(()=>registrationFixture.count()),0);
    assert.equal(await page.locator("#fm-trial-consent").isChecked(),false);
  });
  await scenario("failed callback cannot bind an old intent through a later same-account sign-in event",{signedIn:true,intent:true,callbackEvent:false},async(page,origin)=>{
    await page.goto(origin+"/parent/?resume=trial&code=not-a-success"); await page.waitForSelector("#contact-dialog[open]");
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(()=>registrationFixture.count()),0);
    // A same-account SIGNED_IN may also come from session recovery/refocus; it
    // is not proof that the earlier invalid callback successfully exchanged.
    await page.evaluate(()=>registrationFixture.switchUser("parent-a"));
    await page.waitForTimeout(100);
    const boundUser=await page.evaluate(()=>JSON.parse(sessionStorage.getItem("letsaimit.parent.trial-intent.v1") || "null")?.userId || null);
    assert.equal(boundUser,null,"an unrelated event cannot authorize the old send intent");
    assert.equal(await page.evaluate(()=>registrationFixture.count()),0);
    await page.reload(); await page.waitForSelector("#contact-dialog[open]"); await page.waitForTimeout(100);
    assert.equal(await page.evaluate(()=>registrationFixture.count()),0,"refresh cannot revive an unauthorized send");
    assert.equal(await page.locator("#fm-trial-consent").isChecked(),false);
  });
  await scenario("pending save locks X, Escape and backdrop until the receipt",{signedIn:false,saveMode:"hold"},async(page,origin)=>{
    await beginTrial(page,origin); await page.waitForFunction(()=>window.registrationFixture?.count()===1 && typeof window.registrationFixture?.releaseSave==="function");
    assert.equal(await page.getByRole("button",{name:"Close enquiry panel"}).isDisabled(),true);
    await page.evaluate(()=>document.querySelector(".fm-close").click());
    await page.keyboard.press("Escape"); await page.mouse.click(2,2);
    assert.equal(await page.locator("#contact-dialog").evaluate(dialog=>dialog.open),true);
    await page.evaluate(()=>{registrationFixture.saveMode="success";registrationFixture.releaseSave();}); await savedAndClosed(page);
  });
  for (const viewport of [{width:360,height:780},{width:390,height:844},{width:1440,height:900}]) await scenario(`contact heading clears close and Google handoff resets at ${viewport.width}px`,{signedIn:false,saveMode:"hold",viewport,mobile:viewport.width<700},async(page,origin)=>{
    await page.goto(origin+"/societies/");
    await page.getByRole("button",{name:"Enquire for your society",exact:true}).first().click();
    await assertContactHeadingClear(page);
    await page.getByRole("button",{name:"Close enquiry panel"}).click();
    await page.goto(origin+"/programme/");
    await page.getByRole("button",{name:"Try a free session",exact:true}).first().click();
    await assertContactHeadingClear(page);
    await beginTrial(page,origin); await page.waitForFunction(()=>window.registrationFixture?.count()===1 && typeof window.registrationFixture?.releaseSave==="function");
    const bounds=await page.locator("#contact-dialog").evaluate(dialog=>{const r=dialog.getBoundingClientRect();return {left:r.left,right:r.right,width:innerWidth,scrollWidth:dialog.scrollWidth,clientWidth:dialog.clientWidth};});
    assert.ok(bounds.left>=0 && bounds.right<=bounds.width,"mobile dialog stays within viewport");
    assert.ok(bounds.scrollWidth<=bounds.clientWidth+1,"mobile dialog has no horizontal clipping");
    if (artifactDirectory) await page.screenshot({path:join(artifactDirectory,`trial-pending-${viewport.width}.png`),animations:"disabled"});
    await page.evaluate(()=>{registrationFixture.saveMode="success";registrationFixture.releaseSave();}); await savedAndClosed(page);
  });
  await scenario("failed save retains draft and retries the same authorized submission id",{signedIn:false,saveMode:"failure"},async(page,origin)=>{
    await beginTrial(page,origin); await page.locator(".fm-save-error").waitFor();
    assert.equal(await page.locator("#contact-dialog").evaluate(dialog=>dialog.open),true);
    assert.equal(await page.locator("#fm-trial-parentName").inputValue(),"Fixture parent");
    await page.evaluate(()=>{registrationFixture.saveMode="success";});
    await page.getByRole("button",{name:"Try again",exact:true}).click();
    await page.waitForFunction(()=>window.registrationFixture?.count()===2 && !document.querySelector("#contact-dialog").open);
    const ids=await page.evaluate(()=>registrationFixture.ids); assert.equal(ids.length,2); assert.equal(ids[0],ids[1]);
    assert.equal(await page.locator("#fm-trial-parentName").inputValue(),"");
  });
  await scenario("account switch invalidates pending intent and cannot show old receipt to new account",{signedIn:false,saveMode:"hold"},async(page,origin)=>{
    await beginTrial(page,origin); await page.waitForFunction(()=>typeof window.registrationFixture?.releaseSave==="function");
    await page.evaluate(()=>registrationFixture.switchUser("parent-b"));
    await page.waitForFunction(()=>document.body.innerText.includes("parent-b@example.test") && document.querySelector("#fm-trial-parentName").value==="");
    assert.equal(await page.evaluate(()=>sessionStorage.getItem("letsaimit.parent.trial-intent.v1")),null);
    await page.evaluate(()=>{registrationFixture.saveMode="success";registrationFixture.releaseSave();});
    await page.waitForTimeout(100);
    assert.equal(await page.locator(".registration-notice").count(),0);
    assert.equal(await page.evaluate(()=>registrationFixture.user()),"parent-b");
    assert.equal(await page.locator("#fm-trial-parentName").inputValue(),"");
  });
  await scenario("enrolment validates details and fresh Google-return consents before one confirmed save",{signedIn:false},async(page,origin)=>{
    await page.goto(origin+"/register/");
    await page.getByRole("button",{name:"Continue with Google",exact:true}).click();
    await page.waitForFunction(()=>document.activeElement?.id==="fm-enroll-childName");
    assert.equal(await page.evaluate(()=>registrationFixture.count()),0);
    await beginEnrolment(page,origin);
    for (const name of ["consent","terms","billingConsent"]) assert.equal(await page.locator(`#fm-enroll-${name}`).isChecked(),false);
    assert.equal(await page.evaluate(()=>registrationFixture.count()),0);
    await page.getByRole("button",{name:"Send registration",exact:true}).click();
    await page.waitForFunction(()=>document.activeElement?.id==="fm-enroll-consent");
    assert.equal(await page.evaluate(()=>registrationFixture.count()),0);
    await consentToEnrolment(page);
    await page.getByRole("button",{name:"Send registration",exact:true}).click();
    await page.locator(".parent-request-received").waitFor();
    assert.equal(await page.evaluate(()=>registrationFixture.count()),1);
    assert.equal(await page.evaluate(()=>sessionStorage.getItem("letsaimit.parent.draft.enrol.v1")),null);
    assert.equal(await page.evaluate(()=>sessionStorage.getItem("letsaimit.parent.retry.enrol.v1")),null);
    await page.goto(origin+"/register/");
    assert.equal(await page.locator("#fm-enroll-childName").inputValue(),"");
    await page.getByRole("heading",{name:"Register your child",exact:true}).waitFor();
  });
  await scenario("signed-in trial with a lost acknowledgement retries after refresh without a duplicate row",{signedIn:true,saveMode:"lost_ack"},async(page,origin)=>{
    await beginTrial(page,origin,true);await page.locator(".fm-save-error").waitFor();
    await page.waitForFunction(()=>document.activeElement?.classList.contains("fm-save-error"));
    assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem("fixture.rows")).length),1,"server committed before acknowledgement was lost");
    await page.reload();
    await page.getByRole("button",{name:"Try a free session",exact:true}).first().click();
    await page.waitForFunction(()=>document.querySelector("#fm-trial-parentName")?.value==="Fixture parent");
    assert.equal(await page.locator("#fm-trial-consent").isChecked(),false);
    await page.getByRole("button",{name:"Send trial request",exact:true}).click();
    await page.waitForFunction(()=>document.activeElement?.id==="fm-trial-consent");
    assert.equal(await page.evaluate(()=>registrationFixture.count()),1,"refresh does not renew consent or send again");
    await page.locator("#fm-trial-consent").check();
    await page.getByRole("button",{name:"Send trial request",exact:true}).click();
    await page.waitForFunction(()=>registrationFixture.count()===2 && !document.querySelector("#contact-dialog").open);
    const result=await page.evaluate(()=>({ids:registrationFixture.ids,rows:JSON.parse(sessionStorage.getItem("fixture.rows")).length,retry:sessionStorage.getItem("letsaimit.parent.retry.trial.v1")}));
    assert.equal(result.ids.length,2);assert.equal(result.ids[0],result.ids[1]);assert.equal(result.rows,1);assert.equal(result.retry,null);
  });
  await scenario("a refreshed different account cannot read the earlier parent's private retry draft",{signedIn:true,saveMode:"lost_ack"},async(page,origin)=>{
    await beginTrial(page,origin,true);await page.locator(".fm-save-error").waitFor();
    await page.evaluate(()=>sessionStorage.setItem("fixture.user","parent-b"));await page.reload();
    await page.getByRole("button",{name:"Try a free session",exact:true}).first().click();
    await page.waitForFunction(()=>document.body.innerText.includes("parent-b@example.test"));
    assert.equal(await page.locator("#fm-trial-parentName").inputValue(),"");
    assert.equal(await page.locator("#fm-trial-email").inputValue(),"");
    assert.equal(await page.locator("#fm-trial-consent").isChecked(),false);
    assert.equal(await page.evaluate(()=>sessionStorage.getItem("letsaimit.parent.retry.trial.v1")),null);
    assert.equal(await page.evaluate(()=>registrationFixture.count()),1);
  });
  await scenario("enrolment lost acknowledgement restores review after refresh and deduplicates the final send",{signedIn:true,saveMode:"lost_ack"},async(page,origin)=>{
    await beginEnrolment(page,origin,true);await consentToEnrolment(page);
    await page.getByRole("button",{name:"Send registration",exact:true}).click();await page.locator(".fm-save-error").waitFor();
    assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem("fixture.rows")).length),1);
    await page.reload();
    await page.getByRole("heading",{name:"Review registration",exact:true}).waitFor();await page.locator("#fm-enroll-billingConsent").waitFor();
    assert.equal(await page.locator(".registration-review-summary h2").innerText(),"Fixture child");
    for (const name of ["consent","terms","billingConsent"]) assert.equal(await page.locator(`#fm-enroll-${name}`).isChecked(),false);
    assert.equal(await page.evaluate(()=>registrationFixture.count()),1);
    await consentToEnrolment(page);await page.getByRole("button",{name:"Send registration",exact:true}).click();
    await page.locator(".parent-request-received").waitFor();
    const result=await page.evaluate(()=>({ids:registrationFixture.ids,rows:JSON.parse(sessionStorage.getItem("fixture.rows")).length,count:registrationFixture.count()}));
    assert.equal(result.count,2);assert.equal(result.ids[0],result.ids[1]);assert.equal(result.rows,1);
  });
  await scenario("editing and reviewing a restored enrolment preserves its original actor binding",{signedIn:true,saveMode:"lost_ack"},async(page,origin)=>{
    await beginEnrolment(page,origin,true);await consentToEnrolment(page);
    await page.getByRole("button",{name:"Send registration",exact:true}).click();await page.locator(".fm-save-error").waitFor();
    await page.reload();await page.getByRole("heading",{name:"Review registration",exact:true}).waitFor();
    await page.getByRole("button",{name:"Edit details",exact:true}).click();
    await page.getByRole("button",{name:"Review registration",exact:true}).click();
    await page.getByRole("heading",{name:"Review registration",exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem("letsaimit.parent.draft.enrol.v1")).userId),"parent-a");
    await page.evaluate(()=>sessionStorage.setItem("fixture.user","parent-b"));await page.reload();
    await page.getByRole("heading",{name:"Register your child",exact:true}).waitFor();
    await page.waitForFunction(()=>window.registrationFixtureClient && document.querySelector(".fm-primary")?.textContent.includes("Review registration"));
    assert.equal(await page.locator("#fm-enroll-childName").inputValue(),"");
    assert.equal(await page.locator("#fm-enroll-parentName").inputValue(),"");
    assert.equal(await page.locator("#fm-enroll-address").inputValue(),"");
    assert.equal(await page.evaluate(()=>sessionStorage.getItem("letsaimit.parent.retry.enrol.v1")),null);
    assert.equal(await page.evaluate(()=>registrationFixture.count()),1);
  });

} finally { await browser?.close(); await server.close(); await rm(cacheDir,{recursive:true,force:true}); }
