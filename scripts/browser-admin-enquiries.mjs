import assert from 'node:assert/strict';
import {mkdtemp,mkdir,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {chromium} from 'playwright';

// Actual public forms, AdminAuth, admin components, hook and transport. The SDK
// boundary is local; SQL constraints/RLS are verified by the database suite.
const root=fileURLToPath(new URL('../',import.meta.url));
const cacheDir=await mkdtemp(join(tmpdir(),'letsaimit-admin-enquiries-'));
const ADMIN_A='a1111111-1111-4111-8111-111111111111';
const ADMIN_B='b2222222-2222-4222-8222-222222222222';
const OUTSIDER='c3333333-3333-4333-8333-333333333333';
const email=id=>id===ADMIN_A?'admin-a@example.test':id===ADMIN_B?'admin-b@example.test':'outsider@example.test';
const clone=value=>structuredClone(value);
const stable=value=>value&&typeof value==='object'&&!Array.isArray(value)?Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([key,item])=>[key,stable(item)])):value;
function modelFixture(seed=0){
  const rows=new Map(),lastEdits=new Map(),submissions=new Map();
  const model={rows,calls:[],held:[],approved:new Set([ADMIN_A,ADMIN_B]),saveMode:'success',readMode:'success',mutations:0};
  function make(kind,values,index=0){const now=new Date(Date.UTC(2026,11,10,12,0,index)).toISOString();return {id:randomUUID(),submission_id:randomUUID(),form_type:kind,organization_name:kind==='school'?values.schoolName:values.societyName,locality:kind==='school'?values.city:values.locality,contact_name:values.contactName,phone:values.phone,data:clone(values),consent_version:'2026-12-11',consent_recorded_at:now,created_at:now,status:'new',notes:'',assignee:'',revision:1,updated_at:now,updated_by:''};}
  model.seed=(kind='school',index=1,overrides={})=>{const values=kind==='school'?{schoolName:`Fixture school ${String(index).padStart(2,'0')}`,city:'Fixture city',contactName:`Fixture contact ${index}`,phone:`+1202555${String(index).padStart(4,'0')}`,role:'',needs:'Fixture school needs'}:{societyName:`Fixture society ${String(index).padStart(2,'0')}`,locality:'Fixture city',contactName:`Fixture contact ${index}`,phone:`+1202555${String(index).padStart(4,'0')}`,role:'Resident',childrenCount:'12',space:'Fixture court',message:'Fixture society message'};const row={...make(kind,values,index),...overrides};rows.set(row.id,row);return row;};
  for(let i=1;i<=seed;i++)model.seed(i%2?'school':'society',i,{status:['new','contacted','confirmed','closed'][(i-1)%4]});
  model.externalEdit=(id,patch)=>{const row=rows.get(id);Object.assign(row,patch,{revision:row.revision+1,updated_at:new Date().toISOString(),updated_by:email(ADMIN_B)});lastEdits.set(id,{actor:ADMIN_B,id:randomUUID(),revision:row.revision-1,patch:clone(patch)});return row;};
  function selectedColumns(row,columns){if(!columns||columns==='*')return clone(row);return Object.fromEntries(columns.split(',').map(key=>key.trim()).filter(key=>Object.hasOwn(row,key)).map(key=>[key,clone(row[key])]));}
  function matches(row,filter){if(filter.op==='eq')return row[filter.field]===filter.value;if(filter.op==='in')return filter.value.includes(row[filter.field]);if(filter.op==='ilike')return String(row[filter.field]||'').toLowerCase().includes(String(filter.value).replace(/^%|%$/g,'').toLowerCase());throw new Error('Unexpected fixture filter operator '+filter.op);}
  model.execute=request=>{
    const {actor}=request;
    if(request.kind==='rpc'){
      if(request.name==='is_admin')return {data:model.approved.has(actor),error:null};
      if(request.name==='has_coaching_assignments')return {data:false,error:null};
      if(request.name==='submit_enquiry'){
        const payload=request.args.payload;
        assert.equal(payload.consent.agreed,true);assert.equal(payload.consent.version,'2026-12-11');
        const fingerprint=JSON.stringify(stable(payload));const existing=submissions.get(payload.submissionId);
        if(existing){if(existing.fingerprint!==fingerprint)return {data:null,error:{code:'PT409'}};return {data:{...existing.receipt,duplicate:true},error:null};}
        const row=make(payload.formType,payload.data,seed+1);row.submission_id=payload.submissionId;rows.set(row.id,row);
        const receipt={ok:true,id:row.id,submissionId:row.submission_id,formType:row.form_type,savedAt:row.created_at,duplicate:false};submissions.set(row.submission_id,{fingerprint,receipt});return {data:receipt,error:null};
      }
      if(request.name==='save_enquiry_follow_up'){
        if(!model.approved.has(actor))return {data:null,error:{code:'42501',message:'fixture_private_permission'}};
        const p=request.args,row=rows.get(p.p_id);if(!row)return {data:null,error:{code:'P0002'}};
        const patch={status:p.p_status,notes:p.p_notes.trim(),assignee:p.p_assignee.trim()};
        const last=lastEdits.get(row.id);
        if(last?.id===p.p_request_id){
          if(last.actor===actor&&last.revision===p.p_expected_revision&&JSON.stringify(stable(last.patch))===JSON.stringify(stable(patch)))return {data:{ok:true,requestId:p.p_request_id,duplicate:true,row:clone(row)},error:null};
          return {data:null,error:{code:'PT409'}};
        }
        if(row.revision!==p.p_expected_revision)return {data:null,error:{code:'PT409'}};
        if(!['new','contacted','confirmed','closed'].includes(patch.status)||patch.notes.length>2000||patch.assignee.length>254)return {data:null,error:{code:'22023',details:'notes',message:'fixture_private_validation'}};
        Object.assign(row,patch,{revision:row.revision+1,updated_at:new Date().toISOString(),updated_by:email(actor)});model.mutations++;
        lastEdits.set(row.id,{id:p.p_request_id,actor,revision:p.p_expected_revision,patch});
        return {data:{ok:true,requestId:p.p_request_id,duplicate:false,row:clone(row)},error:null};
      }
      throw new Error('Unexpected fixture RPC '+request.name);
    }
    assert.equal(request.kind,'query');assert.equal(request.operation,'select','Browser fixture never permits direct table writes');
    if(request.table==='allowed_admins'){
      let members=[...model.approved].map(id=>({email:email(id),is_owner:id===ADMIN_A,created_at:'2026-12-01T12:00:00Z',created_by:'owner@example.test'}));
      for(const filter of request.filters)members=members.filter(row=>matches(row,filter));
      return {data:request.single?members[0]||null:members.map(row=>selectedColumns(row,request.columns)),error:null};
    }
    if(request.table==='registrations')return {data:request.single?null:[],error:null};
    assert.equal(request.table,'enquiries');
    assert.deepEqual(request.columns.split(',').map(value=>value.trim()).sort(),['id','submission_id','form_type','organization_name','locality','contact_name','phone','data','consent_version','consent_recorded_at','created_at','status','notes','assignee','revision','updated_at','updated_by'].sort(),'native admin reads use only the fixed safe projection');
    if(!model.approved.has(actor))return {data:null,error:{code:'42501'}};
    if(model.readMode==='failure')return {data:null,error:{code:'XX000',message:'fixture_private_read_failure'}};
    let found=[...rows.values()];for(const filter of request.filters)found=found.filter(row=>matches(row,filter));
    if(request.or){const terms=request.or.split(/,(?=[a-z_]+\.ilike\.)/).map(term=>{const match=term.match(/^([a-z_]+)\.ilike\.(.+)$/);assert.ok(match,'Native enquiry search uses quoted ILIKE');const value=match[2].replace(/^"|"$/g,'').replace(/\\([\\"%_])/g,'$1').replace(/^%|%$/g,'').toLowerCase();return {field:match[1],value};});found=found.filter(row=>terms.some(term=>String(row[term.field]||'').toLowerCase().includes(term.value)));}
    for(const order of [...request.orders].reverse())found.sort((a,b)=>{const av=a[order.field],bv=b[order.field];return (av===bv?0:av>bv?1:-1)*(order.ascending?1:-1);});
    const count=found.length;
    if(request.range)found=found.slice(request.range[0],request.range[1]+1);if(request.limit)found=found.slice(0,request.limit);
    return {data:request.single?(found[0]?selectedColumns(found[0],request.columns):null):found.map(row=>selectedColumns(row,request.columns)),error:null,count};
  };
  return model;
}
const entry=`import React from 'react';import{createRoot}from'react-dom/client';import App from '/src/App.jsx';
import '/src/styles/site.css';import '/src/styles/responsive-footer.css';import '/src/features/schools/schools.css';import '/src/features/events/events.css';import '/src/styles/navigation.css';import '/src/styles/social-dock.css';import '/src/features/stories/parent-stories.css';import '/src/features/stories/coach-story.css';import '/src/styles/site-updates.css';
createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);`;
const clientModule=String.raw`
const ids={admin:'a1111111-1111-4111-8111-111111111111',second:'b2222222-2222-4222-8222-222222222222',outsider:'c3333333-3333-4333-8333-333333333333'};
const emails={admin:'admin-a@example.test',second:'admin-b@example.test',outsider:'outsider@example.test'};
const config=window.adminEnquiryConfig||{};
if(!sessionStorage.getItem('fixture.admin.initialized')){sessionStorage.setItem('fixture.admin.initialized','1');sessionStorage.setItem('fixture.admin.user',config.initialUser||'');}
const current=()=>sessionStorage.getItem('fixture.admin.user')||null;
const identity=()=>{const alias=current();return alias?{id:ids[alias],email:emails[alias],app_metadata:{provider:config.provider||'google'},user_metadata:{full_name:'Fixture '+alias}}:null;};
const listeners=new Set(),channels=new Set();
function emit(event){const user=identity();for(const listener of [...listeners])listener(event,user?{user}:null);}
window.adminEnquiryFixture={user:current,setUser(alias){sessionStorage.setItem('fixture.admin.user',alias||'');emit(alias?'SIGNED_IN':'SIGNED_OUT');},notify(){for(const channel of channels)if(channel.active)for(const callback of channel.callbacks)callback();}};
function query(initial){let promise,signal;const state={kind:'query',operation:'select',filters:[],orders:[],...initial};const q={
 select(columns,options={}){state.columns=columns;state.options=options;return q;},eq(field,value){state.filters.push({op:'eq',field,value});return q;},in(field,value){state.filters.push({op:'in',field,value});return q;},ilike(field,value){state.filters.push({op:'ilike',field,value});return q;},or(value){state.or=value;return q;},order(field,options={}){state.orders.push({field,ascending:options.ascending!==false});return q;},range(start,end){state.range=[start,end];return q;},limit(value){state.limit=value;return q;},maybeSingle(){state.single=true;return q;},single(){state.single=true;return q;},abortSignal(value){signal=value;return q;},then(resolve,reject){promise??=fetch('/__supabase-fixture',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...state,actor:ids[current()]||null}),signal}).then(response=>response.json());return promise.then(resolve,reject);},
 };return q;}
const client={auth:{getUser:async()=>({data:{user:identity()},error:null}),onAuthStateChange(listener){listeners.add(listener);const timer=setTimeout(()=>{if(listeners.has(listener)){const user=identity();listener(new URL(location.href).searchParams.has('code')?'SIGNED_IN':'INITIAL_SESSION',user?{user}:null);}},0);return {data:{subscription:{unsubscribe(){clearTimeout(timer);listeners.delete(listener);}}}};},async signInWithOAuth(options){sessionStorage.setItem('fixture.admin.user','admin');location.assign(options.options.redirectTo+'?code=fixture-admin-success');return {data:{},error:null};},async signOut(){sessionStorage.setItem('fixture.admin.user','');emit('SIGNED_OUT');return {error:null};}},rpc(name,args){return query({kind:'rpc',name,args});},from(table){return query({table});},channel(){const channel={active:true,callbacks:[],on(_event,_filter,callback){channel.callbacks.push(callback);return channel;},subscribe(callback){channels.add(channel);setTimeout(()=>{if(channel.active)callback?.('SUBSCRIBED');},0);return channel;}};return channel;},removeChannel(channel){channel.active=false;channels.delete(channel);return Promise.resolve('ok');}};
export const getSupabaseClient=()=>client;
`;
const server=await createServer({root,cacheDir,configFile:false,appType:'custom',plugins:[{name:'admin-enquiry-fixture',enforce:'pre',resolveId(id){if(id==='/admin-enquiry-fixture.jsx')return root+'.browser-admin-enquiry-fixture.jsx';if(id.endsWith('/lib/supabase.js')||id==='./supabase.js')return '\0admin-enquiry-supabase';},load(id){if(id===root+'.browser-admin-enquiry-fixture.jsx')return entry;if(id==='\0admin-enquiry-supabase')return clientModule;},configureServer(vite){vite.middlewares.use(async(req,res,next)=>{if(!['/admin/','/schools/','/societies/'].includes(new URL(req.url,'http://fixture.invalid').pathname))return next();res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml(req.url,'<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Admin enquiry Chrome regressions</title></head><body><div id="root"></div><script type="module" src="/admin-enquiry-fixture.jsx"></script></body></html>'));});}},react()],server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'});
let browser,passed=0;
const artifacts=process.env.BROWSER_ARTIFACT_DIR;if(artifacts)await mkdir(artifacts,{recursive:true});
async function waitUntil(predicate,message){const deadline=Date.now()+8000;while(!predicate()){if(Date.now()>deadline)throw new Error(message);await new Promise(resolve=>setTimeout(resolve,20));}}
async function fulfill(route,result){await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(result)});}
try{
 await server.listen();const origin=`http://127.0.0.1:${server.httpServer.address().port}`;
 const channel=process.env.PLAYWRIGHT_CHANNEL===undefined?'chrome':process.env.PLAYWRIGHT_CHANNEL;
 browser=await chromium.launch({headless:true,...(channel?{channel}:{})});
 async function scenario(name,run,{seed=1,initialUser='admin',provider='google',mobile=false,viewport=mobile?{width:390,height:844}:{width:1440,height:900}}={}){
  if(process.env.ADMIN_ENQUIRY_CASE_FILTER&&!name.includes(process.env.ADMIN_ENQUIRY_CASE_FILTER))return;
  const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile}),page=await context.newPage(),model=modelFixture(seed),errors=[];
  page.setDefaultTimeout(10000);page.setDefaultNavigationTimeout(30000);await page.addInitScript(config=>{window.adminEnquiryConfig=config;},{initialUser,provider});
  await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  page.on('pageerror',error=>errors.push(error.message));
  let customReply=null;
  await page.route(origin+'/__supabase-fixture',async route=>{
   const request=JSON.parse(route.request().postData());model.calls.push(clone(request));
   if(customReply&&await customReply(route,request))return;
   if(request.kind==='rpc'&&request.name==='save_enquiry_follow_up'){
    if(model.saveMode==='hold'){model.held.push({route,request});return;}
    if(model.saveMode==='failure')return fulfill(route,{data:null,error:{code:'XX000',message:'fixture_private_server_failure'}});
    if(model.saveMode==='conflict')model.externalEdit(request.args.p_id,{notes:'Another admin saved note',status:'contacted'});
    const result=model.execute(request);
    if(model.saveMode==='lost_ack'){await route.abort('failed');return;}
    if(model.saveMode==='malformed'&&result.data)result.data.requestId=randomUUID();
    return fulfill(route,result);
   }
   return fulfill(route,model.execute(request));
  });
  try{await run({page,model,origin,setReply:fn=>{customReply=fn;}});assert.deepEqual(errors,[],name+' browser runtime errors');passed++;console.log('PASS admin enquiries: '+name);}
  catch(error){if(artifacts)await page.screenshot({path:join(artifacts,'admin-enquiry-failure-'+passed+'.png'),animations:'disabled'}).catch(()=>{});throw error;}
  finally{await context.close();}
 }
 const firstRow=model=>[...model.rows.values()].sort((a,b)=>b.created_at.localeCompare(a.created_at))[0];
 const saves=model=>model.calls.filter(call=>call.kind==='rpc'&&call.name==='save_enquiry_follow_up');
 const reads=model=>model.calls.filter(call=>call.kind==='query'&&call.table==='enquiries');
 async function openList(page){await page.goto(origin+'/admin/?view=enquiries');await page.getByRole('heading',{name:'Enquiries',exact:true}).waitFor();await page.getByRole('table').waitFor();}
 async function openDetail(page,row){const record=page.getByRole('row').filter({hasText:row.organization_name});await record.getByRole('button').first().click();await page.getByRole('dialog',{name:'Enquiry details',exact:true}).waitFor();}
 const detail=page=>page.getByRole('dialog',{name:'Enquiry details',exact:true});
 async function edit(page,{notes='My follow-up note',status='contacted',assignee='staff@example.test'}={}){await detail(page).getByLabel('Follow-up status',{exact:false}).selectOption(status);await detail(page).getByLabel('Assigned to',{exact:false}).fill(assignee);await detail(page).getByLabel('Follow-up notes',{exact:false}).fill(notes);}
 async function save(page){await detail(page).getByRole('button',{name:/^(Save follow-up|Retry same save)$/}).click();}
 async function errorFocused(page){await page.waitForFunction(()=>document.activeElement?.getAttribute('role')==='alert');}
 async function saved(page){await detail(page).waitFor({state:'hidden'});await page.getByRole('status').filter({hasText:'Enquiry follow-up saved.'}).waitFor();}
 async function refresh(page){await page.locator('section[aria-label="Admin enquiries"]').getByRole('button',{name:'Refresh enquiries',exact:true}).click();}
 async function poll(page,model){const before=reads(model).length;await page.evaluate(()=>window.dispatchEvent(new Event('focus')));await waitUntil(()=>reads(model).length>before,'Background refresh did not read the enquiry source');}
 async function assertFits(page){await page.waitForFunction(()=>{const element=document.querySelector('dialog.enquiry-detail[open]');if(!element)return false;const r=element.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;});const box=await detail(page).evaluate(element=>{const r=element.getBoundingClientRect();return {left:r.left,right:r.right,width:innerWidth,overflow:element.scrollWidth-element.clientWidth};});assert.ok(box.left>=-1&&box.right<=box.width+1);assert.ok(box.overflow<=1);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=1);}


 for(const viewport of [{width:1470,height:900},{width:1440,height:900},{width:390,height:844},{width:360,height:780}]) await scenario(`long enquiry text stays inside its own table cells at ${viewport.width}px`,async({page,model})=>{
  const spaced=(word,maximum)=>(word+' ').repeat(Math.ceil(maximum/(word.length+1))).slice(0,maximum).trimEnd();
  const records=['school','society'].map((kind,index)=>{
   const text=(word,maximum)=>index?word[0].repeat(maximum):spaced(word,maximum);
   const organization=text('Organisation',120),contact=text('Contact',80),place=text('Location',kind==='school'?100:120),assignee=text('Assigned',254),phone='+123456789012345';
   const data=kind==='school'?{schoolName:organization,city:place,contactName:contact,phone,role:'',needs:'Synthetic enquiry layout check'}:{societyName:organization,locality:place,contactName:contact,phone,role:'Resident',childrenCount:'12',space:'Synthetic court',message:'Synthetic enquiry layout check'};
   return model.seed(kind,index+1,{organization_name:organization,contact_name:contact,locality:place,phone,assignee,revision:2,updated_by:email(ADMIN_A),data});
  });
  await openList(page);await page.evaluate(()=>document.fonts.ready);
  const geometry=await page.locator('.enquiries-table').evaluate(table=>{
   const rect=value=>({left:value.left,right:value.right,top:value.top,bottom:value.bottom});
   return [...table.tBodies[0].rows].map(row=>[...row.cells].map((cell,column)=>{
    const bounds=cell.getBoundingClientRect(),style=getComputedStyle(cell),text=[];
    const nodes=document.createTreeWalker(cell,NodeFilter.SHOW_TEXT);
    for(let node=nodes.nextNode();node;node=nodes.nextNode()){
     if(!node.textContent.trim())continue;const range=document.createRange();range.selectNodeContents(node);
     text.push(...[...range.getClientRects()].filter(value=>value.width&&value.height).map(rect));
    }
    const button=cell.querySelector('.adm-parent-button');
    return {column,cell:rect(bounds),contentLeft:bounds.left+parseFloat(style.paddingLeft),contentRight:bounds.right-parseFloat(style.paddingRight)-parseFloat(style.borderRightWidth),clientWidth:cell.clientWidth,scrollWidth:cell.scrollWidth,text,button:button?{...rect(button.getBoundingClientRect()),overflow:getComputedStyle(button).overflowX,textOverflow:getComputedStyle(button).textOverflow}:null};
   }));
  });
  if(artifacts){await writeFile(join(artifacts,`long-enquiry-cells-${viewport.width}.json`),JSON.stringify(geometry,null,2));await page.screenshot({path:join(artifacts,`long-enquiry-table-${viewport.width}.png`),animations:'disabled'});}
  for(const row of geometry)for(const cell of row){
   if(cell.button){assert.equal(cell.button.overflow,'hidden');assert.equal(cell.button.textOverflow,'ellipsis');assert.ok(cell.button.left>=cell.contentLeft-1&&cell.button.right<=cell.contentRight+1,'organisation ellipsis remains inside its cell');}
   else for(const text of cell.text)assert.ok(text.left>=cell.contentLeft-1&&text.right<=cell.contentRight+1,`column ${cell.column} text paints inside its own cell: ${JSON.stringify(cell)}`);
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'table scroll stays inside the page');
  const scroller=page.locator('.admin-enquiries .adm-table-wrap');
  const scrolling=await scroller.evaluate(element=>({client:element.clientWidth,scroll:element.scrollWidth,viewport:innerWidth}));
  assert.ok(scrolling.client<=scrolling.viewport);if(viewport.width<700)assert.ok(scrolling.scroll>scrolling.client,'mobile keeps an intentional table scroller');
  for(const row of records){await openDetail(page,row);await assertFits(page);const full=await detail(page).innerText();assert.ok(full.includes(row.organization_name));assert.ok(full.includes(row.contact_name));assert.ok(full.includes(row.locality));assert.equal(await detail(page).getByLabel('Assigned to',{exact:false}).inputValue(),row.assignee);await detail(page).getByRole('button',{name:'Close enquiry details',exact:true}).click();}
  await openDetail(page,records[0]);await detail(page).getByLabel('Follow-up notes',{exact:false}).fill('Layout check follow-up');await save(page);await saved(page);assert.equal(model.mutations,1);assert.equal(records[0].notes,'Layout check follow-up');
  await page.reload();await page.getByRole('heading',{name:'Enquiries',exact:true}).waitFor();await openDetail(page,records[0]);assert.equal(await detail(page).getByLabel('Follow-up notes',{exact:false}).inputValue(),'Layout check follow-up');assert.equal(await detail(page).getByLabel('Assigned to',{exact:false}).inputValue(),records[0].assignee);
 },{seed:0,viewport,mobile:viewport.width<700});

 for(const kind of ['school','society']) await scenario(kind+' public submission enters the approved Google admin list and verified follow-up survives reload',async({page,model})=>{
  const organization=kind==='school'?'Browser school enquiry':'Browser society enquiry';
  if(kind==='school'){
   await page.goto(origin+'/schools/');await page.locator('#school-schoolName').fill(organization);await page.locator('#school-contactName').fill('Fixture public adult');await page.locator('#school-city').fill('Fixture Bengaluru');await page.locator('#school-phone').fill('+1 (202) 555-0123');await page.locator('#school-needs').fill('Fixture school enquiry details');await page.locator('#school-consent').check();await page.locator('.sk-submit').click();await page.locator('.school-enquiry-notice').waitFor();
  }else{
   await page.goto(origin+'/societies/');await page.getByRole('button',{name:'Enquire for your society',exact:true}).first().click();await page.locator('#fm-society-societyName').fill(organization);await page.locator('#fm-society-locality').fill('Fixture Bengaluru');await page.locator('#fm-society-childrenCount').fill('12');await page.locator('#fm-society-space').fill('Fixture court');await page.getByRole('button',{name:'Next',exact:true}).click();await page.locator('#fm-society-contactName').fill('Fixture public adult');await page.locator('#fm-society-phone').fill('+1 (202) 555-0123');await page.locator('#fm-society-role').fill('Resident');await page.locator('#fm-society-message').fill('Fixture society enquiry details');await page.locator('#fm-society-consent').check();await page.getByRole('button',{name:'Send enquiry',exact:true}).click();await page.locator('.registration-notice').waitFor();
  }
  assert.equal(model.rows.size,1);const row=firstRow(model);assert.equal(row.form_type,kind);
  await page.goto(origin+'/admin/?view=enquiries');await page.getByRole('button',{name:'Continue with Google',exact:true}).click();
  await page.getByRole('heading',{name:'Enquiries',exact:true}).waitFor();assert.equal(new URL(page.url()).searchParams.get('view'),'enquiries','Google admin sign-in retains its explicit enquiries destination');
  await openDetail(page,row);assert.ok((await detail(page).innerText()).includes('Fixture public adult'));assert.ok((await detail(page).innerText()).includes('+12025550123'));
  await assertFits(page);await edit(page,{notes:'Handled '+kind+' enquiry',status:'confirmed'});await save(page);await saved(page);
  assert.equal(model.mutations,1);assert.equal(row.revision,2);assert.equal(row.status,'confirmed');assert.equal(row.updated_by,email(ADMIN_A));
  await page.reload();await page.getByRole('heading',{name:'Enquiries',exact:true}).waitFor();await openDetail(page,row);
  assert.equal(await detail(page).getByLabel('Follow-up notes',{exact:false}).inputValue(),'Handled '+kind+' enquiry');assert.equal(await detail(page).getByLabel('Follow-up status',{exact:false}).inputValue(),'confirmed');assert.equal(await detail(page).getByLabel('Assigned to',{exact:false}).inputValue(),'staff@example.test');assert.equal(await detail(page).getByRole('button',{name:'Save follow-up',exact:true}).isDisabled(),true);assert.equal(await detail(page).getByRole('alert').count(),0);
  if(artifacts)await page.screenshot({path:join(artifacts,'admin-enquiry-'+kind+'-saved-'+(kind==='society'?'mobile':'desktop')+'.png'),animations:'disabled'});
 },{seed:0,initialUser:'',mobile:kind==='society'});

 await scenario('native safe list supports type search status pagination and explicit refresh',async({page,model})=>{
  await openList(page);const rows=page.locator('table tbody tr');await rows.first().waitFor();assert.equal(await rows.count(),25);const first=await rows.first().innerText();assert.ok(reads(model).some(query=>query.range?.[0]===0&&query.range?.[1]===25));
  await page.getByRole('button',{name:'Next enquiries page',exact:true}).click();await waitUntil(()=>reads(model).some(query=>query.range?.[0]===25&&query.range?.[1]===50),'Native next-page range missing');await page.waitForFunction(text=>document.querySelector('table tbody tr')?.innerText!==text,first);
  await page.getByRole('button',{name:'Previous enquiries page',exact:true}).click();await page.waitForFunction(text=>document.querySelector('table tbody tr')?.innerText===text,first);
  await page.getByRole('button',{name:'Schools',exact:true}).click();await waitUntil(()=>reads(model).some(query=>query.filters.some(filter=>filter.field==='form_type'&&filter.value==='school')),'School filter did not use native query');await page.waitForFunction(()=>[...document.querySelectorAll('table tbody tr')].every(row=>row.innerText.includes('Fixture school')));
  await page.getByRole('button',{name:'Societies',exact:true}).click();await page.waitForFunction(()=>[...document.querySelectorAll('table tbody tr')].every(row=>row.innerText.includes('Fixture society')));
  await page.getByRole('button',{name:'All enquiries',exact:true}).click();await page.getByLabel('Enquiry status',{exact:false}).selectOption('confirmed');await waitUntil(()=>reads(model).some(query=>query.filters.some(filter=>filter.field==='status'&&filter.value==='confirmed')),'Status filter did not use native query');await page.waitForFunction(()=>[...document.querySelectorAll('table tbody tr')].every(row=>/confirmed/i.test(row.innerText)));
  const status=page.getByLabel('Enquiry status',{exact:false});const allValue=await status.getByRole('option').filter({hasText:/All/}).first().getAttribute('value');await status.selectOption(allValue);
  await page.getByLabel('Search enquiries',{exact:true}).fill('Fixture school 03');await page.getByRole('button',{name:'Search',exact:true}).click();await page.waitForFunction(()=>document.querySelectorAll('table tbody tr').length===1&&document.querySelector('table tbody tr').innerText.includes('Fixture school 03'));assert.ok(reads(model).some(query=>query.or?.includes('Fixture school 03')));
  const before=reads(model).length;await refresh(page);await waitUntil(()=>reads(model).length>before,'Explicit refresh did not read native enquiry source');assert.equal(await rows.count(),1);
 },{seed:65});

 for(const boundary of ['unapproved Google','non-Google']) await scenario(boundary+' identity cannot read private enquiries',async({page,model})=>{
  await page.goto(origin+'/admin/?view=enquiries');await page.getByRole('heading',{name:/Admin access required/}).waitFor();assert.equal(reads(model).length,0);assert.equal(await page.getByRole('table').count(),0);assert.equal(await page.getByText(firstRow(model).organization_name,{exact:true}).count(),0);assert.equal(saves(model).length,0);
 },{initialUser:boundary==='non-Google'?'admin':'outsider',provider:boundary==='non-Google'?'email':'google'});

 await scenario('late private list response cannot repopulate an account after access changes',async({page,model,setReply})=>{
  setReply((route,request)=>{if(request.kind==='query'&&request.table==='enquiries'){model.held.push({route,request});return true;}return false;});
  await page.goto(origin+'/admin/?view=enquiries');await waitUntil(()=>model.held.length>0,'Private list did not start');
  await page.evaluate(()=>adminEnquiryFixture.setUser('outsider'));await page.getByRole('heading',{name:/Admin access required/}).waitFor();
  for(const held of model.held)await fulfill(held.route,model.execute(held.request));await page.waitForTimeout(60);
  assert.equal(await page.getByRole('table').count(),0);assert.equal(await page.getByText(firstRow(model).organization_name,{exact:true}).count(),0);assert.equal(await page.evaluate(()=>adminEnquiryFixture.user()),'outsider');
 });

 await scenario('late follow-up receipt cannot expose an old draft or success to a switched account',async({page,model})=>{
  await openList(page);const row=firstRow(model);await openDetail(page,row);await edit(page,{notes:'Private old account draft'});model.saveMode='hold';await save(page);await waitUntil(()=>model.held.length===1,'Follow-up did not start');
  await page.evaluate(()=>adminEnquiryFixture.setUser('outsider'));await page.getByRole('heading',{name:/Admin access required/}).waitFor();const held=model.held[0];await fulfill(held.route,model.execute(held.request));await page.waitForTimeout(80);
  assert.equal(await page.getByRole('dialog',{name:'Enquiry details',exact:true}).count(),0);assert.equal(await page.getByText('Private old account draft',{exact:true}).count(),0);assert.equal(await page.getByRole('status').filter({hasText:'Enquiry follow-up saved.'}).count(),0);assert.equal(await page.evaluate(()=>adminEnquiryFixture.user()),'outsider');
 });

 await scenario('server failure retains and focuses the draft, safe retry closes on a verified receipt',async({page,model})=>{
  await openList(page);const row=firstRow(model);await openDetail(page,row);await edit(page);model.saveMode='failure';await save(page);await errorFocused(page);assert.equal(await detail(page).getByLabel('Follow-up notes',{exact:false}).inputValue(),'My follow-up note');assert.equal(await detail(page).isVisible(),true);assert.doesNotMatch(await detail(page).getByRole('alert').innerText(),/fixture_private/);model.saveMode='success';await save(page);await saved(page);assert.equal(row.notes,'My follow-up note');assert.equal(model.mutations,1);
 });

 await scenario('conflict keeps the draft until explicit Load latest replaces it without saving',async({page,model})=>{
  await openList(page);const row=firstRow(model);await openDetail(page,row);await edit(page);model.saveMode='conflict';await save(page);await detail(page).getByRole('button',{name:'Load latest',exact:true}).waitFor();assert.equal(await detail(page).getByLabel('Follow-up notes',{exact:false}).inputValue(),'My follow-up note');assert.equal(model.mutations,0);
  const before=reads(model).length;model.saveMode='success';await detail(page).getByRole('button',{name:'Load latest',exact:true}).click();await waitUntil(()=>reads(model).length>before,'Load latest did not reread the authoritative enquiry');await page.waitForFunction(()=>document.querySelector('dialog[open] textarea')?.value==='Another admin saved note');assert.equal(await detail(page).getByRole('button',{name:'Save follow-up',exact:true}).isDisabled(),true);assert.equal(saves(model).length,1);assert.equal(await detail(page).isVisible(),true);
 });

 await scenario('Keep draft explicitly rebases after a fresh read and saves with a new operation id',async({page,model})=>{
  await openList(page);const row=firstRow(model);await openDetail(page,row);await edit(page);model.saveMode='conflict';await save(page);await detail(page).getByRole('button',{name:'Keep draft',exact:true}).waitFor();const old=saves(model)[0].args.p_request_id;model.saveMode='success';const before=reads(model).length;await detail(page).getByRole('button',{name:'Keep draft',exact:true}).click();await waitUntil(()=>reads(model).length>before,'Keep draft did not read the latest saved enquiry');assert.equal(saves(model).length,1,'review does not save automatically');assert.equal(await detail(page).getByLabel('Follow-up notes',{exact:false}).inputValue(),'My follow-up note');await save(page);await saved(page);assert.equal(saves(model)[1].args.p_expected_revision,2);assert.notEqual(saves(model)[1].args.p_request_id,old);assert.equal(row.revision,3);assert.equal(row.notes,'My follow-up note');
 });

 await scenario('lost acknowledgement plus poll replays the original revision UUID and payload once',async({page,model})=>{
  await openList(page);const row=firstRow(model);await openDetail(page,row);await edit(page);model.saveMode='lost_ack';await save(page);await errorFocused(page);assert.equal(row.revision,2);const updatedAt=row.updated_at;assert.equal(model.mutations,1);
  await poll(page,model);await page.waitForFunction(name=>[...document.querySelectorAll('table tbody tr')].find(row=>row.innerText.includes(name))?.innerText.toLowerCase().includes('contacted'),row.organization_name);assert.equal(await detail(page).isVisible(),true);assert.equal(await detail(page).getByRole('button',{name:'Retry same save',exact:true}).isEnabled(),true);model.saveMode='success';await save(page);await saved(page);
  assert.deepEqual(saves(model)[1].args,saves(model)[0].args,'uncertain replay freezes expected revision, request id and canonical patch');assert.equal(saves(model)[1].args.p_expected_revision,1);assert.equal(row.revision,2);assert.equal(row.updated_at,updatedAt);assert.equal(model.mutations,1);
 });

 await scenario('a later admin edit makes the frozen uncertain replay conflict and preserves the draft',async({page,model})=>{
  await openList(page);const row=firstRow(model);await openDetail(page,row);await edit(page);model.saveMode='lost_ack';await save(page);await errorFocused(page);model.externalEdit(row.id,{notes:'Later admin note',status:'closed'});await poll(page,model);await page.waitForFunction(name=>[...document.querySelectorAll('table tbody tr')].find(row=>row.innerText.includes(name))?.innerText.toLowerCase().includes('closed'),row.organization_name);
  model.saveMode='success';await save(page);await detail(page).getByRole('button',{name:'Keep draft',exact:true}).waitFor();assert.deepEqual(saves(model)[1].args,saves(model)[0].args);assert.equal(row.revision,3);assert.equal(row.notes,'Later admin note');assert.equal(await detail(page).getByLabel('Follow-up notes',{exact:false}).inputValue(),'My follow-up note');assert.equal(await page.getByRole('status').filter({hasText:'Enquiry follow-up saved.'}).count(),0);assert.equal(model.mutations,1);
 });

 await scenario('pending save locks X Escape backdrop and same-turn duplicate submits, then resets the editor',async({page,model})=>{
  await page.clock.install();await openList(page);const row=firstRow(model);await openDetail(page,row);await edit(page);model.saveMode='hold';await detail(page).locator('form').evaluate(form=>{form.requestSubmit();form.requestSubmit();});await waitUntil(()=>model.held.length===1,'Pending follow-up did not start');assert.equal(saves(model).length,1);assert.equal(await detail(page).getByRole('button',{name:'Close enquiry details',exact:true}).isDisabled(),true);await page.keyboard.press('Escape');await page.mouse.click(2,2);assert.equal(await detail(page).isVisible(),true);assert.equal(saves(model).length,1);
  const held=model.held[0];await fulfill(held.route,model.execute(held.request));await saved(page);await page.waitForFunction(name=>document.activeElement?.closest('tr')?.textContent.includes(name),row.organization_name);await page.clock.fastForward(6001);await page.getByRole('status').filter({hasText:'Enquiry follow-up saved.'}).waitFor({state:'detached'});await openDetail(page,row);assert.equal(await detail(page).getByLabel('Follow-up notes',{exact:false}).inputValue(),'My follow-up note');assert.equal(await detail(page).getByRole('button',{name:'Save follow-up',exact:true}).isDisabled(),true);assert.equal(await detail(page).getByRole('alert').count(),0);
 });

 await scenario('a mismatched save receipt never closes the editor or claims success',async({page,model})=>{
  await openList(page);const row=firstRow(model);await openDetail(page,row);await edit(page);model.saveMode='malformed';await save(page);await errorFocused(page);assert.equal(await detail(page).isVisible(),true);assert.equal(await detail(page).getByLabel('Follow-up notes',{exact:false}).inputValue(),'My follow-up note');assert.equal(await page.getByRole('status').filter({hasText:'Enquiry follow-up saved.'}).count(),0);model.saveMode='success';await save(page);await saved(page);assert.equal(row.revision,2);assert.equal(model.mutations,1);
 });

 await scenario('refresh errors preserve the last loaded private list and retry restores current rows',async({page,model})=>{
  await openList(page);const row=firstRow(model);await page.getByRole('row').filter({hasText:row.organization_name}).waitFor();model.readMode='failure';await refresh(page);await page.getByRole('alert').waitFor();assert.equal(await page.getByRole('row').filter({hasText:row.organization_name}).count(),1);assert.equal(await page.getByText('No enquiries',{exact:true}).count(),0);assert.doesNotMatch(await page.getByRole('alert').innerText(),/fixture_private/);model.readMode='success';await refresh(page);await page.getByRole('alert').waitFor({state:'detached'});assert.equal(await page.getByRole('row').filter({hasText:row.organization_name}).count(),1);
 });
 console.log(`Admin enquiries: ${passed} mounted Chrome scenarios passed; actual components/auth/hook/transport, local Supabase boundary only; no live writes.`);
}finally{await browser?.close();await server.close();await rm(cacheDir,{recursive:true,force:true});}
