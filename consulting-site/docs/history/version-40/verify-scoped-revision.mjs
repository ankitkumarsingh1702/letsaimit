import { JSDOM } from 'jsdom';
import { readFile, writeFile, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import serviceGroups from '../src/data/service-groups.js';
import baselineContent from '../docs/history/version-39/content.js';

const baselineDir = 'docs/history/version-39';
const baseline = JSON.parse(await readFile(baselineDir + '/preservation-manifest.json', 'utf8'));
assert.equal(baseline.siteVersion, 39, 'Use the published v39 baseline');
assert.equal(baseline.sourceCommit, '802ed6545a71259ea00695dd75e47ee3253640c6', 'Published v39 commit exact');

function canonical(node) {
  if (node.nodeType === 8) return null;
  if (node.nodeType === 3) {
    const text = node.textContent.replace(/\s+/g, ' ');
    return text.trim() ? { text } : null;
  }
  return {
    tag: node.tagName,
    attrs: Object.fromEntries([...node.attributes || []].map(attribute => [
      attribute.name,
      attribute.name === 'class' ? attribute.value.trim().split(/\s+/).sort().join(' ') : attribute.value,
    ]).sort(([a], [b]) => a.localeCompare(b))),
    children: [...node.childNodes].map(canonical).filter(Boolean),
  };
}

function outsideServices(doc) {
  const body = doc.body.cloneNode(true);
  assert.equal(body.querySelectorAll('#services').length, 1, 'Exactly one Services section');
  body.querySelector('#services').remove();
  return canonical(body);
}

const originalGroups = baselineContent.serviceGroups;
assert.deepEqual(serviceGroups.map(group => ({
  ...group,
  services: group.services.map(({ paragraph, ...service }) => service),
})), originalGroups, 'Original categories, titles and all source capability strings retained');
assert.equal(originalGroups.flatMap(group => group.services.flatMap(service => service.bullets)).length, 27);

function verifyServices(doc, prior) {
  const section = doc.querySelector('#services');
  assert.ok(section, 'Services section remains present');
  assert.deepEqual(canonical(section.querySelector(':scope > .section-heading')),
    canonical(prior.querySelector('#services > .section-heading')), 'Shared Services main title exact');
  assert.equal(section.querySelectorAll('article').length, 3, 'Three service groups');
  assert.equal(section.querySelectorAll('p').length, 9, 'Exactly nine paragraphs');
  assert.equal(section.querySelectorAll('p.service-paragraph').length, 9, 'Every service is a paragraph');
  assert.equal(section.querySelectorAll('span.service-name').length, 9, 'Every service keeps one highlighted title');
  assert.equal(section.querySelector('ul, ol, li, [role="list"], [role="listitem"], details, summary, [hidden], [inert], [aria-expanded], [aria-hidden="true"]:not(.category-separator)'),
    null, 'Services has no lists, disclosures or hidden content');

  const articles = [...section.querySelectorAll('.service-categories > article.service-story')];
  assert.equal(articles.length, 3, 'Existing service-story groups retained');
  for (const [index, group] of serviceGroups.entries()) {
    const article = articles[index];
    const id = 'service-' + group.name.toLowerCase();
    assert.ok(article.classList.contains('service-story--' + group.name.toLowerCase()), 'Category modifier retained');
    assert.equal(article.getAttribute('aria-labelledby'), id + '-title');
    for (const suffix of ['title', 'detail']) {
      assert.equal(doc.querySelectorAll('#' + id + '-' + suffix).length, 1, 'Unique existing anchor: ' + id + '-' + suffix);
      assert.ok(prior.getElementById(id + '-' + suffix), 'Anchor exists in v39');
    }
    const heading = article.querySelector('h2.category-title#' + id + '-title');
    assert.ok(heading, 'Category keeps its semantic heading');
    assert.equal(heading.textContent, group.name);
    const prose = article.querySelector('div.service-prose#' + id + '-detail');
    assert.ok(prose, 'Existing detail anchor wraps the service paragraphs');
    const opening = prose.querySelector(':scope > div.service-opening');
    assert.ok(opening, 'Category shares the opening paragraph row');
    assert.deepEqual([...prose.children].map(node => node.tagName), ['DIV', 'P', 'P']);
    assert.deepEqual([...opening.children].map(node => node.tagName), ['H2', 'SPAN', 'P']);
    assert.equal(opening.firstElementChild, heading);
    assert.equal(opening.querySelector('span.category-separator')?.getAttribute('aria-hidden'), 'true');

    const paragraphs = [...prose.querySelectorAll('p.service-paragraph')];
    assert.equal(paragraphs.length, 3, group.name + ' has three complete service paragraphs');
    for (const [serviceIndex, service] of group.services.entries()) {
      assert.equal(typeof service.paragraph, 'string', 'Paragraph comes from canonical service data');
      assert.ok(service.paragraph.trim(), 'Service body is not empty');
      const paragraph = paragraphs[serviceIndex];
      const name = paragraph.querySelector('span.service-name');
      assert.ok(name, 'Exact service title remains visible');
      assert.equal(name.textContent, service.title);
      assert.equal(name.childElementCount, 0, 'Service-name highlight stays flat');
      assert.equal(paragraph.firstChild, name, 'Paragraph begins with the highlighted service title');
      assert.equal(paragraph.childElementCount, 1, 'Paragraph body remains plain readable text');
      assert.equal(paragraph.textContent, service.title + '. ' + service.paragraph, 'Complete canonical service copy rendered');
    }
  }
  return { outsideServicesMarkupExact: true, sharedServicesTitleExact: true, serviceGroups: 3,
    serviceParagraphs: 9, exactServiceTitles: 9, preservedCategoryAnchors: 6, noListsOrDisclosures: true };
}

const trees = ['reference/current-published', 'dist'];
const report = { baselineVersion: 39, baselineCommit: baseline.sourceCommit,
  scope: '#services paragraph presentation on /services/ only', trees: {} };
for (const tree of trees) {
  const pages = {};
  for (const page of ['index.html', 'services/index.html']) {
    const current = new JSDOM(await readFile(tree + '/' + page, 'utf8'));
    const previous = new JSDOM(await readFile(baselineDir + '/' + (page.startsWith('services') ? 'services-index.html' : page), 'utf8'));
    try {
      const doc = current.window.document, prior = previous.window.document;
      assert.deepEqual(canonical(doc.querySelector('.site-header')), canonical(prior.querySelector('.site-header')), 'Header exact');
      assert.equal(doc.querySelector('#header-menu-panel,.header-menu,.menu-toggle'), null, 'No extra menu');
      assert.equal(doc.querySelector('img[src$="/intuit.png"],img[src$="/docusign.png"]'), null, 'No old company favicon in active markup');
      for (const img of doc.querySelectorAll('img[src*="/assets/brands/"]')) await access('public' + img.getAttribute('src'));
      if (page === 'index.html') {
        assert.deepEqual(canonical(doc.body), canonical(prior.body), 'Entire Home body exact: ' + tree);
        assert.deepEqual(canonical(doc.querySelector('.hero')), canonical(prior.querySelector('.hero')), 'Approved hero exact');
        assert.equal(doc.querySelectorAll('img[src$="/intuit.svg"]').length, 2, 'Intuit career and recommendation remain corrected');
        assert.equal(doc.querySelectorAll('img[src$="/docusign.svg"]').length, 3, 'Docusign work, career and recommendation remain corrected');
        assert.equal(doc.querySelectorAll('img[src$="/docusign-white.svg"]').length, 2, 'Dark wordmarks remain available');
        pages[page] = { bodyMarkupExact: true };
      } else {
        assert.deepEqual(outsideServices(doc), outsideServices(prior), 'Services body outside #services exact: ' + tree);
        pages[page] = verifyServices(doc, prior);
      }
      Object.assign(pages[page], { headerExact: true, noDropdown: true, allLogoFilesExist: true, obsoleteFaviconsUnreferenced: true });
    } finally {
      current.window.close();
      previous.window.close();
    }
  }
  report.trees[tree] = pages;
}

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const changedStyles = new Set(['services-editorial.css']);
const unaffectedAssets = baseline.assets.filter(asset => !changedStyles.has(asset.path));
assert.equal(unaffectedAssets.length, 55, 'All 55 unaffected v39 assets and styles remain protected');
for (const tree of ['public', ...trees]) {
  for (const asset of unaffectedAssets) {
    assert.equal(hash(await readFile(tree + '/' + asset.path)), asset.sha256, 'Unchanged v39 file: ' + tree + '/' + asset.path);
  }
}
report.unchangedExistingAssetsAndStyles = unaffectedAssets.length;
report.assetTreesCompared = ['public', ...trees];
report.changedStyles = [...changedStyles];
report.originalSourceCapabilitiesRetained = 27;
report.homeAndOutsideServicesMarkupPreserved = true;
await writeFile('docs/scoped-revision-check.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
