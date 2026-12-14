#!/usr/bin/env node
/** Contact-only audit against public v48. Run after building, from the React root.
 * node scripts/verify-scoped-revision.mjs [--native-root PATH] [--output PATH]
 * Read-only unless --output is supplied. Strict inventories reject temporary QA files.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const BASE = 'docs/history/version-48', COMMIT = 'ed8411ad8edf7f502e943dada68331693f99800e';
const OLD_PRIVACY = 'The contact form prepares an email draft in your email app. Your message is not submitted to this site. You choose when to send it.';
const PRIVACY = 'The contact form is not connected yet and does not send your message. Please use the email link to get in touch.';
const MODULES = ['contact-form.js', 'contact-submit.js'];
const PINNED = {
  'contact.js': '5c8684c767fc66f482339ad146a2a27c125394035eabda98fc6409107e1597f8',
  'build.mjs': '9339e7b1776550325ada28e1125d7072f356f82b7dfdc4617eba95f295aa2554',
  'content.js': '1847f9267e25f941a60759468169b81cea860968c72a2cf06b41a39347039fa9',
  'page-chrome.js': 'c9e768a94b3bebf6329fcf2f2b2f615a5d0106a9900b20e3ae3703e86a5cb6e3',
  'index.html': '1e3a7885333b696da6caa4fab7db42b94a81beec18948323b6b31ae5ac048de3',
  'services-index.html': '55644b60e839d8dee5157fab38f2a49a83ac1b2f41a7599d8cceae7cb15438cb',
  'app.js': '8089381c9e76a42db01d2b50f786c55ec831391d729be295cbe98810a718da41',
  'contact-editorial.css': 'e22b9def52a4d9719d89d266d83ff2d4845ebf6ee27e21b62ff5dd46d0b7a8e7',
  'pages.css': 'b981b10d0d2df264638cc02099e772824bf9550827c61b1315e9f6347d03a465',
  'production-manifest.json': 'ce35b9af94ed36694286df8107f4c33fe872c04aeb12ba22c3699c9710ef8849',
  'preservation-manifest.json': '544dd16ecee0bf49556700aadcc80ebd0fb1b55ab1d12cb7bf29b8632a5d95b0',
  'old-portfolio.js': '460087d44f605c63af6cb33dc0460aea465c0c07ee8b58e4e505d1e72e324bf2',
  'old-verify-scoped-revision.mjs': 'cba8377eaf4df736a06160d78040d78c1ebe2ceccb1bd9b3ba9b633d5b565ca2',
};
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const same = (actual, expected, label) => assert.ok(actual === expected, label);
const text = node => node.textContent.replace(/\s+/gu, ' ').trim();
const attrs = node => Object.fromEntries([...node.attributes].map(a => [a.name, a.value]).sort(([a], [b]) => a.localeCompare(b)));
const one = (parent, selector) => { const nodes = parent.querySelectorAll(selector); assert.equal(nodes.length, 1, `Exactly one ${selector}`); return nodes[0]; };
function canonical(node) {
  if (node.nodeType === 8) return null;
  if (node.nodeType === 3) return text(node) ? { text: node.textContent.replace(/\s+/gu, ' ') } : null;
  return { tag: node.tagName, attrs: attrs(node), children: [...node.childNodes].map(canonical).filter(Boolean) };
}
const sameDOM = (a, b, label) => same(JSON.stringify(canonical(a)), JSON.stringify(canonical(b)), label);
function replaceOnce(source, before, after) {
  assert.ok(before && source.split(before).length === 2, `Exactly one replacement target: ${before.slice(0, 80)}`);
  return source.replace(before, after);
}
async function inventory(directory, prefix = '') {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    assert.ok(!entry.isSymbolicLink(), `No production symlink: ${join(directory, entry.name)}`);
    if (entry.isDirectory()) files.push(...await inventory(join(directory, entry.name), `${prefix}${entry.name}/`));
    else { assert.ok(entry.isFile(), `Unexpected non-file: ${entry.name}`); files.push(`${prefix}${entry.name}`); }
  }
  return files.sort();
}
// Strip comments/quoted strings before structural inspection; reject globals,
// nested selectors and sibling combinators that could escape the contact root.
export function inspectContactStyles(source) {
  const css = source.replace(/\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'/gu, s => s.startsWith('/*') ? '' : '""');
  const stack = []; let cursor = 0, selectors = 0;
  for (const match of css.matchAll(/[{}]/gu)) {
    const chunk = css.slice(cursor, match.index).trim(); cursor = match.index + 1;
    if (match[0] === '}') { assert.ok(stack.length, 'Balanced CSS blocks'); const kind = stack.pop(); if (kind === 'group') assert.equal(chunk, '', 'No loose grouping declarations'); continue; }
    assert.notEqual(stack.at(-1), 'rule', 'No nested selectors or at-rules inside a contact rule');
    if (chunk.startsWith('@')) {
      assert.match(chunk, /^@(media|supports)\s+[^;]+$|^@container\s+contact-layout\s+[^;]+$/u, 'Only contact media/support/container groups');
      stack.push('group'); continue;
    }
    let flat = chunk; while (/\([^()]*\)/u.test(flat)) flat = flat.replace(/\([^()]*\)/gu, '');
    assert.ok(!/[()\\&{};]/u.test(flat), `Unsupported selector: ${chunk}`);
    for (const selector of flat.split(',').map(s => s.trim())) {
      assert.match(selector, /^#contact(?=$|[\s.:[>#])/u, `Unscoped selector: ${selector}`);
      const tail = selector.slice('#contact'.length).replace(/\[[^\]]*\]/gu, '[]');
      assert.ok(!/^[^\s>+~|]*\s*[+~|]/u.test(tail), `Selector escapes #contact: ${selector}`); selectors++;
    }
    stack.push('rule');
  }
  assert.ok(!stack.length && !css.slice(cursor).trim() && selectors, 'Complete nonempty scoped stylesheet');
  return selectors;
}
function checkContact(document, previous, destinations) {
  const contact = one(document, '#contact'), old = one(previous, '#contact');
  assert.deepEqual(attrs(contact), attrs(old), 'Original contact wrapper and accessible name');
  sameDOM(one(contact, '#contact-title'), one(old, '#contact-title'), 'Exact existing Get in touch heading');
  assert.deepEqual([...contact.children].map(n => n.className), ['section-heading', 'contact-surface', 'contact-direct']);
  assert.equal(one(contact, '.section-heading').children.length, 1, 'Heading has no intro');
  assert.equal(contact.querySelectorAll('nav,details,summary,select,script,style,iframe,[hidden],[inert]').length, 0, 'Open contact without navigation/disclosure/injected content');
  const form = one(contact, '.contact-surface > #contact-form'), fieldset = one(form, 'fieldset'), status = one(form, '#form-status');
  assert.equal(form.parentElement.children.length, 1); assert.equal(form.children.length, 1); assert.ok(fieldset.disabled, 'Disabled until controller attaches');
  assert.equal(form.method, 'post'); assert.ok(!form.hasAttribute('action'), 'No backend action');
  const fields = [...form.querySelectorAll('input,textarea,select')];
  assert.equal(contact.querySelectorAll('input,textarea,select').length, 4, 'No fields outside the four-field form');
  assert.deepEqual(fields.map(f => f.name), ['name', 'company', 'email', 'message'], 'Exactly four payload fields');
  assert.deepEqual(fields.map(f => f.required), [true, false, true, true]);
  assert.deepEqual(fields.map(f => f.labels.length === 1 ? text(f.labels[0]) : null), ['Name', 'Company', 'Work email', 'How can I help?']);
  assert.equal(fields[2].type, 'email'); assert.equal(fields[3].localName, 'textarea');
  assert.deepEqual([...one(form, '.form-two').querySelectorAll('input')].map(f => f.name), ['name', 'company']);
  for (const field of fields) { assert.ok(field.closest('.contact-field')); assert.equal(field.closest('[aria-hidden="true"]'), null); assert.notEqual(field.type, 'hidden'); }
  same(text(one(form, '.contact-form-actions > button[type="submit"]')), 'Send message', 'Standard submit action');
  assert.equal(form.querySelectorAll('button').length, 1); assert.equal(status.getAttribute('role'), 'status'); assert.equal(text(status), '');
  const direct = one(contact, '.contact-direct'), links = [...direct.querySelectorAll('a')], copy = one(direct, 'button.copy-email');
  assert.equal(direct.children.length, 3); assert.equal(contact.querySelectorAll('a').length, 2); assert.equal(contact.querySelectorAll('button').length, 2);
  assert.deepEqual(links.map(a => a.getAttribute('href')), [destinations.linkedin, `mailto:${destinations.email}`], 'Original real destinations');
  assert.ok(links[0].relList.contains('me')); assert.deepEqual(links.map(text), ['LinkedIn', 'Email']);
  assert.deepEqual([...links[0].querySelectorAll('img')].map(n => [n.getAttribute('src'), n.getAttribute('alt'), n.width, n.height]), [['/assets/brands/linkedin.svg', '', 18, 18], ['/assets/brands/linkedin-white.png', '', 18, 18]]);
  assert.equal(copy.dataset.email, destinations.email); assert.equal(copy.type, 'button'); assert.match(copy.getAttribute('aria-label') || '', /copy.*email/iu); assert.equal(text(copy), '');
  assert.equal(contact.querySelectorAll('img').length, 2); assert.equal(contact.querySelectorAll('svg').length, 2);
  same(text(contact), 'Get in touch Name Company Work email How can I help? Send message LinkedIn Email', 'Only approved visible contact copy');
}

export async function verifyContactScope({ root = process.cwd(), nativeRoot = null } = {}) {
  root = resolve(root); nativeRoot = nativeRoot ? resolve(nativeRoot) : null;
  const read = path => readFile(resolve(root, path)), string = async path => (await read(path)).toString();
  assert.equal(JSON.parse(await read('package.json')).name, 'dhiraj-portfolio-react', 'Run from React project root');
  const { JSDOM } = createRequire(join(root, 'package.json'))('jsdom'), windows = [], pinned = {};
  const page = html => { const dom = new JSDOM(html, { includeNodeLocations: true }); windows.push(dom.window); return { html, dom, document: dom.window.document }; };
  const raw = (p, selector) => { const loc = p.dom.nodeLocation(one(p.document, selector)); assert.ok(loc?.endOffset); return p.html.slice(loc.startOffset, loc.endOffset); };
  const masked = (p, home, privacy) => replaceOnce(home ? replaceOnce(p.html, raw(p, '#contact'), '<!--CONTACT-->') : p.html, `<p>${privacy}</p>`, '<p><!--FORM-PRIVACY--></p>');
  try {
    for (const [file, expected] of Object.entries(PINNED)) { const bytes = await read(`${BASE}/${file}`); assert.equal(hash(bytes), expected, `Pinned v48 history: ${file}`); pinned[file] = bytes.toString(); }
    const baseline = JSON.parse(pinned['preservation-manifest.json']), production = JSON.parse(pinned['production-manifest.json']);
    assert.equal(baseline.siteVersion, 48); assert.equal(baseline.sourceCommit, COMMIT); assert.equal(production.siteVersion, 48); assert.equal(production.commit, COMMIT);
    assert.equal(production.files.length, 61); assert.equal(baseline.assets.length, 56);
    const destinations = (await import(pathToFileURL(join(root, BASE, 'content.js')).href)).default.contact;
    assert.deepEqual((await import(pathToFileURL(join(root, 'src/data/contact-data.js')).href)).contact, { email: destinations.email, linkedin: destinations.linkedin });
    for (const file of ['content.js', 'page-chrome.js']) for (const path of [`reference/${file}`, ...(file === 'page-chrome.js' ? [`src/gallery/${file}`] : []), ...(nativeRoot ? [join(nativeRoot, file)] : [])]) same(await string(path), pinned[file], `Unchanged source: ${path}`);
    for (const path of ['reference/build.mjs', ...(nativeRoot ? [join(nativeRoot, 'build.mjs')] : [])]) same(await string(path), replaceOnce(pinned['build.mjs'], OLD_PRIVACY, PRIVACY), `Only Privacy sentence changes in ${path}`);
    const contactSource = await string('src/gallery/contact.js'); assert.match(contactSource, /sectionTitle\('contact'\)/u);
    for (const path of ['reference/contact.js', ...(nativeRoot ? [join(nativeRoot, 'contact.js')] : [])]) same(await string(path), contactSource, `Shared Contact renderer: ${path}`);
    const nativeTrees = ['reference/current-published', ...(nativeRoot ? [join(nativeRoot, 'dist')] : [])], trees = [...nativeTrees, 'dist'];
    const oldPages = [page(pinned['index.html']), page(pinned['services-index.html'])], checked = [];
    for (const tree of trees) {
      const pages = await Promise.all(['index.html', 'services/index.html'].map(async path => page(await string(join(tree, path)))));
      for (let i = 0; i < pages.length; i++) {
        const p = pages[i], doc = p.document, label = `${tree}${i ? '/services/' : '/'}`;
        same(text(one(doc, '#privacy-dialog > p:nth-of-type(2)')), PRIVACY, `${label}: exact accurate Privacy sentence`);
        if (tree !== 'dist') {
          same(masked(p, !i, PRIVACY), masked(oldPages[i], !i, OLD_PRIVACY), `${label}: byte-exact page outside authorized Contact/Privacy changes`);
          if (!i) same(raw(p, '#contact-title'), raw(oldPages[i], '#contact-title'), `${label}: byte-exact Contact heading`);
        }
        sameDOM(one(doc, '.site-header'), one(oldPages[i].document, '.site-header'), `${label}: original header`);
        sameDOM(one(doc, '#footer'), one(oldPages[i].document, '#footer'), `${label}: original footer`);
        if (!i) checkContact(doc, oldPages[i].document, destinations); else assert.equal(doc.querySelectorAll('#contact,#contact-form').length, 0);
        const ids = [...doc.querySelectorAll('[id]')].map(n => n.id); assert.equal(new Set(ids).size, ids.length, `${label}: unique IDs`);
        if (checked.length) sameDOM(doc.body, checked[0].pages[i].document.body, `${label}: complete native/React body parity`);
        assert.deepEqual([...doc.querySelectorAll('link[rel="stylesheet"]')].map(n => n.getAttribute('href')), [...oldPages[i].document.querySelectorAll('link[rel="stylesheet"]')].map(n => n.getAttribute('href')), `${label}: same stylesheet list`);
      }
      checked.push({ tree, pages });
    }
    for (const [file, current] of [['app.js', 'reference/current-published/app.js'], ['old-portfolio.js', 'src/behavior/portfolio.js']]) {
      const react = file === 'old-portfolio.js', indent = react ? '  ' : '', original = pinned[file];
      let expected = replaceOnce(original, "import { initializeRecommendations } from './recommendations.js';", "import { initializeRecommendations } from './recommendations.js';\nimport { initializeContactForm } from './contact-form.js';");
      if (react) expected = replaceOnce(expected, '// Existing contact, copy, theme and disclosure behavior is preserved.\n// navigate is injectable only so automated tests never launch an email app.\n', '');
      expected = replaceOnce(expected, 'Copy the displayed email address.', 'Could not copy. Please use Email.');
      const start = expected.indexOf(`${indent}const form = document.querySelector('#contact-form');`), end = expected.indexOf(`${indent}const privacyDialog = document.querySelector('#privacy-dialog');`);
      assert.ok(start >= 0 && end > start, 'Bounded old contact runtime branch');
      expected = expected.slice(0, start) + `${indent}${react ? 'const cleanupContact = ' : ''}initializeContactForm();\n${indent}\n` + expected.slice(end);
      if (react) expected = replaceOnce(expected, '    cleanupCollage();', '    cleanupContact();\n    cleanupCollage();');
      same(await string(current), expected, `Only approved Contact runtime edits: ${current}`);
    }
    const changed = new Set(['index.html', 'services/index.html', 'contact-editorial.css', 'app.js']), paths = production.files.map(f => f.path);
    assert.equal(new Set(paths).size, paths.length); for (const path of paths) assert.ok(!path.startsWith('/') && !path.split('/').includes('..'));
    for (const tree of nativeTrees) {
      assert.deepEqual(await inventory(resolve(root, tree)), [...paths, ...MODULES].sort(), `${tree}: exact production inventory; remove QA files`);
      for (const file of production.files) { const bytes = await read(join(tree, file.path)); if (!changed.has(file.path)) { assert.equal(bytes.length, file.bytes, `${tree}: preserved size ${file.path}`); assert.equal(hash(bytes), file.sha256, `${tree}: preserved bytes ${file.path}`); } same(hash(bytes), hash(await read(`reference/current-published/${file.path}`)), `${tree}: exact current native snapshot ${file.path}`); }
    }
    const assets = baseline.assets.map(a => a.path), css = await string('public/contact-editorial.css'), selectorCount = inspectContactStyles(css);
    for (const tree of ['public', ...trees]) for (const asset of baseline.assets) { const bytes = await read(join(tree, asset.path)); if (asset.path === 'contact-editorial.css') same(bytes.toString(), css, `${tree}: exact contact CSS`); else { assert.equal(bytes.length, asset.bytes, `${tree}: preserved size ${asset.path}`); assert.equal(hash(bytes), asset.sha256, `${tree}: preserved asset ${asset.path}`); } }
    for (const file of MODULES) { const source = await string(`src/behavior/${file}`); for (const tree of ['public', ...trees]) same(await string(join(tree, file)), source, `${tree}: exact shared controller ${file}`); }
    assert.deepEqual(await inventory(resolve(root, 'public')), [...assets, ...MODULES].sort(), 'Exact public assets; no QA payloads');
    const entries = [...new Set(checked.at(-1).pages.flatMap(p => [...p.document.querySelectorAll('script[type="module"][src]')].map(n => n.getAttribute('src').slice(1))))];
    assert.equal(entries.length, 1); assert.match(entries[0], /^react-assets\/index-[\w-]+\.js$/u);
    assert.deepEqual(await inventory(resolve(root, 'dist')), [...assets, ...MODULES, 'index.html', 'services/index.html', ...entries].sort(), 'Exact React production inventory; no QA payloads');
    const manifest = JSON.parse(await read('reference/preservation-manifest.json'));
    assert.deepEqual(manifest.assets.map(a => a.path).sort(), [...assets, ...MODULES].sort(), 'Current manifest retains 56 shared assets and adds only two controllers');
    for (const asset of manifest.assets) { const bytes = await read(`public/${asset.path}`); assert.equal(asset.bytes, bytes.length, `Current asset size: ${asset.path}`); assert.equal(asset.sha256, hash(bytes), `Current asset hash: ${asset.path}`); }
    for (const key of ['audience', 'projectId', 'publicUrl', 'publishedUrl', 'routes']) assert.deepEqual(manifest[key], baseline[key], `Preserved identity: ${key}`);
    return { status: 'passed', checkedAt: new Date().toISOString(), baselineVersion: 48, baselineCommit: COMMIT, scope: '#contact, contact runtime and one Privacy paragraph', nativeRoot,
      verificationBasis: nativeRoot ? 'Actual native checkout, bundled native snapshot and built React export' : 'Bundled native snapshot and built React export; no external checkout inspected',
      pinnedBaselineArtifacts: PINNED, historyUnchanged: true, nativePagesOutsideScopeByteIdentical: true, headingHeaderFooterUnchanged: true, servicesOnlyPrivacyParagraphChanged: true, completeNativeReactBodyParity: true,
      exactFourFieldsAndRealDestinations: true, noContactNavigationOrDisclosure: true, unrelatedRuntimeUnchanged: true, css: { sha256: hash(css), selectorCount, everySelectorContactRooted: true },
      nativeProductionFiles: paths.length + MODULES.length, preservedNativeFiles: paths.length - changed.size, unchangedSharedAssets: assets.length - 1, currentManifestEntries: manifest.assets.length, addedModules: MODULES, strictProductionInventories: true,
      checkedTrees: trees, comparison: 'Native HTML/source and preserved assets use exact bytes; React DOM parity ignores comments and formatting-only whitespace.',
      limitations: ['Static audit only; scripts and external resources are not executed.', 'Layout, focus, submission and clipboard behavior require separate runtime/browser checks.', 'No publication, live deployment or physical-device verification is claimed.'] };
  } finally { windows.forEach(window => window.close()); }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  let output = null;
  try {
    const args = process.argv.slice(2), options = {};
    while (args.length) { const flag = args.shift(); assert.ok(['--native-root', '--output'].includes(flag) && args.length, 'Usage: node scripts/verify-scoped-revision.mjs [--native-root PATH] [--output PATH]'); const value = args.shift(); assert.ok(!value.startsWith('--'), `Missing value: ${flag}`); if (flag === '--native-root') { assert.ok(!options.nativeRoot, 'Duplicate --native-root'); options.nativeRoot = value; } else { assert.ok(!output, 'Duplicate --output'); output = resolve(value); } }
    const report = await verifyContactScope(options), json = `${JSON.stringify(report, null, 2)}\n`; if (output) await writeFile(output, json); process.stdout.write(json);
  } catch (error) {
    const report = { status: 'failed', checkedAt: new Date().toISOString(), baselineVersion: 48, baselineCommit: COMMIT, failure: { name: error.name, message: error.message }, note: 'No passing scope audit, browser verification or publication is claimed.' };
    if (output) { try { await writeFile(output, `${JSON.stringify(report, null, 2)}\n`); } catch (failure) { report.outputError = failure.message; } }
    process.stderr.write(`${JSON.stringify(report, null, 2)}\n`); process.exitCode = 1;
  }
}
