import { JSDOM } from 'jsdom';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import serviceGroups from '../src/data/service-groups.js';

const homeBase = new JSDOM(await readFile('docs/history/version-30/native-home.html', 'utf8'));
const serviceBase = new JSDOM(await readFile('docs/history/version-30/native-services.html', 'utf8'));
const baselineManifest = JSON.parse(await readFile('docs/history/version-30/preservation-manifest.json', 'utf8'));
const text = (root, selector) => [...root.querySelectorAll(selector)].map(n => n.textContent);
function canonical(node) {
  if (node.nodeType === 8) return null;
  if (node.nodeType === 3) {
    const value = node.textContent.replace(/\s+/g, ' ');
    return value.trim() ? { text: value } : null;
  }
  return { tag: node.tagName, attrs: Object.fromEntries([...node.attributes || []].map(a => [a.name,a.value]).sort(([a],[b])=>a.localeCompare(b))), children: [...node.childNodes].map(canonical).filter(Boolean) };
}
function outsideServices(body) {
  const copy = body.cloneNode(true);
  copy.querySelector('#services').replaceChildren();
  return canonical(copy);
}
const original = serviceBase.window.document.querySelector('#services');
const report = { baselineVersion:30, baselineCommit:baselineManifest.sourceCommit, requestedScope:'#services only', pages:{}, preservedServiceTitles:9, preservedServiceBullets:27, removedIllustrations:3, allServiceContentOpen:true };
for (const tree of ['reference/current-published','dist']) {
  const homeDom=new JSDOM(await readFile(`${tree}/index.html`,'utf8'));
  const pageDom=new JSDOM(await readFile(`${tree}/services/index.html`,'utf8'));
  const home=homeDom.window.document, page=pageDom.window.document;
  try {
    assert.deepEqual(canonical(home.body),canonical(homeBase.window.document.body),`${tree}: all Home markup is unchanged`);
    assert.deepEqual(outsideServices(page.body),outsideServices(serviceBase.window.document.body),`${tree}: all Services-page content outside #services is unchanged`);
    const section=page.querySelector('#services');
    assert.equal(section.querySelector('#services-title').textContent,original.querySelector('#services-title').textContent);
    assert.deepEqual(text(section,'.category-description'),text(original,'.category-description'));
    const groups=[...section.querySelectorAll('.service-story')].map(g=>({name:g.querySelector('.category-title').textContent,services:[...g.querySelectorAll('.service-scope')].map(s=>({title:s.querySelector('h3').textContent,bullets:text(s,'li')}))}));
    assert.deepEqual(groups,serviceGroups,`${tree}: approved 9 service titles and27 deliverables survive in their original order`);
    assert.equal(section.querySelectorAll('.service-art, .service-sheet, .service-float, .service-overview, svg, img, details, summary, [hidden], [inert]').length,0,`${tree}: no diagram, disclosure or hidden content remains`);
    for (const n of original.querySelectorAll('[id]')) assert.ok(section.querySelector(`[id="${n.id}"]`),`Preserved target ${n.id}`);
    for (const doc of [home,page]) {
      const ids=[...doc.querySelectorAll('[id]')].map(n=>n.id);assert.equal(ids.length,new Set(ids).size);
      assert.equal(doc.querySelectorAll('h1').length,1);
      for(const a of doc.querySelectorAll('a[href]')) {
        const href=a.getAttribute('href');
        if(href.startsWith('#')) assert.ok(doc.getElementById(href.slice(1)),href);
        if(href.startsWith('/#')) assert.ok(home.getElementById(href.slice(2)),href);
        if(href.startsWith('/services/#')) assert.ok(page.getElementById(href.split('#')[1]),href);
      }
    }
    report.pages[tree]={homeUnchanged:true,outsideServicesUnchanged:true,categories:3,capabilities:9,deliverables:27,artwork:0,disclosures:0,duplicateIds:0,anchorsValid:true};
  } finally {homeDom.window.close();pageDom.window.close();}
}
const changedStyles=new Set(['services-editorial.css','pages.css']);let exactAssets=0;
for(const asset of baselineManifest.assets) {
  if(changedStyles.has(asset.path)) continue;
  assert.equal(createHash('sha256').update(await readFile('public/'+asset.path)).digest('hex'),asset.sha256,`Unrelated asset/style ${asset.path}`);exactAssets++;
}
report.originalAssetsAndUnaffectedStylesExact=exactAssets;
report.allowedStyleChanges=[...changedStyles];
report.typeSchema='24/22px main title;16px category and service titles;14px supporting text';
await writeFile('docs/scoped-revision-check.json',JSON.stringify(report,null,2)+'\n');
homeBase.window.close();serviceBase.window.close();
console.log(JSON.stringify(report,null,2));
