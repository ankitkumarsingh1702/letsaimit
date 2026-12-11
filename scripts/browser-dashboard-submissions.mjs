import assert from 'node:assert/strict';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';

// Actual mounted dashboard components and data adapters. Every provider call is
// an isolated local fixture; nonlocal requests are blocked for every scenario.
const root = fileURLToPath(new URL('../', import.meta.url));
const cacheDir = await mkdtemp(join(tmpdir(), 'letsaimit-dashboard-browser-'));
const entryId = join(root, '.browser-dashboard-fixture.jsx');
const entry = String.raw`
import React from 'react';
import {createRoot} from 'react-dom/client';
import {StudentsPanel} from '/src/features/tracker/StudentsWorkspace.jsx';
import StudentPractice from '/src/features/tracker/StudentPractice.jsx';
import BillingPanel from '/src/features/billing/BillingPanel.jsx';
import {Team} from '/src/features/admin/AdminPage.jsx';
import {todayIST} from '/src/features/tracker/trackerData.js';
import '/src/styles/site.css';
const rid='c6fa700e-ce24-4b11-9d5c-7417d7724c01';
const uid='c6fa700e-ce24-4b11-9d5c-7417d7724c02';
const aid='c6fa700e-ce24-4b11-9d5c-7417d7724c03';
const day=todayIST();
const child={registrationId:rid,childName:'Fixture child',community:'Nambiar Bellezea',sport:'Basketball',coachEmail:'old@example.test',startsOn:day,weekdays:[1,3],assignmentRevision:1};
const account={id:aid,registration_id:rid,status:'active',revision:1,monthly_amount_paise:500000,next_month_amount_paise:500000,next_effective_month:day,pricing_model:'custom_quote',child_name:child.childName,parent_name:'Fixture parent'};
const fixture=window.dashboardFixture={calls:[],hold:false,fail:false,failRead:false,refreshes:0,backendChild:structuredClone(child),account,attendance:[],attempts:[],notice:null};
const actor={id:uid,isGoogle:true,email:'owner@gmail.com'};
const auth={client:null,user:actor,phase:'authorized',verifyGoogleUser:async()=>actor,checkAccess:async()=>true};
async function settle(name,args){
 fixture.calls.push({name,args:structuredClone(args)});
 if(fixture.hold)await new Promise(resolve=>{fixture.release=resolve});
 if(fixture.fail){fixture.fail=false;return {error:{code:'offline'}};}
 return null;
}
const client={async rpc(name,args={}){
 if(name==='list_coaching_student_profile')return {data:{registrationId:rid,childName:child.childName,feedback:[]}};
 if(name==='list_coaching_students'){
  fixture.reads=(fixture.reads||0)+1;
  if(fixture.failRead){fixture.failRead=false;return {error:{code:'offline'}};}
  return {data:{sessionDate:day,isAdmin:true,emailEnabled:false,children:[structuredClone(fixture.backendChild)],attendance:[],feedback:[]}};
 }
 if(name==='set_coaching_assignment'){
  const failure=await settle(name,args);if(failure)return failure;
  if(args.p_expected_revision!==fixture.backendChild.assignmentRevision)return {error:{code:'PT409'}};
  fixture.backendChild={...fixture.backendChild,coachEmail:args.p_coach_email,weekdays:args.p_coach_email?args.p_weekdays:[],startsOn:args.p_coach_email?args.p_starts_on:null,assignmentRevision:fixture.backendChild.assignmentRevision+1};
  return {data:structuredClone(fixture.backendChild)};
 }
 if(name==='save_coaching_attendance'){
  const failure=await settle(name,args);if(failure)return failure;
  const attendance=args.p_rows.map((row,i)=>({id:aid,registrationId:row.registrationId,status:row.status,sessionDate:args.p_session_date,revision:row.revision+1,updatedAt:new Date().toISOString(),coachName:'Fixture coach'}));
  fixture.attendance=attendance;return {data:{ok:true,attendance}};
 }
 if(name==='list_coaching_practice')return {data:{attempts:structuredClone(fixture.attempts),nextCursor:null}};
 if(name==='save_coaching_practice'){
  const failure=await settle(name,args);if(failure)return failure;
  const saved={id:args.p_attempt_id,registrationId:rid,exercise:args.p_exercise,durationMs:args.p_duration_ms,reps:args.p_reps,distanceMeters:args.p_distance_meters,recordedAt:new Date().toISOString(),sessionDate:todayIST()};
  if(!fixture.attempts.some(row=>row.id===saved.id))fixture.attempts.unshift(saved);
  return {data:saved};
 }
 if(name==='list_admin_billing')return {data:{invoices:[],accounts:[structuredClone(fixture.account)],settings:{enabled:true},summary:{captured_paise:0,refunded_paise:0,outstanding_paise:0,paid_count:0,pending_count:0,overdue_count:0}}};
 if(name==='set_monthly_coaching_fee'){
  const failure=await settle(name,args);if(failure)return failure;
  fixture.account={...fixture.account,next_month_amount_paise:args.p_amount_paise,revision:fixture.account.revision+1};
  return {data:structuredClone(fixture.account)};
 }
 if(name==='cancel_billing_account'){
  const failure=await settle(name,args);if(failure)return failure;
  fixture.account={...fixture.account,status:'cancelled',revision:fixture.account.revision+1};
  return {data:structuredClone(fixture.account)};
 }
 throw new Error('Unexpected fixture RPC '+name);
}};
auth.client=client;
const mode=new URL(location.href).searchParams.get('mode');
function Fixture(){
 const [,render]=React.useReducer(value=>value+1,0);
 const tracker={snapshot:{children:[child],attendance:[],feedback:[]},loading:false,error:'',lastSynced:new Date().toISOString(),refresh(){fixture.refreshes++;render();}};
 if(mode==='practice')return <StudentPractice auth={auth} registrationId={rid} scope='coach'/>;
 if(mode==='billing')return <BillingPanel auth={auth} admin/>;
 if(mode==='team')return <Team members={[{email:'owner@gmail.com',role:'owner',addedAt:new Date().toISOString()},{email:'staff@gmail.com',role:'admin',addedAt:new Date().toISOString()}]} user={actor}
  onInvite={async email=>{const result=await settle('invite',{email});return result?{ok:false,error:'Fixture invitation failed.'}:{ok:true};}}
  onRemove={async email=>{const result=await settle('remove',{email});return result?{ok:false,error:'Fixture removal failed.'}:{ok:true};}}/>;
 return <StudentsPanel auth={auth} scope='admin' date={day} onDateChange={()=>{fixture.dateChanged=true}} tracker={tracker}/>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><Fixture/></React.StrictMode>);
`;
const plugin = {
  name:'dashboard-submissions-fixture',enforce:'pre',
  resolveId(id){if(id==='/dashboard-fixture.jsx')return entryId},
  async load(id){
    if(id===entryId)return entry;
    // Expose only the existing internal presentation component for this fixture.
    if(id.split('?')[0].endsWith('/src/features/admin/AdminPage.jsx'))return await readFile(id.split('?')[0],'utf8')+'\nexport {Team};\n';
  },
  configureServer(server){server.middlewares.use((req,res,next)=>{
    if(new URL(req.url,'http://fixture.invalid').pathname!=='/dashboard-fixture/')return next();
    res.setHeader('Content-Type','text/html');res.end('<!doctype html><html><head><title>Dashboard submission regressions</title></head><body><main id="root"></main><script type="module" src="/dashboard-fixture.jsx"></script></body></html>');
  })},
};
const server=await createServer({configFile:false,root,cacheDir,plugins:[plugin,react()],server:{host:'127.0.0.1',port:0,hmr:false},appType:'custom',logLevel:'error'});
let browser,checks=0;
try{
 await server.listen();const origin='http://127.0.0.1:'+server.httpServer.address().port;
 const channel=process.env.PLAYWRIGHT_CHANNEL===undefined?'chrome':process.env.PLAYWRIGHT_CHANNEL;
 browser=await chromium.launch({headless:true,...(channel?{channel}:{})});
 async function scenario(name,mode,run,viewport={width:1440,height:900}){
  const context=await browser.newContext({viewport});const page=await context.newPage();const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  try{await page.goto(origin+'/dashboard-fixture/?mode='+mode);await run(page);assert.deepEqual(errors,[],name+' runtime errors');checks++;console.log('PASS dashboard: '+name)}finally{await context.close()}
 }
 const calls=async(page,name)=>page.evaluate(name=>dashboardFixture.calls.filter(c=>c.name===name),name);
 await scenario('assignment conflict explicitly reloads current revision and schedule','assignment',async page=>{
  await page.getByRole('button',{name:/Fixture child/}).click();await page.getByRole('button',{name:'Coach',exact:true}).click();
  const email=page.getByLabel('Coach Google email');await email.fill('attempt@example.test');
  await page.evaluate(()=>{dashboardFixture.backendChild={...dashboardFixture.backendChild,coachEmail:'fresh@example.test',assignmentRevision:2,weekdays:[2,4]}});
  await page.getByRole('button',{name:'Save coach',exact:true}).click();await page.getByRole('alert').filter({hasText:'row changed'}).waitFor();
  assert.equal(await email.inputValue(),'attempt@example.test');
  await page.getByRole('button',{name:'Load latest',exact:true}).click();await page.waitForFunction(()=>document.querySelector('input[type=email]')?.value==='fresh@example.test');
  assert.equal(await page.evaluate(()=>dashboardFixture.reads),1);
  await email.fill('confirmed@example.test');await page.getByRole('button',{name:'Save coach',exact:true}).click();await page.getByRole('status').filter({hasText:'Coach assignment saved.'}).waitFor();
  const requests=await calls(page,'set_coaching_assignment');assert.deepEqual(requests.map(r=>r.args.p_expected_revision),[1,2]);assert.deepEqual(requests[1].args.p_weekdays,[2,4]);
 });
 await scenario('failed assignment reload retains draft and can retry','assignment',async page=>{
  await page.getByRole('button',{name:/Fixture child/}).click();await page.getByRole('button',{name:'Coach',exact:true}).click();
  const email=page.getByLabel('Coach Google email');await email.fill('keep@example.test');await page.evaluate(()=>dashboardFixture.failRead=true);
  await page.getByRole('button',{name:'Load latest',exact:true}).click();await page.getByRole('alert').filter({hasText:'Tracker could not load'}).waitFor();assert.equal(await email.inputValue(),'keep@example.test');assert.equal(await email.isEnabled(),true);
  await page.getByRole('button',{name:'Load latest',exact:true}).click();await page.waitForFunction(()=>document.querySelector('input[type=email]')?.value==='old@example.test');
 },{width:390,height:844});
 await scenario('attendance pending state blocks repeats and error retry confirms one row','attendance',async page=>{
  const group=page.getByRole('group',{name:'Attendance for Fixture child'});await page.evaluate(()=>{dashboardFixture.hold=true;dashboardFixture.fail=true});
  await group.getByRole('button',{name:'Present',exact:true}).click();await page.waitForFunction(()=>Boolean(dashboardFixture.release));
  assert.equal(await group.getByRole('button',{name:'Present',exact:true}).isDisabled(),true);assert.equal((await calls(page,'save_coaching_attendance')).length,1);
  await page.evaluate(()=>{dashboardFixture.hold=false;dashboardFixture.release()});await page.getByRole('alert').filter({hasText:'Attendance was not confirmed'}).waitFor();
  assert.equal(await group.getByRole('button',{name:'Present',exact:true}).getAttribute('aria-pressed'),'false');
  await group.getByRole('button',{name:'Present',exact:true}).click();await page.waitForFunction(()=>document.querySelector('[data-attendance=present]')?.getAttribute('aria-pressed')==='true');
  assert.equal((await calls(page,'save_coaching_attendance')).length,2);assert.equal(await page.evaluate(()=>dashboardFixture.attendance.length),1);
 });
 await scenario('practice retry preserves result and attempt key, then resets after receipt','practice',async page=>{
  const reps=page.getByLabel('Reps',{exact:true});await reps.fill('12');await page.evaluate(()=>dashboardFixture.fail=true);
  await page.getByRole('button',{name:'Save set',exact:true}).click();await page.getByRole('alert').filter({hasText:'confirm the attempt'}).waitFor();assert.equal(await reps.inputValue(),'12');
  await page.evaluate(()=>dashboardFixture.hold=true);await page.getByRole('button',{name:'Save set',exact:true}).click();await page.waitForFunction(()=>Boolean(dashboardFixture.release));
  assert.equal(await reps.isDisabled(),true);assert.equal((await calls(page,'save_coaching_practice')).length,2);
  await page.evaluate(()=>{dashboardFixture.hold=false;dashboardFixture.release()});await page.waitForFunction(()=>document.querySelector('input[type=number]')?.value==='0');
  const requests=await calls(page,'save_coaching_practice');assert.equal(requests[0].args.p_attempt_id,requests[1].args.p_attempt_id);assert.equal(requests[1].args.p_reps,12);assert.equal(await page.evaluate(()=>dashboardFixture.attempts.length),1);
 });
 await scenario('sprint, balance, warm-up and strength save their exact results','practice',async page=>{
  assert.equal(await page.getByRole('button',{name:'Save set',exact:true}).isDisabled(),true,'zero repetitions cannot be saved');
  const sprint=page.locator('.practice-card').filter({has:page.getByRole('heading',{name:'Sprint',exact:true})});
  await sprint.getByRole('button',{name:'Custom',exact:true}).click();await sprint.getByLabel('Distance in metres').fill('275');
  await sprint.getByRole('button',{name:'Start',exact:true}).click();await page.waitForTimeout(30);await sprint.getByRole('button',{name:'Stop',exact:true}).click();
  await sprint.getByRole('button',{name:'Save lap',exact:true}).click();await page.waitForFunction(()=>dashboardFixture.attempts.length===1);
  await page.getByLabel('Time in seconds').fill('12.345');await page.getByRole('button',{name:'Save time',exact:true}).click();await page.waitForFunction(()=>dashboardFixture.attempts.length===2);
  await page.locator('.practice-extras summary').click();await page.getByRole('button',{name:'Log warm-up',exact:true}).click();await page.waitForFunction(()=>dashboardFixture.attempts.length===3);
  await page.getByRole('button',{name:'Log strength',exact:true}).click();await page.waitForFunction(()=>dashboardFixture.attempts.length===4);
  const requests=await calls(page,'save_coaching_practice');assert.deepEqual(requests.map(r=>r.args.p_exercise),['sprint','body_balance','warm_up','strength']);
  assert.equal(requests[0].args.p_distance_meters,275);assert.ok(requests[0].args.p_duration_ms>0);assert.equal(requests[1].args.p_duration_ms,12345);
  assert.equal(new Set(requests.map(r=>r.args.p_attempt_id)).size,4);
 },{width:390,height:844});
 for(const mode of ['fee','stop'])await scenario('billing '+mode+' retains failed draft, locks pending close and closes after receipt','billing',async page=>{
  await page.locator('.billing-accounts summary').click();await page.getByRole('button',{name:mode==='fee'?'Edit fee':'Stop billing',exact:true}).click();
  const dialog=page.locator('.billing-dialog[open]');if(mode==='fee')await dialog.getByLabel('Monthly fee · INR').fill('6000');
  await page.evaluate(()=>dashboardFixture.fail=true);await dialog.getByRole('button',{name:mode==='fee'?/Save ·/: 'Stop monthly billing',exact:mode!=='fee'}).click();await dialog.getByRole('alert').waitFor();
  if(mode==='fee')assert.equal(await dialog.getByLabel('Monthly fee · INR').inputValue(),'6000');
  await page.evaluate(()=>dashboardFixture.hold=true);await dialog.getByRole('button',{name:mode==='fee'?/Save ·/:'Stop monthly billing',exact:mode!=='fee'}).click();await page.waitForFunction(()=>Boolean(dashboardFixture.release));
  await page.keyboard.press('Escape');assert.equal(await dialog.evaluate(e=>e.open),true);await page.mouse.click(1,1);assert.equal(await dialog.evaluate(e=>e.open),true);
  await page.evaluate(()=>{dashboardFixture.hold=false;dashboardFixture.release()});await page.locator('.billing-dialog').waitFor({state:'detached'});await page.locator('.billing-notice').waitFor();
  assert.equal((await calls(page,mode==='fee'?'set_monthly_coaching_fee':'cancel_billing_account')).length,2);
 },{width:390,height:844});
 await scenario('team invitation keeps failed email then clears only on success','team',async page=>{
  const email=page.getByLabel('Invite a Gmail account');await email.fill('newadmin@gmail.com');await page.evaluate(()=>dashboardFixture.fail=true);
  await page.getByRole('button',{name:'Add admin',exact:true}).click();await page.getByText('Fixture invitation failed.').waitFor();assert.equal(await email.inputValue(),'newadmin@gmail.com');
  await page.evaluate(()=>dashboardFixture.hold=true);await page.getByRole('button',{name:'Add admin',exact:true}).click();await page.waitForFunction(()=>Boolean(dashboardFixture.release));assert.equal(await email.isDisabled(),true);
  await page.evaluate(()=>{dashboardFixture.hold=false;dashboardFixture.release()});await page.locator('.adm-team-notice').waitFor();assert.equal(await email.inputValue(),'');assert.equal((await calls(page,'invite')).length,2);
 });
 await scenario('team removal stays open on failure, locks pending cancellation and closes on success','team',async page=>{
  await page.getByRole('button',{name:'Remove admin access for staff@gmail.com'}).click();const dialog=page.locator('.adm-dialog[open]');
  await page.evaluate(()=>dashboardFixture.fail=true);await dialog.getByRole('button',{name:'Remove access',exact:true}).click();await dialog.getByRole('alert').waitFor();assert.equal(await dialog.evaluate(e=>e.open),true);
  await page.evaluate(()=>dashboardFixture.hold=true);await dialog.getByRole('button',{name:'Remove access',exact:true}).click();await page.waitForFunction(()=>Boolean(dashboardFixture.release));await page.keyboard.press('Escape');assert.equal(await dialog.evaluate(e=>e.open),true);
  await page.evaluate(()=>{dashboardFixture.hold=false;dashboardFixture.release()});await page.locator('.adm-dialog').waitFor({state:'detached'});await page.locator('.adm-team-notice').waitFor();assert.equal((await calls(page,'remove')).length,2);
 });
 console.log('Dashboard submission regressions: '+checks+' passed; all backend operations mocked.');
}finally{await browser?.close();await server.close();await rm(cacheDir,{recursive:true,force:true})}
