import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import react from "@vitejs/plugin-react";
import { chromium } from "playwright";

// Actual admin component mounted with a synthetic, in-memory RPC fixture. No provider connection.
const root = fileURLToPath(new URL("../", import.meta.url));
const cacheDir = await mkdtemp(join(tmpdir(), "letsaimit-parent-onboarding-"));
const artifacts = process.env.BROWSER_ARTIFACT_DIR;
if (artifacts) await mkdir(artifacts, { recursive: true });
const entry = String.raw`
import React from 'react';import{createRoot}from'react-dom/client';import ParentOnboarding from '/src/features/admin/ParentOnboarding.jsx';
import '/src/styles/site.css';import '/src/features/admin/admin.css';
const child={id:'20000000-0000-4000-8000-000000000001',childName:'Synthetic child',age:'9',school:'',sport:'',community:'Synthetic community',linkedRegistrationId:null};
const family=(n,held=false)=>({id:'10000000-0000-4000-8000-'+String(n).padStart(12,'0'),revision:1,parentName:held?'Held guardian':'Active guardian',email:held?'held@example.test':'active@example.test',phone:'+919876543210',phoneCountry:'IN',community:'Synthetic community',address:'',children:[{...child,id:'20000000-0000-4000-8000-'+String(n).padStart(12,'0')}],claimedAt:null,profileComplete:true,eligible:!held,holdReason:held?'Source record is inactive':'',source:{spreadsheetId:'synthetic-sheet',sheetId:123,rowNumber:held?6:5},state:held?'held':'unclaimed',readinessIssues:held?['inactive_source']:[],invitation:null});
const fixture={families:[family(1),family(2,true)],dispatchEnabled:false,calls:[],mutations:0,access:true,user:'admin-a',mode:'success',holdNext:false,held:[],signout:null};
window.parentOnboardingFixture=fixture;
const copy=v=>structuredClone(v);
async function execute(name,args){
 fixture.calls.push({name,args:copy(args)});
 if(!fixture.access)return {data:null,error:{code:'42501'}};
 if(name==='list_parent_profile_onboarding'){
  const result={data:copy({dispatchEnabled:fixture.dispatchEnabled,families:fixture.families}),error:null};
  if(fixture.holdNext){fixture.holdNext=false;await new Promise(resolve=>fixture.held.push(resolve));}
  if(fixture.mode==='read-failure')return {data:null,error:{code:'XX000',message:'Private provider detail'}};
  return result;
 }
 if(name==='create_parent_profile_invitation'){
  if(fixture.mode==='failure')return {data:null,error:{code:'XX000',message:'Private provider detail'}};
  if(fixture.mode==='conflict')return {data:null,error:{code:'PT409'}};
  const row=fixture.families.find(f=>f.id===args.p_family_id);
  if(!row||row.revision!==args.p_expected_revision||!row.eligible)return {data:null,error:{code:'PT409'}};
  row.revision++;row.invitation={id:'30000000-0000-4000-8000-000000000001',state:'pending',expiresAt:args.p_expires_at,sentAt:null,attempts:0,failureCode:''};fixture.mutations++;
  return {data:{ok:true,family:copy(row),invitation:copy(row.invitation)},error:null};
 }
 if(name==='cancel_parent_profile_invitation'){
  const row=fixture.families.find(f=>f.id===args.p_family_id);
  if(!row||row.revision!==args.p_expected_revision||row.invitation?.state!=='pending')return {data:null,error:{code:'PT409'}};
  row.revision++;row.invitation.state='cancelled';fixture.mutations++;
  return {data:{ok:true,family:copy(row)},error:null};
 }
 throw new Error('Unexpected fixture RPC');
}
function Page(){const[user,setUser]=React.useState(fixture.user);fixture.setUser=value=>{fixture.user=value;setUser(value);};
 const checkAccess=React.useCallback(async()=>fixture.access&&fixture.user===user,[user]);
 const client=React.useMemo(()=>({rpc:execute}),[]);const headingRef=React.useRef(),navigationRef=React.useRef();
 return <div className="adm-app"><aside className="adm-sidebar" aria-hidden="true"/><div className="adm-workspace"><div className="adm-content"><ParentOnboarding key={user} auth={{user:{id:user,email:user+'@example.test'},client,checkAccess}} headingRef={headingRef} navigationRef={navigationRef}/></div></div></div>;
}createRoot(document.getElementById('root')).render(<Page/>);`;
const server = await createServer({ root, cacheDir, configFile: false, appType: "custom", plugins: [{ name: "parent-onboarding-fixture", enforce: "pre", resolveId(id) { if (id === "/parent-onboarding-fixture.jsx") return root + ".browser-parent-onboarding-fixture.jsx"; }, load(id) { if (id === root + ".browser-parent-onboarding-fixture.jsx") return entry; }, configureServer(vite) { vite.middlewares.use(async (req, res, next) => { if (new URL(req.url, "http://fixture.invalid").pathname !== "/admin/") return next(); res.setHeader("Content-Type", "text/html"); res.end(await vite.transformIndexHtml(req.url, '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Private parent onboarding fixture</title></head><body><div id="root"></div><script type="module" src="/parent-onboarding-fixture.jsx"></script></body></html>')); }); } }, react()], server: { host: "127.0.0.1", port: 0, hmr: false }, logLevel: "error" });
let browser, passed = 0;
const check = (value, message) => { assert.ok(value, message); passed += 1; };
try {
  await server.listen();
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  const channel = process.env.PLAYWRIGHT_CHANNEL === undefined ? "chrome" : process.env.PLAYWRIGHT_CHANNEL;
  browser = await chromium.launch({ headless: true, ...(channel ? { channel } : {}) });
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage(), failures = [];
    page.on("pageerror", error => failures.push(error.message));
    await page.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    try {
      await page.goto(`${origin}/admin/?view=parents`);
      await page.getByRole("button", { name: /Active guardian/ }).waitFor();
      check(await page.getByText("Invitation email delivery is paused.", { exact: true }).isVisible(), "initial dispatch stays paused");
      check(await page.evaluate(() => parentOnboardingFixture.calls.every(c => c.name === "list_parent_profile_onboarding")), "loading does not mutate or send");
      await page.getByRole("button", { name: /Held guardian/ }).click();
      await page.getByText("Source record is inactive", { exact: false }).waitFor();
      check(await page.getByText("Source record is inactive", { exact: false }).isVisible(), "held reason visible");
      check(await page.getByRole("button", { name: "Prepare invitation", exact: true }).count() === 0, "held family has no prepare control");
      await page.getByRole("button", { name: /Active guardian/ }).click();
      await page.getByRole("button", { name: "Prepare invitation", exact: true }).waitFor();
      await page.getByText("Preview invitation email", { exact: true }).click();
      const preview = page.locator(".parent-onboarding-preview");
      check((await preview.innerText()).includes("active@example.test") && !(await preview.innerText()).includes("Synthetic child"), "email preview includes recipient and excludes child details");
      const prepare = page.getByRole("button", { name: "Prepare invitation", exact: true });
      check(await prepare.isDisabled(), "recipient review unchecked and required");
      await page.getByRole("checkbox").check();
      await page.evaluate(() => { parentOnboardingFixture.mode = "failure"; });
      await prepare.click();
      await page.getByRole("alert").waitFor();
      check(await page.getByRole("checkbox").isChecked(), "server failure preserves review choice");
      check(!(await page.getByRole("alert").innerText()).includes("Private provider detail"), "provider failure stays private");
      await page.evaluate(() => { parentOnboardingFixture.mode = "success"; });
      await prepare.click();
      await page.getByText("Invitation prepared. Email delivery is paused.", { exact: true }).waitFor();
      check(await page.getByRole("button", { name: "Prepare invitation", exact: true }).count() === 0, "confirmed preparation removes repeat-create control");
      check(await page.getByRole("button", { name: "Cancel invitation", exact: true }).isVisible(), "pending invitation can be cancelled");
      check(await page.evaluate(() => parentOnboardingFixture.dispatchEnabled === false && parentOnboardingFixture.mutations === 1 && !parentOnboardingFixture.calls.some(c => /dispatch|claim_parent_claim|begin_parent/.test(c.name))), "prepare changes only pending fixture job, never gate or send");
      const geometry = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth, controls: [...document.querySelectorAll("button,input,summary")].map(e => { const r = e.getBoundingClientRect(); return { label: e.textContent || e.getAttribute("aria-label") || e.type, left: r.left, right: r.right }; }) }));
      check(geometry.document <= viewport.width && geometry.body <= viewport.width, "onboarding view has no horizontal overflow");
      if (artifacts) {
        await writeFile(join(artifacts, `parent-onboarding-${viewport.width}.json`), JSON.stringify(geometry, null, 2));
        await page.screenshot({ path: join(artifacts, `parent-onboarding-${viewport.width}.png`), fullPage: true, animations: "disabled" });
      }
      await page.getByRole("button", { name: "Cancel invitation", exact: true }).click();
      await page.getByText("Invitation cancelled.", { exact: true }).waitFor();
      check(await prepare.isDisabled(), "confirmed cancel resets review checkbox before next preparation");
      await page.evaluate(() => { const family = parentOnboardingFixture.families[0]; family.invitation.state = "sent"; family.invitation.expiresAt = new Date(Date.now() - 1000).toISOString(); family.invitation.sentAt = new Date(Date.now() - 86400000).toISOString(); });
      await page.getByRole("button", { name: "Refresh parent profiles", exact: true }).click();
      await page.locator('[aria-label="Claim invitation"]').getByText("Expired", { exact: true }).waitFor();
      await prepare.waitFor();
      check(await prepare.isDisabled(), "expired sent invitation offers replacement only after a fresh recipient review");
      check(await page.evaluate(() => parentOnboardingFixture.mutations === 2), "expiry/refresh alone does not prepare or resend");
      await page.getByRole("checkbox").check(); await prepare.click();
      await page.getByText("Invitation prepared. Email delivery is paused.", { exact: true }).waitFor();
      check(await page.evaluate(() => parentOnboardingFixture.mutations === 3 && parentOnboardingFixture.families[0].invitation.state === "pending"), "reviewed expired sent replacement reaches explicit create RPC");
      await page.evaluate(() => { const family = parentOnboardingFixture.families[0]; family.invitation = null; family.children[0].age = ""; family.profileComplete = false; family.readinessIssues = ["child_age_missing", "programme_pending"]; });
      await page.getByRole("button", { name: "Refresh parent profiles", exact: true }).click();
      await page.getByText("Details need confirmation", { exact: true }).waitFor();
      await prepare.waitFor();
      check(await prepare.isDisabled(), "missing-age draft can be invited after recipient review, while profile stays incomplete");
      await page.getByRole("checkbox").check(); await prepare.click();
      await page.getByText("Invitation prepared. Email delivery is paused.", { exact: true }).waitFor();
      check(await page.evaluate(() => { const family = parentOnboardingFixture.families[0]; return parentOnboardingFixture.mutations === 4 && family.children[0].age === "" && family.profileComplete === false; }), "inviting an age-pending parent does not fabricate age or a completed profile");
      await page.evaluate(() => { const invitation = parentOnboardingFixture.families[0].invitation; Object.assign(invitation, { state: "sent", sentAt: new Date().toISOString(), ccRequired: true, ccRecipients: ["staff-a@example.test", "staff-b@example.test"], deliveryReceipt: { version: 1, attempt: 1, phase: "smtp", parent: "accepted", cc: ["accepted", "unknown"], uniqueEnvelopeCount: 3 } }); });
      await page.getByRole("button", { name: "Refresh parent profiles", exact: true }).click();
      await page.getByText(/Admin copy roles: 1 SMTP accepted, 0 rejected, 1 unknown/).waitFor();
      check(await page.getByText(/3 unique message recipients including the guardian/).isVisible() && await page.getByRole("button", { name: "Prepare invitation", exact: true }).count() === 0, "partial admin copies keep accepted guardian sent without a repeat-send control");
      await page.evaluate(() => { parentOnboardingFixture.families[0].invitation.deliveryReceipt = null; });
      await page.getByRole("button", { name: "Refresh parent profiles", exact: true }).click();
      await page.getByText("Required admin copies have no recorded SMTP result yet.", { exact: true }).waitFor();
      check(await page.getByText(/Admin copy roles: 0 SMTP accepted/).count() === 0, "missing CC receipt remains unknown rather than fabricated zero successes");
      await page.evaluate(() => { Object.assign(parentOnboardingFixture.families[0].invitation, { ccRequired: false, ccRecipients: null, deliveryReceipt: null }); });
      await page.getByRole("button", { name: "Refresh parent profiles", exact: true }).click();
      await page.getByText("No CC receipt recorded on this invitation.", { exact: true }).waitFor();
      check(await page.getByText("No CC receipt recorded on this invitation.", { exact: true }).isVisible(), "historical invitation does not invent copy delivery results");
      await page.evaluate(() => { const invitation = parentOnboardingFixture.families[0].invitation; invitation.state = "unconfirmed"; invitation.expiresAt = new Date(Date.now() - 1000).toISOString(); });
      await page.getByRole("button", { name: "Refresh parent profiles", exact: true }).click();
      await page.getByText("Delivery is uncertain.", { exact: false }).waitFor();
      check(await page.getByRole("button", { name: "Prepare invitation", exact: true }).count() === 0 && await page.getByRole("button", { name: "Cancel invitation", exact: true }).count() === 0, "even expired uncertain SMTP has no automatic resend/cancel affordance");
      await page.evaluate(() => { parentOnboardingFixture.holdNext = true; });
      await page.getByRole("button", { name: "Refresh parent profiles", exact: true }).click();
      await page.waitForFunction(() => parentOnboardingFixture.held.length === 1);
      await page.evaluate(() => { parentOnboardingFixture.access = false; parentOnboardingFixture.setUser("outsider"); parentOnboardingFixture.held.splice(0).forEach(resolve => resolve()); });
      await page.getByText("Parent profiles not loaded", { exact: true }).waitFor();
      check(await page.getByText("active@example.test", { exact: true }).count() === 0 && await page.getByText("Synthetic child", { exact: true }).count() === 0, "account switch discards delayed old private rows");
      check(failures.length === 0, "no runtime errors");
    } finally { await context.close(); }
  }
  console.log(`Parent onboarding mounted browser checks passed: ${passed}. Synthetic RPCs only; no provider, production or email activity.`);
} finally { if (browser) await browser.close(); await server.close(); await rm(cacheDir, { recursive: true, force: true }); }
