import { parse } from 'parse5';
import { JSDOM } from 'jsdom';
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import serviceGroups from '../src/data/service-groups.js';

const baseline = await readFile('docs/history/version-28/native-index.html', 'utf8');
const current = await readFile('reference/current-published/index.html', 'utf8');
const react = await readFile('dist/index.html', 'utf8');
const baselineManifest = JSON.parse(await readFile('docs/history/version-28/preservation-manifest.json', 'utf8'));

function canonical(node) {
  if (node.nodeName === '#comment' || (node.attrs || []).some(a => a.name === 'id' && a.value === 'services')) return null;
  if (node.nodeName === '#text') {
    const value = node.value.replace(/\s+/g, ' ');
    return value.trim() ? { text: value } : null;
  }
  return {
    tag: node.nodeName,
    attrs: Object.fromEntries((node.attrs || []).map(a => [a.name, a.value]).sort(([a], [b]) => a.localeCompare(b))),
    children: (node.childNodes || []).map(canonical).filter(Boolean),
  };
}
const findBody = node => node.nodeName === 'body' ? node : (node.childNodes || []).map(findBody).find(Boolean);
const baselineBody = canonical(findBody(parse(baseline)));
for (const [label, html] of [['Native', current], ['React', react]]) {
  assert.deepEqual(canonical(findBody(parse(html))), baselineBody, `${label}: every body element outside #services must remain exact`);
}

const old = new JSDOM(baseline);
const dom = new JSDOM(current);
const reactDom = new JSDOM(react);
try {
  const oldSection = old.window.document.querySelector('#services');
  const texts = (root, selector) => [...root.querySelectorAll(selector)].map(node => node.textContent);
  const markup = (root, selector) => [...root.querySelectorAll(selector)].map(node => node.outerHTML);
  const capabilities = section => [...section.querySelectorAll('.service-story')].map(story => ({
    name: story.querySelector('.category-title').textContent,
    services: [...story.querySelectorAll('.service-scope')].map(scope => ({
      title: scope.querySelector('h4').textContent,
      bullets: texts(scope, 'li'),
    })),
  }));

  const verifySection = (document, label) => {
    const section = document.querySelector('#services');
    assert.ok(section, `${label}: Services section exists`);
    assert.equal(document.querySelectorAll('#services').length, 1, `${label}: one Services section`);
    assert.equal(section.querySelectorAll('h2').length, 1, `${label}: one section title`);
    assert.equal(section.querySelector(':scope > .section-heading').outerHTML,
      oldSection.querySelector(':scope > .section-heading').outerHTML, `${label}: shared Services heading unchanged`);
    assert.equal(section.querySelectorAll('.service-story').length, 3, `${label}: all three categories retained`);
    assert.equal(section.querySelectorAll('.category-description').length, 3, `${label}: all three descriptions retained`);
    assert.equal(section.querySelectorAll('h4').length, 9, `${label}: all nine service headings retained`);
    assert.equal(section.querySelectorAll('li').length, 27, `${label}: all 27 capability bullets retained`);
    for (const selector of ['.category-title', '.category-description', 'h4', 'li']) {
      assert.deepEqual(texts(section, selector), texts(oldSection, selector), `${label}: exact original ${selector} copy and order`);
    }
    assert.deepEqual(capabilities(section), capabilities(oldSection), `${label}: original category associations retained`);
    assert.deepEqual(capabilities(section), serviceGroups, `${label}: exact approved service data`);
    assert.deepEqual(markup(section, '.service-art'), markup(oldSection, '.service-art'), `${label}: diagram markup unchanged`);
    assert.equal(section.querySelectorAll('.service-art').length, 3, `${label}: all three diagrams retained`);
    assert.equal(section.querySelectorAll('details, summary').length, 0, `${label}: no Services disclosure`);
    for (const node of section.querySelectorAll('.category-title, .category-description, h4, li')) {
      assert.equal(node.closest('details, summary, [hidden], [aria-hidden="true"], [inert], template'), null,
        `${label}: capability is ordinary visible DOM: ${node.textContent}`);
      for (let ancestor = node; ancestor; ancestor = ancestor.parentElement) {
        assert.notEqual(ancestor.style.display, 'none', `${label}: no inline display suppression`);
        assert.ok(!['hidden', 'collapse'].includes(ancestor.style.visibility), `${label}: no inline visibility suppression`);
        assert.notEqual(ancestor.style.contentVisibility, 'hidden', `${label}: no inline content suppression`);
      }
    }
    const ids = [...document.querySelectorAll('[id]')].map(node => node.id);
    assert.equal(ids.length, new Set(ids).size, `${label}: no duplicate IDs`);
    const links = [...document.querySelectorAll('a[href^="#"]')].filter(link => link.getAttribute('href').length > 1);
    for (const link of links) {
      assert.ok(document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1))),
        `${label}: missing destination ${link.getAttribute('href')}`);
    }
    return { section, fragmentLinks: links.length };
  };

  const nativeResult = verifySection(dom.window.document, 'Native');
  const reactResult = verifySection(reactDom.window.document, 'React');
  assert.equal(reactResult.section.outerHTML, nativeResult.section.outerHTML, 'Native and React Services markup match exactly');
  assert.equal(await readFile('docs/history/version-28/native-app.js', 'utf8'),
    await readFile('reference/current-published/app.js', 'utf8'), 'Native interaction code unchanged');

  const result = {
    baselineCommit: baselineManifest.sourceCommit,
    baselineVersion: 28,
    changedSection: 'services',
    unaffectedBodyIdentical: true,
    comparison: 'Native and React parsed body equivalence against version 28, excluding only #services; formatting whitespace and comments ignored.',
    services: {
      sharedHeadingPreserved: true,
      categoryNamesAndDescriptionsPreserved: true,
      categories: 3,
      serviceHeadings: 9,
      capabilityBullets: 27,
      originalCopyAndOrderPreserved: true,
      approvedServiceDataExact: true,
      categoryAssociationsPreserved: true,
      retainedDiagrams: 3,
      diagramMarkupUnchanged: true,
      capabilitiesInOrdinaryVisibleDom: true,
      disclosureElements: 0,
      nativeReactMarkupIdentical: true,
    },
    nativeBehaviorUnchanged: true,
    fragmentLinksValid: nativeResult.fragmentLinks,
    reactFragmentLinksValid: reactResult.fragmentLinks,
    duplicateIds: 0,
  };
  await writeFile('docs/scoped-revision-check.json', JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result, null, 2));
} finally {
  old.window.close();
  dom.window.close();
  reactDom.window.close();
}
