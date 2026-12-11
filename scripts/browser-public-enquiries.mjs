import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';

// Real public components and native Supabase submission transport. Only the RPC
// client boundary is mocked; every nonlocal network request is blocked. Database
// constraints and grants are verified separately by the database regression suite.
const root = fileURLToPath(new URL('../', import.meta.url));
function receiptFixture() {
  const rows = new Map();
  const stable=value=>value&&typeof value==='object'&&!Array.isArray(value)?Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([key,item])=>[key,stable(item)])):Array.isArray(value)?value.map(stable):value;
  return {
    execute(payload) {
      const normalized = {...payload, data:Object.fromEntries(Object.entries(payload.data).map(([key,value])=>[key,typeof value==='string'?value.trim():value]))};
      const signature = JSON.stringify(stable(normalized));
      const existing = rows.get(payload.submissionId);
      if (existing && existing.signature !== signature) return {data:null,error:{code:'PT409',message:'fixture_private_conflict'}};
      const receipt = existing?.receipt || {ok:true,id:randomUUID(),submissionId:payload.submissionId,formType:payload.formType,savedAt:'2026-12-11T12:00:00.000Z',duplicate:false};
      if (!existing) rows.set(payload.submissionId,{signature,receipt,kind:payload.formType});
      return {data:{...receipt,duplicate:Boolean(existing)},error:null};
    },
    count:kind=>[...rows.values()].filter(row=>row.kind===kind).length,
  };
}
const entry = `import React from 'react';import {createRoot} from 'react-dom/client';import App from '/src/App.jsx';
import '/src/styles/site.css';import '/src/styles/responsive-footer.css';import '/src/features/schools/schools.css';import '/src/features/events/events.css';import '/src/styles/navigation.css';import '/src/styles/social-dock.css';import '/src/features/stories/parent-stories.css';import '/src/features/stories/coach-story.css';import '/src/styles/site-updates.css';
function Fixture(){const [mounted,setMounted]=React.useState(true);window.publicEnquiryFixture={unmount:()=>setMounted(false)};return mounted?<App/>:<p>Fixture unmounted</p>;}
createRoot(document.getElementById('root')).render(<React.StrictMode><Fixture/></React.StrictMode>);`;
function clientModule(configured) {
  if (!configured) return 'export const getSupabaseClient=()=>null;';
  return `const client={auth:{getUser:async()=>({data:{user:null},error:null}),onAuthStateChange(callback){const timer=setTimeout(()=>callback('INITIAL_SESSION',null),0);return {data:{subscription:{unsubscribe:()=>clearTimeout(timer)}}};}},rpc(name,args){if(name!=='submit_enquiry')return Promise.resolve({data:false,error:null});return {abortSignal:signal=>fetch('/__enquiry-rpc',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,args}),signal}).then(response=>{if(!response.ok)throw new TypeError('Fixture RPC unavailable');return response.json();})};}};export const getSupabaseClient=()=>client;`;
}
async function startServer(configured) {
  const server = await createServer({root,configFile:false,appType:'custom',define:{
    'import.meta.env.VITE_SUPABASE_URL':JSON.stringify(configured?'https://fixture.supabase.co':''),
    'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY':JSON.stringify(configured?'fixture-public-key':''),
    'import.meta.env.VITE_LEAD_ENDPOINT':JSON.stringify(''),
  },plugins:[{name:'public-enquiry-fixture',enforce:'pre',
    resolveId(id){if(id==='/public-enquiry-fixture.jsx')return root+'public-enquiry-fixture.jsx';if(id.endsWith('/lib/supabase.js')||id==='./supabase.js')return '\0public-enquiry-supabase';},
    load(id){if(id===root+'public-enquiry-fixture.jsx')return entry;if(id==='\0public-enquiry-supabase')return clientModule(configured);},
    configureServer(vite){vite.middlewares.use(async(req,res,next)=>{if(!['/schools/','/societies/'].includes(new URL(req.url,'http://fixture.invalid').pathname))return next();res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml(req.url,'<!doctype html><html><head><title>Public enquiry browser regression</title></head><body><div id="root"></div><script type="module" src="/public-enquiry-fixture.jsx"></script></body></html>'));});},
  },react()],server:{host:'127.0.0.1',port:0,hmr:false}});
  await server.listen();return {server,origin:`http://127.0.0.1:${server.httpServer.address().port}`};
}
const artifacts = process.env.BROWSER_ARTIFACT_DIR;
if (artifacts) await mkdir(artifacts,{recursive:true});
const channel = process.env.PLAYWRIGHT_CHANNEL===undefined?'chrome':process.env.PLAYWRIGHT_CHANNEL;
const browser = await chromium.launch({headless:true,...(channel?{channel}:{})});
let passed=0;
async function scenario(name,server,run,{mobile=false}={}) {
  if (process.env.ENQUIRY_CASE_FILTER && !name.includes(process.env.ENQUIRY_CASE_FILTER)) return;
  const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900}});
  const page=await context.newPage();const errors=[];const calls=[];const storage=receiptFixture();
  page.on('pageerror',error=>errors.push(error.message));
  await context.route('**/*',route=>new URL(route.request().url()).origin===server.origin?route.continue():route.abort());
  let reply=(route,payload)=>fulfill(route,storage.execute(payload));
  await page.route(server.origin+'/__enquiry-rpc',async route=>{
    assert.equal(route.request().method(),'POST');
    const request=JSON.parse(route.request().postData());
    assert.equal(request.name,'submit_enquiry');
    assert.deepEqual(Object.keys(request.args),['payload']);
    const payload=request.args.payload;
    assert.ok(['school','society'].includes(payload.formType));
    assert.equal(payload.consent.agreed,true);assert.equal(payload.consent.version,'2026-12-11');
    calls.push(payload);await reply(route,payload);
  });
  try {await run({page,origin:server.origin,calls,storage,setReply:fn=>{reply=fn;}});assert.deepEqual(errors,[],name+' has no browser runtime errors');passed++;console.log('PASS public enquiry: '+name);}
  finally {await context.close();}
}
async function fulfill(route,body) {await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(body)});}
async function school(page,origin) {
  await page.goto(origin+'/schools/');await page.locator('#school-schoolName').fill('Fixture school');await page.locator('#school-contactName').fill('Fixture adult');await page.locator('#school-city').fill('Fixture city');await page.locator('#school-phone').fill('+1 (202) 555-0123');await page.locator('#school-needs').fill('Synthetic enquiry; do not contact.');await page.locator('#school-consent').check();
}
async function openSociety(page) {await page.getByRole('button',{name:'Enquire for your society',exact:true}).first().click();}
async function societyStepOne(page) {
  await page.locator('#fm-society-societyName').fill('Fixture society');await page.locator('#fm-society-locality').fill('Fixture city');await page.locator('#fm-society-childrenCount').fill('Not sure');await page.locator('#fm-society-space').fill('Fixture court');await page.getByRole('button',{name:'Next',exact:true}).click();
}
async function society(page,origin) {
  await page.goto(origin+'/societies/');await openSociety(page);await societyStepOne(page);
  await page.locator('#fm-society-contactName').fill('Fixture adult');await page.locator('#fm-society-phone').fill('+1 (202) 555-0123');await page.locator('#fm-society-role').fill('Resident');await page.locator('#fm-society-message').fill('Synthetic enquiry; do not contact.');await page.locator('#fm-society-consent').check();
}
async function focusedAlert(page) {await page.waitForFunction(()=>document.activeElement?.getAttribute('role')==='alert');}
async function schoolSaved(page) {
  await page.locator('.school-enquiry-notice').waitFor();
  assert.equal(await page.locator('#school-schoolName').inputValue(),'');assert.equal(await page.locator('#school-phone').inputValue(),'');assert.equal(await page.locator('#school-consent').isChecked(),false);
  assert.equal(await page.locator('.sk-submit').isDisabled(),false);
}
async function societySaved(page) {
  await page.waitForFunction(()=>!document.querySelector('#contact-dialog').open&&document.querySelector('.registration-notice')?.textContent.includes('Society enquiry received'));
  assert.equal(await page.evaluate(()=>document.body.classList.contains('form-open')),false);
}
async function assertMobileFits(page,selector) {
  const bounds=await page.locator(selector).evaluate(element=>{const r=element.getBoundingClientRect();return {left:r.left,right:r.right,width:innerWidth,overflow:element.scrollWidth-element.clientWidth};});
  assert.ok(bounds.left>=0&&bounds.right<=bounds.width);assert.ok(bounds.overflow<=1);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
}
try {
const connected=await startServer(true);
try {
  await scenario('school validation and missing consent send no RPC and focus the first invalid control',connected,async({page,origin,calls})=>{
    await page.goto(origin+'/schools/');await page.locator('.sk-submit').click();await page.waitForFunction(()=>document.activeElement.id==='school-schoolName');assert.equal(calls.length,0);
    await school(page,origin);await page.locator('#school-consent').uncheck();await page.locator('.sk-submit').click();await page.waitForFunction(()=>document.activeElement.id==='school-consent');assert.equal(calls.length,0);assert.equal(await page.locator('#school-schoolName').inputValue(),'Fixture school');
  });
  await scenario('school double-submit saves once, disables pending controls and resets after a matching native receipt',connected,async({page,origin,calls,storage,setReply})=>{
    let held;setReply((route,payload)=>{held={route,payload};});await school(page,origin);await page.locator('.sk-form').evaluate(form=>{form.requestSubmit();form.requestSubmit();});await page.waitForFunction(()=>document.querySelector('.sk-submit').disabled);await page.waitForTimeout(60);
    assert.equal(calls.length,1);assert.equal(await page.locator('#school-schoolName').isDisabled(),true);assert.equal(await page.locator('#school-consent').isDisabled(),true);
    await fulfill(held.route,storage.execute(held.payload));await schoolSaved(page);assert.equal(storage.count('school'),1);
    if(artifacts){await page.locator('.school-enquiry-notice').scrollIntoViewIfNeeded();await page.screenshot({path:join(artifacts,'school-native-confirmed-desktop.png'),animations:'disabled'});}
  });
  await scenario('school confirmation is page-level, dismissible and automatically expires',connected,async({page,origin})=>{
    await school(page,origin);await page.clock.install();await page.locator('.sk-submit').click();await schoolSaved(page);
    assert.equal(await page.locator('.school-enquiry-notice').getAttribute('role'),'status');
    await page.clock.fastForward(10001);await page.locator('.school-enquiry-notice').waitFor({state:'detached'});
    await school(page,origin);await page.locator('.sk-submit').click();await schoolSaved(page);await page.getByRole('button',{name:'Dismiss notification',exact:true}).click();await page.locator('.school-enquiry-notice').waitFor({state:'detached'});
  });
  await scenario('school committed response loss preserves answers and retry receives the same native receipt',connected,async({page,origin,calls,storage,setReply})=>{
    setReply(async(route,payload)=>{storage.execute(payload);await route.abort('failed');});await school(page,origin);await page.locator('.sk-submit').click();await focusedAlert(page);assert.equal(storage.count('school'),1);assert.equal(await page.locator('#school-schoolName').inputValue(),'Fixture school');assert.equal(await page.locator('#school-consent').isChecked(),true);
    setReply((route,payload)=>fulfill(route,storage.execute(payload)));await page.getByRole('button',{name:'Retry save',exact:true}).click();await schoolSaved(page);assert.equal(calls.length,2);assert.equal(calls[0].submissionId,calls[1].submissionId);assert.equal(storage.count('school'),1);
  });
  await scenario('school refresh restores an uncertain draft unchecked and reuses its saved request identity',connected,async({page,origin,calls,storage,setReply})=>{
    setReply(async(route,payload)=>{storage.execute(payload);await route.abort('failed');});await school(page,origin);await page.locator('.sk-submit').click();await focusedAlert(page);await page.reload();
    await page.waitForFunction(()=>document.querySelector('#school-schoolName')?.value==='Fixture school');assert.equal(await page.locator('#school-consent').isChecked(),false);assert.equal(calls.length,1);
    await page.locator('.sk-submit').click();await page.waitForFunction(()=>document.activeElement.id==='school-consent');assert.equal(calls.length,1);
    setReply((route,payload)=>fulfill(route,storage.execute(payload)));await page.locator('#school-consent').check();await page.locator('.sk-submit').click();await schoolSaved(page);assert.equal(calls[0].submissionId,calls[1].submissionId);assert.equal(storage.count('school'),1);
  });
  await scenario('school timeout after commit keeps answers and safely retries without another stored enquiry',connected,async({page,origin,calls,storage,setReply})=>{
    setReply((_route,payload)=>{storage.execute(payload);});await school(page,origin);await page.clock.install();await page.locator('.sk-submit').click();await page.waitForTimeout(60);assert.equal(calls.length,1);await page.clock.fastForward(25001);await focusedAlert(page);assert.match(await page.locator('.fm-save-error').innerText(),/took too long/);assert.equal(await page.locator('#school-schoolName').inputValue(),'Fixture school');
    setReply((route,payload)=>fulfill(route,storage.execute(payload)));await page.getByRole('button',{name:'Retry save',exact:true}).click();await schoolSaved(page);assert.equal(calls[0].submissionId,calls[1].submissionId);assert.equal(storage.count('school'),1);
  });
  await scenario('school mismatched native receipt stays an error with the original draft',connected,async({page,origin,calls,storage,setReply})=>{
    setReply((route,payload)=>fulfill(route,{data:{ok:true,id:randomUUID(),formType:'society',submissionId:payload.submissionId,savedAt:'2026-12-11T12:00:00Z',duplicate:false},error:null}));await school(page,origin);await page.locator('.sk-submit').click();await focusedAlert(page);assert.equal(await page.locator('#school-schoolName').inputValue(),'Fixture school');assert.equal(await page.locator('.school-enquiry-notice').count(),0);assert.equal(storage.count('school'),0);assert.equal(calls.length,1);
  });
  await scenario('school mobile native save resets fields and fits the viewport',connected,async({page,origin,storage})=>{
    await school(page,origin);await assertMobileFits(page,'.sk-form');await page.locator('.sk-submit').click();await schoolSaved(page);assert.equal(storage.count('school'),1);if(artifacts)await page.screenshot({path:join(artifacts,'school-native-confirmed-mobile.png'),animations:'disabled'});
  },{mobile:true});
  await scenario('society validation and missing consent retain both steps and send no RPC',connected,async({page,origin,calls})=>{
    await page.goto(origin+'/societies/');await openSociety(page);await page.getByRole('button',{name:'Next',exact:true}).click();await page.waitForFunction(()=>document.activeElement.id==='fm-society-societyName');assert.equal(calls.length,0);
    await societyStepOne(page);await page.locator('#fm-society-contactName').fill('Fixture adult');await page.locator('#fm-society-phone').fill('+1 (202) 555-0123');await page.locator('#fm-society-role').fill('Resident');await page.getByRole('button',{name:'Send enquiry',exact:true}).click();await page.waitForFunction(()=>document.activeElement.id==='fm-society-consent');assert.equal(calls.length,0);assert.equal(await page.locator('#contact-dialog').evaluate(e=>e.open),true);
  });
  await scenario('society double-submit locks X Escape and backdrop, then receipt closes and resets both steps',connected,async({page,origin,calls,storage,setReply})=>{
    let held;setReply((route,payload)=>{held={route,payload};});await society(page,origin);await page.locator('form[data-form-mode=society]').evaluate(form=>{form.requestSubmit();form.requestSubmit();});await page.waitForTimeout(80);assert.equal(calls.length,1);assert.equal(await page.getByRole('button',{name:'Close enquiry panel'}).isDisabled(),true);
    await page.evaluate(()=>document.querySelector('.fm-close').click());await page.keyboard.press('Escape');await page.mouse.click(2,2);assert.equal(await page.locator('#contact-dialog').evaluate(e=>e.open),true);
    await fulfill(held.route,storage.execute(held.payload));await societySaved(page);assert.equal(storage.count('society'),1);await openSociety(page);assert.equal(await page.locator('#fm-society-societyName').inputValue(),'');await societyStepOne(page);assert.equal(await page.locator('#fm-society-contactName').inputValue(),'');assert.equal(await page.locator('#fm-society-consent').isChecked(),false);
  });
  await scenario('society native server error preserves draft, focuses the alert and retries its original ID',connected,async({page,origin,calls,storage,setReply})=>{
    setReply(route=>fulfill(route,{data:null,error:{code:'42501',message:'fixture_private_permission_detail'}}));await society(page,origin);await page.getByRole('button',{name:'Send enquiry',exact:true}).click();await focusedAlert(page);assert.equal(await page.locator('#contact-dialog').evaluate(e=>e.open),true);assert.equal(await page.locator('#fm-society-contactName').inputValue(),'Fixture adult');assert.doesNotMatch(await page.locator('.fm-save-error').innerText(),/fixture_private/);
    setReply((route,payload)=>fulfill(route,storage.execute(payload)));await page.getByRole('button',{name:'Retry save',exact:true}).click();await societySaved(page);assert.equal(calls[0].submissionId,calls[1].submissionId);assert.equal(storage.count('society'),1);
  });
  await scenario('society committed response loss survives refresh and reopened form with unchecked consent',connected,async({page,origin,calls,storage,setReply})=>{
    setReply(async(route,payload)=>{storage.execute(payload);await route.abort('failed');});await society(page,origin);await page.getByRole('button',{name:'Send enquiry',exact:true}).click();await focusedAlert(page);await page.reload();await openSociety(page);
    if(await page.locator('#fm-society-societyName').count()){assert.equal(await page.locator('#fm-society-societyName').inputValue(),'Fixture society');await page.getByRole('button',{name:'Next',exact:true}).click();}
    assert.equal(await page.locator('#fm-society-contactName').inputValue(),'Fixture adult');assert.equal(await page.locator('#fm-society-consent').isChecked(),false);assert.equal(calls.length,1);
    setReply((route,payload)=>fulfill(route,storage.execute(payload)));await page.locator('#fm-society-consent').check();await page.getByRole('button',{name:/^(Send enquiry|Retry save)$/}).click();await societySaved(page);assert.equal(calls[0].submissionId,calls[1].submissionId);assert.equal(storage.count('society'),1);
  });
  await scenario('society page-level confirmation dismisses automatically and restores opener focus',connected,async({page,origin})=>{
    await society(page,origin);await page.clock.install();await page.getByRole('button',{name:'Send enquiry',exact:true}).click();await societySaved(page);
    await page.waitForFunction(()=>document.activeElement?.dataset.action==='society');await page.clock.fastForward(10001);await page.locator('.registration-notice').waitFor({state:'detached'});
  });
  await scenario('society mobile dialog fits and closes after its native save receipt',connected,async({page,origin,storage})=>{
    await society(page,origin);await assertMobileFits(page,'#contact-dialog');if(artifacts)await page.screenshot({path:join(artifacts,'society-native-draft-mobile.png'),animations:'disabled'});await page.getByRole('button',{name:'Send enquiry',exact:true}).click();await societySaved(page);assert.equal(storage.count('society'),1);if(artifacts)await page.screenshot({path:join(artifacts,'society-native-confirmed-mobile.png'),animations:'disabled'});
  },{mobile:true});
  await scenario('school late native receipt after unmount cannot resurrect confirmation',connected,async({page,origin,setReply,storage})=>{
    let held;setReply((route,payload)=>{held={route,payload};});await school(page,origin);await page.locator('.sk-submit').click();await page.waitForTimeout(80);await page.evaluate(()=>publicEnquiryFixture.unmount());await fulfill(held.route,storage.execute(held.payload));await page.waitForTimeout(80);assert.equal(await page.locator('.school-enquiry-notice').count(),0);assert.equal(await page.getByText('Fixture unmounted').count(),1);assert.equal(storage.count('school'),1);
  });

  for(const kind of ['school','society']) await scenario(kind+' blocked tab storage still permits first submit and same-page safe retry',connected,async({page,origin,calls,storage,setReply})=>{
    if(kind==='school') await page.addInitScript(()=>{Object.defineProperty(window,'sessionStorage',{get(){throw new DOMException('Fixture storage blocked','SecurityError');}});});
    else await page.addInitScript(()=>{
      const now=Date.now()-1000;
      sessionStorage.setItem('letsaimit.enquiry.draft.society.v1',JSON.stringify({values:{societyName:'Stale fixture society',locality:'Stale city',contactName:'Stale adult',phone:'+12025550199',role:'Manager',childrenCount:'2',space:'Stale court',message:'Stale snapshot'},submissionId:null,signature:null,step:1,savedAt:now,expiresAt:now+30*60*1000}));
      const originalSet=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){if(this===window.sessionStorage)throw new DOMException('Fixture write blocked','SecurityError');return originalSet.call(this,key,value);};
    });
    setReply(async(route,payload)=>{storage.execute(payload);await route.abort('failed');});
    if(kind==='school'){await school(page,origin);await page.locator('.sk-submit').click();}else{await society(page,origin);await page.getByRole('button',{name:'Send enquiry',exact:true}).click();}
    await focusedAlert(page);assert.equal(storage.count(kind),1);
    if(kind==='society'){
      assert.equal(calls[0].data.societyName,'Fixture society');
      await page.getByRole('button',{name:'Close enquiry panel',exact:true}).click();await openSociety(page);
      assert.equal(await page.locator('#fm-society-contactName').inputValue(),'Fixture adult');
      assert.equal(await page.locator('#fm-society-message').inputValue(),'Synthetic enquiry; do not contact.');
      assert.equal(await page.locator('#fm-society-consent').isChecked(),false);
      assert.equal(calls.length,1,'reopening a draft does not renew consent or send it');
      await page.locator('#fm-society-consent').check();
    }
    setReply((route,payload)=>fulfill(route,storage.execute(payload)));await page.getByRole('button',{name:'Retry save',exact:true}).click();
    if(kind==='school')await schoolSaved(page);else await societySaved(page);
    assert.equal(calls.length,2);assert.equal(calls[0].submissionId,calls[1].submissionId);assert.equal(storage.count(kind),1);
    if(kind==='society')assert.equal(calls[1].data.societyName,'Fixture society','fresh in-memory answers win over the older readable tab snapshot');
  });
} finally {await connected.server.close();}
const unavailable=await startServer(false);
try {
  for(const kind of ['school','society']) await scenario(kind+' unavailable database preserves the draft and never reports a saved enquiry',unavailable,async({page,origin,calls})=>{
    if(kind==='school'){await school(page,origin);await page.locator('.sk-submit').click();}else{await society(page,origin);await page.getByRole('button',{name:'Send enquiry',exact:true}).click();}
    await focusedAlert(page);assert.equal(calls.length,0);assert.equal(await page.locator('.school-enquiry-notice,.registration-notice').count(),0);
    if(kind==='school')assert.equal(await page.locator('#school-schoolName').inputValue(),'Fixture school');else{assert.equal(await page.locator('#contact-dialog').evaluate(e=>e.open),true);assert.equal(await page.locator('#fm-society-contactName').inputValue(),'Fixture adult');}
  });
} finally {await unavailable.server.close();}
console.log(`Public enquiries: ${passed} mounted scenarios passed; actual UI and native Supabase transport with mocked RPC receipts; no live writes.`);
} finally {await browser.close();}
