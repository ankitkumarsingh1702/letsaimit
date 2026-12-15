import { parse, parseFragment } from 'parse5';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { contactPrivacyExplanation, contactProcessingNoticeMarkup } from '../src/data/contact-policy.js';

const manifest = JSON.parse(await readFile('reference/preservation-manifest.json', 'utf8'));
const find = (node, name) => node.nodeName === name ? node : (node.childNodes || []).map(n => find(n, name)).find(Boolean);
const findWhere = (node, match) => match(node) ? node : (node.childNodes || []).map(n => findWhere(n, match)).find(Boolean);
const hasId = id => node => node.attrs?.some(attribute => attribute.name === 'id' && attribute.value === id);
const hasClass = name => node => node.attrs?.some(attribute => attribute.name === 'class' && attribute.value.split(/\s+/).includes(name));
const text = node => node.nodeName === '#text' ? node.value : (node.childNodes || []).map(text).join('');
const originalPrivacyExplanation = 'The contact form is not connected yet and does not send your message. Please use the email link to get in touch.';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const servicesReference = await readFile('reference/approved-services-v51.html', 'utf8');
assert.equal(hash(servicesReference), 'e8cdedc294baea746ac20335a7de64c02fe75e4bc277db110da7388bbff67318', 'Approved v51 Services reference must remain unchanged');
const requestedSections = await readFile('reference/requested-home-sections-20261215.html', 'utf8');
assert.equal(hash(requestedSections), '5eef3de80f678b4005ced2c5f0996bd91c18090a2992320235ad7b5a71d9a103', 'Requested section snapshot must remain unchanged');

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
function applyApprovedHomeHeroChanges(original, path) {
  const hero = findWhere(original, hasClass('hero'));
  if (path !== 'index.html') {
    assert.equal(hero, undefined, 'Services must not gain a Home hero');
    return;
  }
  assert.ok(hero, 'Home reference must retain its hero');
  const title = findWhere(hero, hasId('hero-title'));
  const description = findWhere(hero, hasClass('hero-description'));
  const primary = findWhere(hero, hasClass('hero-cta'));
  const secondary = findWhere(hero, hasClass('hero-services-link'));
  const expectedTitle = parseFragment('<h1 id="hero-title" class="hero-blueprint-title"><span class="hero-draft-line hero-draft-line--lead">From</span>\n<span class="hero-draft-line hero-draft-line--bridge">first lead to</span>\n<span class="hero-draft-line hero-draft-line--focus">paid</span>\n<span class="hero-draft-line hero-draft-line--signoff">invoice.</span></h1>').childNodes[0];
  const expectedDescription = parseFragment('<p class="hero-description">I’m Dhiraj. I help software companies connect pricing, sales quotes <span class="hero-copy-ending">and billing.</span></p>').childNodes[0];
  assert.deepEqual(canonical(title), canonical(expectedTitle), 'Reference hero title must match the exact approved replacement target');
  assert.deepEqual(canonical(description), canonical(expectedDescription), 'Reference hero description must match the exact approved replacement target');
  assert.equal(text(primary), 'Let’s talk', 'Reference primary hero label must match the approved change');
  assert.equal(text(secondary), 'Services', 'Reference secondary hero label must match the approved change');
  assert.equal(primary.attrs.find(attribute => attribute.name === 'href')?.value, '#contact', 'Primary hero destination must remain Contact');
  assert.equal(secondary.attrs.find(attribute => attribute.name === 'href')?.value, '/services/', 'Secondary hero destination must remain Services');
  assert.equal(findWhere(hero, hasClass('hero-role')), undefined, 'Reference must not already contain the new advisory subheading');

  title.childNodes = parseFragment('<span class="hero-title-context">Transforming how SaaS companies</span> <span class="hero-title-outcome">sell, quote, bill and grow.</span>').childNodes;
  title.childNodes.forEach(node => { node.parentNode = title; });
  const role = parseFragment('<p class="hero-role">Independent Lead-to-Cash Advisor &amp; Fractional Product Leader</p>').childNodes[0];
  role.parentNode = description.parentNode;
  description.parentNode.childNodes.splice(description.parentNode.childNodes.indexOf(description), 0, role);
  description.childNodes = [{ nodeName: '#text', value: '19 years of enterprise technology and product experience. Helping businesses simplify revenue operations, accelerate growth and scale their monetization platforms.', parentNode: description }];
  primary.childNodes = [{ nodeName: '#text', value: 'Book Call', parentNode: primary }];
  primary.attrs.find(attribute => attribute.name === 'href').value = 'https://calendar.app.google/U41uRb5JkxNTtpQ98';
  primary.attrs.push({ name: 'target', value: '_blank' }, { name: 'rel', value: 'noopener noreferrer' });
  secondary.childNodes = [{ nodeName: '#text', value: 'Explore services', parentNode: secondary }];
  secondary.attrs.find(attribute => attribute.name === 'href').value = '#services';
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
function replaceNode(oldNode, newNode) {
  const parent = oldNode.parentNode;
  const index = parent.childNodes.indexOf(oldNode);
  assert.ok(index >= 0, 'Declared replacement must have its original parent');
  parent.childNodes[index] = newNode;
  newNode.parentNode = parent;
}
function applyExperienceNavigation(original) {
  const header = findWhere(original, hasClass('page-nav'));
  const footer = findWhere(original, hasClass('footer-nav'));
  for (const nav of [header, footer]) {
    const link = findWhere(nav, node => node.nodeName === 'a' && node.attrs?.some(attribute => attribute.name === 'href' && attribute.value === '/services/'));
    assert.equal(text(link), 'Services', 'Only the old Services navigation label changes');
    link.childNodes = [{ nodeName: '#text', value: 'Experience', parentNode: link }];
    if (nav === footer) link.attrs.find(attribute => attribute.name === 'aria-label').value = 'Work experience — See my background';
  }
}
const originalHome = parse(await readFile('reference/current-published/index.html', 'utf8'));
const originalExperience = parse(await readFile('reference/current-published/services/index.html', 'utf8'));
for (const [path, document] of [['index.html', originalHome], ['services/index.html', originalExperience]]) {
  applyDeclaredContactChanges(document);
  applyApprovedCopyChanges(document);
  applyApprovedHomeHeroChanges(document, path);
  applyExperienceNavigation(document);
}
const snapshot = parseFragment(requestedSections);
const requested = id => {
  const node = findWhere(snapshot, hasId(id));
  assert.ok(node, 'Requested section must exist: ' + id);
  return node;
};
const homeMain = find(originalHome, 'main');
const experienceMain = find(originalExperience, 'main');
const history = findWhere(homeMain, hasId('experience'));
assert.ok(history, 'Original work history must be preserved');
const historyHeading = findWhere(history, hasId('experience-title'));
assert.equal(historyHeading.nodeName, 'h2');
historyHeading.nodeName = historyHeading.tagName = 'h1';
function moveCareerLinks(node) {
  if (hasClass('career-gallery-launch')(node)) {
    const href = node.attrs.find(attribute => attribute.name === 'href');
    if (href.value.startsWith('/services/#')) href.value = href.value.replace('/services/#', '/#');
  }
  for (const child of node.childNodes || []) moveCareerLinks(child);
}
moveCareerLinks(history);
const proof = findWhere(experienceMain, hasId('proof'));
for (const id of ['personio', 'personio-systems']) replaceNode(findWhere(proof, hasId(id)), requested(id));
const hero = findWhere(homeMain, hasClass('hero'));
const leaks = findWhere(homeMain, hasId('leaks'));
const recommendations = findWhere(homeMain, hasId('recommendations'));
const contact = findWhere(homeMain, hasId('contact'));
assert.ok(hero && leaks && recommendations && contact && proof);
homeMain.childNodes = [hero, requested('credibility'), leaks, requested('services'), proof, requested('engage'), recommendations, contact];
homeMain.childNodes.forEach(node => { node.parentNode = homeMain; });
experienceMain.childNodes = [history];
history.parentNode = experienceMain;
const fallback = find(originalHome, 'noscript');
assert.equal(text(fallback), '<p class="route-fallback">Find services, results and ways to work together on the <a href="/services/">Services page</a>.</p>', 'Original no-script fallback must match the declared target');
fallback.childNodes = [{ nodeName: '#text', value: '<p class="route-fallback">Explore the full <a href="/services/">work experience</a>.</p>', parentNode: fallback }];
for (const [path, original] of [['index.html', originalHome], ['services/index.html', originalExperience]]) {
  const converted = parse(await readFile('dist/' + path, 'utf8'));
  const difference = firstDifference(canonical(find(original, 'body')), canonical(find(converted, 'body')));
  if (difference) throw new Error(`React markup differs at ${path}: ${JSON.stringify(difference)}`);
}

// Only these reviewed, hero/Services-scoped stylesheets may differ from the supplied
// snapshot. Pin the exact adaptation rather than excluding it from verification.
const approvedStylesheets = {
  'results-editorial.css': '83e6e4d3ce6d26affe0157cfb64e313c39d4284a5a15c68d7cebed547c3e0e3a',
  'pages.css': '681682de0b8d3321f0aae0200b2bb461cfc7bade0fd8a8348722fb221387758b',
  'services-editorial.css': 'cf923d3b67a197b20d83342caee36e3cba5e715e4f6b140bbe6a5ec14edd0807',
  'hero-editorial.css': 'db2caf2f196cbf647a2377ccb12a7e545ad1d180ad3b13a96aa152cc672aebca',
};
const addedAssets = {
  'credibility.css': 'f44fae135c1fc974056b8e67e0e7115793284b46140e5fbfc86f3cb95ddc0a65',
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
  comparison: 'The immutable published reference preserves Contact, recommendations, revenue problems, full work history, company results and chrome outside the explicit Home reorganization, booking/navigation and hash-pinned requested section revisions. Only whitespace and framework comments are otherwise ignored.',
  declaredAdaptations: ['Existing contact integration and privacy explanation', 'Existing recommendation label change', 'Requested hero content and Google Calendar booking link', 'Three separate credibility boxes replacing the work-artwork strip', 'Services, Results and How I work moved to Home; work history moved to the existing second route with an H1', 'Six plain-English services and corresponding SVG illustrations in the existing carousel', 'Four Personio findings/targets/requirements, with other company results unchanged', 'Six engagement options with timing and deliverables revealed by native details', 'Experience navigation labels and preserved cross-page anchors'],
  exactAssetsAndStylesheets: manifest.assets.length - Object.keys(approvedStylesheets).length,
  approvedStylesheetAdaptations: approvedStylesheets,
  addedAssets,
  cssByteForByte: false,
  cssEquivalentExceptDeclaredAdaptations: true,
  assetsByteForByte: true,
  additionalLayoutWrappersOutsideDeclaredSections: 0,
  prerenderedWithoutJavaScript: true,
  videoElements: manifest.videoElements,
};
await mkdir('docs', { recursive: true });
await writeFile('docs/preservation-report.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
