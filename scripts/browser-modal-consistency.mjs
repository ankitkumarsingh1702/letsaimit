import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const artifacts = process.env.BROWSER_ARTIFACT_DIR;
if (artifacts) await mkdir(artifacts, {recursive:true});
const cacheDir = await mkdtemp(join(artifacts || tmpdir(), 'letsaimit-modal-regressions-'));
const entry = `import React from 'react';
import {createRoot} from 'react-dom/client';
import {MediaDialog} from '/src/components/MediaDialog.jsx';
import {MonthDetails} from '/src/features/billing/BillingPanel.jsx';
import ActionNotice from '/src/components/ActionNotice.jsx';
import ParentTracker from '/src/features/parent/ParentTracker.jsx';
import '/src/styles/site.css';
import '/src/features/parent/parent-requests.css';
const registrationId='c6fa700e-ce24-4b11-9d5c-7417d7724c01';
const tracker={loading:false,error:'',lastSynced:'2026-12-12T08:00:00Z',refresh:async()=>{},snapshot:{children:[{registrationId,childName:'Synthetic child with a long sample name',community:'Synthetic community',sport:'Football'}],attendance:[],feedback:[{id:'c6fa700e-ce24-4b11-9d5c-7417d7724c02',registrationId,weekStart:'2026-12-07',publishedAt:'2026-12-11T12:00:00Z',coachName:'Synthetic coach',summary:'Synthetic read-only feedback. No real child data. Progress in sample activities. '.repeat(16),nextStep:'Synthetic next step for layout verification only. '.repeat(12)+'END OF SYNTHETIC FEEDBACK'}]}};
function Fixture(){
 const [media,setMedia]=React.useState(null),[billing,setBilling]=React.useState(false),[notice,setNotice]=React.useState('');
 return <><button onClick={()=>setMedia({src:'cert-4v4.webp',title:'Fixture certificate'})}>Open certificate</button>
 <button onClick={()=>setBilling(true)}>Open month</button><button onClick={()=>setNotice('Saved fixture')}>Show notice</button>
 <MediaDialog certificate={media} onClose={()=>setMedia(null)}/>
 {billing&&<MonthDetails group={{childName:'Fixture',kind:'monthly',periodStart:'2026-12-01',totalPaise:100,paidPaise:0,pendingPaise:100,refundedPaise:0,invoices:[]}} onClose={()=>setBilling(false)}/>}
 <ActionNotice message={notice} onDismiss={()=>setNotice('')} duration={6000}/></>;
}
const content=new URL(location.href).searchParams.has('feedback')?<div className="parent-app"><div className="parent-requests"><ParentTracker tracker={tracker} auth={{}}/></div></div>:<Fixture/>;
createRoot(document.getElementById('root')).render(<React.StrictMode>{content}</React.StrictMode>);`;
const server = await createServer({ root, cacheDir, configFile: false, appType: 'custom',
  plugins: [{ name: 'modal-regression-fixture', enforce: 'pre',
    resolveId(id, importer) {
      if (id === '/__modal-fixture.jsx') return root + '/__modal-fixture.jsx';
      if (id.endsWith('/useCoachingPractice.js') && importer?.endsWith('/ParentTracker.jsx')) return '\0modal-readonly-practice';
    },
    load(id) {
      if (id === root + '/__modal-fixture.jsx') return entry;
      if (id === '\0modal-readonly-practice') return 'export const useCoachingPractice=()=>({attempts:[],loading:false,error:"",canOlder:false,canNewer:false,refreshLatest:async()=>{}});';
    },
    configureServer(vite) { vite.middlewares.use(async (req,res,next)=>{
      if (new URL(req.url,'http://fixture.invalid').pathname !== '/__modal-fixture/') return next();
      res.setHeader('Content-Type','text/html');
      res.end(await vite.transformIndexHtml(req.url,'<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><main id="root"></main><script type="module" src="/__modal-fixture.jsx"></script></body></html>'));
    }); },
  },react()], server: {host:'127.0.0.1',port:0,hmr:false} });
