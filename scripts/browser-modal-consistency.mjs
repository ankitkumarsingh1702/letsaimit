import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const entry = `import React from 'react';
import {createRoot} from 'react-dom/client';
import {MediaDialog} from '/src/components/MediaDialog.jsx';
import {MonthDetails} from '/src/features/billing/BillingPanel.jsx';
import ActionNotice from '/src/components/ActionNotice.jsx';
import '/src/styles/site.css';
function Fixture(){
 const [media,setMedia]=React.useState(null),[billing,setBilling]=React.useState(false),[notice,setNotice]=React.useState('');
 return <><button onClick={()=>setMedia({src:'cert-4v4.webp',title:'Fixture certificate'})}>Open certificate</button>
 <button onClick={()=>setBilling(true)}>Open month</button><button onClick={()=>setNotice('Saved fixture')}>Show notice</button>
 <MediaDialog certificate={media} onClose={()=>setMedia(null)}/>
 {billing&&<MonthDetails group={{childName:'Fixture',kind:'monthly',periodStart:'2026-12-01',totalPaise:100,paidPaise:0,pendingPaise:100,refundedPaise:0,invoices:[]}} onClose={()=>setBilling(false)}/>}
 <ActionNotice message={notice} onDismiss={()=>setNotice('')} duration={6000}/></>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><Fixture/></React.StrictMode>);`;
const server = await createServer({ root, configFile: false, appType: 'custom',
  plugins: [{ name: 'modal-regression-fixture', enforce: 'pre',
    resolveId(id) { if (id === '/__modal-fixture.jsx') return root + '/__modal-fixture.jsx'; },
    load(id) { if (id === root + '/__modal-fixture.jsx') return entry; },
    configureServer(vite) { vite.middlewares.use(async (req,res,next)=>{
      if (req.url !== '/__modal-fixture/') return next();
      res.setHeader('Content-Type','text/html');
      res.end(await vite.transformIndexHtml(req.url,'<html><body><main id="root"></main><script type="module" src="/__modal-fixture.jsx"></script></body></html>'));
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
  console.log('Modal consistency: 5 mounted checks passed (padding, drag, backdrop, dismiss, expiry).');
} finally { await browser?.close();await server.close(); }
