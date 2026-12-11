import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';

// Actual public UI -> actual saveLead fetch -> actual Apps Script contract in a
// private in-memory workbook. No request is allowed to reach Google or a sender.
const root = fileURLToPath(new URL('../', import.meta.url));
const endpoint = 'https://script.google.com/macros/s/public-enquiry-fixture/exec';
const appsScript = await readFile(new URL('../integrations/google-sheets/Code.gs', import.meta.url), 'utf8');
function storageFixture() {
  const sheets = new Map();
  const context = vm.createContext({
    ContentService: { MimeType: {JSON:'json'}, createTextOutput(content) { return {content,setMimeType(){return this;}}; } },
    PropertiesService: { getScriptProperties:()=>({getProperty:()=> 'fixture-workbook'}) },
    LockService: { getScriptLock:()=>({tryLock:()=>true,releaseLock(){}}) },
    Utilities: { DigestAlgorithm:{SHA_256:'sha256'}, Charset:{UTF_8:'utf8'}, computeDigest:(_a,input)=>[...createHash('sha256').update(input).digest()] },
    SpreadsheetApp: { openById:()=>({getSheetByName:name=>sheets.get(name)}),flush(){} },
  });
  vm.runInContext(appsScript,context);
  for (const kind of ['trial','enrol','society','school']) {
    const rows=[Array.from(context.headersFor_(kind))];
    const sheet={rows,getLastRow:()=>rows.length,getMaxRows:()=>1000,getRange(row,column,height=1,width=1){
      return {setNumberFormat(){return this;},setValues(values){values.forEach((value,i)=>{rows[row-1+i]=[...value];});return this;},
        getValues:()=>Array.from({length:height},(_,i)=>(rows[row-1+i]||[]).slice(column-1,column-1+width)),
        createTextFinder(value){return {matchEntireCell(){return this;},findNext(){const i=rows.findIndex((r,index)=>index>=row-1&&index<row-1+height&&r[column-1]===value);return i<0?null:{getRow:()=>i+1};}};}};
    }};
    sheets.set(vm.runInContext(`LEAD_SCHEMAS.${kind}.tab`,context),sheet);
  }
  return {post:payload=>JSON.parse(context.doPost({postData:{contents:JSON.stringify(payload)}}).content),count:kind=>sheets.get(kind==='school'?'Schools':'Societies').rows.length-1};
}
const entry = `import React from 'react';import {createRoot} from 'react-dom/client';import App from '/src/App.jsx';
import '/src/styles/site.css';import '/src/features/schools/schools.css';import '/src/styles/navigation.css';
function Fixture(){const [mounted,setMounted]=React.useState(true);window.publicEnquiryFixture={unmount:()=>setMounted(false)};return mounted?<App/>:<p>Fixture unmounted</p>;}
createRoot(document.getElementById('root')).render(<React.StrictMode><Fixture/></React.StrictMode>);`;
async function startServer(configured) {
  const server=await createServer({root,configFile:false,appType:'custom',define:{'import.meta.env.VITE_LEAD_ENDPOINT':JSON.stringify(configured?endpoint:'')},
    plugins:[{name:'public-enquiry-fixture',enforce:'pre',
      resolveId(id){if(id==='/public-enquiry-fixture.jsx')return root+'public-enquiry-fixture.jsx';if(id.endsWith('/lib/supabase.js')||id==='./supabase.js')return '\0public-enquiry-supabase';},
      load(id){if(id===root+'public-enquiry-fixture.jsx')return entry;if(id==='\0public-enquiry-supabase')return 'export const getSupabaseClient=()=>null;';},
      configureServer(vite){vite.middlewares.use(async(req,res,next)=>{if(!['/schools/','/societies/'].includes(new URL(req.url,'http://fixture.invalid').pathname))return next();res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml(req.url,'<!doctype html><html><head><title>Public enquiry browser regression</title></head><body><div id="root"></div><script type="module" src="/public-enquiry-fixture.jsx"></script></body></html>'));});},
    },react()],server:{host:'127.0.0.1',port:0,hmr:false}});
  await server.listen();return {server,origin:`http://127.0.0.1:${server.httpServer.address().port}`};
}
const artifacts=process.env.BROWSER_ARTIFACT_DIR;
if(artifacts)await mkdir(artifacts,{recursive:true});
const channel=process.env.PLAYWRIGHT_CHANNEL===undefined?'chrome':process.env.PLAYWRIGHT_CHANNEL;
const browser=await chromium.launch({headless:true,...(channel?{channel}:{})});
let passed=0;
async function scenario(name,server,run,{mobile=false,configured=true}={}){
  const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900}});
  const page=await context.newPage();const errors=[];const calls=[];const storage=storageFixture();
  page.on('pageerror',error=>errors.push(error.message));
  await context.route('**/*',route=>new URL(route.request().url()).origin===server.origin?route.continue():route.abort());
  let reply=async(route,payload)=>fulfill(route,storage.post(payload));
  if(configured)await page.route(endpoint,async route=>{const request=route.request();assert.equal(request.method(),'POST');assert.match(request.headers()['content-type'],/^text\/plain/);const payload=JSON.parse(request.postData());calls.push(payload);await reply(route,payload);});
  try{await run({page,origin:server.origin,calls,storage,setReply:fn=>{reply=fn;}});assert.deepEqual(errors,[],name+' has no browser runtime errors');passed++;console.log('PASS public enquiry: '+name);}
  finally{await context.close();}
}
async function fulfill(route,body){await route.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:JSON.stringify(body)});}
async function school(page,origin){
  await page.goto(origin+'/schools/');await page.locator('#school-schoolName').fill('Fixture school');await page.locator('#school-contactName').fill('Fixture adult');await page.locator('#school-city').fill('Fixture city');await page.locator('#school-phone').fill('+1 (202) 555-0123');await page.locator('#school-needs').fill('Synthetic enquiry; do not contact.');await page.locator('#school-consent').check();
}
async function society(page,origin){
  await page.goto(origin+'/societies/');await page.getByRole('button',{name:'Enquire for your society',exact:true}).first().click();
  await page.locator('#fm-society-societyName').fill('Fixture society');await page.locator('#fm-society-locality').fill('Fixture city');await page.locator('#fm-society-childrenCount').fill('Not sure');await page.locator('#fm-society-space').fill('Fixture court');await page.getByRole('button',{name:'Next',exact:true}).click();
  await page.locator('#fm-society-contactName').fill('Fixture adult');await page.locator('#fm-society-phone').fill('+1 (202) 555-0123');await page.locator('#fm-society-role').fill('Resident');await page.locator('#fm-society-message').fill('Synthetic enquiry; do not contact.');await page.locator('#fm-society-consent').check();
}
async function focusedAlert(page){await page.waitForFunction(()=>document.activeElement?.getAttribute('role')==='alert');}
async function schoolSaved(page){await page.getByRole('status').filter({hasText:'Thank you. Details saved.'}).waitFor();assert.equal(await page.locator('#school-schoolName').inputValue(),'');assert.equal(await page.locator('#school-phone').inputValue(),'');assert.equal(await page.locator('#school-consent').isChecked(),false);}
async function societySaved(page){await page.waitForFunction(()=>!document.querySelector('#contact-dialog').open&&document.querySelector('.registration-notice')?.textContent.includes('Society enquiry received'));assert.equal(await page.evaluate(()=>document.body.classList.contains('form-open')),false);}
const connected=await startServer(true);
try{
  await scenario('school validation sends nothing and focuses first invalid input',connected,async({page,origin,calls})=>{
    await page.goto(origin+'/schools/');await page.locator('.sk-submit').click();await page.waitForFunction(()=>document.activeElement.id==='school-schoolName');assert.equal(calls.length,0);assert.equal(await page.locator('.sk-form [aria-invalid=true]').count(),5);
  });
  await scenario('school same-turn duplicate submit creates one stored enquiry, then resets confirmed details',connected,async({page,origin,calls,storage,setReply})=>{
    let held;setReply((route,payload)=>{held={route,payload};});await school(page,origin);
    await page.locator('.sk-form').evaluate(form=>{form.requestSubmit();form.requestSubmit();});await page.waitForFunction(()=>document.querySelector('.sk-submit').disabled);await page.waitForTimeout(60);assert.equal(calls.length,1);assert.equal(await page.locator('#school-schoolName').isDisabled(),true);assert.equal(await page.locator('#school-consent').isDisabled(),true);
    await fulfill(held.route,storage.post(held.payload));await schoolSaved(page);assert.equal(storage.count('school'),1);assert.equal(calls[0].consent.agreed,true);assert.equal(calls[0].consent.version,'2026-11-05');
    if(artifacts)await page.screenshot({path:join(artifacts,'school-confirmed-desktop.png')});
  });
  await scenario('school committed save with lost response retries unchanged ID and receives duplicate receipt',connected,async({page,origin,calls,storage,setReply})=>{
    setReply(async(route,payload)=>{storage.post(payload);await route.abort('failed');});await school(page,origin);await page.locator('.sk-submit').click();await focusedAlert(page);assert.equal(storage.count('school'),1);assert.equal(await page.locator('#school-schoolName').inputValue(),'Fixture school');assert.equal(await page.locator('#school-consent').isChecked(),true);
    setReply((route,payload)=>fulfill(route,storage.post(payload)));await page.getByRole('button',{name:'Retry save',exact:true}).click();await schoolSaved(page);assert.equal(calls.length,2);assert.equal(calls[0].submissionId,calls[1].submissionId);assert.equal(storage.count('school'),1);
  });
  await scenario('school timeout after a committed save retains answers and safely recovers its original receipt',connected,async({page,origin,calls,storage,setReply})=>{
    setReply((_route,payload)=>{storage.post(payload);});await school(page,origin);await page.clock.install();await page.locator('.sk-submit').click();await page.waitForTimeout(60);assert.equal(calls.length,1);await page.clock.fastForward(25001);await focusedAlert(page);assert.match(await page.locator('.fm-save-error').innerText(),/took too long/);assert.equal(await page.locator('#school-schoolName').inputValue(),'Fixture school');
    setReply((route,payload)=>fulfill(route,storage.post(payload)));await page.getByRole('button',{name:'Retry save',exact:true}).click();await schoolSaved(page);assert.equal(calls[0].submissionId,calls[1].submissionId);assert.equal(storage.count('school'),1);
  });
  await scenario('school malformed acknowledgement keeps draft and never claims a saved enquiry',connected,async({page,origin,calls,storage,setReply})=>{
    setReply((route,payload)=>fulfill(route,{ok:true,submissionId:payload.submissionId,savedAt:'not-a-date',duplicate:false}));await school(page,origin);await page.locator('.sk-submit').click();await focusedAlert(page);assert.equal(await page.locator('#school-schoolName').inputValue(),'Fixture school');assert.equal(await page.locator('.fm-success').count(),0);assert.equal(storage.count('school'),0);assert.equal(calls.length,1);
  });
  await scenario('school mobile saved receipt resets the form without horizontal clipping',connected,async({page,origin,storage})=>{
    await school(page,origin);await page.locator('.sk-submit').click();await schoolSaved(page);assert.equal(storage.count('school'),1);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);if(artifacts)await page.screenshot({path:join(artifacts,'school-confirmed-mobile.png')});
  },{mobile:true});
  await scenario('society missing consent keeps the final-step draft open and sends nothing',connected,async({page,origin,calls})=>{
    await society(page,origin);await page.locator('#fm-society-consent').uncheck();await page.getByRole('button',{name:'Send enquiry',exact:true}).click();await page.waitForFunction(()=>document.activeElement.id==='fm-society-consent');assert.equal(calls.length,0);assert.equal(await page.locator('#contact-dialog').evaluate(e=>e.open),true);assert.equal(await page.locator('#fm-society-contactName').inputValue(),'Fixture adult');
  });
  await scenario('society same-turn duplicate submit locks dismissal until one matching receipt and resets both steps',connected,async({page,origin,calls,storage,setReply})=>{
    let held;setReply((route,payload)=>{held={route,payload};});await society(page,origin);await page.locator('form[data-form-mode=society]').evaluate(form=>{form.requestSubmit();form.requestSubmit();});await page.waitForTimeout(80);assert.equal(calls.length,1);assert.equal(await page.getByRole('button',{name:'Close enquiry panel'}).isDisabled(),true);await page.keyboard.press('Escape');await page.mouse.click(2,2);assert.equal(await page.locator('#contact-dialog').evaluate(e=>e.open),true);
    await fulfill(held.route,storage.post(held.payload));await societySaved(page);assert.equal(storage.count('society'),1);await page.getByRole('button',{name:'Enquire for your society',exact:true}).first().click();assert.equal(await page.locator('#fm-society-societyName').inputValue(),'');await page.locator('#fm-society-societyName').fill('New fixture');await page.locator('#fm-society-locality').fill('City');await page.locator('#fm-society-childrenCount').fill('2');await page.locator('#fm-society-space').fill('Court');await page.getByRole('button',{name:'Next',exact:true}).click();assert.equal(await page.locator('#fm-society-contactName').inputValue(),'');assert.equal(await page.locator('#fm-society-consent').isChecked(),false);
  });
  await scenario('society failed response retains both-step answers, focuses alert, and unchanged retry uses original ID',connected,async({page,origin,calls,storage,setReply})=>{
    setReply(route=>fulfill(route,{ok:false,code:'SERVICE_UNAVAILABLE'}));await society(page,origin);await page.getByRole('button',{name:'Send enquiry',exact:true}).click();await focusedAlert(page);assert.equal(await page.locator('#contact-dialog').evaluate(e=>e.open),true);assert.equal(await page.locator('#fm-society-contactName').inputValue(),'Fixture adult');assert.equal(await page.locator('#fm-society-consent').isChecked(),true);
    setReply((route,payload)=>fulfill(route,storage.post(payload)));await page.getByRole('button',{name:'Retry save',exact:true}).click();await societySaved(page);assert.equal(calls[0].submissionId,calls[1].submissionId);assert.equal(storage.count('society'),1);
  });
  await scenario('school late receipt after leaving page does not resurrect form confirmation',connected,async({page,origin,setReply,storage})=>{
    let held;setReply((route,payload)=>{held={route,payload};});await school(page,origin);await page.locator('.sk-submit').click();await page.waitForTimeout(80);await page.evaluate(()=>publicEnquiryFixture.unmount());await fulfill(held.route,storage.post(held.payload));await page.waitForTimeout(80);assert.equal(await page.locator('.fm-success').count(),0);assert.equal(await page.getByText('Fixture unmounted').count(),1);assert.equal(storage.count('school'),1);
  });
} finally {await connected.server.close();}
const fallback=await startServer(false);
try{
  for(const kind of ['school','society'])await scenario(kind+' unavailable storage keeps WhatsApp as explicit unsent handoff even if popup throws',fallback,async({page,origin,calls})=>{
    await page.addInitScript(()=>{window.open=()=>{throw new Error('Fixture popup blocked');};});if(kind==='school'){await school(page,origin);await page.getByRole('button',{name:'Continue in WhatsApp',exact:true}).click();await page.getByText('Your message is ready. Send it in WhatsApp.').waitFor();assert.equal(await page.locator('.fm-success').count(),0);assert.equal(await page.locator('#school-schoolName').inputValue(),'Fixture school');}
    else {await society(page,origin);await page.getByRole('button',{name:'Continue in WhatsApp',exact:true}).click();await page.getByText('WhatsApp message ready',{exact:true}).waitFor();assert.equal(await page.locator('#contact-dialog').evaluate(e=>e.open),false);assert.equal(await page.getByText('Society enquiry received',{exact:true}).count(),0);}
    assert.equal(calls.length,0);const link=page.getByRole('link',{name:'Open WhatsApp',exact:true});assert.match(await link.getAttribute('href'),/^https:\/\/wa\.me\//);
  },{configured:false});
} finally {await fallback.server.close();await browser.close();}
console.log(`Public enquiries: ${passed} mounted scenarios passed; actual UI, transport and Apps Script contract; no live writes.`);
