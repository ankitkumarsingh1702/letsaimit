import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createServer } from "vite";

// Actual mounted provider/dialog; every Auth, function and database operation is
// an in-memory fixture. No cloud identity is created, revoked or deleted.
const root = fileURLToPath(new URL("..", import.meta.url));
const firstId = "199e2509-611c-420e-87b0-8d3bdd0223e3";
const otherId = "6dc48f51-e34c-4d12-be9f-9292835872aa";
const cacheDir = await mkdtemp(join(tmpdir(), "letsaimit-deletion-browser-"));
const mockClient = `
const id = ${JSON.stringify(firstId)};
const user = value => ({ id:value, email:'fixture@example.test', app_metadata:{provider:'google'} });
const fixture = window.deletionFixture = {
  remoteUser:user(id), gone:false, signOutCalls:0, settled:0, calls:[],
  status:new URL(location.href).searchParams.get('status') || 'none',
};
let listener;
fixture.switchUser = value => {
  fixture.remoteUser=user(value); fixture.gone=false;
  listener?.('SIGNED_IN',{user:fixture.remoteUser,access_token:'fixture-session-token'});
};
const client = {
  auth:{
    async getUser(){return fixture.gone ? {data:{user:null},error:{status:401}} : {data:{user:fixture.remoteUser},error:null};},
    async getSession(){return {data:{session:{user:fixture.remoteUser,access_token:'fixture-session-token'}},error:null};},
    onAuthStateChange(callback){listener=callback; return {data:{subscription:{unsubscribe(){listener=null;}}}};},
    async signOut(){fixture.signOutCalls++; listener?.('SIGNED_OUT',null);return {error:null};},
  },
  async rpc(){return {data:false,error:null};},
  functions:{async invoke(name, options){
    if(name!=='delete-account')throw new Error('unexpected_function');
    const {body}=options;
    fixture.calls.push({mode:body.mode || 'delete',expectedUserId:body.expectedUserId,retainedBearer:options.headers?.Authorization==='Bearer fixture-session-token'});
    if(body.mode==='status')return {data:{ok:true,status:fixture.status,deletedUserId:body.expectedUserId},error:null};
    await new Promise(resolve => {
      fixture.finishReceipt=(status='deleted')=>{fixture.status=status;fixture.reply={data:{ok:true,status,deletedUserId:body.expectedUserId},error:null};resolve();};
      fixture.dropReceipt=()=>{fixture.status='deleted';fixture.reply={error:new Error('fixture_response_lost')};resolve();};
      fixture.refuseOwner=()=>{fixture.reply={error:{context:new Response(JSON.stringify({ok:false,code:'owner_protected'}),{status:409})}};resolve();};
    });
    return fixture.reply;
  }},
};
export function getSupabaseClient(){return client;}
`;
const entry = `
import React from 'react';
import {createRoot} from 'react-dom/client';
import {AdminAuthProvider,useAdminAuth} from '/src/context/AdminAuth.jsx';
import DeleteAccountPanel,{AccountDeletionNotice} from '/src/features/account/DeleteAccountPanel.jsx';
function Harness(){
  const auth=useAdminAuth();
  const fixture=window.deletionFixture;
  fixture.auth=auth;
  fixture.current={phase:auth.phase,userId:auth.user?.id || null,deletionStatus:auth.deletionStatus || null};
  const panelAuth={...auth,deleteAccount:async options=>{try{return await auth.deleteAccount(options);}finally{fixture.settled++;}}};
  return React.createElement(React.Fragment,null,
    React.createElement('h1',null,'Local account deletion regression'),
    React.createElement('p',{'data-testid':'phase'},auth.phase),
    React.createElement(AccountDeletionNotice,{status:auth.deletionStatus}),
    auth.user?.isGoogle && !['checking','signing_in','signing_out'].includes(auth.phase) ? React.createElement(DeleteAccountPanel,{auth:panelAuth}) : null);
}
createRoot(document.getElementById('root')).render(React.createElement(AdminAuthProvider,null,React.createElement(Harness)));
`;
const html = '<!doctype html><html><head><meta charset="utf-8"><title>Account deletion regression fixture</title></head><body><main id="root"></main><script type="module" src="/__deletion-entry.jsx"></script></body></html>';
let browser;
const server = await createServer({
  root, cacheDir, configFile:false,
  server:{host:"127.0.0.1",port:0,hmr:false},
  plugins:[{
    name:"local-account-deletion-fixture",enforce:"pre",
    resolveId(id){if(id==="/__deletion-entry.jsx")return join(root,"__deletion-entry.jsx");},
    load(id){
      if(id.endsWith("/src/lib/supabase.js"))return mockClient;
      if(id.endsWith("/__deletion-entry.jsx"))return entry;
    },
    configureServer(instance){instance.middlewares.use(async (request,response,next)=>{
      if(request.url?.startsWith("/account-deletion-fixture")){
        response.setHeader("Content-Type","text/html");
        response.end(await instance.transformIndexHtml(request.url,html));
      }else if(request.url==="/favicon.ico"){response.statusCode=204;response.end();}
      else next();
    });},
  }],
});
try {
  await server.listen();
  const port = server.httpServer.address().port;
  const origin = `http://127.0.0.1:${port}`;
  const channel = process.env.PLAYWRIGHT_CHANNEL === undefined ? "chrome" : process.env.PLAYWRIGHT_CHANNEL;
  browser = await chromium.launch({headless:true,...(channel ? {channel} : {})});
  let checks=0;
  async function run(name, callback, status="none") {
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    const pageErrors=[], externalRequests=[];
    page.on("pageerror",error=>pageErrors.push(error.message));
    await page.route("**/*",route=>{
      if(new URL(route.request().url()).origin===origin)return route.continue();
      externalRequests.push(route.request().url());return route.abort();
    });
    try {
      await page.goto(`${origin}/account-deletion-fixture?status=${status}`);
      await page.waitForFunction(id=>window.deletionFixture?.current?.userId===id,firstId);
      await callback(page);
      assert.deepEqual(pageErrors,[],`${name}: runtime errors`);
      assert.deepEqual(externalRequests,[],`${name}: cloud requests must never occur`);
      checks++;console.log(`PASS ${name}`);
    }finally{await page.close();}
  }
  async function begin(page,button="Delete account") {
    await page.getByRole("button",{name:button,exact:true}).click();
    const dialog=page.getByRole("dialog");
    await dialog.waitFor({state:"visible"});
    assert.equal(await dialog.getByRole("checkbox").isChecked(),false);
    assert.equal(await dialog.getByRole("button",{name:"Delete account",exact:true}).isEnabled(),false);
    await dialog.getByRole("checkbox").check();
    await dialog.getByRole("button",{name:"Delete account",exact:true}).click();
    await page.waitForFunction(()=>typeof window.deletionFixture.finishReceipt==='function');
  }
  async function finish(page,status="deleted") {
    await page.evaluate(value=>window.deletionFixture.finishReceipt(value),status);
    await page.waitForFunction(()=>window.deletionFixture.settled===1);
  }
  async function assertCompleted(page,status="deleted") {
    await page.waitForFunction(value=>window.deletionFixture.current.deletionStatus===value,status);
    assert.equal(await page.locator("dialog[open]").count(),0);
    assert.equal(await page.evaluate(()=>window.deletionFixture.signOutCalls),1);
    assert.equal(await page.evaluate(()=>window.deletionFixture.current.userId),null);
  }
  await run("confirmed deletion closes and shows its receipt",async page=>{
    await begin(page);await finish(page);await assertCompleted(page);
    await page.getByRole("status").filter({hasText:"Account deleted"}).waitFor();
    await page.getByRole("button",{name:"Dismiss notification"}).click();
    assert.equal(await page.getByRole("status").count(),0);
  });
  await run("confirmed deletion notice expires without another blocking step",async page=>{
    await begin(page);await page.clock.install();await finish(page);await assertCompleted(page);
    await page.clock.fastForward(6001);
    assert.equal(await page.getByRole("status").count(),0);
  });
  await run("auth loss and focus before receipt still clean up and confirm",async page=>{
    await begin(page);
    await page.evaluate(()=>{window.deletionFixture.gone=true;window.dispatchEvent(new Event('focus'));});
    await page.waitForFunction(()=>window.deletionFixture.current.userId===null);
    await finish(page);await assertCompleted(page);
  });
  await run("a lost final response performs one read-only retained-session recovery",async page=>{
    await begin(page);
    await page.evaluate(()=>{window.deletionFixture.gone=true;window.dispatchEvent(new Event('focus'));});
    await page.waitForFunction(()=>window.deletionFixture.current.userId===null);
    await page.evaluate(()=>window.deletionFixture.dropReceipt());
    await page.waitForFunction(()=>window.deletionFixture.settled===1);
    await assertCompleted(page);
    const calls=await page.evaluate(()=>window.deletionFixture.calls);
    assert.equal(calls.filter(call=>call.mode==='delete').length,1);
    const reads=calls.filter(call=>call.mode==='status');
    assert.equal(reads.length,2,"one initial status read plus one recovery read");
    assert.equal(reads[1].retainedBearer,true);
    assert.equal(reads[1].expectedUserId,firstId);
  });
  for(const switchBack of [false,true])await run(switchBack ? "switching back cannot revive a stale deletion receipt" : "another account is never signed out by a stale receipt",async page=>{
    await begin(page);
    await page.evaluate(id=>window.deletionFixture.switchUser(id),otherId);
    await page.waitForFunction(id=>window.deletionFixture.current.userId===id,otherId);
    if(switchBack){await page.evaluate(id=>window.deletionFixture.switchUser(id),firstId);await page.waitForFunction(id=>window.deletionFixture.current.userId===id,firstId);}
    await finish(page);
    const state=await page.evaluate(()=>({...window.deletionFixture.current,signOutCalls:window.deletionFixture.signOutCalls}));
    assert.equal(state.userId,switchBack?firstId:otherId);assert.equal(state.deletionStatus,null);assert.equal(state.signOutCalls,0);
  });
  await run("an explicit sign-out suppresses the old operation's notice",async page=>{
    await begin(page);await page.evaluate(()=>window.deletionFixture.auth.signOut());
    await finish(page);
    assert.equal(await page.evaluate(()=>window.deletionFixture.signOutCalls),1);
    assert.equal(await page.evaluate(()=>window.deletionFixture.current.deletionStatus),null);
  });
  await run("stalled cleanup is reported truthfully after closing",async page=>{
    await begin(page);await finish(page,"stalled");await assertCompleted(page,"stalled");
    const notice=await page.getByRole("status").textContent();
    assert.match(notice,/deletion has paused/);assert.match(notice,/same Google account/);assert.doesNotMatch(notice,/in progress|Account deleted/);
  });
  await run("stalled intent requires a fresh explicit confirmation before retry",async page=>{
    await page.getByRole("button",{name:"Retry deletion",exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>window.deletionFixture.calls.filter(call=>call.mode==='delete').length),0);
    await begin(page,"Retry deletion");await finish(page,"deleting");await assertCompleted(page,"deleting");
    assert.equal(await page.evaluate(()=>window.deletionFixture.calls.filter(call=>call.mode==='delete').length),1);
  },"stalled");
  await run("owner refusal preserves consent and focuses its error without retry",async page=>{
    await begin(page);
    await page.evaluate(()=>window.deletionFixture.refuseOwner());
    await page.waitForFunction(()=>window.deletionFixture.settled===1);
    const dialog=page.getByRole("dialog");
    assert.equal(await dialog.isVisible(),true);assert.equal(await dialog.getByRole("checkbox").isChecked(),true);
    await dialog.getByRole("alert").filter({hasText:"Transfer ownership"}).waitFor();
    assert.equal(await dialog.getByRole("alert").evaluate(element=>element===document.activeElement),true);
    assert.equal(await page.evaluate(()=>window.deletionFixture.signOutCalls),0);
    assert.equal(await page.evaluate(()=>window.deletionFixture.calls.filter(call=>call.mode==='status').length),1,"owner denial is not an ambiguous transport failure");
  });
  await run("busy deletion locks Escape and backdrop dismissal",async page=>{
    await begin(page);await page.keyboard.press("Escape");await page.mouse.click(2,2);
    assert.equal(await page.getByRole("dialog").isVisible(),true);
    await finish(page);await assertCompleted(page);
  });
  console.log(`Account deletion browser regressions: ${checks} passed; all provider operations mocked.`);
} finally {
  await browser?.close();
  await server.close();
  await rm(cacheDir,{recursive:true,force:true});
}
