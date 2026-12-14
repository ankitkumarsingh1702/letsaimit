import { JSDOM } from 'jsdom';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import baselineContent from '../docs/history/version-43/content.js';
import { results, personio } from '../src/data/results-data.js';

const base = 'docs/history/version-43';
const baseline = JSON.parse(await readFile(`${base}/preservation-manifest.json`, 'utf8'));
assert.equal(baseline.siteVersion, 43);
assert.equal(baseline.sourceCommit, '0b7020bd8fc72b1001d2a4f026489dd93978c07b');
assert.deepEqual(results, baselineContent.results, 'All six canonical results and attributions are retained');
assert.deepEqual(personio, baselineContent.personio, 'All canonical Personio facts and qualifiers are retained');

function canonical(node) {
  if (node.nodeType === 8) return null;
  if (node.nodeType === 3) {
    const text = node.textContent.replace(/\s+/g, ' ');
    return text.trim() ? { text } : null;
  }
  return {
    tag: node.tagName,
    attrs: Object.fromEntries([...node.attributes || []].map(a => [a.name, a.value]).sort(([a], [b]) => a.localeCompare(b))),
    children: [...node.childNodes].map(canonical).filter(Boolean),
  };
}
const text = node => node.textContent.replace(/\s+/g, ' ').trim();
const links = document => [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
const hash = value => createHash('sha256').update(value).digest('hex');
const documentAt = async file => new JSDOM(await readFile(file, 'utf8')).window.document;
const baselineHome = await documentAt(`${base}/index.html`);
const baselineServices = await documentAt(`${base}/services-index.html`);
const baselineResultParagraphs = [...baselineServices.querySelectorAll('#proof .result-detail-copy > p')];
const baselineCompanyMetrics = [...baselineServices.querySelectorAll('#proof .result-metric')];
assert.equal(baselineResultParagraphs.length, 6);
assert.equal(baselineCompanyMetrics.length, 6);
const fixedConnectionSentence = text(baselineServices.querySelector('#personio .result-detail-copy > p'));
const engagementLine = text(baselineServices.querySelector('#personio .result-engagement'));
const checkedTrees = [];

for (const tree of ['reference/current-published', 'dist']) {
  const home = await documentAt(`${tree}/index.html`);
  const services = await documentAt(`${tree}/services/index.html`);
  assert.deepEqual(canonical(home.body), canonical(baselineHome.body), `${tree}: Home body is exact v43`);

  for (const selector of ['#services', '#engage', '.site-header', '.site-footer', '#proof > .section-heading']) {
    assert.deepEqual(canonical(services.querySelector(selector)), canonical(baselineServices.querySelector(selector)), `${tree}: unchanged ${selector}`);
  }
  const bodyOutsideResults = services.body.cloneNode(true);
  const baselineOutsideResults = baselineServices.body.cloneNode(true);
  bodyOutsideResults.querySelector('#proof').remove();
  baselineOutsideResults.querySelector('#proof').remove();
  baselineOutsideResults.querySelector('#personio').remove();
  assert.deepEqual(canonical(bodyOutsideResults), canonical(baselineOutsideResults), `${tree}: every element outside the merged Results scope is unchanged`);
  assert.deepEqual([...services.querySelectorAll('main > section')].map(node => node.id), ['services', 'proof', 'engage']);
  assert.equal(services.querySelectorAll('#services .service-paragraph').length, 9);
  assert.equal(services.querySelectorAll('#services svg').length, 0);

  for (const [document, old, route] of [[home, baselineHome, '/'], [services, baselineServices, '/services/']]) {
    const ids = [...document.querySelectorAll('[id]')].map(node => node.id);
    assert.equal(new Set(ids).size, ids.length, `${tree}${route}: unique IDs`);
    for (const node of old.querySelectorAll('[id]')) assert.ok(document.getElementById(node.id), `${tree}${route}: retained #${node.id}`);
    assert.deepEqual(links(document), links(old), `${tree}${route}: every existing href is unchanged`);
    for (const href of links(document)) {
      const target = new URL(href, `https://portfolio.example${route}`);
      if (target.origin !== 'https://portfolio.example' || !target.hash) continue;
      const targetDocument = target.pathname.startsWith('/services') ? services : home;
      assert.ok(targetDocument.getElementById(decodeURIComponent(target.hash.slice(1))), `${tree}${route}: resolved ${href}`);
    }
  }

  const proof = services.querySelector('#proof');
  const cards = [...proof.querySelectorAll('article.result-company')];
  assert.equal(cards.length, 6);
  assert.deepEqual(cards.map(card => [...card.classList].find(name => name.startsWith('result-company--'))), [
    'result-company--salesforce', 'result-company--docusign', 'result-company--pebl',
    'result-company--intuit', 'result-company--personio-renewals', 'result-company--personio-systems',
  ]);
  assert.equal(proof.querySelectorAll('.result-metric').length, 9);
  assert.equal(proof.querySelectorAll('.result-work-notes li').length, 5);
  for (const oldMetric of baselineCompanyMetrics) {
    const metric = services.getElementById(oldMetric.id);
    assert.ok(proof.contains(metric));
    assert.equal(text(metric.querySelector('dt')), text(oldMetric.querySelector('dt')), `${tree}: exact value ${oldMetric.id}`);
    assert.equal(text(metric.querySelector('dd')), text(oldMetric.querySelector('dd')), `${tree}: exact label ${oldMetric.id}`);
  }
  const paragraphs = [...proof.querySelectorAll('.result-detail-copy p')];
  for (const oldParagraph of baselineResultParagraphs) {
    const matches = paragraphs.filter(paragraph => text(paragraph) === text(oldParagraph));
    assert.equal(matches.length, 1, `${tree}: one complete original company description`);
    assert.deepEqual(canonical(matches[0]), canonical(oldParagraph), `${tree}: original company description and emphasis`);
  }

  const renewal = proof.querySelector('.result-company--personio-renewals');
  const systems = proof.querySelector('.result-company--personio-systems');
  assert.equal(renewal.id, 'personio', 'Legacy Personio anchor belongs to the renewal card');
  assert.equal(text(renewal.querySelector('.result-intro')), baselineContent.personio.intro);
  assert.equal(text(renewal.querySelector('.result-engagement')), engagementLine);
  assert.equal(text(systems.querySelector('.result-detail-copy > p')), fixedConnectionSentence);
  assert.deepEqual([...renewal.querySelectorAll('.result-work-notes li')].map(text), [2, 3].map(index => baselineContent.personio.bullets[index]));
  assert.deepEqual([...systems.querySelectorAll('.result-work-notes li')].map(text), [0, 1, 4].map(index => baselineContent.personio.bullets[index]));
  for (const expected of baselineContent.personio.metrics) {
    const matches = [...renewal.querySelectorAll('.result-metric')].filter(metric => text(metric.querySelector('dt')) === expected.value);
    assert.equal(matches.length, 1);
    assert.equal(text(matches[0].querySelector('dd')), expected.label, `${tree}: complete Personio metric qualifier`);
  }
  assert.equal(text(systems.querySelector('#result-personio-fields dt')), '1,950');
  assert.equal(text(systems.querySelector('#result-personio-fields dd')), 'Fields inventoried');
  assert.ok(baselineContent.personio.bullets[4].includes('1,950 fields inventoried'), 'Additional headline is directly supported by the preserved note');
  assert.equal(proof.querySelector('details, summary, [hidden], [inert]'), null, 'Every card remains open');
  for (const node of proof.querySelectorAll('h3, p, dt, dd, li')) {
    assert.equal(node.closest('[aria-hidden="true"], [hidden], [inert], details'), null, 'Evidence remains available before JavaScript');
  }
  for (const result of results) assert.ok(!proof.textContent.includes(result.attribution), 'Canonical attributions are not added as repetitive UI');
  checkedTrees.push({ tree, routes: 2, cards: cards.length, metrics: 9, companyDescriptions: 6, personioNotes: 5 });
  home.defaultView.close();
  services.defaultView.close();
}

const unaffectedAssets = baseline.assets.filter(asset => asset.path !== 'results-editorial.css');
assert.equal(unaffectedAssets.length, 55);
for (const tree of ['public', 'dist', 'reference/current-published']) {
  for (const asset of unaffectedAssets) assert.equal(hash(await readFile(`${tree}/${asset.path}`)), asset.sha256, `${tree}: unchanged ${asset.path}`);
}
assert.equal(await readFile('src/gallery/results.js', 'utf8'), await readFile('reference/results.js', 'utf8'), 'React uses the exact native renderer');
assert.equal(await readFile('public/results-editorial.css', 'utf8'), await readFile('reference/current-published/results-editorial.css', 'utf8'), 'React uses the exact native Results CSS');

const report = {
  baselineVersion: 43,
  baselineCommit: baseline.sourceCommit,
  scope: 'Merge Results and Personio into six pinned evidence cards',
  checkedTrees,
  homeBodyUnchanged: true,
  servicesAndEngageExact: true,
  headerAndFooterExact: true,
  resultsHeadingExact: true,
  everythingOutsideMergedResultsUnchanged: true,
  existingAnchorsAndLinksRetained: true,
  localAnchorLinksResolved: true,
  canonicalResultsAndPersonioDataUnchanged: true,
  originalCompanyDescriptions: 6,
  originalCompanyMetricLabels: 6,
  completePersonioMetricQualifiers: 2,
  personioNotesPreserved: 5,
  personioIntroAndEngagementLinePreserved: true,
  personioConnectionSentencePreserved: true,
  fieldsHeadlineSupportedByExistingNote: true,
  hiddenResultContent: 0,
  unaffectedAssetsAndStyles: unaffectedAssets.length,
  unchangedAssetTrees: ['public', 'dist', 'reference/current-published'],
  exactNativeRendererAndCSS: true,
};
baselineHome.defaultView.close();
baselineServices.defaultView.close();
await writeFile('docs/scoped-revision-check.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
