import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';
import { BLOG_REFRESHED_ATTRIBUTION_PATHS, BLOG_REFRESHED_ATTRIBUTION_CONSENT_VERSION } from '../src/lib/blogAttribution.js';

// Real drawer, review controls and transport. All server rows are local fixtures;
// no provider, invitation, payment or notification traffic is allowed.
const root = fileURLToPath(new URL('../', import.meta.url));
const cacheDir = await mkdtemp(join(tmpdir(), 'letsaimit-admin-browser-'));
const entryId = join(root, '.browser-admin-fixture.jsx');
const entry = String.raw`
import React from 'react';
import {createRoot} from 'react-dom/client';
import RequestDetail from '/src/features/admin/RequestDetail.jsx';
import {AuthorizedAdmin} from '/src/features/admin/AdminPage.jsx';
import {saveRequestFollowUp,saveRequestReview} from '/src/features/admin/adminTransport.js';
import {toAdminRequest} from '/src/features/admin/admin-model.js';
import ActionNotice from '/src/components/ActionNotice.jsx';
import '/src/styles/site.css';
import '/src/features/admin/admin.css';
const fixture=window.adminFixture={failure:'',hold:false,calls:[],row:{
 id:'e9273844-2830-4ce7-86a0-417eb1a5d955',revision:1,full_name:'Fixture guardian',
 email:'fixture@example.test',phone:'+12025550123',status:'new',notes:'Saved note',assignee:'',
 created:'2026-12-10T10:00:00Z',review_decision:'pending',
 metadata:{formType:new URL(location.href).searchParams.has('enrol')?'enrol':'trial',
 childName:'Fixture child',age:9,community:'Fixture community',sport:'Football',
 billingConsent:true,billingPricingMode:'custom_quote',acquisitionConsent:true,
 blogAttribution:window.adminFixtureBlogAttribution || {path:'/blogs/balance-coordination-games-kids/',consentVersion:'2026-12-23'}},
}};
async function mutate(kind,payload){
 fixture.calls.push({kind,payload:structuredClone(payload)});
 if(fixture.hold) await new Promise(resolve=>fixture.release=resolve);
 if(fixture.failure==='network') throw new Error('Fixture network offline. Your draft is kept.');
 if(fixture.failure==='conflict') {fixture.row={...fixture.row,revision:2,notes:'Another saved note'};return {data:[],error:kind==='review'?{code:'PT409'}:null};}
 fixture.row={...fixture.row,...(kind==='followup'?payload:{review_decision:payload.p_decision,reviewed_at:new Date().toISOString(),approved_monthly_amount_paise:payload.p_monthly_amount_paise}),revision:fixture.row.revision+1};
 return {data:kind==='followup'?[structuredClone(fixture.row)]:structuredClone(fixture.row),error:null};
}
const client={
 from(){return {
  update(patch){const q={eq(){return q},select(){return mutate('followup',patch)}};return q},
  select(){return {eq(){return {maybeSingle:async()=>({data:structuredClone(fixture.row),error:null})}}}},
 }},rpc(name,params){return mutate('review',params)},
};
function App(){
 const [row,setRow]=React.useState(()=>toAdminRequest(fixture.row));
 const [open,setOpen]=React.useState(false),[notice,setNotice]=React.useState('');
 fixture.replaceRow=()=>setRow(toAdminRequest(fixture.row));
 async function save(...args){const result=await saveRequestFollowUp(client,...args);if(result.ok){setRow(result.row);setNotice('Changes saved.')}else if(result.latest)setRow(result.latest);return result;}
 async function review(...args){const result=await saveRequestReview(client,...args);if(result.ok){setRow(result.row);setNotice('Decision saved.')}else if(result.latest)setRow(result.latest);return result;}
 return <><button onClick={()=>setOpen(true)}>Open request</button>
 <RequestDetail row={open?row:null} open={open} onClose={()=>setOpen(false)} onSave={save} onReview={review}/>
 <ActionNotice message={notice} onDismiss={()=>setNotice('')}/></>;
}
const base=structuredClone(fixture.row);
fixture.dashboardRows=[
 ['1','New guardian','trial','new','pending','2026-12-23T01:00:00Z','2026-12-23T08:00:00Z',true],
 ['2','Contacted guardian','trial','contacted','pending','2026-12-23T02:00:00Z','2026-12-23T04:00:00Z',true],
 ['3','Declined guardian','trial','new','declined','2026-12-01T01:00:00Z','2026-12-01T01:00:00Z',true],
 ['4','Closed guardian','trial','closed','accepted','2026-12-01T01:00:00Z','2026-12-01T01:00:00Z',true],
 ['5','Unshared guardian','trial','contacted','pending','2026-12-23T03:00:00Z','2026-12-23T05:00:00Z',false],
 ['6','Enrol guardian','enrol','contacted','pending','2026-12-23T04:00:00Z','2026-12-23T06:00:00Z',true],
].map(([number,full_name,formType,status,review_decision,created,updated,consented])=>toAdminRequest({...base,
 id:'e9273844-2830-4ce7-86a0-'+number.padStart(12,'0'),full_name,status,review_decision,created,updated,
 metadata:{...base.metadata,formType,acquisitionConsent:consented}}));
const auth={user:{id:'e9273844-2830-4ce7-86a0-417eb1a5d955',email:'owner@example.test',isGoogle:true},checkAccess:async()=>true,signOut:async()=>{}};
createRoot(document.getElementById('root')).render(<React.StrictMode>{new URL(location.href).searchParams.has('dashboard')?<AuthorizedAdmin auth={auth}/>:<App/>}</React.StrictMode>);
`;
const server = await createServer({root, cacheDir, configFile:false, appType:'custom', plugins:[{
  name:'admin-submission-fixture', enforce:'pre',
  resolveId(id){if(id==='/admin-fixture.jsx')return entryId;if(id.endsWith('/useAdminRegister.js')||id==='./useAdminRegister.js')return '\0admin-register-fixture';},
  load(id){if(id===entryId)return entry;if(id==='\0admin-register-fixture')return `import React from 'react';export function useAdminRegister(){return {rows:window.adminFixture.dashboardRows,members:[],loading:false,error:'',liveState:'live',lastSynced:'2026-12-23T12:00:00Z',refresh:()=>{},save:()=>{window.adminFixture.calls.push({kind:'unexpected-save'});return Promise.resolve({ok:false});},review:()=>{window.adminFixture.calls.push({kind:'unexpected-review'});return Promise.resolve({ok:false});},inviteMember:()=>{},removeMember:()=>{}}}`;},
  configureServer(vite){vite.middlewares.use(async(req,res,next)=>{
    if(new URL(req.url,'http://fixture.invalid').pathname!=='/admin-fixture/')return next();
    res.setHeader('Content-Type','text/html');
    res.end(await vite.transformIndexHtml(req.url,'<!doctype html><html><head><title>Admin submission regressions</title></head><body><main id="root"></main><script type="module" src="/admin-fixture.jsx"></script></body></html>'));
  })},
},react()],server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'});
let browser;
let checks=0;
try {
  await server.listen();
  const origin=`http://127.0.0.1:${server.httpServer.address().port}`;
  const channel=process.env.PLAYWRIGHT_CHANNEL===undefined?'chrome':process.env.PLAYWRIGHT_CHANNEL;
  browser=await chromium.launch({headless:true,...(channel?{channel}:{})});
  async function scenario(name,run,{enrol=false,width=1440,dashboard=false,query='',blogAttribution=null}={}){
    const context=await browser.newContext({viewport:{width,height:width===390?844:900}});
    await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
    const page=await context.newPage();page.setDefaultTimeout(10000);const errors=[];
    if(blogAttribution) await page.addInitScript(value=>{window.adminFixtureBlogAttribution=value;},blogAttribution);
    page.on('pageerror',error=>errors.push(error.message));
    try{
      await page.goto(origin+'/admin-fixture/'+(dashboard?'?dashboard=1&'+query:enrol?'?enrol=1':''));
      assert.equal(await page.title(),'Admin submission regressions');
      if(!dashboard){await page.getByRole('button',{name:'Open request',exact:true}).click();
      await page.locator('dialog[open]').waitFor();}
      await run(page);
      assert.deepEqual(errors,[]);checks++;console.log('PASS admin: '+name);
    }catch(error){console.error(await page.locator('body').innerText());throw error}finally{await context.close()}
  }
  const guidePath='/blogs/balance-coordination-games-kids/';
  for(const [index,path] of BLOG_REFRESHED_ATTRIBUTION_PATHS.entries()) {
    const width=index%2?1440:390;
    await scenario('refreshed guide report queue and reload '+path,async page=>{
      const register=page.getByRole('region',{name:'Saved request register',exact:true});await register.waitFor();
      assert.equal(await register.locator('tbody tr').count(),2);
      assert.match(await register.locator('tbody tr').first().innerText(),/Contacted guardian/);
      assert.doesNotMatch(await register.innerText(),/Declined guardian|Closed guardian|Unshared guardian|Enrol guardian/);
      await page.reload();await register.waitFor();assert.equal(await register.locator('tbody tr').count(),2);
      await page.locator('.adm-filters summary').click();
      const filter=page.getByLabel('Shared guide',{exact:true});
      assert.equal(await filter.inputValue(),path);assert.equal(await filter.locator('option').count(),16,'fourteen sources plus all/unshared choices');
      assert.equal(await page.getByLabel('Follow-up queue',{exact:true}).inputValue(),'open');
      assert.equal(new URL(page.url()).searchParams.get('blog'),path);
      await filter.selectOption('unshared');
      await page.waitForFunction(()=>document.querySelector('.adm-register-subhead p')?.textContent.includes('1 of'));
      assert.match(await register.locator('tbody tr').first().innerText(),/Unshared guardian/);
      await filter.selectOption(path);
      await page.waitForFunction(()=>document.querySelector('.adm-register-subhead p')?.textContent.includes('2 of'));
      assert.equal(await page.evaluate(()=>adminFixture.calls.length),0,'viewing/follow-up filters do not save a contact outcome');
      if(process.env.QA_SCREENSHOT_DIR){await mkdir(process.env.QA_SCREENSHOT_DIR,{recursive:true});await page.screenshot({path:join(process.env.QA_SCREENSHOT_DIR,`admin-refreshed-guide-${index}-${width}.png`)});}
    },{dashboard:true,width,query:'view=register&table=trial&blog='+encodeURIComponent(path)+'&followUp=open',blogAttribution:{path,consentVersion:BLOG_REFRESHED_ATTRIBUTION_CONSENT_VERSION}});
  }
  for(const width of [1440,390]) {
    await scenario('report trial source/open deep link filters real register '+width,async page=>{
      const register=page.getByRole('region',{name:'Saved request register',exact:true});
      await register.waitFor();
      const savedRows=register.locator('tbody tr');
      assert.equal(await savedRows.count(),2);
      assert.match(await savedRows.nth(0).innerText(),/Contacted guardian/);
      assert.match(await savedRows.nth(1).innerText(),/New guardian/);
      assert.doesNotMatch(await register.innerText(),/Declined guardian|Closed guardian|Unshared guardian|Enrol guardian/);
      assert.match(await register.locator('.adm-filter-context').innerText(),/Shared guide: Balance.*Open follow-ups.*Oldest saved update first/);
      await page.reload();await register.waitFor();assert.equal(await register.locator('tbody tr').count(),2,'reload retains the report scope');
      await page.locator('.adm-filters summary').click();
      assert.equal(await page.getByLabel('Shared guide',{exact:true}).inputValue(),guidePath);
      assert.equal(await page.getByLabel('Follow-up queue',{exact:true}).inputValue(),'open');
      assert.equal(await page.getByLabel('Sort',{exact:true}).inputValue(),'updatedAt-asc');
      if(process.env.QA_SCREENSHOT_DIR){await mkdir(process.env.QA_SCREENSHOT_DIR,{recursive:true});await page.screenshot({path:join(process.env.QA_SCREENSHOT_DIR,'admin-open-guide-'+width+'.png')});}
      await page.getByLabel('Shared guide',{exact:true}).selectOption('unshared');
      await page.waitForFunction(()=>document.querySelector('.adm-register-subhead p')?.textContent.includes('1 of'));
      assert.match(await savedRows.first().innerText(),/Unshared guardian/);
      assert.equal(new URL(page.url()).searchParams.has('blog'),false,'unshared is not exported into the restricted report URL contract');
      await page.getByLabel('Shared guide',{exact:true}).selectOption(guidePath);
      await page.getByLabel('Follow-up queue',{exact:true}).selectOption('');
      await page.waitForFunction(()=>document.querySelector('.adm-register-subhead p')?.textContent.includes('4 of'));
      assert.equal(await savedRows.count(),4,'all-source filter retains deliberately visible declined/closed rows outside open queue');
      assert.equal(await page.evaluate(()=>adminFixture.calls.length),0);
    },{dashboard:true,width,query:'view=register&table=trial&blog='+encodeURIComponent(guidePath)+'&followUp=open'});
    await scenario('report enrol source/open deep link keeps correct table '+width,async page=>{
      const register=page.getByRole('region',{name:'Saved request register',exact:true});await register.waitFor();
      assert.equal(await register.locator('tbody tr').count(),1);
      assert.match(await register.innerText(),/Enrol guardian/);assert.doesNotMatch(await register.innerText(),/Contacted guardian/);
      assert.equal(await page.getByRole('button',{name:/^Registrations/}).getAttribute('aria-pressed'),'true');
      assert.equal(await page.evaluate(()=>adminFixture.calls.length),0);
    },{dashboard:true,width,query:'view=register&table=enrol&blog='+encodeURIComponent(guidePath)+'&followUp=open'});
    await scenario('dashboard open metric reaches contacted follow-up queue '+width,async page=>{
      await page.getByRole('button',{name:'View open follow-ups',exact:true}).waitFor();
      const next=page.locator('.adm-dash-next');assert.match(await next.innerText(),/Contacted guardian/);
      assert.doesNotMatch(await next.innerText(),/Declined guardian|Closed guardian/);
      await page.getByRole('button',{name:'View open follow-ups',exact:true}).click();
      const register=page.getByRole('region',{name:'Saved request register',exact:true});await register.waitFor();
      assert.equal(await register.locator('tbody tr').count(),1,'currently active enrolment table is retained when it has an open request');
      await page.getByRole('button',{name:/^Free trials/}).click();
      assert.equal(await register.locator('tbody tr').count(),3);
      assert.match(await register.locator('tbody tr').first().innerText(),/Contacted guardian/);
      assert.equal(await page.evaluate(()=>adminFixture.calls.length),0);
    },{dashboard:true,width});
  }
  for(const width of [1440,390]) {
    await scenario('consented guide is visible and contact launch saves no outcome '+width,async page=>{
      const links=page.locator('dialog a[href="/blogs/balance-coordination-games-kids/"]');
      assert.equal(await links.count(),1);assert.equal(await links.getAttribute('target'),'_blank');
      assert.match(await links.innerText(),/Balance/);
      await page.evaluate(()=>document.addEventListener('click',event=>{if(event.target.closest('a[href^="tel:"],a[href^="https://wa.me/"]'))event.preventDefault();},true));
      await page.getByRole('link',{name:'Call',exact:true}).click();
      await page.getByRole('link',{name:'WhatsApp',exact:true}).click();
      assert.equal(await page.evaluate(()=>adminFixture.calls.length),0);
      assert.equal(await page.evaluate(()=>adminFixture.row.status),'new');
      if(process.env.QA_SCREENSHOT_DIR){await mkdir(process.env.QA_SCREENSHOT_DIR,{recursive:true});await page.screenshot({path:join(process.env.QA_SCREENSHOT_DIR,'admin-guide-'+width+'.png')});}
      await page.evaluate(()=>{adminFixture.row.metadata.acquisitionConsent=false;adminFixture.replaceRow();});
      await links.waitFor({state:'detached'});
      assert.equal(await links.count(),0,'unshared source is absent after the canonical row changes');
      await page.evaluate(()=>{adminFixture.row.metadata.acquisitionConsent=true;adminFixture.row.metadata.blogAttribution.path='https://evil.example/private';adminFixture.replaceRow();});
      assert.equal(await page.locator('dialog a[href*="evil.example"]').count(),0);
    },{width});
  }
  for(const width of [1440,390]){
    await scenario('follow-up failure preserves and focuses draft, retry closes/reset '+width,async page=>{
      await page.locator('textarea').fill('My unsaved note');
      await page.evaluate(()=>{adminFixture.failure='network'});
      await page.getByRole('button',{name:'Save changes',exact:true}).click();
      const alert=page.locator('.adm-detail-footer [role="alert"]');await alert.waitFor();
      assert.equal(await page.locator('textarea').inputValue(),'My unsaved note');
      assert.equal(await alert.evaluate(el=>el===document.activeElement),true,'save error receives focus');
      assert.equal(await page.locator('dialog[open]').count(),1);
      if(process.env.QA_SCREENSHOT_DIR){await mkdir(process.env.QA_SCREENSHOT_DIR,{recursive:true});await page.screenshot({path:join(process.env.QA_SCREENSHOT_DIR,'admin-error-'+width+'.png')})}
      await page.evaluate(()=>{adminFixture.failure=''});
      await page.getByRole('button',{name:'Save changes',exact:true}).click();
      await page.locator('dialog[open]').waitFor({state:'detached'});
      await page.getByRole('status').filter({hasText:'Changes saved.'}).waitFor();
      assert.equal(await page.getByRole('button',{name:'Open request',exact:true}).evaluate(el=>el===document.activeElement),true);
      await page.getByRole('button',{name:'Open request',exact:true}).click();
      assert.equal(await page.locator('textarea').inputValue(),'My unsaved note');
      assert.equal(await page.getByRole('button',{name:'Save changes',exact:true}).isDisabled(),true);
      assert.equal(await page.locator('[role="alert"]').count(),0);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    },{width});
  }
  await scenario('follow-up conflict keeps both versions until explicit review',async page=>{
    await page.locator('textarea').fill('My note');
    await page.evaluate(()=>{adminFixture.failure='conflict'});
    await page.getByRole('button',{name:'Save changes',exact:true}).click();
    await page.getByRole('button',{name:'Keep my draft for review',exact:true}).waitFor();
    assert.equal(await page.locator('textarea').inputValue(),'My note');
    assert.equal(await page.getByRole('button',{name:'Save changes',exact:true}).isDisabled(),true);
    await page.locator('form').evaluate(el=>el.requestSubmit());
    assert.equal(await page.evaluate(()=>adminFixture.calls.length),1,'Enter/form submission cannot bypass conflict review');
    await page.getByRole('button',{name:'Keep my draft for review',exact:true}).click();
    await page.evaluate(()=>{adminFixture.failure=''});
    await page.getByRole('button',{name:'Save changes',exact:true}).click();
    await page.getByRole('status').filter({hasText:'Changes saved.'}).waitFor();
    assert.equal(await page.evaluate(()=>adminFixture.row.notes),'My note');
  });
  await scenario('pending follow-up locks closing and duplicate submits',async page=>{
    await page.locator('textarea').fill('Locked note');
    await page.evaluate(()=>{adminFixture.hold=true});
    await page.getByRole('button',{name:'Save changes',exact:true}).click();
    assert.equal(await page.getByRole('button',{name:'Close request',exact:true}).isDisabled(),true);
    await page.keyboard.press('Escape');await page.mouse.click(1,1);
    assert.equal(await page.locator('dialog[open]').count(),1);
    await page.locator('form').evaluate(el=>{el.requestSubmit();el.requestSubmit()});
    assert.equal(await page.evaluate(()=>adminFixture.calls.length),1);
    await page.evaluate(()=>adminFixture.release());
    await page.getByRole('status').filter({hasText:'Changes saved.'}).waitFor();
  });
  await scenario('trial acceptance error stays open, retry confirms once and closes',async page=>{
    await page.getByRole('button',{name:'Accept',exact:true}).click();
    await page.evaluate(()=>{adminFixture.failure='network'});
    await page.getByRole('button',{name:'Confirm acceptance',exact:true}).click();
    const alert=page.locator('.adm-review [role="alert"]');await alert.waitFor();
    assert.equal(await alert.evaluate(el=>el===document.activeElement),true,'review error receives focus');
    await page.evaluate(()=>{adminFixture.failure='';adminFixture.hold=true});
    await page.getByRole('button',{name:'Confirm acceptance',exact:true}).click();
    await page.keyboard.press('Escape');assert.equal(await page.locator('dialog[open]').count(),1);
    await page.evaluate(()=>adminFixture.release());
    await page.getByRole('status').filter({hasText:'Decision saved.'}).waitFor();
    assert.equal(await page.locator('dialog[open]').count(),0);
    assert.equal(await page.evaluate(()=>adminFixture.row.review_decision),'accepted');
  });
  await scenario('changed request requires fresh explicit decision',async page=>{
    await page.getByRole('button',{name:'Decline',exact:true}).click();
    await page.evaluate(()=>{adminFixture.row.revision=2;adminFixture.replaceRow()});
    await page.getByRole('button',{name:'Review latest',exact:true}).waitFor();
    assert.equal(await page.getByRole('button',{name:'Confirm decline',exact:true}).isDisabled(),true);
    assert.equal(await page.evaluate(()=>adminFixture.calls.length),0);
    await page.getByRole('button',{name:'Review latest',exact:true}).click();
    await page.getByRole('button',{name:'Decline',exact:true}).click();
    await page.getByRole('button',{name:'Confirm decline',exact:true}).click();
    await page.getByRole('status').filter({hasText:'Decision saved.'}).waitFor();
    assert.equal(await page.evaluate(()=>adminFixture.calls[0].payload.p_expected_revision),2);
  });
  await scenario('enrolment quote validates amount and confirms exact fee before close',async page=>{
    await page.getByRole('button',{name:'Accept',exact:true}).click();
    const fee=page.getByLabel('Monthly fee · INR',{exact:false});
    await fee.fill('0');await fee.blur();
    assert.equal(await page.locator('.adm-review button[type="button"]').last().isDisabled(),true);
    assert.equal(await page.evaluate(()=>adminFixture.calls.length),0);
    await fee.fill('1250');
    await page.getByRole('button',{name:/^Approve ·/}).click();
    await page.getByRole('status').filter({hasText:'Decision saved.'}).waitFor();
    assert.equal(await page.evaluate(()=>adminFixture.calls[0].payload.p_monthly_amount_paise),125000);
    assert.equal(await page.locator('dialog[open]').count(),0);
  },{enrol:true,width:390});
  console.log('Admin submissions: '+checks+' mounted Chrome checks passed.');
}finally{await browser?.close();await server.close();await rm(cacheDir,{recursive:true,force:true})}
