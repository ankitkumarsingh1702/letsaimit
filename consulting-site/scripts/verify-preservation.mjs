import { parse, parseFragment } from 'parse5';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { contactPrivacyExplanation, contactProcessingNoticeMarkup } from '../src/data/contact-policy.js';

const manifest = JSON.parse(await readFile('reference/preservation-manifest.json', 'utf8'));
const find = (node, name) => node.nodeName === name ? node : (node.childNodes || []).map(n => find(n, name)).find(Boolean);
const findWhere = (node, match) => match(node) ? node : (node.childNodes || []).map(n => findWhere(n, match)).find(Boolean);
const hasId = id => node => node.attrs?.some(attribute => attribute.name === 'id' && attribute.value === id);
const text = node => node.nodeName === '#text' ? node.value : (node.childNodes || []).map(text).join('');
const originalPrivacyExplanation = 'The contact form is not connected yet and does not send your message. Please use the email link to get in touch.';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const servicesReference = await readFile('reference/approved-services-v51.html', 'utf8');
assert.equal(hash(servicesReference), 'e8cdedc294baea746ac20335a7de64c02fe75e4bc277db110da7388bbff67318', 'Approved v51 Services reference must remain unchanged');

// These are the only deliberate body changes required to connect the supplied
// form to the existing backend. The source reference remains untouched.
function applyDeclaredContactChanges(original) {
  const dialog = findWhere(original, hasId('privacy-dialog'));
  const paragraph = dialog?.childNodes.find(node => node.nodeName === 'p' && text(node).trim() === originalPrivacyExplanation);
  assert.ok(paragraph, 'Reference must contain the exact original privacy explanation');
  paragraph.childNodes = [{ nodeName: '#text', value: contactPrivacyExplanation, parentNode: paragraph }];

  const form = findWhere(original, hasId('contact-form'));
  if (!form) return;
  assert.ok(!form.attrs.some(attribute => attribute.name === 'aria-describedby'), 'Reference form description unexpectedly changed');
  form.attrs.push({ name: 'aria-describedby', value: 'contact-privacy-note' });
  const fieldset = findWhere(form, node => node.nodeName === 'fieldset');
  const actionIndex = fieldset.childNodes.findIndex(node => node.attrs?.some(attribute => attribute.name === 'class' && attribute.value === 'contact-form-actions'));
  assert.ok(actionIndex >= 0, 'Reference contact actions must remain identifiable');
  const notice = parseFragment(contactProcessingNoticeMarkup).childNodes[0];
  notice.parentNode = fieldset;
  fieldset.childNodes.splice(actionIndex, 0, notice);
}
function applyApprovedCopyChanges(original) {
  const systems = findWhere(original, hasId('personio-systems'));
  if (systems) {
    const fieldMetric = findWhere(systems, hasId('result-personio-fields'));
    const value = find(fieldMetric, 'dt');
    assert.equal(text(value), '1,950', 'Reference Personio count must match the approved removal');
    value.childNodes = [];
    const note = findWhere(systems, node => node.attrs?.some(attribute => attribute.name === 'data-personio-note' && attribute.value === '4'));
    const previous = 'Led an SFDC clean-up: 1,950 fields inventoried, 19 validation rules phased in from report to warn to block, and a role-based CPQ Smart Approval redesign.';
    assert.equal(text(note), previous, 'Reference Personio note must match the approved removal');
    note.childNodes = [{ nodeName: '#text', value: previous.replace('1,950 ', ''), parentNode: note }];
  }
  const link = findWhere(original, node => node.nodeName === 'a' && node.attrs?.some(attribute => attribute.name === 'class' && attribute.value.split(/\s+/).includes('rec-link')));
  if (link) {
    assert.equal(text(link), 'Read all 11 recommendations on LinkedIn', 'Reference recommendation label must match the approved change');
    link.childNodes = [{ nodeName: '#text', value: 'Read more recommendations on LinkedIn', parentNode: link }];
  }
  assert.ok(systems || link, 'Each reference page must retain its approved copy target');
}
function canonical(node) {
  if (node.nodeName === '#comment') return null;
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
function firstDifference(a, b, path = 'body') {
  if (Object.is(a, b)) return null;
  if (typeof a !== typeof b || a == null || b == null || typeof a !== 'object') {
    return { path, original: a, react: b };
  }
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const difference = firstDifference(a[key], b[key], `${path}.${key}`);
    if (difference) return difference;
  }
  return null;
}
function applyApprovedServicesChanges(original) {
  const section = findWhere(original, hasId('services'));
  if (!section) return;
  const approved = parseFragment(servicesReference).childNodes.find(node => node.nodeName === 'section');
  assert.deepEqual(canonical(find(section, 'header')), canonical(find(approved, 'header')), 'The original Services heading remains unchanged');
  const arrows = findWhere(approved, node => node.attrs?.some(attribute => attribute.name === 'class' && attribute.value === 'services-arrows'));
  const rotation = parseFragment('<button class="services-rotation" type="button" data-service-rotation aria-controls="services-track">Pause autoplay</button>').childNodes[0];
  rotation.parentNode = arrows;
  arrows.childNodes.push(rotation);
  section.childNodes = approved.childNodes;
  section.childNodes.forEach(node => { node.parentNode = section; });
}
for (const path of ['index.html', 'services/index.html']) {
  const original = parse(await readFile('reference/current-published/' + path, 'utf8'));
  const converted = parse(await readFile('dist/' + path, 'utf8'));
  applyDeclaredContactChanges(original);
  applyApprovedCopyChanges(original);
  applyApprovedServicesChanges(original);
  const difference = firstDifference(canonical(find(original, 'body')), canonical(find(converted, 'body')));
  if (difference) throw new Error(`React markup differs at ${path}: ${JSON.stringify(difference)}`);
}

