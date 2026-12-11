import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import react from "@vitejs/plugin-react";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../", import.meta.url));
const societyEndpoint = "https://script.google.com/macros/s/fixture/exec";
const main = String.raw`
import React from "react";
import { createRoot } from "react-dom/client";
import App from "/src/App.jsx";
import { createRegistrationDraft, storeRegistrationDraft, storeTrialSubmissionIntent } from "/src/features/registration/registrationDraft.js";
import "/src/styles/site.css";
import "/src/styles/responsive-footer.css";
import "/src/features/schools/schools.css";
import "/src/features/events/events.css";
import "/src/styles/navigation.css";
import "/src/styles/social-dock.css";
import "/src/features/stories/parent-stories.css";
import "/src/features/stories/coach-story.css";
import "/src/styles/site-updates.css";
const config = window.registrationFixtureConfig;
const identity = id => id ? {id, email: id + "@example.test", app_metadata: {provider: "google"}} : null;
const values = {...createRegistrationDraft(), parentName:"Fixture parent", email:"parent@example.test", phone:"9876543210", age:"9", community:"Nambiar Ellegenza", sport:"Basketball", consent:true};
if (!sessionStorage.getItem("fixture.initialized")) {
  sessionStorage.setItem("fixture.initialized", "true");
  sessionStorage.setItem("fixture.user", config.signedIn ? "parent-a" : "");
  if (config.draft || config.intent) storeRegistrationDraft("trial", values);
  if (config.intent) storeTrialSubmissionIntent(values,"6af6ab40-f11e-4825-b3fd-99304de950ed");
}
const listeners = new Set();
const callback = new URL(location.href).searchParams.has("code");
let releaseIdentity;
const identityReady = callback ? new Promise(resolve => {releaseIdentity=resolve;}) : Promise.resolve();
let eventScheduled = false;
const emit = event => { const user=identity(sessionStorage.getItem("fixture.user")); for (const listener of [...listeners]) listener(event,user ? {user} : null); };
window.registrationFixture = {
  saveMode: config.saveMode || "success", ids:JSON.parse(sessionStorage.getItem("fixture.ids") || "[]"),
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
    if (id === "/registration-fixture.mjs") return id;
  },
  load(id) {
    if (id === "\0registration-fixture-supabase") return "export const getSupabaseClient=()=>window.registrationFixtureClient;";
    if (id === "/registration-fixture.mjs") return main;
  },
  configureServer(server) {
    server.middlewares.use((request,response,next) => {
      if (!["/programme/","/societies/","/register/","/parent/","/admin/"].includes(new URL(request.url,"http://fixture.invalid").pathname)) return next();
      response.setHeader("Content-Type","text/html");
      response.end('<!doctype html><html><head><title>Registration browser regression</title></head><body><div id="root"></div><script type="module" src="/registration-fixture.mjs"></script></body></html>');
    });
  },
};

const server = await createServer({configFile:false,root,define:{"import.meta.env.VITE_LEAD_ENDPOINT":JSON.stringify(societyEndpoint)},plugins:[fixturePlugin,react()],server:{host:"127.0.0.1",port:0,hmr:false},appType:"custom"});
let browser;
try {
  await server.listen();
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  const channel = process.env.PLAYWRIGHT_CHANNEL === undefined ? "chrome" : process.env.PLAYWRIGHT_CHANNEL;
  browser = await chromium.launch({headless:true,...(channel ? {channel} : {})});
  const artifactDirectory = process.env.BROWSER_ARTIFACT_DIR;
  if (artifactDirectory) await mkdir(artifactDirectory,{recursive:true});
  async function scenario(name,config,run) {
    const context = await browser.newContext({viewport:config.viewport || {width:1440,height:900}});
    const page = await context.newPage(); const errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await page.route("**/*",route=>new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await page.addInitScript(value=>{window.registrationFixtureConfig=value;},config);
    try { await run(page,origin); assert.deepEqual(errors,[],name+" has no browser runtime errors"); console.log("PASS registration: "+name); }
    finally { await context.close(); }
  }
  async function beginTrial(page,origin,signedIn=false) {
    await page.goto(origin+"/programme/");
    await page.getByRole("button",{name:"Try a free session",exact:true}).first().click();
    await page.locator("#fm-trial-parentName").fill("Fixture parent");
    await page.locator("#fm-trial-email").fill("parent@example.test");
    await page.locator("#fm-trial-phone").fill("9876543210");
    await page.locator("#fm-trial-age").selectOption("9");
    await page.locator("#fm-trial-community").selectOption("Nambiar Ellegenza");
    await page.locator("#fm-trial-sport").selectOption("Basketball");
    await page.locator("#fm-trial-consent").check();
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
  await scenario("mobile Google handoff fits the viewport and completes with a closed clean form",{signedIn:false,saveMode:"hold",viewport:{width:390,height:844}},async(page,origin)=>{
    await beginTrial(page,origin); await page.waitForFunction(()=>window.registrationFixture?.count()===1 && typeof window.registrationFixture?.releaseSave==="function");
    const bounds=await page.locator("#contact-dialog").evaluate(dialog=>{const r=dialog.getBoundingClientRect();return {left:r.left,right:r.right,width:innerWidth,scrollWidth:dialog.scrollWidth,clientWidth:dialog.clientWidth};});
    assert.ok(bounds.left>=0 && bounds.right<=bounds.width,"mobile dialog stays within viewport");
    assert.ok(bounds.scrollWidth<=bounds.clientWidth+1,"mobile dialog has no horizontal clipping");
    if (artifactDirectory) await page.screenshot({path:join(artifactDirectory,"trial-pending-mobile.png"),animations:"disabled"});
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
  await scenario("society pending save locks dismissal, failure keeps answers, success resets both steps",{signedIn:false},async(page,origin)=>{
    let receive;
    const routes=[];
    // The real saveLead fetch is intercepted and fulfilled locally; nothing reaches Google or a sender.
    await page.route(societyEndpoint,route=>{routes.push(route);receive?.(route);});
    await page.goto(origin+"/societies/");
    const open=()=>page.getByRole("button",{name:"Enquire for your society",exact:true}).first().click();
    const fillStepOne=async()=>{
      await page.locator("#fm-society-societyName").fill("Fixture community");
      await page.locator("#fm-society-locality").fill("Fixture Bengaluru");
      await page.locator("#fm-society-childrenCount").fill("12");
      await page.locator("#fm-society-space").fill("Fixture court");
      await page.getByRole("button",{name:"Next",exact:true}).click();
    };
    const send=async(name)=>{
      let timeout;
      const started=new Promise((resolve,reject)=>{receive=resolve;timeout=setTimeout(()=>reject(new Error("Society mocked save did not start")),10000);});
      try {await page.getByRole("button",{name,exact:true}).click();return await started;}
      finally {clearTimeout(timeout);receive=null;}
    };
    await open();await fillStepOne();
    await page.locator("#fm-society-contactName").fill("Fixture contact");
    await page.locator("#fm-society-phone").fill("9876543210");
    await page.locator("#fm-society-role").fill("Resident");
    await page.locator("#fm-society-message").fill("Fixture enquiry");
    await page.locator("#fm-society-consent").check();
    const first=await send("Send enquiry");
    assert.equal(await page.getByRole("button",{name:"Close enquiry panel"}).isDisabled(),true);
    await page.evaluate(()=>document.querySelector(".fm-close").click());await page.keyboard.press("Escape");await page.mouse.click(2,2);
    assert.equal(await page.locator("#contact-dialog").evaluate(dialog=>dialog.open),true);
    await first.fulfill({status:503,headers:{"access-control-allow-origin":origin},body:"Unavailable"});
    await page.locator(".fm-save-error").waitFor();
    assert.equal(await page.locator("#fm-society-contactName").inputValue(),"Fixture contact");
    assert.equal(await page.locator("#fm-society-message").inputValue(),"Fixture enquiry");
    assert.equal(await page.locator("#fm-society-consent").isChecked(),true);
    const retry=await send("Retry save");
    const firstPayload=JSON.parse(first.request().postData());const retryPayload=JSON.parse(retry.request().postData());
    assert.equal(retryPayload.submissionId,firstPayload.submissionId);
    await retry.fulfill({status:200,headers:{"access-control-allow-origin":origin,"content-type":"application/json"},body:JSON.stringify({ok:true,submissionId:retryPayload.submissionId,savedAt:"2026-12-11T12:00:00Z",duplicate:false})});
    await page.waitForFunction(()=>!document.querySelector("#contact-dialog").open && document.querySelector(".registration-notice")?.textContent.includes("Society enquiry received"));
    assert.equal(routes.length,2);
    await open();
    assert.equal(await page.locator("#fm-society-societyName").inputValue(),"");
    assert.equal(await page.locator("#fm-society-contactName").count(),0,"reopen starts on the society-details step");
    await fillStepOne();
    assert.equal(await page.locator("#fm-society-contactName").inputValue(),"");
    assert.equal(await page.locator("#fm-society-phone").inputValue(),"");
    assert.equal(await page.locator("#fm-society-message").inputValue(),"");
    assert.equal(await page.locator("#fm-society-consent").isChecked(),false);
  });
} finally { await browser?.close(); await server.close(); }