await server.listen();
let browser;
try {
  browser = await chromium.launch({ headless:true, ...(process.env.PLAYWRIGHT_CHANNEL === '' ? {} : {channel:process.env.PLAYWRIGHT_CHANNEL || 'chrome'}) });
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  const context = await browser.newContext({viewport:{width:1440,height:900}});
  await context.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const page = await context.newPage(); const errors=[]; page.on('pageerror', error=>errors.push(error.message));
  await page.goto(origin + '/__modal-fixture/');
  await page.getByRole('button',{name:'Open certificate'}).click();
  const media=page.locator('#media-dialog'); await media.waitFor({state:'visible'});
  const box=await media.boundingBox(); await page.mouse.click(box.x+2,box.y+2);
  assert.equal(await media.evaluate(e=>e.open),true,'inside padding keeps certificate open');
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(1,1);await page.mouse.up();
  assert.equal(await media.evaluate(e=>e.open),true,'drag from inside does not dismiss');
  await page.mouse.click(1,1);await media.waitFor({state:'hidden'});
  await page.getByRole('button',{name:'Open month'}).click();
  await page.locator('.billing-dialog[open]').waitFor();await page.mouse.click(1,1);
  await page.locator('.billing-dialog').waitFor({state:'detached'});
  await page.getByRole('button',{name:'Show notice'}).click();
  await page.getByRole('button',{name:'Dismiss notification'}).click();assert.equal(await page.getByRole('status').count(),0);
  await page.clock.install();await page.getByRole('button',{name:'Show notice'}).click();await page.clock.fastForward(6001);
  assert.equal(await page.getByRole('status').count(),0,'notice expires');
  assert.deepEqual(errors,[]);await context.close();
  // Real populated parent tracker/drawer; only unrelated practice retrieval is
  // an empty read-only fixture. No account, registration or payment is created.
  for (const viewport of [{width:844,height:390},{width:360,height:780},{width:390,height:844},{width:360,height:420}]) {
    const context=await browser.newContext({viewport,isMobile:true,hasTouch:true});
    const blocked=[],mutations=[],errors=[];
    await context.route('**/*',route=>{
      const request=route.request();
      if (new URL(request.url()).origin!==origin) {blocked.push(request.method());return route.abort();}
      if (!['GET','HEAD'].includes(request.method())) {mutations.push(request.method());return route.abort();}
      return route.continue();
    });
    const page=await context.newPage();page.setDefaultTimeout(10000);
    page.on('pageerror',error=>errors.push(error.message));
    try {
      await page.goto(origin+'/__modal-fixture/?feedback');
      await page.getByRole('button',{name:/^View feedback for/}).waitFor();
      await page.evaluate(()=>document.fonts.ready);
      const viewportState=await page.evaluate(()=>({width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth}));
      assert.ok(viewportState.scrollWidth<=viewportState.width+1,'populated tracker must not expand the mobile layout viewport: '+JSON.stringify(viewportState));
      const opener=page.getByRole('button',{name:/^View feedback for/});await opener.tap();
      const dialog=page.getByRole('dialog',{name:'Weekly feedback',exact:true});await dialog.waitFor();
      const geometry=await dialog.evaluate(async element=>{
        await document.fonts.ready;
        const r=element.getBoundingClientRect(),close=element.querySelector('button').getBoundingClientRect();
        return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,scrollWidth:element.scrollWidth,clientWidth:element.clientWidth,scrollHeight:element.scrollHeight,clientHeight:element.clientHeight,close:{left:close.left,right:close.right,top:close.top,bottom:close.bottom}};
      });
      assert.ok(geometry.left>=-1&&geometry.right<=viewport.width+1&&geometry.scrollWidth<=geometry.clientWidth+1,'feedback drawer stays within the visual viewport: '+JSON.stringify(geometry));
      assert.ok(geometry.scrollHeight>geometry.clientHeight,'populated feedback exercises internal scrolling');
      assert.ok(geometry.close.left>=0&&geometry.close.right<=viewport.width+1&&geometry.close.top>=0&&geometry.close.bottom<=viewport.height+1,'close button remains reachable');
      if (artifacts) {await writeFile(join(artifacts,`parent-feedback-${viewport.width}x${viewport.height}.json`),JSON.stringify(geometry,null,2));await page.screenshot({path:join(artifacts,`parent-feedback-${viewport.width}x${viewport.height}.png`),animations:'disabled'});}
      await dialog.evaluate(element=>{element.scrollTop=element.scrollHeight;});
      assert.equal(await dialog.evaluate(element=>element.scrollTop+element.clientHeight>=element.scrollHeight-1),true,'long next step can be reached');
      await dialog.evaluate(element=>{element.scrollTop=0;});
      await dialog.getByRole('button',{name:'Close weekly feedback',exact:true}).tap();await dialog.waitFor({state:'detached'});
      await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')?.startsWith('View feedback for'));
      assert.equal(await opener.evaluate(element=>document.activeElement===element),true);
      await opener.tap();await dialog.waitFor();await page.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
      await opener.tap();await dialog.waitFor();await page.touchscreen.tap(1,Math.floor(viewport.height/2));await dialog.waitFor({state:'detached'});
      await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')?.startsWith('View feedback for'));
      assert.equal(await opener.evaluate(element=>document.activeElement===element),true);
      assert.equal(await page.locator('dialog[open]').count(),0);
      assert.deepEqual(blocked,[]);assert.deepEqual(mutations,[]);assert.deepEqual(errors,[]);
      console.log(`PASS populated parent feedback ${viewport.width}x${viewport.height}`);
    } catch(error) {
      if(artifacts){
        await page.screenshot({path:join(artifacts,`parent-feedback-failure-${viewport.width}x${viewport.height}.png`),animations:'disabled'}).catch(()=>{});
        const focus=await page.evaluate(()=>({tag:document.activeElement?.tagName,label:document.activeElement?.getAttribute('aria-label'),openDialogs:document.querySelectorAll('dialog[open]').length}));
        await writeFile(join(artifacts,`parent-feedback-failure-${viewport.width}x${viewport.height}.json`),JSON.stringify({message:error.message,focus},null,2));
      }
      throw error;
    }
    finally {await context.close();}
  }
  console.log('Modal consistency: 9 mounted checks passed (padding, drag, backdrop, dismiss, expiry, four populated parent feedback viewports).');
} finally { await browser?.close();await server.close();await rm(cacheDir,{recursive:true,force:true}); }