// Only this reviewed, Services-scoped stylesheet may differ from the supplied
// snapshot. Pin the exact adaptation rather than excluding it from verification.
const approvedStylesheets = {
  'services-editorial.css': '2ff8e75e44216ff64ce17f70df0559ec8f4beadc1a461bd2fae339cb076e864d',
};
const addedAssets = {
  'assets/services/material-study.png': '6772838eb3cf09f1b9e1b1483cbf4d0542f2278542c619f4bf45fe9f29dea5e8',
};
for (const item of manifest.assets) {
  if (approvedStylesheets[item.path]) {
    assert.equal(hash(await readFile(`reference/current-published/${item.path}`)), item.sha256, `Reference asset changed: ${item.path}`);
  }
  const expected = approvedStylesheets[item.path] || item.sha256;
  assert.equal(hash(await readFile(`public/${item.path}`)), expected, `Source asset changed: ${item.path}`);
  assert.equal(hash(await readFile(`dist/${item.path}`)), expected, `Build asset changed: ${item.path}`);
}
for (const [path, expected] of Object.entries(addedAssets)) {
  assert.equal(hash(await readFile(`public/${path}`)), expected, `Added source asset changed: ${path}`);
  assert.equal(hash(await readFile(`dist/${path}`)), expected, `Added build asset changed: ${path}`);
}
const report = {
  sourceCommit: manifest.sourceCommit,
  bodyMarkupEquivalent: false,
  bodyEquivalentExceptDeclaredAdaptations: true,
  pagesCompared: ["/", "/services/"],
  comparison: 'Body matches the supplied source after explicit contact/copy adaptations and the hash-pinned v51 Services composition plus autoplay control. Only formatting whitespace and framework comments are otherwise ignored.',
  declaredAdaptations: ['Visible contact-processing notice and form aria-describedby', 'Privacy explanation describing saved enquiries and approved admin notifications', 'Remove the Personio 1,950 count while retaining the card and field-inventory description', 'Read more recommendations on LinkedIn label', 'v51 Services carousel with a pause/resume autoplay control'],
  exactAssetsAndStylesheets: manifest.assets.length - Object.keys(approvedStylesheets).length,
  approvedStylesheetAdaptations: approvedStylesheets,
  addedAssets,
  cssByteForByte: false,
  cssEquivalentExceptDeclaredAdaptations: true,
  assetsByteForByte: true,
  additionalLayoutWrappersOutsideServices: 0,
  prerenderedWithoutJavaScript: true,
  videoElements: manifest.videoElements,
};
await mkdir('docs', { recursive: true });
await writeFile('docs/preservation-report.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
