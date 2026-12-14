import { JSDOM } from 'jsdom';
import { readFile, writeFile, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const baselineDir='docs/history/version-37';
const baseline=JSON.parse(await readFile(baselineDir+'/preservation-manifest.json','utf8'));
function canonical(n){
 if(n.nodeType===8)return null;
 if(n.nodeType===3){const text=n.textContent.replace(/\s+/g,' ');return text.trim()?{text}:null;}
 return{tag:n.tagName,attrs:Object.fromEntries([...n.attributes||[]].map(a=>[a.name,a.name==='class'?a.value.trim().split(/\s+/).sort().join(' '):a.value]).sort(([a],[b])=>a.localeCompare(b))),children:[...n.childNodes].map(canonical).filter(Boolean)};
}
function withoutLogoPresentation(doc){
 const body=doc.body.cloneNode(true);
 body.querySelectorAll('img[src*="/assets/brands/"]').forEach(n=>n.remove());
 body.querySelectorAll('.brand-chip').forEach(n=>{for(const c of [...n.classList])if(c.startsWith('brand-chip--'))n.classList.remove(c)});
 body.querySelectorAll('.rec-selector').forEach(n=>n.classList.remove('rec-selector--intuit','rec-selector--docusign'));
 return canonical(body);
}
const report={baselineVersion:37,baselineCommit:baseline.sourceCommit,scope:'Authentic corporate wordmarks and responsive logo presentation only',trees:{}};
for(const tree of ['reference/current-published','dist']){
 const pages={};
 for(const page of ['index.html','services/index.html']){
  const d=new JSDOM(await readFile(tree+'/'+page,'utf8'));
  const old=new JSDOM(await readFile(baselineDir+'/'+(page.startsWith('services')?'services-index.html':page),'utf8'));
  const doc=d.window.document,prior=old.window.document;
  assert.deepEqual(withoutLogoPresentation(doc),withoutLogoPresentation(prior),'All non-logo body markup retained: '+tree+'/'+page);
  assert.deepEqual(canonical(doc.querySelector('.site-header')),canonical(prior.querySelector('.site-header')),'Header exact');
  assert.equal(doc.querySelector('#header-menu-panel,.header-menu,.menu-toggle'),null,'No extra menu');
  assert.equal(doc.querySelector('img[src$="/intuit.png"],img[src$="/docusign.png"]'),null,'No old company favicon in active markup');
  for(const img of doc.querySelectorAll('img[src*="/assets/brands/"]'))await access('public'+img.getAttribute('src'));
  if(page==='index.html'){
   assert.deepEqual(canonical(doc.querySelector('.hero')),canonical(prior.querySelector('.hero')),'Approved hero exact');
   assert.equal(doc.querySelectorAll('img[src$="/intuit.svg"]').length,2,'Intuit career and recommendation both corrected');
   assert.equal(doc.querySelectorAll('img[src$="/docusign.svg"]').length,3,'Docusign work, career and recommendation corrected');
   assert.equal(doc.querySelectorAll('img[src$="/docusign-white.svg"]').length,2,'Dark wordmarks available where surfaces darken');
  }else assert.deepEqual(canonical(doc.querySelector('main')),canonical(prior.querySelector('main')),'Services main exact');
  pages[page]={nonLogoMarkupExact:true,headerExact:true,noDropdown:true,allLogoFilesExist:true,obsoleteFaviconsUnreferenced:true};
  d.window.close();old.window.close();
 }
 report.trees[tree]=pages;
}
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const changedStyles=new Set(['editorial.css','experience-gallery.css','recommendations-editorial.css']);
for(const a of baseline.assets)if(!changedStyles.has(a.path))assert.equal(hash(await readFile('public/'+a.path)),a.sha256,a.path);
report.unchangedExistingAssetsAndStyles=baseline.assets.length-changedStyles.size;
report.changedStyles=[...changedStyles];
report.newOriginalLogoFiles=['assets/brands/intuit.svg','assets/brands/docusign.svg','assets/brands/docusign-white.svg','assets/brands/linkedin-white.png'];
report.heroHeaderClaimsDestinationsAndBehaviorsPreserved=true;
await writeFile('docs/scoped-revision-check.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
