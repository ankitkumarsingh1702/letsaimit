import { JSDOM } from 'jsdom';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const baselineManifest = JSON.parse(await readFile('docs/history/version-31/preservation-manifest.json','utf8'));
const normalize = s => s.replace(/\s+/g,' ').trim();
function canonical(n) {
  if(n.nodeType === 8) return null;
  if(n.nodeType === 3) { const text = n.textContent.replace(/\s+/g,' '); return text.trim() ? {text} : null; }
  return { tag:n.tagName, attrs:Object.fromEntries([...n.attributes || []].map(a=>[a.name,a.value]).sort(([a],[b])=>a.localeCompare(b))), children:[...n.childNodes].map(canonical).filter(Boolean) };
}
const headingSelector = '#main > section.section > .section-heading > h1, #main > section.section > .section-heading > h2';
function outsideScope(doc) {
  const b=doc.body.cloneNode(true);
  b.querySelector('.hero')?.replaceChildren();
  b.querySelectorAll(headingSelector).forEach(n=>n.replaceChildren());
  return canonical(b);
}
const baseline = {
  home:new JSDOM(await readFile('docs/history/version-31/native-home.html','utf8')),
  services:new JSDOM(await readFile('docs/history/version-31/native-services.html','utf8'))
};
const report = { baselineVersion:31, baselineCommit:baselineManifest.sourceCommit, scope:'Whole hero component and eight main section titles', trees:{}, contentPreserved:true };
for(const tree of ['reference/current-published','dist']) {
  const doms={home:new JSDOM(await readFile(tree+'/index.html','utf8')), services:new JSDOM(await readFile(tree+'/services/index.html','utf8'))};
  try {
    for(const page of ['home','services']) {
      const d=doms[page].window.document,b=baseline[page].window.document;
      assert.deepEqual(outsideScope(d),outsideScope(b),tree+' '+page+': content outside hero/title markup is unchanged');
      const titleText = doc => [...doc.querySelectorAll(headingSelector)].map(n=>({id:n.id,text:normalize(n.textContent)}));
      assert.deepEqual(titleText(d),titleText(b),tree+' '+page+': all main title wording and IDs preserved');
      assert.equal(d.querySelectorAll('h1').length,1);
      assert.equal(d.querySelectorAll('.editorial-title-highlight,.hero-title-highlight').length,0);
      const ids=[...d.querySelectorAll('[id]')].map(n=>n.id);
      assert.equal(ids.length,new Set(ids).size);
      for(const a of d.querySelectorAll('a[href]')) {
        const href=a.getAttribute('href');
        if(href.startsWith('#')) assert.ok(d.getElementById(href.slice(1)),href);
        if(href.startsWith('/#')) assert.ok(doms.home.window.document.getElementById(href.slice(2)),href);
        if(href.startsWith('/services/#')) assert.ok(doms.services.window.document.getElementById(href.split('#')[1]),href);
      }
    }
    const home=doms.home.window.document,service=doms.services.window.document;
    assert.equal(normalize(home.querySelector('.hero').textContent),normalize(baseline.home.window.document.querySelector('.hero').textContent),'Approved hero wording is unchanged');
    assert.equal(home.querySelector('.hero-portrait').getAttribute('src'),baseline.home.window.document.querySelector('.hero-portrait').getAttribute('src'));
    assert.equal(home.querySelector('.hero-cta').getAttribute('href'),'#contact');
    assert.equal(home.querySelector('.hero-services-link').getAttribute('href'),'/services/');
    assert.equal(service.querySelectorAll('#services .service-scope h3').length,9);
    assert.equal(service.querySelectorAll('#services .service-scope li').length,27);
    assert.equal(service.querySelectorAll('#services details,#services summary,#services img,#services svg').length,0);
    assert.equal(home.querySelectorAll('.editorial-title-band').length+service.querySelectorAll('.editorial-title-band').length,8);
    report.trees[tree]={outsideScopeUnchanged:true,titleWordsPreserved:8,heroWordsAndPortraitPreserved:true,services:9,serviceBullets:27,serviceDisclosures:0,selectionFrames:0,anchorsValid:true};
  } finally { Object.values(doms).forEach(d=>d.window.close()); }
}
let exact=0;
for(const a of baselineManifest.assets) {
  if(a.path==='section-headings.css')continue;
  assert.equal(createHash('sha256').update(await readFile('public/'+a.path)).digest('hex'),a.sha256,'Unrelated asset/style: '+a.path);exact++;
}
report.originalUnchangedAssetsAndStyles=exact;
report.changedStyles=['section-headings.css'];
report.addedStyles=['hero-editorial.css'];
report.typeSchema={hero:{desktop:44,phone:32,weight:800},mainTitle:{desktop:24,phone:22,weight:600},heroIntro:{size:16,weight:400},heroActionsAndLabel:{size:14},otherSectionRoles:'unchanged'};
Object.values(baseline).forEach(d=>d.window.close());
await writeFile('docs/scoped-revision-check.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
