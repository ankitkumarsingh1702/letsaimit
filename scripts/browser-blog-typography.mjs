import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';
import { articles } from '../src/features/blog/articles.js';

// Actual main/App and production styles. No connected Chrome profile, Google,
// database, email or payment is used. Registration business/state coverage lives
// in browser-registration.mjs; here its actual route is checked for readability.
const root=fileURLToPath(new URL('../',import.meta.url));
const artifacts=process.env.BROWSER_ARTIFACT_DIR;
const baseline=process.env.BLOG_TYPOGRAPHY_BASELINE==='1';
const article=articles.find(a=>a.path==='/blogs/football-coaching-by-age-5-to-14-bangalore/');
assert.ok(article?.sections.some(s=>s.table)&&article.sections.some(s=>s.bullets?.length)&&article.faq?.length,'representative real article has table, numeric content, bullets and FAQ');
const growthArticles=articles.filter(a=>a.publishedAt==='2026-12-23'&&/\/dec23-(?:movement|parent-decision)-guides\.js$/.test(a.contentSource||''));
assert.equal(growthArticles.length,10,'all ten working-query guides are connected to the real article inventory');
assert.equal(new Set(growthArticles.map(a=>a.title)).size,10,'new guides have distinct parent-facing titles');
const refreshedArticles=articles.filter(article=>article.coachingCta?.closing===true);
assert.equal(refreshedArticles.length,14,'four refreshed articles and ten parent guides enable the closing action');
const conversionArticles=[...growthArticles,...refreshedArticles];
if(artifacts)await mkdir(artifacts,{recursive:true});
const cacheDir=await mkdtemp(join(tmpdir(),'letsaimit-blog-type-'));
const sourceSha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const sourceDigests={};
for(const path of ['src/main.jsx','src/components/Header.jsx','src/components/SocialDock.jsx','src/styles/type-scale.css','src/styles/home-typography.css','src/styles/blog-typography.css','src/styles/registration-typography.css','src/pages/BlogArticle.jsx','src/features/blog/blogs.css','src/features/blog/guides/basketball-parent-answers.js','src/features/blog/guides/football-parent-answers.js','src/features/blog/guides/fitness-parent-answers.js','src/features/blog/guides/dec23-movement-guides.js','src/features/blog/guides/dec23-parent-decision-guides.js','src/features/blog/guides/dec16-traffic-seo-guides.js','src/features/blog/guides/query-universe-guides.js','src/features/blog/guides/choosing-guides.js','src/components/ui.jsx','scripts/browser-blog-typography.mjs']){
  try{sourceDigests[path]=createHash('sha256').update(await readFile(join(root,path))).digest('hex');}catch(error){if(error.code!=='ENOENT')throw error;}
}
const server=await createServer({root,cacheDir,configFile:false,appType:'custom',plugins:[{
  name:'blog-typography-readonly',enforce:'pre',
  resolveId(id){if(id.endsWith('/lib/supabase.js')||id==='./supabase.js')return '\0blog-null-provider';if(id.endsWith('/lib/analytics.js'))return '\0blog-no-analytics';},
  async load(id){
    if(id==='\0blog-null-provider')return 'export const getSupabaseClient=()=>null;';
    if(id==='\0blog-no-analytics')return 'export const analyticsConfigured=false;export const installClickAnalytics=()=>()=>{};export const startAnalytics=()=>{};export const declineAnalytics=()=>{};export const trackPageView=()=>{};';
    if(baseline&&id===join(root,'src/main.jsx'))return(await readFile(id,'utf8')).replace(/^import\s+["']\.\/styles\/(?:type-scale|home-typography|blog-typography|registration-typography)\.css["'];?\s*$/gm,'');
  },
  configureServer(vite){vite.middlewares.use(async(req,res,next)=>{const path=new URL(req.url,'http://fixture.invalid').pathname;if(!['/','/blogs/','/register/','/coach/'].includes(path)&&!path.startsWith('/blogs/'))return next();res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml(req.url,'<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Home and Blog typography regression</title></head><body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body></html>'));});},
},react()],server:{host:'127.0.0.1',port:0,hmr:false}});

const cases=[{width:320,height:780},{width:390,height:844},{width:768,height:1024},{width:1440,height:900},{width:320,height:780,scale:2},{width:768,height:1024,scale:2},{width:390,height:844,spacing:true},{width:390,height:844,fallback:true},{width:390,height:844,spacing:true,home:true},{width:390,height:844,fallback:true,home:true}];
const results=[];
let browser;
const settle=page=>page.evaluate(async()=>{await document.fonts.ready;await Promise.all(document.getAnimations().filter(a=>Number.isFinite(a.effect?.getComputedTiming().endTime)).map(a=>a.finished.catch(()=>{})));await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});
const spacingCss='body *{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}body p{margin-bottom:2em!important}';

async function audit(page,kind,scale,spacing){
  return page.evaluate(({kind,scale,spacing})=>{
    const rect=r=>({left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height});
    const visible=e=>{const s=getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden'&&e.getClientRects().length&&!e.closest('[hidden],.blog-sr-only,.ps-sr-only');};
    const style=e=>{const s=getComputedStyle(e);return {family:s.fontFamily,size:parseFloat(s.fontSize),line:parseFloat(s.lineHeight),weight:s.fontWeight,spacing:s.letterSpacing,wordSpacing:s.wordSpacing,numeric:s.fontVariantNumeric,marginBottom:parseFloat(s.marginBottom)};};
    const selections=kind==='hub'?{
      hubHeading:'#blogs-title',sectionHeading:'.blog-section-head h2',featuredHeading:'.blog-bento-lead h2',cardHeading:'.blog-bento-side h3,.blog-grid-body h3',body:'.blog-hub-subtitle,.blog-section-subtitle,.blog-grid-summary',label:'.blog-pill',caption:'.blog-read-time',filter:'.blog-filters button',action:'.blog-inline-cta,.blog-more-link,.header-trial,.footer-trial',
    }:kind==='article'?{
      articleHeading:'#article-title',articleSectionHeading:'.blog-article-section h2,.blog-article-faq h2,.blog-further-reading h2',sectionHeading:'#related-guides-title',cardHeading:'.blog-article-related h3',prose:'.blog-article-intro,.blog-article-section > p,.blog-article-section li,.blog-article-faq details > p',body:'.blog-article-description,.blog-article-contents a',label:'.blog-pill',caption:'.blog-read-time',tableBody:'.blog-table tbody td',tableRowHeading:'.blog-table tbody th',tableHeading:'.blog-table thead th',action:'.blog-back-pill,.header-trial,.footer-trial',
    }:kind==='home'?{
      homeHeading:'#home-facts-title,#home-play-title,#home-coach-title,#parent-stories-title,.home-society h2',intro:'.hero-intro-copy > p,.facts-intro > p,.home-gallery .section-aside > p,.home-coach-copy > p',body:'.ps-quote',action:'.header-trial,.home-intro > .btn,.footer-trial',label:'.hero-activities li,.facts-mobile-activities span,.coach-feature-chip',
    }:{registerHeading:'.registration-page > h1',cardHeading:'.registration-detail-groups h2',field:'.registration-form input:not([type="checkbox"]),.registration-form select,.registration-form textarea',label:'.registration-form .fm-field > label',action:'.registration-form .fm-primary'};
    const roleData=Object.fromEntries(Object.entries(selections).map(([role,selector])=>[role,[...document.querySelectorAll(selector)].filter(visible).map(e=>({text:e.textContent.trim()||e.getAttribute('name'),tag:e.tagName,selector:e.id||e.className||e.tagName,style:style(e),rect:rect(e.getBoundingClientRect())}))]));
    const elements=[...new Set(Object.values(selections).flatMap(selector=>[...document.querySelectorAll(selector)]))].filter(visible);
    const textBounds=elements.map(e=>{const b=e.getBoundingClientRect(),ranges=[],walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.textContent.trim()&&!n.parentElement.closest('[aria-hidden="true"],.blog-sr-only,.ps-sr-only')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});while(walker.nextNode()){const r=document.createRange();r.selectNodeContents(walker.currentNode);ranges.push(...[...r.getClientRects()].filter(r=>r.width&&r.height).map(rect));}const clippedBy=[],rail=e.closest('.ps-rail');for(let a=e;a&&a!==document.documentElement;a=a.parentElement){const s=getComputedStyle(a),r=a.getBoundingClientRect(),intentionalRailX=rail&&a!==rail&&a.contains(rail)&&rail.scrollWidth>rail.clientWidth;if(!intentionalRailX&&['hidden','clip'].includes(s.overflowX)&&ranges.some(t=>t.left<r.left-1||t.right>r.right+1))clippedBy.push(a.className||a.tagName);if(['hidden','clip'].includes(s.overflowY)&&ranges.some(t=>t.top<r.top-1||t.bottom>r.bottom+1))clippedBy.push(a.className||a.tagName);}return {selector:e.id||e.className||e.tagName,text:e.textContent.trim(),ranges,rect:rect(b),clippedBy,fits:ranges.every(t=>t.left>=b.left-1&&t.right<=b.right+1)&&clippedBy.length===0};});
    const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const context=canvas.getContext('2d');
    const rgba=value=>{context.clearRect(0,0,1,1);context.fillStyle=value;context.fillRect(0,0,1,1);const d=context.getImageData(0,0,1,1).data;return[d[0],d[1],d[2],d[3]/255];};
    const over=(fg,bg)=>fg.slice(0,3).map((v,i)=>v*fg[3]+bg[i]*(1-fg[3]));
    const luminance=rgb=>rgb.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
    const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
    const contrast=elements.filter(e=>e.textContent.trim()&&!e.matches('input,select,textarea')&&!e.closest('[disabled]')).map(e=>{
      let bg=[255,255,255],uncertain=false;const ancestors=[];for(let a=e;a;a=a.parentElement)ancestors.unshift(a);
      const reasons=[];
      for(const a of ancestors){const s=getComputedStyle(a),color=rgba(s.backgroundColor);if(s.backgroundImage!=='none'){uncertain=true;reasons.push('gradient/image background');}if(a.matches('.blog-bento-lead-copy,.footer-scene-inner')){uncertain=true;reasons.push('image-backed copy');}bg=over(color,bg);if(color[3]>=.999&&s.backgroundImage==='none')uncertain=false;}
      const s=getComputedStyle(e),fg=rgba(s.color),required=parseFloat(s.fontSize)>=24||parseFloat(s.fontSize)>=18.666&&Number(s.fontWeight)>=700?3:4.5;
      const actual=ratio(over(fg,bg),bg);
      return {selector:e.id||e.className||e.tagName,text:e.textContent.trim().slice(0,110),foreground:s.color,background:bg,ratio:actual,required,verified:!uncertain,reasons:uncertain?reasons:[]};
    });
    const stories=kind==='home'?[...document.querySelectorAll('.ps-card')].map(e=>{const q=e.querySelector('.ps-quote').getBoundingClientRect(),a=e.querySelector('.ps-author').getBoundingClientRect(),b=e.getBoundingClientRect();return{author:e.querySelector('.ps-author').textContent,clear:q.bottom<=a.top+1,authorInside:a.right<=b.right+1&&a.bottom<=b.bottom+1};}):[];
    const readingColumn=document.querySelector('.blog-article-body');
    return {kind,width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,roles:roleData,textBounds,contrast,stories,readingColumn:readingColumn?{width:readingColumn.getBoundingClientRect().width,align:getComputedStyle(readingColumn).textAlign}:null,spacingApplied:spacing,scale};
  },{kind,scale,spacing});
}

