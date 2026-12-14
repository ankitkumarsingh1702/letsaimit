import { JSDOM } from 'jsdom';
import postcss from 'postcss';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const baselineDir='docs/history/version-33';
const bm=JSON.parse(await readFile(baselineDir+'/preservation-manifest.json','utf8'));
const norm=s=>s.replace(/\s+/g,' ').trim();
function canonical(n){
 if(n.nodeType===8)return null;
 if(n.nodeType===3){const text=n.textContent.replace(/\s+/g,' ');return text.trim()?{text}:null;}
 return{tag:n.tagName,attrs:Object.fromEntries([...n.attributes||[]].map(a=>[a.name,a.value]).sort(([a],[b])=>a.localeCompare(b))),children:[...n.childNodes].map(canonical).filter(Boolean)};
}
function retained(doc){const b=doc.body.cloneNode(true);b.querySelector('#hero-title')?.remove();b.querySelector('.hero-description')?.remove();b.querySelector('.hero-blueprint-copy')?.remove();return canonical(b);}
const baseline={home:new JSDOM(await readFile(baselineDir+'/index.html','utf8')),services:new JSDOM(await readFile(baselineDir+'/services/index.html','utf8'))};
const report={baselineVersion:33,baselineCommit:bm.sourceCommit,scope:'Only hero headline and explanation; CTA and all other sections retained',trees:{}};
for(const tree of ['reference/current-published','dist']){
 const doms={home:new JSDOM(await readFile(tree+'/index.html','utf8')),services:new JSDOM(await readFile(tree+'/services/index.html','utf8'))};
 for(const page of ['home','services']){
  const d=doms[page].window.document,b=baseline[page].window.document;
  assert.deepEqual(retained(d),retained(b),tree+'/'+page+': all markup outside headline and intro retained');
  assert.equal(d.querySelectorAll('h1').length,1);
  const ids=[...d.querySelectorAll('[id]')].map(n=>n.id);assert.equal(new Set(ids).size,ids.length);
  for(const a of d.querySelectorAll('a[href]')){const h=a.getAttribute('href');if(h.startsWith('#'))assert.ok(d.getElementById(h.slice(1)),h);if(h.startsWith('/#'))assert.ok(doms.home.window.document.getElementById(h.slice(2)),h);if(h.startsWith('/services/#'))assert.ok(doms.services.window.document.getElementById(h.split('#')[1]),h);}
 }
 const d=doms.home.window.document,b=baseline.home.window.document;
 for(const s of ['#hero-title','.hero-description','.hero'])assert.equal(norm(d.querySelector(s).textContent),norm(b.querySelector(s).textContent),s+': approved words retained');
 for(const s of ['.hero-actions','.hero-portrait','.hero-role-label'])assert.deepEqual(canonical(d.querySelector(s)),canonical(b.querySelector(s)),s+': exact component retained');
 const services=doms.services.window.document;assert.equal(services.querySelectorAll('#services .service-scope h3').length,9);assert.equal(services.querySelectorAll('#services .service-scope li').length,27);assert.equal(services.querySelectorAll('#services details,#services summary').length,0);
 assert.equal(d.querySelectorAll('.editorial-title-band').length+services.querySelectorAll('.editorial-title-band').length,8);
 report.trees[tree]={outsideHeadlineAndIntroUnchanged:true,approvedWordsPreserved:true,heroActionsExact:true,portraitExact:true,advisorLabelExact:true,allEightMainTitlesExact:true,services:9,serviceBullets:27,serviceDisclosures:0,anchorsValid:true};
 Object.values(doms).forEach(d=>d.window.close());
}
assert.equal(await readFile('reference/current-published/services/index.html','utf8'),await readFile(baselineDir+'/services/index.html','utf8'));
let exact=0;for(const a of bm.assets){if(a.path==='hero-editorial.css')continue;assert.equal(createHash('sha256').update(await readFile('public/'+a.path)).digest('hex'),a.sha256,a.path);exact++;}
const css=await readFile('public/hero-editorial.css','utf8'),oldCss=await readFile(baselineDir+'/hero-editorial.css','utf8');
function ctaRules(s){const result=[];postcss.parse(s).walkRules(r=>{if(/hero-actions|poster-action/.test(r.selector)){const context=[];let p=r.parent;while(p&&p.type!=='root'){if(p.type==='atrule')context.unshift('@'+p.name+' '+p.params);p=p.parent;}result.push({context,selector:r.selector,declarations:r.nodes.filter(n=>n.type==='decl').map(n=>[n.prop,n.value,n.important||false])});}});return result;}
assert.deepEqual(ctaRules(css),ctaRules(oldCss),'Every CTA CSS rule and media context retained');
report.nativeServicesHtmlByteExact=true;report.originalUnchangedAssetsAndStyles=exact;report.changedStyles=['hero-editorial.css'];report.ctaStyleRulesExact=true;report.typeSchema={focal:'4.4 × support =105.6–176px; 42cqw available-width ceiling',supportAndSignoff:'clamp(1.5rem,4vw,2.5rem); 18cqw available-width ceiling',intro:'1rem / 1.55',font:'local Plus Jakarta Sans',outsideHero:'unchanged'};
Object.values(baseline).forEach(d=>d.window.close());
await writeFile('docs/scoped-revision-check.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
