import assert from "node:assert/strict";
import { mkdtemp, rm, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import react from "@vitejs/plugin-react";
import { chromium } from "playwright";

// Real App/claim/profile components with synthetic local identity, RPC and mail.
// No connected cookies, customer data, Google exchange, SMTP or financial writes.
const root = fileURLToPath(new URL("../", import.meta.url));
const cacheDir = await mkdtemp(join(tmpdir(), "letsaimit-parent-claim-browser-"));
const entryId = join(root, ".browser-parent-claim-fixture.jsx");
const artifactDir = process.env.PARENT_CLAIM_BROWSER_ARTIFACT_DIR;
const entry = String.raw`
import React from "react";
import { createRoot } from "react-dom/client";
import App from "/src/App.jsx";
import ParentProfiles from "/src/features/parent/ParentProfiles.jsx";
import { captureParentClaimIntent } from "/src/lib/parentClaimIntent.js";
import "/src/styles/site.css";
import "/src/styles/type-scale.css";
const scenario=new URL(location.href).searchParams.get("scenario")||"default";
const token="a".repeat(64);
const family={id:"a1000000-0000-4000-8000-000000000001",revision:1,parentName:"Fixture guardian",email:"guardian@example.test",phone:"+919876543210",phoneCountry:"IN",community:"",address:"Fixture address",profileComplete:true,children:[{id:"a1000000-0000-4000-8000-000000000002",childName:"Fixture child",age:"8",school:"",sport:"",community:""}]};
const dashboard=scenario.startsWith("dashboard");
if(scenario.startsWith("profile")||dashboard)family.claimedAt="2026-12-24T10:00:00Z";
if(scenario==="siblings"||scenario==="dashboard-siblings")family.children.push({id:"a1000000-0000-4000-8000-000000000003",childName:"Fixture sibling",age:"6",school:"",sport:"",community:""});
const identity=id=>({id,email:id==="guardian-a"?family.email:"other@example.test",isGoogle:true,displayName:id==="guardian-a"?"Fixture guardian":"Other account"});
const f=window.parentClaimFixture={scenario,token,family,requests:[],googleStarts:[],claimed:false,claimCommits:0,saveCommits:0,holdPreview:scenario==="late-preview",heldPreview:[],holdClaim:false,failNextClaim:scenario==="validation",postCheckFailure:scenario==="ambiguous",failPostCheck:false,failNextSave:false,savedPayloads:[],malformedClaim:scenario==="malformed-claim",malformedSave:scenario==="profile-malformed"};
const client={async rpc(name,parameters){
  f.requests.push({name,parameters:structuredClone(parameters)});
  if(["confirm_parent_profile_claim","save_my_parent_profile"].includes(name)&&/[\u0000-\u001f\u007f]/u.test(parameters.p_profile?.address||""))return {error:{code:"22023"}};
  if(name==="preview_parent_profile_claim"){
    if(f.auth.user?.id!=="guardian-a"||scenario==="expired")return {error:{code:"PT410"}};
    const data={family:structuredClone(f.family),expiresAt:"2026-12-31T00:00:00Z",consentVersion:"2026-12-24",termsVersion:"2026-11-05",claimed:false};
    if(f.holdPreview)return new Promise(resolve=>f.heldPreview.push(()=>resolve({data})));
    return {data};
  }
  if(name==="confirm_parent_profile_claim"){
    if(f.failNextClaim){f.failNextClaim=false;return {error:{code:"22023"}};}
    const duplicate=f.claimed;
    if(!duplicate){f.family={...f.family,...structuredClone(parameters.p_profile),revision:f.family.revision+1,claimedAt:"2026-12-24T10:00:00Z"};f.claimed=true;f.claimCommits++;}
    const result={data:{ok:true,family:structuredClone(f.family),claimedAt:f.family.claimedAt,duplicate}};
    if(f.malformedClaim){f.malformedClaim=false;result.data.family.claimedAt=null;result.data.family.revision=parameters.p_expected_revision;}
    if(f.postCheckFailure){f.postCheckFailure=false;f.failPostCheck=true;}
    if(f.holdClaim)return new Promise(resolve=>{f.releaseClaim=()=>resolve(result);});
    return result;
  }
  if(name==="has_coaching_assignments")return {data:false};
  if(name==="list_my_tracker")return {data:{children:[],attendance:[],feedback:[]}};
  if(name==="list_my_billing")return {data:{invoices:[],accounts:[],settings:{enabled:false}}};
  if(name==="list_my_registrations")return {data:[]};
  if(name==="list_my_parent_profiles"){
    if(f.failProfiles)return {error:{code:"network_error"}};
    return {data:{families:f.auth.user.id==="guardian-a"?[structuredClone(f.family)]:[]}};
  }
  if(name==="save_my_parent_profile"){
    f.savedPayloads.push(structuredClone(parameters));
    if(f.failNextSave){f.failNextSave=false;return {error:{code:"22023"}};}
    if(parameters.p_expected_revision!==f.family.revision)return {error:{code:"PT409"}};
    f.family={...f.family,...structuredClone(parameters.p_profile),revision:f.family.revision+1};f.saveCommits++;
    const result={data:{ok:true,family:structuredClone(f.family)}};
    if(f.malformedSave){f.malformedSave=false;result.data.family.revision=parameters.p_expected_revision;result.data.family.children[0].school="";}
    return result;
  }
  throw new Error("Unexpected fixture RPC "+name);
}};
f.auth={client,phase:scenario==="signedout"?"signed_out":"denied",user:scenario==="signedout"?null:identity(scenario==="wrong"?"guardian-b":"guardian-a"),error:"",
  verifyGoogleUser:async()=>{if(f.failPostCheck){f.failPostCheck=false;throw new Error("Google identity temporarily unavailable");}return f.auth.user;},
  signIn:async target=>{f.googleStarts.push(target);},signOut:async()=>{},checkAccess:async()=>false};
f.failProfiles=scenario==="dashboard-retry";
history.replaceState(null,"",dashboard?"/parent/":scenario.startsWith("profile")?"/parent/?view=profile":"/parent/claim/#token="+token);
localStorage.setItem("letsaimit-analytics-consent-v1","yes");
window.dataLayer=[];window.gtag=function(){window.dataLayer.push(Array.from(arguments));};
captureParentClaimIntent();
function Fixture(){
  const [,render]=React.useReducer(x=>x+1,0);
  f.switchAccount=id=>{f.holdPreview=false;f.auth={...f.auth,user:identity(id)};render();};
  f.refresh=()=>render();
  return scenario.startsWith("profile")?<ParentProfiles key={f.auth.user.id} auth={f.auth} active/>:<App/>;
}
createRoot(document.getElementById("root")).render(<React.StrictMode><Fixture/></React.StrictMode>);
`;
const plugin = {
  name: "parent-claim-browser-fixture", enforce: "pre",
  resolveId(id, importer) {
    if (id === "/parent-claim-fixture.jsx") return entryId;
    if (id.endsWith("/context/AdminAuth.jsx") || (id.endsWith("AdminAuth.jsx") && importer?.includes("/src/"))) return "\0parent-claim-auth";
  },
  load(id) {
    if (id === entryId) return entry;
    if (id === "\0parent-claim-auth") return "export const useAdminAuth=()=>window.parentClaimFixture.auth;export const AdminAuthProvider=({children})=>children;";
  },
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      if (new URL(request.url, "http://fixture.invalid").pathname !== "/parent-claim-fixture/") return next();
      response.setHeader("Content-Type", "text/html");
      response.end('<!doctype html><html><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>Private parent claim regression</title></head><body><div id="root"></div><script type="module" src="/parent-claim-fixture.jsx"></script></body></html>');
    });
  },
};
const server = await createServer({configFile:false,root,cacheDir,plugins:[plugin,react()],server:{host:"127.0.0.1",port:0,hmr:false},appType:"custom",logLevel:"error"});
let browser, checks = 0;
try {
  await server.listen();
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  const channel = process.env.PLAYWRIGHT_CHANNEL === undefined ? "chrome" : process.env.PLAYWRIGHT_CHANNEL;
  browser = await chromium.launch({headless:true,...(channel ? {channel} : {})});
  if (artifactDir) await mkdir(artifactDir, {recursive:true,mode:0o700});
  async function scenario(name, kind, run, viewport={width:1440,height:900}) {
    const context = await browser.newContext({viewport});
    const page = await context.newPage(); const errors = [], external = [];
    page.on("pageerror", error=>errors.push(error.message));
    await page.route("**/*", route=>{if(new URL(route.request().url()).origin===origin)return route.continue();external.push(route.request().url());return route.abort();});
    try {
      await page.goto(origin+"/parent-claim-fixture/?scenario="+kind);
      await run(page);
      assert.deepEqual(errors, [], name+" has no runtime errors");
      assert.ok(external.every(url=>!/(?:google-analytics|googletagmanager|accounts\.google|supabase)/.test(url)), name+" never contacts a real auth/analytics/backend provider");
      assert.deepEqual(await page.evaluate(()=>window.dataLayer),[],name+" sends no GA event or private URL");
      checks++; console.log("PASS parent claim: "+name);
    } catch (cause) {
      console.error(JSON.stringify({scenario:name,errors,body:(await page.locator("body").innerText()).slice(0,2000)}));
      throw cause;
    } finally { await context.close(); }
  }
  const claims = page=>page.evaluate(()=>parentClaimFixture.requests.filter(r=>r.name==="confirm_parent_profile_claim").length);
  async function consent(page) {
    await page.getByRole("checkbox").nth(0).check(); await page.getByRole("checkbox").nth(1).check();
  }
  await scenario("signed-out invitation strips token, shows no household, and preserves only private return path", "signedout", async page=>{
    await page.getByRole("button",{name:"Continue with Google",exact:true}).waitFor();
    assert.equal(new URL(page.url()).hash,"");
    assert.equal(await page.getByText("Fixture child",{exact:true}).count(),0);
    assert.equal(await page.evaluate(()=>parentClaimFixture.requests.length),0);
    await page.getByRole("button",{name:"Continue with Google",exact:true}).click();
    assert.deepEqual(await page.evaluate(()=>parentClaimFixture.googleStarts),["/parent/claim/"]);
    assert.ok(await page.evaluate(()=>sessionStorage.getItem("letsaimit.parent-claim.intent.v1").includes(parentClaimFixture.token)));
    assert.equal(await claims(page),0);
  });
  for (const viewport of [{width:1440,height:900},{width:390,height:844}]) {
    await scenario(`explicit review, unchecked consent, atomic corrected claim and cleared browser token (${viewport.width}px)`, "default", async page=>{
      await page.getByLabel("Parent or guardian name",{exact:true}).waitFor();
      assert.equal(new URL(page.url()).hash,"");
      assert.equal(await claims(page),0);
      assert.equal(await page.getByRole("checkbox").nth(0).isChecked(),false); assert.equal(await page.getByRole("checkbox").nth(1).isChecked(),false);
      await page.getByLabel("School (optional)",{exact:true}).fill("Updated fixture school");
      const typedAddress="House 12,\n  Example Road\nBengaluru 560001";
      await page.locator('textarea[autocomplete="street-address"]').fill(typedAddress);
      await page.getByRole("button",{name:"Confirm and claim profile",exact:true}).click();
      await page.getByRole("alert").waitFor(); assert.equal(await claims(page),0);
      assert.equal(await page.getByLabel("School (optional)",{exact:true}).inputValue(),"Updated fixture school");
      assert.equal(await page.locator('textarea[autocomplete="street-address"]').inputValue(),typedAddress);
      if (artifactDir) await page.screenshot({path:join(artifactDir,`claim-review-${viewport.width}.png`),fullPage:true});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await consent(page);
      await page.evaluate(()=>parentClaimFixture.holdClaim=true);
      await page.getByRole("button",{name:"Confirm and claim profile",exact:true}).click();
      await page.getByRole("button",{name:"Confirming…",exact:true}).waitFor();
      assert.equal(await page.getByLabel("Parent or guardian name",{exact:true}).isDisabled(),true);
      assert.equal(await claims(page),1);
      await page.evaluate(()=>parentClaimFixture.releaseClaim());
      await page.getByRole("link",{name:"Open my profile",exact:true}).waitFor();
      assert.equal(await page.getByRole("checkbox").count(),0);
      assert.equal(await page.evaluate(()=>sessionStorage.getItem("letsaimit.parent-claim.intent.v1")),null);
      assert.equal(await page.evaluate(()=>parentClaimFixture.claimCommits),1);
      assert.equal(await page.evaluate(()=>parentClaimFixture.family.children[0].school),"Updated fixture school");
      assert.equal(await page.evaluate(()=>parentClaimFixture.family.address),"House 12, Example Road Bengaluru 560001");
      assert.equal(await page.evaluate(()=>parentClaimFixture.requests.find(r=>r.name==="confirm_parent_profile_claim").parameters.p_profile.address),"House 12, Example Road Bengaluru 560001");
      assert.equal(await page.getByRole("link",{name:"Open my profile",exact:true}).getAttribute("href"),"/parent/?view=profile");
      if (artifactDir) await page.screenshot({path:join(artifactDir,`claim-success-${viewport.width}.png`),fullPage:true});
    },viewport);
  }
  await scenario("wrong account and expired invitation reveal no child details and never consume", "wrong", async page=>{
    await page.getByRole("alert").waitFor(); assert.equal(await page.getByLabel("Child’s name",{exact:true}).count(),0); assert.equal(await claims(page),0);
    assert.equal(await page.getByRole("link",{name:"Open my profile",exact:true}).getAttribute("href"),"/parent/?view=profile");
    await page.getByRole("button",{name:"Use another Google account",exact:true}).click();
    assert.deepEqual(await page.evaluate(()=>parentClaimFixture.googleStarts),["/parent/claim/"]);
  });
  await scenario("server expiry remains unavailable rather than an empty or activated profile", "expired", async page=>{
    await page.getByRole("alert").waitFor(); assert.equal(await page.getByLabel("Child’s name",{exact:true}).count(),0); assert.equal(await claims(page),0);
    assert.equal(await page.getByRole("link",{name:"Open my profile",exact:true}).getAttribute("href"),"/parent/?view=profile");
  });
  await scenario("siblings retain separate stable child IDs in one household claim", "siblings", async page=>{
    await page.getByLabel("Child’s name",{exact:true}).nth(1).waitFor();
    assert.equal(await page.getByLabel("Child’s name",{exact:true}).count(),2);
    await consent(page); await page.getByRole("button",{name:"Confirm and claim profile",exact:true}).click();
    await page.getByRole("link",{name:"Open my profile",exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>parentClaimFixture.family.children.length),2);
    assert.equal(await page.evaluate(()=>new Set(parentClaimFixture.family.children.map(c=>c.id)).size),2);
  });
  await scenario("server validation keeps draft and unchecked/explicit consent state without a receipt", "validation", async page=>{
    await page.getByLabel("Child’s name",{exact:true}).fill("Corrected fixture child");
    await consent(page); await page.getByRole("button",{name:"Confirm and claim profile",exact:true}).click();
    await page.getByRole("alert").waitFor();
    assert.equal(await page.getByLabel("Child’s name",{exact:true}).inputValue(),"Corrected fixture child");
    assert.equal(await page.getByRole("checkbox").nth(0).isChecked(),true);
    assert.equal(await page.getByRole("link",{name:"Open my profile",exact:true}).count(),0);
    assert.equal(await page.evaluate(()=>parentClaimFixture.claimCommits),0);
    await page.getByRole("button",{name:"Confirm and claim profile",exact:true}).click();
    await page.getByRole("link",{name:"Open my profile",exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>parentClaimFixture.claimCommits),1);
  });
  await scenario("committed but unverified claim freezes payload and confirms via one idempotent retry", "ambiguous", async page=>{
    await page.getByLabel("Child’s name",{exact:true}).waitFor(); await consent(page);
    await page.getByRole("button",{name:"Confirm and claim profile",exact:true}).click();
    await page.getByRole("button",{name:"Retry same claim",exact:true}).waitFor();
    assert.equal(await page.getByLabel("Child’s name",{exact:true}).isDisabled(),true);
    assert.equal(await page.evaluate(()=>parentClaimFixture.claimCommits),1);
    await page.getByRole("button",{name:"Retry same claim",exact:true}).click();
    await page.getByRole("link",{name:"Open my profile",exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>parentClaimFixture.claimCommits),1);
    const requests=await page.evaluate(()=>parentClaimFixture.requests.filter(r=>r.name==="confirm_parent_profile_claim"));
    assert.equal(requests.length,2); assert.deepEqual(requests[0].parameters,requests[1].parameters);
  });
  await scenario("ok:true without a claimed family/next revision keeps invitation and draft until a valid duplicate receipt", "malformed-claim", async page=>{
    await page.getByLabel("Child’s name",{exact:true}).waitFor();
    await page.getByLabel("School (optional)",{exact:true}).fill("Receipt-verified school"); await consent(page);
    await page.getByRole("button",{name:"Confirm and claim profile",exact:true}).click();
    await page.getByRole("button",{name:"Retry same claim",exact:true}).waitFor();
    assert.equal(await page.getByRole("link",{name:"Open my profile",exact:true}).count(),0);
    assert.equal(await page.getByLabel("School (optional)",{exact:true}).inputValue(),"Receipt-verified school");
    assert.equal(await page.getByLabel("School (optional)",{exact:true}).isDisabled(),true);
    assert.ok(await page.evaluate(()=>sessionStorage.getItem("letsaimit.parent-claim.intent.v1")));
    await page.getByRole("button",{name:"Retry same claim",exact:true}).click();
    await page.getByRole("link",{name:"Open my profile",exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>parentClaimFixture.claimCommits),1);
    assert.equal(await page.evaluate(()=>sessionStorage.getItem("letsaimit.parent-claim.intent.v1")),null);
    const requests=await page.evaluate(()=>parentClaimFixture.requests.filter(r=>r.name==="confirm_parent_profile_claim"));
    assert.deepEqual(requests[0].parameters,requests[1].parameters);
  });
  await scenario("late preview after account switching cannot expose the previous household", "late-preview", async page=>{
    await page.waitForFunction(()=>parentClaimFixture.heldPreview.length>0);
    await page.evaluate(()=>parentClaimFixture.switchAccount("guardian-b"));
    await page.getByRole("alert").waitFor();
    await page.evaluate(()=>parentClaimFixture.heldPreview.forEach(release=>release()));
    await page.waitForTimeout(50);
    assert.equal(await page.getByLabel("Child’s name",{exact:true}).count(),0);
    assert.equal(await page.getByText("Fixture child",{exact:true}).count(),0);
    assert.equal(await claims(page),0);
  });
  await scenario("a failed family read can retry without showing a false empty dashboard", "dashboard-retry", async page=>{
    const retry=page.getByRole("button",{name:"Try again",exact:true});
    await retry.waitFor();
    assert.equal(await page.getByText("No requests yet",{exact:true}).count(),0);
    await page.evaluate(()=>parentClaimFixture.failProfiles=false);
    await retry.click();
    await page.getByText("Fixture child",{exact:true}).waitFor();
    assert.equal(await page.getByRole("alert").count(),0);
  });
  for (const viewport of [{width:1440,height:900},{width:390,height:844}]) {
    await scenario(`claimed children appear without registrations and clear on account switch (${viewport.width}px)`, viewport.width===390?"dashboard-siblings":"dashboard", async page=>{
      const dashboard=page.getByRole("region",{name:"Your registrations and trials"});
      await dashboard.getByText("Fixture child",{exact:true}).waitFor();
      await dashboard.getByText(/Age 8\b/).waitFor();
      if(viewport.width===390){
        await dashboard.getByText("Fixture sibling",{exact:true}).waitFor();
        await dashboard.getByText(/Age 6\b/).waitFor();
      }
      assert.equal(await dashboard.getByText("No requests yet",{exact:true}).count(),0);
      assert.equal(await dashboard.getByRole("link",{name:"Register your child",exact:true}).count(),0);
      assert.equal(await dashboard.getByRole("list",{name:"Submitted requests"}).count(),0);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await dashboard.getByRole("link",{name:"Open my profile",exact:true}).click();
      await page.getByRole("button",{name:"Edit profile",exact:true}).waitFor();
      await page.getByRole("link",{name:"My requests",exact:true}).click();
      await dashboard.getByText("Fixture child",{exact:true}).waitFor();
      await page.evaluate(()=>parentClaimFixture.switchAccount("guardian-b"));
      await dashboard.getByText("No requests yet",{exact:true}).waitFor();
      await dashboard.getByRole("link",{name:"Register your child",exact:true}).waitFor();
      assert.equal(await page.getByText(/Fixture (child|sibling)/).count(),0);
      assert.ok(await page.evaluate(()=>parentClaimFixture.requests.every(r=>r.name.startsWith("list_my_")||r.name==="has_coaching_assignments")));
    },viewport);
    await scenario(`owned profile shows unknown operational details and closes/reset editor only after saved receipt (${viewport.width}px)`, "profile", async page=>{
      await page.getByRole("button",{name:"Edit profile",exact:true}).waitFor();
      await page.getByText(/We’ll update your programme, batch and fee details soon\./).waitFor();
      assert.ok(await page.getByText("We’ll update this soon.",{exact:true}).count()>0);
      await page.getByRole("button",{name:"Edit profile",exact:true}).click();
      await page.getByLabel("School (optional)",{exact:true}).fill("Saved fixture school");
      const typedAddress="House 21,\n \tAnother Road\nBengaluru 560002";
      await page.locator('textarea[autocomplete="street-address"]').fill(typedAddress);
      await page.evaluate(()=>parentClaimFixture.failNextSave=true);
      await page.getByRole("button",{name:"Save profile",exact:true}).click();
      await page.getByRole("alert").waitFor();
      assert.equal(await page.getByLabel("School (optional)",{exact:true}).inputValue(),"Saved fixture school");
      assert.equal(await page.locator('textarea[autocomplete="street-address"]').inputValue(),typedAddress);
      assert.equal(await page.evaluate(()=>parentClaimFixture.saveCommits),0);
      await page.getByRole("button",{name:"Save profile",exact:true}).click();
      await page.getByRole("status").filter({hasText:"Your profile is saved."}).waitFor();
      assert.equal(await page.getByRole("button",{name:"Save profile",exact:true}).count(),0);
      assert.equal(await page.evaluate(()=>parentClaimFixture.saveCommits),1);
      assert.equal(await page.evaluate(()=>parentClaimFixture.family.address),"House 21, Another Road Bengaluru 560002");
      assert.ok(await page.evaluate(()=>parentClaimFixture.savedPayloads.every(p=>p.p_profile.address==="House 21, Another Road Bengaluru 560002")));
      await page.getByRole("button",{name:"Edit profile",exact:true}).click();
      assert.equal(await page.getByLabel("School (optional)",{exact:true}).inputValue(),"Saved fixture school");
      assert.equal(await page.locator('textarea[autocomplete="street-address"]').inputValue(),"House 21, Another Road Bengaluru 560002");
      assert.equal(await page.getByRole("alert").count(),0);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if (artifactDir) await page.screenshot({path:join(artifactDir,`owned-profile-editor-${viewport.width}.png`),fullPage:true});
      await page.getByRole("button",{name:"Cancel",exact:true}).click();
      assert.equal(await page.getByRole("button",{name:"Save profile",exact:true}).count(),0);
    },viewport);
  }
  await scenario("malformed save receipt keeps editor/draft without success; revision-safe retry recovers actual saved details", "profile-malformed", async page=>{
    await page.getByRole("button",{name:"Edit profile",exact:true}).click();
    await page.getByLabel("School (optional)",{exact:true}).fill("Actually saved fixture school");
    await page.getByRole("button",{name:"Save profile",exact:true}).click();
    await page.getByRole("button",{name:"Retry same save",exact:true}).waitFor();
    assert.equal(await page.getByRole("status").filter({hasText:"Your profile is saved."}).count(),0);
    assert.equal(await page.getByLabel("School (optional)",{exact:true}).inputValue(),"Actually saved fixture school");
    assert.equal(await page.getByLabel("School (optional)",{exact:true}).isDisabled(),true);
    await page.getByRole("button",{name:"Retry same save",exact:true}).click();
    await page.getByRole("button",{name:"Load latest profile",exact:true}).waitFor();
    await page.getByRole("button",{name:"Load latest profile",exact:true}).click();
    await page.getByRole("alert").waitFor({state:"detached"});
    assert.equal(await page.getByLabel("School (optional)",{exact:true}).inputValue(),"Actually saved fixture school");
    assert.equal(await page.evaluate(()=>parentClaimFixture.saveCommits),1);
    const requests=await page.evaluate(()=>parentClaimFixture.savedPayloads);
    assert.equal(requests.length,2); assert.deepEqual(requests[0],requests[1]);
    await page.getByRole("button",{name:"Cancel",exact:true}).click();
  });
  console.log(`Parent claim browser checks passed: ${checks}`);
} finally {
  await browser?.close(); await server.close(); await rm(cacheDir,{recursive:true,force:true});
}
