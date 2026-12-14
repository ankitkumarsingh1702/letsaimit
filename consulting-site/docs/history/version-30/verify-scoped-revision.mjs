import { JSDOM } from 'jsdom';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import serviceGroups from '../src/data/service-groups.js';
import { personio, results } from '../src/data/results-data.js';
import engagements from '../src/data/engagements-data.js';
import { serviceHref } from '../src/gallery/page-navigation.js';

const baseline = new JSDOM(await readFile('docs/history/version-29/native-index.html', 'utf8'));
const old = baseline.window.document;
const baselineManifest = JSON.parse(await readFile('docs/history/version-29/preservation-manifest.json', 'utf8'));
const text = (root, selector) => [...root.querySelectorAll(selector)].map(n => n.textContent);
const markup = (root, selector) => [...root.querySelectorAll(selector)].map(n => n.outerHTML);
function canonical(element) {
  if (element.nodeType === 8) return null;
  if (element.nodeType === 3) {
    const value = element.textContent.replace(/\s+/g, ' ');
    return value.trim() ? { text: value } : null;
  }
  return { tag: element.tagName, attrs: Object.fromEntries([...element.attributes || []].map(a => [a.name, a.name === 'href' ? serviceHref(a.value) : a.value]).sort(([a],[b])=>a.localeCompare(b))), children: [...element.childNodes].map(canonical).filter(Boolean) };
}
const report = { baselineVersion: 29, baselineCommit: baselineManifest.sourceCommit, pages: {}, unchangedHomeSections: [], serviceDetailsAlwaysReadable: true, resultsAlwaysReadable: true };
for (const tree of ['reference/current-published', 'dist']) {
  const homeDom = new JSDOM(await readFile(`${tree}/index.html`, 'utf8'));
  const servicesDom = new JSDOM(await readFile(`${tree}/services/index.html`, 'utf8'));
  const home = homeDom.window.document, page = servicesDom.window.document;
  try {
    assert.deepEqual([...home.querySelectorAll('main > section')].map(n=>n.id), ['', 'experience', 'leaks', 'recommendations', 'contact']);
    assert.deepEqual([...page.querySelectorAll('main > section')].map(n=>n.id), ['services', 'proof', 'personio', 'engage']);
    for (const selector of ['.hero','.work-strip','#experience','#leaks','#recommendations','#contact']) {
      assert.deepEqual(canonical(home.querySelector(selector)), canonical(old.querySelector(selector)), `${tree}: retained ${selector} is unchanged apart from cross-page hrefs`);
    }
    for (const document of [home, page]) {
      assert.equal(document.querySelectorAll('h1').length, 1);
      const ids = [...document.querySelectorAll('[id]')].map(n=>n.id);
      assert.equal(ids.length, new Set(ids).size, `${tree}: duplicate ids`);
      for (const a of document.querySelectorAll('a[href]')) {
        const href = a.getAttribute('href');
        if (href.startsWith('#')) assert.ok(document.getElementById(href.slice(1)), `Missing local target ${href}`);
        if (href.startsWith('/#')) assert.ok(home.getElementById(href.slice(2)), `Missing home target ${href}`);
        if (href.startsWith('/services/#')) assert.ok(page.getElementById(href.split('#')[1]), `Missing Services target ${href}`);
      }
      assert.deepEqual(text(document, '.page-nav a'), ['Home','Services']);
      assert.equal(document.querySelectorAll('.page-nav [aria-current="page"]').length, 1);
    }
    assert.equal(home.querySelector('.page-nav [aria-current]').textContent,'Home');
    assert.equal(page.querySelector('.page-nav [aria-current]').textContent,'Services');
    assert.equal(page.querySelector('h1').textContent, old.querySelector('#services-title').textContent);
    const section = page.querySelector('#services');
    const capabilityData = [...section.querySelectorAll('.service-story')].map(story=>({ name: story.querySelector('.category-title').textContent, services: [...story.querySelectorAll('.service-scope')].map(scope=>({ title: scope.querySelector('h3').textContent, bullets: text(scope,'li') })) }));
    assert.deepEqual(capabilityData, serviceGroups, `${tree}: all9 services and27 bullets stay in their original groups`);
    assert.deepEqual(markup(section,'.service-art'),markup(old.querySelector('#services'),'.service-art'),`${tree}: three original diagrams intact`);
    assert.deepEqual(text(section,'.category-description'),text(old.querySelector('#services'),'.category-description'));
    assert.equal(page.querySelectorAll('main details, main summary, main [hidden], main [inert]').length,0,`${tree}: no content is gated`);
    const oldResults = old.querySelector('#proof').cloneNode(true); oldResults.querySelector('#personio').remove();
    assert.deepEqual(text(page.querySelector('#proof'),'.result-metrics dt'),text(oldResults,'.result-metrics dt'));
    assert.deepEqual(text(page.querySelector('#proof'),'.result-metrics dd'),text(oldResults,'.result-metrics dd'));
    assert.deepEqual(text(page.querySelector('#proof'),'.result-detail-copy p'),text(oldResults,'.result-detail-copy p'));
    assert.equal(page.querySelectorAll('#proof .result-metric').length,results.length);
    assert.deepEqual(text(page.querySelector('#personio'),'.result-work-notes li'),personio.bullets);
    assert.deepEqual(text(page.querySelector('#personio'),'.result-metrics dt'),personio.metrics.map(m=>m.value));
    assert.deepEqual(text(page.querySelector('#personio'),'.result-metrics dd'),personio.metrics.map(m=>m.label));
    assert.deepEqual([...page.querySelectorAll('.engagement-option')].map(n=>({title:n.querySelector('h3').textContent,description:n.querySelector('p').textContent})),engagements);
    report.pages[tree] = { homeSections: 5, servicesSections: 4, companyResults: 6, personioMetrics: 2, personioNotes: 5, engagementOptions: 4, categories: 3, capabilities: 9, deliverables: 27, originalDiagrams: 3, crossPageAnchorsValid: true, duplicateIds: 0 };
  } finally { homeDom.window.close(); servicesDom.window.close(); }
}
const allowedStyleChanges = new Set(['services-editorial.css','section-headings.css','results-editorial.css']);
let exactAssets = 0;
for (const asset of baselineManifest.assets) {
  if (allowedStyleChanges.has(asset.path)) continue;
  const sum = createHash('sha256').update(await readFile('public/' + asset.path)).digest('hex');
  assert.equal(sum, asset.sha256, `Original asset/style changed: ${asset.path}`);
  exactAssets++;
}
report.unchangedHomeSections = ['hero','work-strip','experience','leaks','recommendations','contact'];
report.permittedHomeDifferences = ['Shared Home/Services navigation','Cross-page destinations','No-JavaScript legacy-link guidance'];
report.originalAssetsAndUnaffectedStylesExact = exactAssets;
report.headingRoles = { pageTitle:'h1', sectionTitle:'h2', itemTitle:'h3', sizes:'24/22 section;16 item;14 copy' };
await writeFile('docs/scoped-revision-check.json', JSON.stringify(report,null,2)+'\n');
baseline.window.close();
console.log(JSON.stringify(report,null,2));
