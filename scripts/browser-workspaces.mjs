import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import react from "@vitejs/plugin-react";
import { chromium } from "playwright";

// Mounted production components and invoice transport; all identities, profile
// reads and writes below are local fixtures. Nonlocal network access is blocked.
const root = fileURLToPath(new URL("../", import.meta.url));
const cacheDir = await mkdtemp(join(tmpdir(), "letsaimit-workspaces-browser-"));
const entryId = join(root, ".browser-workspaces-fixture.jsx");
const entry = String.raw`
import React from "react";
import { createRoot } from "react-dom/client";
import { StudentBilling } from "/src/features/tracker/StudentBilling.jsx";
import { FeedbackEditor } from "/src/features/tracker/CoachingEditors.jsx";
import { useStudentProfile } from "/src/features/tracker/useStudentProfile.js";
import { todayIST } from "/src/features/tracker/trackerData.js";
import "/src/styles/site.css";
const registrationId="c6fa700e-ce24-4b11-9d5c-7417d7724c01";
const invoiceId="c6fa700e-ce24-4b11-9d5c-7417d7724c02";
const feedbackId="c6fa700e-ce24-4b11-9d5c-7417d7724c03";
const identity=id=>({id,isGoogle:true,email:id+"@example.test"});
const day=new Date(todayIST()+"T00:00:00Z");
day.setUTCDate(day.getUTCDate()-(day.getUTCDay()+6)%7);
const weekStart=day.toISOString().slice(0,10);
const fixture=window.workspaceFixture={
  currentUser:"coach-a",invoiceRequests:[],invoices:new Map(),invoiceRefreshes:0,
  postCheckFailure:new URL(location.href).searchParams.get("failure")||"temporary",
  failPostCheck:false,profileReads:[],failNextProfile:false,holdNextProfile:false,
  saveRevisions:[],savedFeedback:0,draftStates:[],
  backend:{id:feedbackId,registrationId,weekStart,summary:"Old weekly update",nextStep:"Old next step",revision:1,publishedAt:new Date().toISOString(),coachName:"Fixture coach"},
};
fixture.fetchProfile=async options=>{
  fixture.profileReads.push(options.userId);
  if(fixture.failNextProfile){fixture.failNextProfile=false;throw new Error("Fixture profile read offline. Your draft is kept.");}
  const profile={registrationId,childName:"Fixture child",feedback:[structuredClone(fixture.backend)]};
  if(fixture.holdNextProfile){fixture.holdNextProfile=false;return new Promise(resolve=>{fixture.releaseProfile=()=>resolve(profile);});}
  return profile;
};
const client={async rpc(name,params){
  if(name==="create_student_payment_invoice"){
    fixture.invoiceRequests.push(structuredClone(params));
    if(!fixture.invoices.has(params.p_request_id)){
      fixture.invoices.set(params.p_request_id,{id:params.p_request_id,invoiceId,replacementInvoiceId:null,status:"applied"});
      fixture.failPostCheck=true;
    }
    return {data:fixture.invoices.get(params.p_request_id)};
  }
  if(name==="save_coaching_feedback"){
    fixture.saveRevisions.push(params.p_expected_revision);
    if(params.p_expected_revision!==fixture.backend.revision)return {error:{code:"PT409"}};
    fixture.backend={...fixture.backend,summary:params.p_summary,nextStep:params.p_next_step,revision:fixture.backend.revision+1,publishedAt:new Date().toISOString()};
    return {data:structuredClone(fixture.backend)};
  }
  throw new Error("Unexpected fixture RPC: "+name);
}};
async function verifyGoogleUser(){
  if(fixture.failPostCheck){
    fixture.failPostCheck=false;
    if(fixture.postCheckFailure==="identity")return identity("different-account");
    throw new Error("Your Google account could not be checked. Please retry.");
  }
  return identity(fixture.currentUser);
}
const checkAccess=async()=>true;
function InvoiceFixture(){
  const [,refreshRender]=React.useReducer(value=>value+1,0);
  const auth=React.useMemo(()=>({client,user:identity(fixture.currentUser),verifyGoogleUser,checkAccess}),[]);
  const details={profile:{registrationId,billing:{accountStatus:"active",monthlyAmountPaise:500000,nextMonthAmountPaise:500000,nextMonth:todayIST(),outstandingPaise:0,nextDueAt:null,invoices:[],activity:[],account:null,canManageInvoices:true}},loading:false,error:"",refresh(){fixture.invoiceRefreshes++;refreshRender();}};
  return <StudentBilling details={details} auth={auth} onDraftState={React.useCallback(value=>fixture.draftStates.push(value),[])} />;
}
function FeedbackFixture(){
  const [userId,setUserId]=React.useState(fixture.currentUser);
  const auth=React.useMemo(()=>({client,user:identity(userId),verifyGoogleUser,checkAccess}),[userId]);
  const details=useStudentProfile(auth,{registrationId,scope:"coach"});
  fixture.reloadProfile=details.reload;
  fixture.switchUser=id=>{fixture.currentUser=id;setUserId(id);};
  const onDraftState=React.useCallback(value=>fixture.draftStates.push(value),[]);
  const onSaved=()=>{fixture.savedFeedback++;details.refresh();};
  const onLoadLatest=async()=>{const profile=await details.reload();return profile.feedback.find(row=>row.weekStart===weekStart)??null;};
  return <main data-user={userId}>
    {!details.profile?<p role="status">{details.error||"Loading fixture profile…"}</p>
      :<FeedbackEditor key={userId} child={{registrationId}} weekStart={weekStart} saved={details.profile.feedback[0]} auth={auth} onSaved={onSaved} onLoadLatest={onLoadLatest} onDraftState={onDraftState} />}
  </main>;
}
const Component=new URL(location.href).searchParams.get("mode")==="billing"?InvoiceFixture:FeedbackFixture;
createRoot(document.getElementById("root")).render(<React.StrictMode><Component /></React.StrictMode>);
`;

