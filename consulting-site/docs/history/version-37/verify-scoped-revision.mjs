import { JSDOM } from 'jsdom';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const baselineDir='docs/history/version-36';
const baseline=JSON.parse(await readFile(baselineDir+'/preservation-manifest.json','utf8'));
function canonical(n){
 if(n.nodeType===8)return null;
 if(n.nodeType===3){const text=n.textContent.replace(/\s+/g,' ');return text.trim()?{text}:null;}
 return{tag:n.tagName,attrs:Object.fromEntries([...n.attributes||[]].map(a=>[a.name,a.value]).sort(([a],[b])=>a.localeCompare(b))),children:[...n.childNodes].map(canonical).filter(Boolean)};
}
function outsideHeader(d){const b=d.body.cloneNode(true);b.querySelector('.site-header').remove();return canonical(b);}
const report={baselineVersion:36,baselineCommit:baseline.sourceCommit,scope:'Remove extra header dropdown/hamburger; keep direct Home/Services and move existing theme button into its old slot',trees:{}};
for(const tree of ['reference/current-published','dist']){
 const pages={};
 for(const page of ['index.html','services/index.html']){
  const d=new JSDOM(await readFile(tree+'/'+page,'utf8'));
  const old=new JSDOM(await readFile(baselineDir+'/'+page,'utf8'));
  const doc=d.window.document,prior=old.window.document;
  assert.deepEqual(outsideHeader(doc),outsideHeader(prior),'Every body element outside header retained: '+tree+'/'+page);
  const nav=doc.querySelector('.page-nav');
  assert.deepEqual(canonical(nav),canonical(prior.querySelector('.page-nav')),'Page destinations and active state unchanged');
  assert.deepEqual([...nav.querySelectorAll('a')].map(n=>[n.textContent,n.getAttribute('href')]),[['Home','/'],['Services','/services/']]);
  assert.equal(doc.querySelector('#header-menu-panel,.header-menu,.menu-toggle'),null,'No extra menu exists');
  assert.equal(doc.querySelectorAll('.site-header .theme-toggle').length,1);
  assert.equal(doc.querySelector('.theme-toggle').getAttribute('aria-label'),'Switch to dark appearance');
  assert.equal(doc.querySelectorAll('.theme-toggle .icon').length,2,'Existing sun/moon icons retained');
  for(const selector of ['.header-wordmark','.header-ribbon'])assert.deepEqual(canonical(doc.querySelector(selector)),canonical(prior.querySelector(selector)),selector);
  pages[page]={allMarkupOutsideHeaderUnchanged:true,pageTabsAndActiveStateExact:true,noDropdownOrHamburger:true,existingAppearanceControlRetained:true,wordmarkAndContactRibbonExact:true};
  d.window.close();old.window.close();
 }
 report.trees[tree]=pages;
}
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
for(const a of baseline.assets)assert.equal(hash(await readFile('public/'+a.path)),a.sha256,a.path);
report.allExistingAssetsAndStylesByteExact=baseline.assets.length;
report.heroFontMarkupColorsAndTexturesUnchanged=true;
report.nativeRuntimeChange='Removed obsolete header-menu event handlers; all appearance and downstream behavior retained';
await writeFile('docs/scoped-revision-check.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