async function actualFonts(page,selector){
  const cdp=await page.context().newCDPSession(page);
  try{await cdp.send('DOM.enable');await cdp.send('CSS.enable');const {root}=await cdp.send('DOM.getDocument');const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector});assert.ok(nodeId,'font probe finds real rendered text');return(await cdp.send('CSS.getPlatformFontsForNode',{nodeId})).fonts;}finally{await cdp.detach();}
}

try{
  await server.listen();const origin=`http://127.0.0.1:${server.httpServer.address().port}`;
  const channel=process.env.PLAYWRIGHT_CHANNEL===undefined?'chrome':process.env.PLAYWRIGHT_CHANNEL;
  browser=await chromium.launch({headless:true,...(channel?{channel}:{})});
  for(const config of cases){
    const scale=config.scale||1,name=`${config.home?'home':'blog'}-${config.width}x${config.height}-${scale*100}pct${config.spacing?'-spacing':''}${config.fallback?'-fallback':''}`;
    if(process.env.BLOG_TYPOGRAPHY_CASE_FILTER&&!new RegExp(process.env.BLOG_TYPOGRAPHY_CASE_FILTER).test(name))continue;
    const context=await browser.newContext({viewport:{width:config.width,height:config.height},isMobile:config.width<768,hasTouch:config.width<768,reducedMotion:'reduce'});
    const failures=[],blocked=[],mutations=[],fontAborts=[],errors=[],pages=[];
    await context.route('**/*',route=>{const r=route.request();if(new URL(r.url()).origin!==origin){blocked.push(r.url().split('?')[0]);return route.abort();}if(!['GET','HEAD'].includes(r.method())){mutations.push(r.method());return route.abort();}if(config.fallback&&/\.(?:woff2?|ttf|otf)(?:\?|$)/i.test(r.url())){fontAborts.push(r.url().split('?')[0]);return route.abort();}return route.continue();});
    const page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));
    const check=(ok,message)=>{if(!ok)failures.push(message);};const near=(a,b)=>Math.abs(a-b)<.2;
    const visit=async(path)=>{await page.goto(origin+path,{waitUntil:'networkidle',timeout:30000});if(scale!==1)await page.evaluate(v=>{document.documentElement.style.fontSize=`${v*100}%`;},scale);if(config.spacing)await page.addStyleTag({content:spacingCss});await settle(page);};
    const checkAudit=data=>{
      check(data.width===config.width&&data.scrollWidth<=config.width+1,`${data.kind}: document width ${data.scrollWidth}/${config.width}`);
      const phone=config.width<=700,tablet=config.width<=1023;
      const expected={hubHeading:[phone?36:tablet?44:56,phone?42:tablet?50:62,'700'],homeHeading:[phone?36:tablet?44:56,phone?42:tablet?50:62,'700'],sectionHeading:[phone?28:tablet?36:44,phone?36:tablet?42:50,'700'],articleHeading:[phone?28:tablet?36:44,phone?36:tablet?42:50,'700'],articleSectionHeading:[phone?24:28,phone?32:36,'700'],featuredHeading:[phone?24:28,phone?32:36,'700'],cardHeading:[20,28,'600'],intro:[18,28,'400'],prose:[18,28,'400'],body:[16,24,'400'],label:[14,20,'600'],caption:[14,21,'400'],filter:[14,20,'600'],action:[16,24,'600'],tableBody:[16,24,'400'],tableRowHeading:[16,24,'600'],tableHeading:[14,20,'600'],field:[16,24,'400']};
      for(const [role,values]of Object.entries(data.roles)){
        check(values.length>0,`${data.kind}: ${role} role exists`);
        for(const value of values){const s=value.style,target=expected[role];check(s.family.includes('Plus Jakarta Sans'),`${data.kind}: ${role} declared font`);check(['400','600','700','800'].includes(s.weight),`${data.kind}: disallowed weight ${s.weight}`);if(target){check(near(s.size,target[0]*scale)&&s.weight===target[2],`${data.kind} ${role} ${JSON.stringify(value.text?.slice(0,65))}: expected ${target[0]*scale}px/${target[2]}, got ${s.size}/${s.weight}`);check(config.spacing?s.line>=s.size*1.5-.2:near(s.line,target[1]*scale),`${data.kind}: ${role} line height ${s.line}`);}if(role==='registerHeading')check(s.size>=28*scale&&['700','800'].includes(s.weight),'Register heading has readable allowed weight');if(['body','prose','field'].includes(role))check(s.size>=16*scale-.1,`${data.kind}: reading copy at least16px`);if(config.spacing){check(near(parseFloat(s.spacing),s.size*.12)&&near(parseFloat(s.wordSpacing),s.size*.16),`${data.kind}: text-spacing override applies`);if(value.tag==='P')check(s.marginBottom>=s.size*2-.2,`${data.kind}: paragraph-spacing override applies`);}}
      }
      for(const text of data.textBounds)check(text.fits,`${data.kind}: text spills/clips ${text.selector} ${JSON.stringify(text.text.slice(0,65))}`);
      check(data.contrast.some(pair=>pair.verified),`${data.kind}: contrast gate has actual resolved solid pairs`);
      for(const pair of data.contrast.filter(p=>p.verified))check(pair.ratio+.02>=pair.required,`${data.kind}: contrast ${pair.ratio.toFixed(2)}<${pair.required} ${pair.selector} ${JSON.stringify(pair.text.slice(0,55))}`);
      for(const story of data.stories)check(story.clear&&story.authorInside,`Home story quote/author clear: ${story.author}`);
      if(data.readingColumn)check(data.readingColumn.width<=640*scale+1&&['left','start'].includes(data.readingColumn.align),'article reading column stays left aligned and within40rem');
    };
    try{
      await visit(config.home?'/':'/blogs/');
      await page.locator(config.home?'#home-title':'#blogs-title').waitFor();
      const first=await audit(page,config.home?'home':'hub',scale,config.spacing);checkAudit(first);first.fonts=await actualFonts(page,config.home?'.hero-intro-copy > p':'.blog-hub-subtitle');
      check(first.fonts.some(f=>f.glyphCount>0),'actual platform font probe has glyph evidence');
      check(config.fallback?first.fonts.every(f=>!f.isCustomFont):first.fonts.some(f=>f.isCustomFont&&/jakarta/i.test(f.familyName)),'actual loaded/fallback font boundary');
      pages.push(first);
      first.dockScope=await page.locator('.social-dock').evaluate(e=>({inline:e.dataset.inline,position:getComputedStyle(e).position}));
      check(first.dockScope.inline!=='true'&&first.dockScope.position==='fixed','Home and Blog index retain their existing fixed dock');
      if(artifacts)await page.screenshot({path:join(artifacts,`${name}-first.png`),fullPage:!!config.home,animations:'disabled'});
      if(!config.home){
        const filters=page.getByRole('group',{name:'Filter coaching guides by topic',exact:true});const all=filters.getByRole('button',{name:'All',exact:true}),topic=filters.getByRole('button').nth(1);const total=await page.locator('#blog-guides-grid > article').count();await topic.click();check(await topic.getAttribute('aria-pressed')==='true','topic filter retains native state');check(await page.locator('#blog-guides-grid > article').count()>0&&await page.locator('#blog-guides-grid > article').count()<total,'topic filter actually changes visible guides');await all.click();check(await page.locator('#blog-guides-grid > article').count()===total,'All restores guide list');
        const external=await page.locator('.blog-grid-card--linkedin a').evaluateAll(links=>links.map(a=>({href:a.href,target:a.target,rel:a.rel})));check(external.length>0&&external.every(a=>a.href.startsWith('https://www.linkedin.com/')&&a.target==='_blank'&&a.rel.includes('noopener')),'LinkedIn previews keep native external permission/link boundary');
        const storyFilters=page.getByRole('group',{name:'Filter posts and articles',exact:true});for(const [name,label]of [['Articles','Article'],['Posts','Post']]){const button=storyFilters.getByRole('button',{name,exact:true});await button.click();check(await button.getAttribute('aria-pressed')==='true','LinkedIn preview filter state');const labels=await page.locator('#blog-stories .blog-pill').allTextContents();check(labels.length>0&&labels.every(value=>value===label),'LinkedIn filter actually changes preview kind');}await storyFilters.getByRole('button',{name:'All',exact:true}).click();
        const representative=page.locator(`a[href="${article.path}"]`).first();await page.keyboard.press('Tab');await representative.focus();const focus=await representative.evaluate(e=>({visible:e.matches(':focus-visible'),outline:getComputedStyle(e).outlineStyle,width:parseFloat(getComputedStyle(e).outlineWidth)}));check(focus.visible&&focus.outline!=='none'&&focus.width>=2,'keyboard article link focus visible');await representative.click();await page.waitForURL(origin+article.path);if(scale!==1)await page.evaluate(v=>{document.documentElement.style.fontSize=`${v*100}%`;},scale);if(config.spacing)await page.addStyleTag({content:spacingCss});await settle(page);
        const articleDock={};
        articleDock.top=await page.locator('.social-dock').evaluate(e=>{const t=e.querySelector('.social-trigger'),r=t.getBoundingClientRect(),h=document.querySelector('.site-header').getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return{inline:e.dataset.inline,compact:matchMedia('(max-width: 900px), (max-height: 520px), (hover: none)').matches,position:getComputedStyle(e).position,hidden:e.hidden,scrollY,trigger:{left:r.left,right:r.right,top:r.top,bottom:r.bottom,documentTop:r.top+scrollY},headerBottom:h.bottom,mainDocumentTop:document.querySelector('#main').getBoundingClientRect().top+scrollY,hittable:!!hit&&t.contains(hit)};});
        if(articleDock.top.compact){check(articleDock.top.inline==='true'&&!articleDock.top.hidden&&!['fixed','sticky'].includes(articleDock.top.position)&&articleDock.top.hittable,'compact article Connect is visible in normal flow before scrolling');check(articleDock.top.trigger.top>=articleDock.top.headerBottom-1&&articleDock.top.trigger.left>=-1&&articleDock.top.trigger.right<=config.width+1,'article Connect starts below header inside viewport');}
        else check(articleDock.top.inline!=='true'&&articleDock.top.position==='fixed','desktop article retains existing dock mode');
        if(articleDock.top.compact&&articleDock.top.hittable&&!articleDock.top.hidden){
          const connect=page.getByRole('button',{name:'Connect — show social links',exact:true});await connect.click();const panel=page.getByRole('navigation',{name:'Social and contact links',exact:true});await panel.waitFor({state:'visible'});articleDock.links=[];
          for(const link of await panel.getByRole('link').all()){await link.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));const data=await link.evaluate(e=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return{label:e.getAttribute('aria-label'),top:r.top,bottom:r.bottom,hittable:!!hit&&e.contains(hit)};});articleDock.links.push(data);check(data.hittable&&data.top>=-1&&data.bottom<=config.height+1,'article Connect contact option is individually reachable without following it');}
          check(articleDock.links.length===4,'article Connect retains all four options');await page.keyboard.press('Escape');check(await connect.evaluate(e=>document.activeElement===e),'article Connect Escape restores exact trigger focus');check(await panel.isHidden(),'article Connect Escape closes disclosure');await page.evaluate(()=>scrollTo(0,0));await settle(page);
        }
        if(artifacts)await page.screenshot({path:join(artifacts,`${name}-article-heading.png`),animations:'disabled'});
        check(await page.locator('#article-title').textContent()===article.title,'native card link opens actual article');
        for(const details of await page.locator('.blog-article-faq details').all()){await details.locator('summary').focus();await details.locator('summary').press('Space');await details.locator('p').waitFor({state:'visible'});}
        check(await page.locator('.blog-article-faq details[open]').count()===article.faq.length,'all real article FAQ answers expanded');
        const content=await audit(page,'article',scale,config.spacing);content.dock=articleDock;checkAudit(content);pages.push(content);
        content.table=await page.locator('.blog-table-wrap').evaluate(element=>{const nodes=[...element.querySelectorAll('th,td')],groups={};for(const e of nodes){const style=getComputedStyle(e),key=[style.fontSize,style.fontWeight].join('/');const walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const text=walker.currentNode.textContent;for(let i=0;i<text.length;i++)if(/[0-9]/.test(text[i])){const range=document.createRange();range.setStart(walker.currentNode,i);range.setEnd(walker.currentNode,i+1);(groups[key]||=[]).push({digit:text[i],width:range.getBoundingClientRect().width,numeric:style.fontVariantNumeric});}}}return{clientWidth:element.clientWidth,scrollWidth:element.scrollWidth,groups:Object.entries(groups).map(([style,glyphs])=>({style,glyphs,digits:[...new Set(glyphs.map(g=>g.digit))],spread:Math.max(...glyphs.map(g=>g.width))-Math.min(...glyphs.map(g=>g.width))}))};});
        check(content.table.groups.some(g=>g.digits.length>1),'numeric table check uses multiple real digits');for(const group of content.table.groups){check(group.glyphs.every(g=>g.numeric.includes('tabular-nums')),'numeric table cells request tabular digits');check(group.spread<=.3,'actual numeric glyphs align at equal font/weight');}
        await page.locator('.blog-table-wrap').evaluate(e=>{e.scrollLeft=e.scrollWidth;});check(await page.locator('.blog-table-wrap').evaluate(e=>e.scrollLeft+e.clientWidth>=e.scrollWidth-1),'intentionally scrolling table can reach final column');
        await page.locator('.blog-article-body').evaluate(e=>{scrollTo(0,e.getBoundingClientRect().top+scrollY-document.querySelector('.site-header').getBoundingClientRect().height-16);});await settle(page);
        articleDock.bodyScroll=await page.locator('.social-trigger').evaluate(e=>{const r=e.getBoundingClientRect(),p=document.querySelector('.blog-article-intro').getBoundingClientRect(),h=document.querySelector('.site-header').getBoundingClientRect(),hit=document.elementFromPoint(p.left+10,Math.min(p.bottom-2,Math.max(h.bottom+2,p.top+getComputedStyle(document.querySelector('.blog-article-intro')).lineHeight.replace('px','')/2))),overlap=Math.min(r.right,p.right)-Math.max(r.left,p.left)>1&&Math.min(r.bottom,p.bottom)-Math.max(r.top,p.top)>1;return{scrollY,triggerTop:r.top,triggerBottom:r.bottom,triggerDocumentTop:r.top+scrollY,headerBottom:h.bottom,introTop:p.top,introBottom:p.bottom,overlap,readingPointHitsDock:!!hit?.closest('.social-dock'),mainDocumentTop:document.querySelector('#main').getBoundingClientRect().top+scrollY};});
        check(!articleDock.bodyScroll.overlap&&!articleDock.bodyScroll.readingPointHitsDock,'scrolled article Connect cannot occlude reading intro');if(articleDock.top.compact){check(articleDock.bodyScroll.triggerBottom<=articleDock.bodyScroll.headerBottom+1,'compact article Connect scrolls away above reading content');check(Math.abs(articleDock.bodyScroll.triggerDocumentTop-articleDock.top.trigger.documentTop)<=1,'article Connect scrolls away in normal flow');}check(Math.abs(articleDock.bodyScroll.mainDocumentTop-articleDock.top.mainDocumentTop)<=1,'article main has no dock scroll-threshold layout jump');
        check(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'article dock preserves document fit after interactions');
        if(artifacts){await page.screenshot({path:join(artifacts,`${name}-article-body.png`),animations:'disabled'});await page.screenshot({path:join(artifacts,`${name}-article.png`),fullPage:true,animations:'disabled'});}
        if(config.width===390&&!config.scale&&!config.spacing&&!config.fallback){
          const register=page.locator('.header-trial');check(await register.getAttribute('href')==='/register/','Blog Register CTA preserves actual route');await register.click();await page.waitForURL(origin+'/register/');await page.locator('.registration-form[data-form-mode="enroll"]').waitFor();await settle(page);const form=await audit(page,'register',1,false);checkAudit(form);pages.push(form);check(await page.locator('.registration-form input[name="childName"]').count()===1,'actual inline registration form appears');
        }
        if(config.width===1440&&!config.scale&&!config.spacing&&!config.fallback){
          const probeArticle=articles.find(a=>a.path==='/blogs/football-positions-for-kids-small-sided-games-bangalore/');
          await visit(probeArticle.path);await page.locator('.blog-article-intro').waitFor();
          content.singleWordLineRegression=await page.locator('.blog-article-intro').evaluate(e=>{const bounds=e.getBoundingClientRect(),s=getComputedStyle(e),lines=[],spills=[],walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const node=walker.currentNode;for(const match of node.textContent.matchAll(/\S+/g)){const range=document.createRange();range.setStart(node,match.index);range.setEnd(node,match.index+match[0].length);for(const r of range.getClientRects()){let line=lines.find(line=>Math.abs(line.top-r.top)<1);if(!line){line={top:r.top,words:[]};lines.push(line);}line.words.push(match[0]);if(r.left<bounds.left-1||r.right>bounds.right+1)spills.push(match[0]);}}}lines.sort((a,b)=>a.top-b.top);return{route:location.pathname,text:e.textContent,textWrap:s.textWrap,fontSize:s.fontSize,lineHeight:s.lineHeight,width:bounds.width,lines:lines.map(line=>line.words),finalLineWords:lines.at(-1)?.words.length,spills,documentWidth:document.documentElement.clientWidth,documentScrollWidth:document.documentElement.scrollWidth};});
          const probe=content.singleWordLineRegression;
          check(probe.text===probeArticle.intro,'single-word-line regression preserves original article text');
          check(probe.lines.length>1&&probe.finalLineWords>=2,'desktop football-positions intro avoids its single-word final line');
          check(probe.spills.length===0&&probe.width<=640+1&&probe.documentWidth===1440&&probe.documentScrollWidth<=1441,'paragraph rewrapping preserves reading measure and document fit');
          if(artifacts){await page.locator('.blog-article-intro').evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-document.querySelector('.site-header').getBoundingClientRect().height-16));await page.screenshot({path:join(artifacts,`${name}-single-word-line.png`),animations:'disabled'});}
        }
      }
      check(config.fallback?fontAborts.length>0:fontAborts.length===0,'fallback scenario blocks real font requests only');check(blocked.length===0,'no external service request attempted');check(mutations.length===0,'no business mutation requested');check(errors.length===0,'no runtime errors: '+errors.join('; '));
    }catch(error){failures.push(error.stack||error.message);}
    if(artifacts){await page.screenshot({path:join(artifacts,`${name}-end.png`),animations:'disabled'}).catch(()=>{});await writeFile(join(artifacts,`${name}.json`),JSON.stringify({config,scale,pages,fontAborts,blocked,mutations,errors,failures},null,2));}
    results.push({name,passed:failures.length===0,failures,actualFonts:pages[0]?.fonts,contrast:{verifiedPairs:pages.flatMap(p=>p.contrast).filter(p=>p.verified).length,explicitImageGradientReviewPairs:pages.flatMap(p=>p.contrast).filter(p=>!p.verified).length}});console.log(`${failures.length?'FAIL':'PASS'} ${name}${failures.length?': '+failures.slice(0,6).join('; ')+` [${failures.length} findings; full evidence in JSON]`:''}`);await context.close();
  }
  for(const width of [390,1440])for(const guide of conversionArticles){
    const name=`growth-${guide.id}-${width}px`;
    if(process.env.BLOG_TYPOGRAPHY_CASE_FILTER&&!new RegExp(process.env.BLOG_TYPOGRAPHY_CASE_FILTER).test(name))continue;
    const context=await browser.newContext({viewport:{width,height:width===390?844:900},isMobile:width===390,hasTouch:width===390,reducedMotion:'reduce',serviceWorkers:'block'});
    const failures=[],errors=[],mutations=[],blocked=[];
    await context.route('**/*',route=>{const request=route.request(),url=new URL(request.url());if(url.origin!==origin){blocked.push(url.origin+url.pathname);return route.abort();}if(!['GET','HEAD'].includes(request.method())){mutations.push(request.method());return route.abort();}return route.continue();});
    const page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',error=>errors.push(error.message));
    const check=(ok,message)=>{if(!ok)failures.push(message);};
    let geometry=null,actionBounds=null,restoredDraftPreserved=false;
    try{
      await page.goto(origin+guide.path,{waitUntil:'networkidle',timeout:30000});
      await page.locator('#article-title').waitFor();await settle(page);
      check(await page.locator('h1').count()===1,'one visible article h1');
      check(await page.locator('#article-title').innerText()===guide.title,'actual route has its distinct source title');
      const cta=page.locator('[aria-labelledby="article-coaching-title"]');
      check(await cta.count()===1,'one contextual coaching card');
      check(await cta.getByRole('heading').innerText()===guide.coachingCta.heading,'early coaching heading matches this article');
      check(await cta.evaluate(element=>Boolean(element.compareDocumentPosition(document.querySelector('.blog-article-contents'))&Node.DOCUMENT_POSITION_FOLLOWING)),'coaching next step precedes the long guide');
      const call=cta.getByRole('link',{name:guide.coachingCta.callLabel,exact:true});
      check(await call.getAttribute('href')==='tel:+918868886074','call destination is the supplied official phone; never followed');
      check(await cta.getByRole('link',{name:guide.coachingCta.linkLabel,exact:true}).getAttribute('href')===guide.coachingCta.path,'contextual service link uses the article destination');
      const closing=page.locator('[aria-labelledby="article-first-session-title"]');
      check(await closing.count()===1,'one closing contextual conversion hook for this exact cohort guide');
      check(await closing.evaluate(element=>Boolean(document.querySelector('.blog-article-section').compareDocumentPosition(element)&Node.DOCUMENT_POSITION_FOLLOWING)),'closing hook follows the useful guide content');
      check(await closing.getByRole('link',{name:'Call about a first session',exact:true}).getAttribute('href')==='tel:+918868886074','closing official call destination is retained without following it');
      const closingTrial=closing.getByRole('button',{name:guide.coachingCta.trialLabel,exact:true});
      check(await closingTrial.getAttribute('data-action')==='trial','closing uses the same trusted form action');
      await closing.scrollIntoViewIfNeeded();await settle(page);
      check(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'closing hook preserves document fit');
      if(artifacts)await page.screenshot({path:join(artifacts,`${name}-closing.png`),animations:'disabled'});
      await closingTrial.click();await page.locator('.registration-form[data-form-mode="trial"]').waitFor();
      check(await page.locator('.registration-form select[name="sport"]').inputValue()===guide.coachingCta.sport,'closing hook opens existing trial with matching sport');
      await page.locator('dialog[open]').getByRole('button',{name:'Close enquiry panel',exact:true}).click();
      await page.locator('dialog[open]').waitFor({state:'hidden'});
      const trial=cta.getByRole('button',{name:guide.coachingCta.trialLabel,exact:true});
      check(await trial.getAttribute('data-action')==='trial','existing trusted trial action is retained');
      const expectedContext=guide.id==='kids-fitness-programmes-bangalore'?'fitness-article':null;
      check((guide.coachingCta.context??null)===expectedContext,'only the pre-existing fitness placement is retained');
      check(await trial.getAttribute('data-cta-context')===expectedContext,'the existing declared placement is preserved without inventing new telemetry');
      await cta.scrollIntoViewIfNeeded();await settle(page);
      geometry=await page.evaluate(()=>({width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth}));
      check(geometry.scrollWidth<=geometry.width+1,'no horizontal document overflow');
      actionBounds=await cta.locator('.blog-coaching-actions').evaluate(element=>[...element.querySelectorAll('a,button')].map(control=>{
        const box=control.getBoundingClientRect(),ranges=[],walker=document.createTreeWalker(control,NodeFilter.SHOW_TEXT,{acceptNode:node=>node.textContent.trim()&&!node.parentElement.closest('[aria-hidden="true"]')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
        while(walker.nextNode()){const range=document.createRange();range.selectNodeContents(walker.currentNode);ranges.push(...range.getClientRects());}
        const clipped=[];for(let ancestor=control;ancestor&&ancestor!==element.parentElement;ancestor=ancestor.parentElement){const style=getComputedStyle(ancestor),rect=ancestor.getBoundingClientRect();if(['hidden','clip'].includes(style.overflowX)&&ranges.some(r=>r.left<rect.left-1||r.right>rect.right+1))clipped.push('horizontal');if(['hidden','clip'].includes(style.overflowY)&&ranges.some(r=>r.top<rect.top-1||r.bottom>rect.bottom+1))clipped.push('vertical');}
        return{tag:control.tagName,label:control.textContent.trim(),width:box.width,height:box.height,fits:ranges.every(r=>r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1)&&clipped.length===0};
      }));
      check(actionBounds.length===2&&actionBounds.every(control=>control.fits&&control.height>=44),'trial and call labels wrap within their controls without clipping');
      if(artifacts)await page.screenshot({path:join(artifacts,`${name}-cta.png`),animations:'disabled'});
      await trial.click();const dialog=page.getByRole('dialog');await dialog.waitFor();
      check(await dialog.getByLabel('Sport',{exact:true}).inputValue()===guide.coachingCta.sport,'article prefills its intended sport without submitting');
      await dialog.getByRole('button',{name:'Close enquiry panel',exact:true}).click();await dialog.waitFor({state:'hidden'});await settle(page);
      check(await trial.evaluate(element=>document.activeElement===element),'close X restores the actual opener focus');
      // Exercise the real local draft helper. A restored choice takes precedence
      // over this page's suggested sport; no Google identity or save is used.
      const stored=await page.evaluate(async()=>{const drafts=await import('/src/features/registration/registrationDraft.js');const values=drafts.createRegistrationDraft();values.parentName='Synthetic draft guardian';values.sport='Basketball';return drafts.storeRegistrationDraft('trial',values);});
      check(stored,'synthetic local draft was created with the actual bounded helper');
      await trial.click();await dialog.waitFor();
      restoredDraftPreserved=await dialog.getByLabel('Sport',{exact:true}).inputValue()==='Basketball'&&await dialog.getByLabel('Parent or guardian name',{exact:true}).inputValue()==='Synthetic draft guardian';
      check(restoredDraftPreserved,'restored sport and parent draft are not overwritten by CTA defaults');
      await dialog.getByRole('button',{name:'Close enquiry panel',exact:true}).click();await dialog.waitFor({state:'hidden'});
      check(await page.locator('.analytics-consent').count()===0,'local typography fixture does not enable acquisition consent or Google');
      check(await page.evaluate(()=>typeof window.gtag)==='undefined','no Google tag initialized');
    }catch(error){failures.push(error.message);}
    check(errors.length===0,'no browser runtime errors');check(mutations.length===0,'no form/provider mutations');
    check(!blocked.some(url=>/google-analytics\.com|googletagmanager\.com|supabase\.co/i.test(url)),'no Google or backend request attempted');
    if(artifacts)await writeFile(join(artifacts,`${name}.json`),JSON.stringify({path:guide.path,width,expectedSport:guide.coachingCta.sport,geometry,actionBounds,restoredDraftPreserved,failures,errors,mutations,blocked},null,2));
    results.push({name,kind:guide.coachingCta.closing===true?'refreshed-existing-guide':'working-query-guide',path:guide.path,width,passed:failures.length===0,failures,restoredDraftPreserved});
    console.log(`${failures.length?'FAIL':'PASS'} ${name}${failures.length?': '+failures.join('; '):''}`);await context.close();
  }
  if(artifacts)await writeFile(join(artifacts,'summary.json'),JSON.stringify({sourceSha,sourceDigests,baseline,baselineMeaning:'type-scale/home/blog/registration rollout imports omitted; not a live deployment claim',article:article.path,growthArticles:growthArticles.map(a=>({path:a.path,sport:a.coachingCta.sport})),refreshedArticles:refreshedArticles.map(a=>({path:a.path,sport:a.coachingCta.sport})),providerBoundary:'actualApp; null Supabase; no analytics; external/nonGET blocked; registration business coverage is separate',textResize:'rootfont200% at fixed CSS width, not browser zoom',contrastBoundary:'resolved solid backgrounds checked numerically; image/gradient-backed pairs are explicitly unverified review records',cases:results,passed:results.filter(r=>r.passed).length,total:results.length},null,2));
  assert.ok(results.length>0,'at least one requested rendered case executed');assert.equal(results.filter(r=>!r.passed).length,0,'Home/Blog typography cases must pass');
}finally{await browser?.close();await server.close();await rm(cacheDir,{recursive:true,force:true});}