const plugin = {
  name: "workspaces-browser-fixture", enforce: "pre",
  resolveId(id, importer) {
    if (id === "/workspace-fixture.jsx") return entryId;
    if (id.endsWith("studentProfileData.js") && importer?.endsWith("/useStudentProfile.js")) return "\0workspace-fixture-profile";
  },
  load(id) {
    if (id === entryId) return entry;
    if (id === "\0workspace-fixture-profile") return "export const fetchStudentProfile=options=>window.workspaceFixture.fetchProfile(options);";
  },
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      if (new URL(request.url, "http://fixture.invalid").pathname !== "/workspace-fixture/") return next();
      response.setHeader("Content-Type", "text/html");
      response.end('<!doctype html><html><head><title>Workspace browser regressions</title></head><body><div id="root"></div><script type="module" src="/workspace-fixture.jsx"></script></body></html>');
    });
  },
};
const server = await createServer({configFile:false,root,cacheDir,plugins:[plugin,react()],server:{host:"127.0.0.1",port:0,hmr:false},appType:"custom",logLevel:"error"});
let browser;
let checks = 0;
try {
  await server.listen();
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  const channel = process.env.PLAYWRIGHT_CHANNEL === undefined ? "chrome" : process.env.PLAYWRIGHT_CHANNEL;
  browser = await chromium.launch({headless:true,...(channel ? {channel} : {})});
  async function scenario(name, query, run, viewport={width:1440,height:900}) {
    const context = await browser.newContext({viewport});
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error=>errors.push(error.message));
    await page.route("**/*", route=>new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    try {
      await page.goto(origin+"/workspace-fixture/?"+query);
      await run(page);
      assert.deepEqual(errors, [], name+" has no browser runtime errors");
      checks++;
      console.log("PASS workspaces: "+name);
    } finally { await context.close(); }
  }
  async function createInvoice(page) {
    await page.getByRole("button",{name:"Create invoice",exact:true}).click();
    const editor = page.locator(".student-billing-editor");
    await editor.getByLabel("Amount (₹)",{exact:true}).fill("5000");
    await editor.getByLabel("Description",{exact:false}).fill("Fixture camp invoice");
    await editor.getByRole("button",{name:"Create invoice",exact:true}).click();
    await editor.getByRole("alert").waitFor();
    return editor;
  }
  for (const viewport of [{width:1440,height:900},{width:390,height:844}]) {
    await scenario(`post-commit invoice recheck failure freezes payload and replays one request (${viewport.width}px)`,"mode=billing",async page=>{
      const editor = await createInvoice(page);
      assert.match(await editor.getByRole("alert").innerText(),/may have been saved/);
      assert.equal(await editor.getByLabel("Amount (₹)",{exact:true}).isDisabled(),true);
      assert.equal(await editor.getByLabel("Description",{exact:false}).isDisabled(),true);
      assert.equal(await editor.getByLabel("Due date",{exact:true}).isDisabled(),true);
      assert.equal(await page.evaluate(()=>workspaceFixture.invoices.size),1);
      await editor.getByRole("button",{name:"Retry request",exact:true}).click();
      await page.locator(".student-billing-notice").filter({hasText:"Invoice saved."}).waitFor();
      assert.equal(await page.locator(".student-billing-editor").count(),0);
      const result = await page.evaluate(()=>({requests:workspaceFixture.invoiceRequests,invoices:workspaceFixture.invoices.size,refreshes:workspaceFixture.invoiceRefreshes}));
      assert.equal(result.requests.length,2);
      assert.deepEqual(result.requests[1],result.requests[0],"the retry must use the same ID and immutable payload");
      assert.equal(result.invoices,1);
      assert.equal(result.refreshes,1);
    },viewport);
  }
  await scenario("post-commit account switch stays denied without success or a new invoice", "mode=billing&failure=identity", async page=>{
    const editor = await createInvoice(page);
    assert.equal(await editor.getByLabel("Amount (₹)",{exact:true}).isDisabled(),true);
    assert.equal(await editor.getByRole("button",{name:"Retry request",exact:true}).isDisabled(),true);
    assert.equal(await page.locator(".student-billing-notice").count(),0);
    assert.equal(await page.evaluate(()=>workspaceFixture.invoiceRequests.length),1);
  });
  await scenario("feedback conflict loads fresh revision 2 and publishes revision 3", "mode=feedback", async page=>{
    const summary = page.getByLabel("Weekly update",{exact:true});
    await summary.fill("My unsaved coach draft");
    await page.evaluate(()=>{workspaceFixture.backend={...workspaceFixture.backend,summary:"Concurrent revision two",revision:2};});
    await page.getByRole("button",{name:"Publish feedback",exact:true}).click();
    await page.getByRole("alert").filter({hasText:"This row changed"}).waitFor();
    assert.equal(await summary.inputValue(),"My unsaved coach draft");
    const before = await page.evaluate(()=>workspaceFixture.profileReads.length);
    await page.getByRole("button",{name:"Load latest",exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('textarea[aria-label="Weekly update"]')?.value==="Concurrent revision two");
    assert.equal(await page.evaluate(()=>workspaceFixture.profileReads.length),before+1,"Load latest performs a new profile read");
    await summary.fill("Confirmed update revision three");
    await page.getByRole("button",{name:"Publish feedback",exact:true}).click();
    await page.waitForFunction(()=>workspaceFixture.savedFeedback===1);
    assert.deepEqual(await page.evaluate(()=>workspaceFixture.saveRevisions),[1,2]);
    assert.equal(await page.evaluate(()=>workspaceFixture.backend.revision),3);
    assert.equal(await page.evaluate(()=>workspaceFixture.backend.summary),"Confirmed update revision three");
  });
  await scenario("failed feedback reload preserves the dirty draft and permits a fresh retry", "mode=feedback", async page=>{
    const summary = page.getByLabel("Weekly update",{exact:true});
    await summary.fill("Keep this draft after network failure");
    await page.evaluate(()=>{workspaceFixture.failNextProfile=true;workspaceFixture.backend={...workspaceFixture.backend,summary:"Fresh content after retry",revision:2};});
    await page.getByRole("button",{name:"Load latest",exact:true}).click();
    await page.getByRole("alert").filter({hasText:"profile read offline"}).waitFor();
    assert.equal(await summary.inputValue(),"Keep this draft after network failure");
    assert.equal(await summary.isEnabled(),true);
    assert.deepEqual(await page.evaluate(()=>workspaceFixture.draftStates.at(-1)),{dirty:true,busy:false});
    assert.equal(await page.evaluate(()=>workspaceFixture.savedFeedback),0);
    await page.getByRole("button",{name:"Load latest",exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('textarea[aria-label="Weekly update"]')?.value==="Fresh content after retry");
    assert.deepEqual(await page.evaluate(()=>workspaceFixture.draftStates.at(-1)),{dirty:false,busy:false});
  },{width:390,height:844});
  await scenario("pending feedback reload locks the dirty editor until the fresh response arrives", "mode=feedback", async page=>{
    const summary = page.getByLabel("Weekly update",{exact:true});
    await summary.fill("Draft waiting for explicit reload");
    await page.evaluate(()=>{
      workspaceFixture.backend={...workspaceFixture.backend,summary:"Confirmed latest feedback",revision:2};
      workspaceFixture.holdNextProfile=true;
    });
    await page.getByRole("button",{name:"Load latest",exact:true}).click();
    await page.waitForFunction(()=>Boolean(workspaceFixture.releaseProfile));
    assert.equal(await summary.isDisabled(),true);
    assert.equal(await page.getByRole("button",{name:"Publish feedback",exact:true}).isDisabled(),true);
    assert.deepEqual(await page.evaluate(()=>workspaceFixture.draftStates.at(-1)),{dirty:true,busy:true});
    await page.evaluate(()=>workspaceFixture.releaseProfile());
    await page.waitForFunction(()=>document.querySelector('textarea[aria-label="Weekly update"]')?.value==="Confirmed latest feedback");
    assert.equal(await summary.isEnabled(),true);
    assert.deepEqual(await page.evaluate(()=>workspaceFixture.draftStates.at(-1)),{dirty:false,busy:false});
  });
  await scenario("feedback reload rejects an old account's delayed response", "mode=feedback", async page=>{
    await page.getByLabel("Weekly update",{exact:true}).waitFor();
    await page.evaluate(()=>{
      workspaceFixture.backend={...workspaceFixture.backend,summary:"Stale coach A reply",revision:2};
      workspaceFixture.holdNextProfile=true;
      workspaceFixture.oldReload=workspaceFixture.reloadProfile().then(
        ()=>{workspaceFixture.reloadOutcome={status:"resolved"};},
        error=>{workspaceFixture.reloadOutcome={status:"rejected",code:error.code};},
      );
    });
    await page.waitForFunction(()=>Boolean(workspaceFixture.releaseProfile));
    await page.evaluate(()=>{
      workspaceFixture.backend={...workspaceFixture.backend,summary:"Current coach B snapshot",revision:3};
      workspaceFixture.switchUser("coach-b");
    });
    await page.waitForFunction(()=>document.querySelector('main[data-user="coach-b"] textarea')?.value==="Current coach B snapshot");
    await page.evaluate(()=>workspaceFixture.releaseProfile());
    await page.waitForFunction(()=>Boolean(workspaceFixture.reloadOutcome));
    assert.deepEqual(await page.evaluate(()=>workspaceFixture.reloadOutcome),{status:"rejected",code:"identity_changed"});
    assert.equal(await page.getByLabel("Weekly update",{exact:true}).inputValue(),"Current coach B snapshot");
    assert.equal(await page.evaluate(()=>workspaceFixture.savedFeedback),0);
  });
  console.log(`Workspace browser regressions: ${checks} passed; all provider operations mocked.`);
} finally {
  await browser?.close();
  await server.close();
  await rm(cacheDir,{recursive:true,force:true});
}
