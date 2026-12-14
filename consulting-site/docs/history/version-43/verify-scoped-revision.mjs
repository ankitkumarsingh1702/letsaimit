import { JSDOM } from 'jsdom';
import { readFile,writeFile } from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
function canonical(n){if(n.nodeType===8)return null;if(n.nodeType===3){const t=n.textContent.replace(/\s+/g,' ');return t.trim()?{text:t}:null;}return{tag:n.tagName,attrs:Object.fromEntries([...n.attributes||[]].map(a=>[a.name,a.value]).sort(([a],[b])=>a.localeCompare(b))),children:[...n.childNodes].map(canonical).filter(Boolean)}}
const base='docs/history/version-42',restore='docs/history/version-40';
const baseline=JSON.parse(await readFile(base+'/preservation-manifest.json','utf8'));
assert.equal(baseline.sourceCommit,'18dccf937bedc69ef8b60c488972a3aa371d14a1');
const restored=new JSDOM(await readFile(restore+'/services-index.html','utf8')).window.document;
for(const tree of ['reference/current-published','dist']){
 for(const page of ['index.html','services/index.html']){
  const d=new JSDOM(await readFile(tree+'/'+page,'utf8')).window.document;
  const old=new JSDOM(await readFile(base+'/'+(page.startsWith('services')?'services-index.html':page),'utf8')).window.document;
  if(page.startsWith('services')){
   assert.deepEqual(canonical(d.querySelector('#services')),canonical(restored.querySelector('#services')),'Exact v40 Services markup');
   assert.equal(d.querySelectorAll('#services svg').length,0);
   assert.equal(d.querySelectorAll('#services .service-paragraph').length,9);
   d.querySelector('#services').remove();old.querySelector('#services').remove();
  }
  assert.deepEqual(canonical(d.body),canonical(old.body),'Everything outside restored Services unchanged');
 }
}
const hash=x=>createHash('sha256').update(x).digest('hex');
for(const tree of ['public','dist','reference/current-published']){
 assert.equal(hash(await readFile(tree+'/services-editorial.css')),hash(await readFile(restore+'/services-editorial.css')),'Exact v40 Services CSS');
 for(const a of baseline.assets.filter(a=>a.path!=='services-editorial.css'))assert.equal(hash(await readFile(tree+'/'+a.path)),a.sha256,'Unaffectedasset '+a.path);
}
const report={baselineVersion:42,baselineCommit:baseline.sourceCommit,restoredFromVersion:40,restoredFromCommit:'4c7b1c6b444111b10ac944ac3ba728035080c2fc',exactRestoredServicesMarkup:true,exactRestoredServicesCSS:true,unaffectedAssetsAndStyles:55,homeAndOutsideServicesPreserved:true,restoredParagraphs:9,servicesSVGs:0};
await writeFile('docs/scoped-revision-check.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
