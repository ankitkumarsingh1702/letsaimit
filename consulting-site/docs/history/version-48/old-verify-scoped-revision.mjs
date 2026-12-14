#!/usr/bin/env node
/** Footer-only v46 audit. Run from the built React project root.
 * node scripts/verify-footer-scope.mjs [--native-root PATH] [--output PATH]
 * Default: inspect the bundled native snapshot and emit JSON to stdout.
 * No browser, build, publication, dependency installation, or implicit file writes.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const BASE = 'docs/history/version-46';
const COMMIT = '9a3440e5fee9277c167fb13e2d207512b96d6b63';
const PINNED = {
  'build.mjs': '9339e7b1776550325ada28e1125d7072f356f82b7dfdc4617eba95f295aa2554',
  'content.js': '1847f9267e25f941a60759468169b81cea860968c72a2cf06b41a39347039fa9',
  'index.html': '523bdf161c847ac581ede491a4182333f54975889ec3613c5a48bb28eb537c39',
  'page-chrome.js': '8d980302fb637ecaa7cd6f60695cddb1c569078dde4204c296e6edefa9676c2a',
  'pages.css': 'fe7a80d5d782c42032086552f89f5a6e656f7470e79b4386a33bcf332113c270',
  'preservation-manifest.json': 'e6f5341eedc63ad5435ee2a6b238fbc4c9bc0adb665be3f1ab729736d5393573',
  'production-manifest.json': '15283b60b2fccb54da472e6337019a48515a2770e86cc21785a2a8e8bb2e9e1f',
  'services-index.html': 'bba4f095f1c0b9c4a98f8a154de67a4ab1f1851fd1ba26c5897e7aa0bdc84ff1',
};
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const text = node => node.textContent.replace(/\s+/gu, ' ').trim();
const attrs = node => Object.fromEntries([...node.attributes].map(a => [a.name, a.value]).sort(([a], [b]) => a.localeCompare(b)));
const metadata = node => Object.fromEntries(Object.entries(attrs(node)).filter(([name]) => name !== 'class'));
const one = (parent, selector) => {
  const found = parent.querySelectorAll(selector);
  assert.equal(found.length, 1, `Exactly one ${selector}`);
  return found[0];
};
function canonical(node) {
  if (!node || node.nodeType === 8) return null;
  if (node.nodeType === 3) return node.textContent.trim() ? { text: node.textContent.replace(/\s+/gu, ' ') } : null;
  return { tag: node.tagName, attrs: attrs(node), children: [...node.childNodes].map(canonical).filter(Boolean) };
}
function outsideFooter(document) {
  const body = document.body.cloneNode(true);
  one(body, '#top > footer.site-footer').remove();
  return canonical(body);
}

// Fail-closed CSS parsing: comments, strings, functions and grouping rules cannot
// conceal a selector or declaration. No imports, nesting, keyframes or globals.
function uncomment(source) {
  let out = '', quote = '';
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (quote) { out += c; if (c === '\\') out += source[++i] || ''; else if (c === quote) quote = ''; }
    else if (c === '"' || c === "'") { quote = c; out += c; }
    else if (c === '/' && source[i + 1] === '*') {
      const end = source.indexOf('*/', i + 2); assert.notEqual(end, -1, 'Unterminated CSS comment');
      out += source.slice(i, end + 2).replace(/[^\n]/gu, ' '); i = end + 1;
    } else out += c;
  }
  assert.equal(quote, '', 'Unterminated CSS string'); return out;
}
function delimiter(source, start, stops) {
  let quote = '', round = 0, square = 0;
  for (let i = start; i < source.length; i++) {
    const c = source[i];
    if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (c === '\\') { i++; continue; }
    if (!round && !square && stops.includes(c)) return i;
    if (c === '(') round++; if (c === ')') round--;
    if (c === '[') square++; if (c === ']') square--;
    assert.ok(round >= 0 && square >= 0, 'Unbalanced CSS grouping');
  }
  assert.ok(!quote && !round && !square, 'Unterminated CSS grouping'); return source.length;
}
function splitTop(source, separator) {
  const parts = [];
  for (let start = 0; start <= source.length;) {
    const end = delimiter(source, start, separator); parts.push(source.slice(start, end).trim());
    if (end === source.length) break; start = end + 1;
  }
  return parts;
}
function parseCss(source, contexts = []) {
  const rules = [];
  for (let cursor = 0; cursor < source.length;) {
    while (cursor < source.length && /\s/u.test(source[cursor])) cursor++;
    if (cursor === source.length) break;
    const open = delimiter(source, cursor, '{};'); assert.equal(source[open], '{', 'Expected a CSS rule');
    const prelude = source.slice(cursor, open).trim(); let depth = 1, close = open;
    while (depth) {
      close = delimiter(source, close + 1, '{}'); assert.ok(close < source.length, 'Unterminated CSS block');
      depth += source[close] === '{' ? 1 : -1;
    }
    const body = source.slice(open + 1, close);
    if (prelude.startsWith('@')) {
      assert.ok(/^@(media|supports)\s+\S/u.test(prelude) || /^@container\s+footer\s+\S/u.test(prelude), `Unapproved grouping/global rule: ${prelude}`);
      rules.push(...parseCss(body, [...contexts, prelude]));
    } else {
      assert.equal(delimiter(body, 0, '{}'), body.length, 'Repeat the explicit footer root instead of nesting styles');
      const declarations = splitTop(body, ';').filter(Boolean).map(part => {
        const colon = delimiter(part, 0, ':'); const property = part.slice(0, colon).trim(), value = part.slice(colon + 1).trim();
        assert.ok(colon < part.length && /^(?:--[\w-]+|[a-z-][\w-]*)$/iu.test(property) && value, `Invalid declaration: ${part}`);
        assert.ok(!property.startsWith('--') || property.startsWith('--footer-'), `Unscoped token: ${property}`);
        if (property === 'content') assert.match(value, /^(?:''|""|none|normal)(?:\s*!important)?$/iu, 'No generated visible copy');
        return { property: property.toLowerCase(), value };
      });
      rules.push({ selectors: splitTop(prelude, ','), declarations, contexts });
    }
    cursor = close + 1;
  }
  return rules;
}
function assertScoped(selector) {
  assert.ok(selector && !/[\\&{};]/u.test(selector), `Unsupported selector syntax: ${selector}`);
  const root = /^(?:(?::root\[data-theme=(?:"dark"|'dark'|dark)\]|\[data-page=(?:"home"|'home'|home)\])\s+)?#top\s*>\s*\.site-footer(?=$|[^\w-])/u.exec(selector);
  assert.ok(root, `Selector is not rooted at #top > .site-footer: ${selector}`);
  // A sibling immediately after the footer escapes its scope; a sibling after
  // a descendant remains within it. Functional selector arguments stay atomic.
  const tail = selector.slice(root[0].length); let descendant = false, cursor = 0;
  while (cursor < tail.length) {
    const at = delimiter(tail, cursor, ' \t\r\n>+~|');
    if (at === tail.length) break;
    const c = tail[at];
    if (c === '>') descendant = true;
    else if (/\s/u.test(c)) {
      const next = tail.slice(at).trimStart()[0];
      if (next && !'>+~|'.includes(next)) descendant = true;
    } else assert.ok(descendant && (c === '+' || c === '~'), `Selector escapes the footer: ${selector}`);
    cursor = at + 1;
  }
}
export function inspectFooterStyles(suffix) {
  const rules = parseCss(uncomment(suffix)); assert.ok(rules.length, 'Footer CSS must contain rules');
  for (const rule of rules) for (const selector of rule.selectors) assertScoped(selector);
  return rules;
}
function hazardous(property, raw) {
  const value = raw.replace(/\s*!important\s*$/iu, '').trim().toLowerCase();
  if (property === 'display') return value === 'none';
  if (property === 'visibility') return /^(hidden|collapse)$/u.test(value);
  if (property === 'content-visibility') return value === 'hidden';
  if (property === 'pointer-events') return value === 'none';
  if (property === 'opacity') return Number(value.replace(/%$/u, '')) === 0;
  if (['font-size', 'line-height'].includes(property)) return /^0(?:\.0*)?(?:px|rem|em|%)?$/u.test(value);
  if (['color', '-webkit-text-fill-color'].includes(property)) return value === 'transparent';
  if (property.startsWith('overflow')) return /\b(hidden|clip)\b/u.test(value);
  if (['clip', 'clip-path'].includes(property)) return !['none', 'auto'].includes(value);
  if (/line-clamp$/u.test(property)) return !['none', 'unset', 'initial'].includes(value);
  if (property === 'text-overflow') return value === 'ellipsis';
  if (property === 'white-space') return /^(nowrap|pre)$/u.test(value);
  if (property === 'position') return /^(absolute|fixed)$/u.test(value);
  if (['height', 'block-size', 'max-height', 'max-block-size'].includes(property)) return !/^(auto|none|min-content|max-content|fit-content)$/u.test(value);
  if (property === 'transform') return /\bscale(?:x|y|3d)?\s*\(/u.test(value);
  if (property === 'filter') return value !== 'none';
  return false;
}
function checkContentVisibility(rules, document, essentials) {
  const protectedNodes = new Set();
  for (const essential of essentials) for (let node = essential; node && node.id !== 'top'; node = node.parentElement) protectedNodes.add(node);
  const originalTheme = document.documentElement.getAttribute('data-theme'); let checked = 0;
  try {
    for (const rule of rules) for (const declaration of rule.declarations) {
      if (!hazardous(declaration.property, declaration.value)) continue;
      for (const selector of rule.selectors) {
        if (/::(?:before|after)$/u.test(selector.trim())) continue;
        const matches = new Set();
        for (const theme of ['light', 'dark']) {
          document.documentElement.dataset.theme = theme;
          const probe = selector.replace(/:(?:hover|active|focus-visible|focus-within|focus|visited|link|target)(?![\w-])/gu, '');
          for (const node of document.querySelectorAll(probe)) matches.add(node);
        }
        assert.ok(matches.size, `Cannot establish the target of a hiding/clipping rule: ${selector}`);
        for (const node of matches) {
          const decorative = node.closest('[aria-hidden="true"]') || node.matches('img[alt=""]');
          assert.ok(!protectedNodes.has(node) && decorative, `Essential content may be hidden/clipped: ${selector} { ${declaration.property}: ${declaration.value} }`);
        }
        checked++;
      }
    }
  } finally {
    if (originalTheme === null) document.documentElement.removeAttribute('data-theme');
    else document.documentElement.dataset.theme = originalTheme;
  }
  return checked;
}

function checkFooter(document, previous, contact) {
  const footer = one(document, '#top > footer.site-footer'), old = one(previous, '#top > footer.site-footer');
  assert.deepEqual(attrs(footer), { class: 'site-footer reading', id: 'footer' }, 'Only the stable footer id is added to the wrapper');
  const stage = one(footer, ':scope > .footer-stage'); assert.equal(footer.children.length, 1);
  const atmosphere = one(stage, ':scope > .footer-atmosphere'), sheet = one(stage, ':scope > .footer-sheet'); assert.equal(stage.children.length, 2);
  assert.equal(atmosphere.getAttribute('aria-hidden'), 'true');
  assert.equal(text(one(atmosphere, ':scope > .footer-watermark')), 'LetsAimIt');
  assert.equal(atmosphere.children.length, 1);
  assert.equal(atmosphere.querySelectorAll('a,button,input,select,textarea,[tabindex],[contenteditable]').length, 0, 'Watermark is noninteractive');
  const brandRow = one(sheet, ':scope > .footer-brand-row'), columns = one(sheet, ':scope > .footer-columns'), legal = one(sheet, ':scope > .legal-row');
  assert.equal(sheet.children.length, 3); assert.equal(brandRow.children.length, 1); assert.equal(columns.children.length, 4); assert.equal(legal.children.length, 1);
  const classes = ['footer-nav', 'footer-company', 'social-row', 'footer-utility'];
  [...columns.children].forEach((node, i) => assert.ok(node.classList.contains(classes[i]) && node.classList.contains('footer-column'), `Column ${i + 1} preserves its assigned group`));
  const brand = one(brandRow, ':scope > a.footer-brand'), nav = columns.children[0], company = columns.children[1], social = columns.children[2], utility = columns.children[3];
  assert.equal(text(one(brand, ':scope > span')), 'LetsAimIt'); assert.equal(brand.children.length, 2);
  assert.equal(nav.localName, 'nav'); assert.equal(nav.getAttribute('aria-label'), 'Footer navigation'); assert.equal(nav.children.length, 2);
  assert.deepEqual([...nav.children].map(text), ['Home', 'Services']);
  const companyName = one(company, ':scope > p.footer-company-name'), location = one(company, ':scope > p.footer-location'), copyright = one(legal, ':scope > p.footer-copyright');
  assert.equal(company.children.length, 2); assert.equal(text(companyName), 'LetsAimIt Private Limited'); assert.equal(text(location), 'Bengaluru, India'); assert.equal(text(copyright), '© 2026 Dhiraj Mishra');
  assert.equal(social.children.length, 2); assert.equal(utility.children.length, 2);
  const destinations = new Map([['https://letsaimit.com/', 'LetsAimIt'], ['/', 'Home'], ['/services/', 'Services'], [contact.linkedin, 'LinkedIn'], [`mailto:${contact.email}`, 'Email'], ['#top', 'Back to top']]);
  assert.equal(destinations.size, 6);
  const anchors = [...footer.querySelectorAll('a[href]')], oldAnchors = [...old.querySelectorAll('a[href]')];
  assert.equal(anchors.length, 6); assert.equal(footer.querySelectorAll('a').length, 6);
  assert.deepEqual(anchors.map(a => a.getAttribute('href')).sort(), oldAnchors.map(a => a.getAttribute('href')).sort(), 'Exact original destination multiset');
  for (const anchor of anchors) {
    const href = anchor.getAttribute('href'), original = oldAnchors.find(a => a.getAttribute('href') === href);
    assert.equal(text(anchor), destinations.get(href), `Exact visible meaning for ${href}`);
    assert.deepEqual(metadata(anchor), metadata(original), `Original link ARIA, data, target and href attributes: ${href}`);
    assert.deepEqual([...anchor.querySelectorAll('img')].map(attrs), [...original.querySelectorAll('img')].map(attrs), `Authentic image attributes: ${href}`);
    assert.deepEqual([...anchor.querySelectorAll('svg')].map(canonical), [...original.querySelectorAll('svg')].map(canonical), `Original functional SVG: ${href}`);
  }
  assert.equal(footer.querySelectorAll('img').length, old.querySelectorAll('img').length);
  assert.equal(footer.querySelectorAll('svg').length, old.querySelectorAll('svg').length);
  const privacy = one(utility, 'button.privacy-button'), oldPrivacy = one(old, 'button.privacy-button');
  assert.deepEqual(canonical(privacy), canonical(oldPrivacy), 'Exact Privacy button hook and meaning');
  assert.equal(footer.querySelectorAll('button').length, 1);
  assert.deepEqual(canonical(one(document, '#privacy-dialog')), canonical(one(previous, '#privacy-dialog')), 'Privacy modal is unchanged');
  assert.equal(footer.querySelectorAll('script,style,iframe,form,input,select,textarea,video,audio,[style],[hidden],[inert]').length, 0, 'No hidden/injected footer content');
  for (const node of footer.querySelectorAll('*')) for (const attribute of node.attributes) assert.ok(!/^on/iu.test(attribute.name), 'No inline event handler');
  for (const node of footer.querySelectorAll('[aria-hidden="true"]')) assert.ok(node === atmosphere || atmosphere.contains(node) || node.closest('svg.icon'), 'Only the watermark and original functional icons are aria-hidden');
  const visible = footer.cloneNode(true); one(visible, '.footer-atmosphere').remove();
  const leaves = [], walker = document.createTreeWalker(visible, document.defaultView.NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) { const value = text(walker.currentNode); if (value) leaves.push(value); }
  assert.deepEqual(leaves.sort(), [...destinations.values(), 'Privacy', 'LetsAimIt Private Limited', 'Bengaluru, India', '© 2026 Dhiraj Mishra'].sort(), 'Exactly the approved visible text, once per meaning');
  const essentials = [...anchors, companyName, location, copyright, privacy];
  for (const element of essentials) for (let node = element; node && node !== footer.parentElement; node = node.parentElement) assert.notEqual(node.getAttribute('aria-hidden'), 'true', 'Essential content is not aria-hidden');
  return { footer, essentials, links: anchors.map(a => ({ href: a.getAttribute('href'), text: text(a), ariaLabel: a.getAttribute('aria-label') })) };
}

async function inventory(directory, prefix = '') {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    assert.ok(!entry.isSymbolicLink(), `Symlink is outside this fixed inventory: ${join(directory, entry.name)}`);
    if (entry.isDirectory()) files.push(...await inventory(join(directory, entry.name), `${prefix}${entry.name}/`));
    else { assert.ok(entry.isFile(), `Unexpected non-file: ${entry.name}`); files.push(`${prefix}${entry.name}`); }
  }
  return files.sort();
}

export async function verifyFooterScope({ root = process.cwd(), nativeRoot = null } = {}) {
  root = resolve(root); nativeRoot = nativeRoot ? resolve(nativeRoot) : null;
  const read = path => readFile(resolve(root, path)), load = path => import(pathToFileURL(resolve(root, path)).href);
  assert.equal(JSON.parse(await read('package.json')).name, 'dhiraj-portfolio-react', 'Run from the React project root');
  const { JSDOM } = createRequire(join(root, 'package.json'))('jsdom'), windows = [];
  const documentFrom = (bytes, route = '/') => { const dom = new JSDOM(bytes.toString(), { url: `https://portfolio.example${route}` }); windows.push(dom.window); return dom.window.document; };
  try {
    const pinned = {};
    for (const [file, expected] of Object.entries(PINNED)) { const bytes = await read(`${BASE}/${file}`); assert.equal(hash(bytes), expected, `Pinned v46 baseline: ${file}`); pinned[file] = bytes; }
    const baseline = JSON.parse(pinned['preservation-manifest.json']), production = JSON.parse(pinned['production-manifest.json']);
    assert.equal(baseline.siteVersion, 46); assert.equal(baseline.sourceCommit, COMMIT);
    assert.equal(production.baselineVersion, 46); assert.equal(production.baselineCommit, COMMIT); assert.equal(production.files.length, 61);
    const content = (await load(`${BASE}/content.js`)).default;
    assert.deepEqual((await load('src/data/contact-data.js')).contact, { email: content.contact.email, linkedin: content.contact.linkedin }, 'React footer contact destinations are unchanged');
    for (const path of ['reference/content.js', ...(nativeRoot ? [join(nativeRoot, 'content.js')] : [])]) assert.ok((await read(path)).equals(pinned['content.js']), `Canonical content unchanged: ${path}`);
    for (const path of ['reference/build.mjs', ...(nativeRoot ? [join(nativeRoot, 'build.mjs')] : [])]) assert.ok((await read(path)).equals(pinned['build.mjs']), `Native build source unchanged: ${path}`);
    const rendererPaths = ['src/gallery/page-chrome.js', 'reference/page-chrome.js', ...(nativeRoot ? [join(nativeRoot, 'page-chrome.js')] : [])];
    const rendererCopies = await Promise.all(rendererPaths.map(read)), renderer = rendererCopies[0];
    rendererCopies.forEach((bytes, i) => assert.ok(bytes.equals(renderer), `Exact shared renderer: ${rendererPaths[i]}`));
    const marker = Buffer.from('export function footerContents'), offset = pinned['page-chrome.js'].indexOf(marker); assert.ok(offset > 0);
    const headerPrefix = pinned['page-chrome.js'].subarray(0, offset);
    assert.ok(renderer.subarray(0, offset).equals(headerPrefix), 'Entire original helper/header prefix is byte-identical');
    assert.equal(renderer.indexOf(marker), offset, 'No insertion before footer renderer');
    const css = await read('public/pages.css'), cssBaseline = pinned['pages.css']; assert.equal(cssBaseline.length, 23980);
    assert.ok(css.length > cssBaseline.length && css.subarray(0, cssBaseline.length).equals(cssBaseline), 'All 23,980 v46 CSS bytes remain an unchanged prefix');
    const rules = inspectFooterStyles(css.subarray(cssBaseline.length).toString());
    const cssPaths = ['dist/pages.css', 'reference/current-published/pages.css', ...(nativeRoot ? [join(nativeRoot, 'dist/pages.css')] : [])];
    for (const path of cssPaths) assert.ok((await read(path)).equals(css), `Exact native/React footer CSS: ${path}`);
    const rendererModule = await load('src/gallery/page-chrome.js');
    const generated = one(documentFrom(`<div id="top">${rendererModule.siteFooter(content.contact)}</div>`), '#top > footer');
    const old = [documentFrom(pinned['index.html']), documentFrom(pinned['services-index.html'], '/services/')];
    const checkedTrees = [], documents = [];
    for (const tree of ['reference/current-published', 'dist']) {
      const docs = [documentFrom(await read(`${tree}/index.html`)), documentFrom(await read(`${tree}/services/index.html`), '/services/')];
      const cases = [];
      for (let i = 0; i < 2; i++) {
        const doc = docs[i], route = i ? '/services/' : '/', previous = old[i];
        assert.deepEqual(outsideFooter(doc), outsideFooter(previous), `${tree}${route}: complete body outside footer is unchanged`);
        const checked = checkFooter(doc, previous, content.contact);
        assert.deepEqual(canonical(checked.footer), canonical(generated), `${tree}${route}: identical shared footer renderer output`);
        const ids = [...doc.querySelectorAll('[id]')].map(node => node.id);
        assert.equal(ids.length, new Set(ids).size, `${tree}${route}: unique IDs`);
        assert.deepEqual(ids.filter(id => id !== 'footer').sort(), [...previous.querySelectorAll('[id]')].map(node => node.id).sort(), 'Only the footer ID is added');
        assert.deepEqual([...doc.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).sort(), [...previous.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).sort(), 'Every existing destination is retained');
        assert.deepEqual([...doc.querySelectorAll('link[rel="stylesheet"]')].map(a => a.getAttribute('href')), [...previous.querySelectorAll('link[rel="stylesheet"]')].map(a => a.getAttribute('href')), 'Stylesheet list is unchanged');
        assert.deepEqual([...doc.querySelectorAll('style')].map(canonical), [...previous.querySelectorAll('style')].map(canonical), 'No additional inline stylesheet');
        if (tree === 'reference/current-published') assert.deepEqual(canonical(doc.head), canonical(previous.head), 'Native head, metadata and runtime script list are unchanged');
        let anchors = 0;
        for (const link of doc.querySelectorAll('a[href]')) {
          const target = new URL(link.getAttribute('href'), `${baseline.publicUrl}${route}`);
          if (target.origin !== new URL(baseline.publicUrl).origin || !target.hash) continue;
          const destination = target.pathname === '/' ? docs[0] : target.pathname === '/services/' ? docs[1] : null;
          assert.ok(destination?.getElementById(decodeURIComponent(target.hash.slice(1))), `Local anchor resolves: ${link.getAttribute('href')}`); anchors++;
        }
        cases.push({ route, outsideFooterSha256: hash(JSON.stringify(outsideFooter(doc))), footerSha256: hash(JSON.stringify(canonical(checked.footer))), resolvedLocalAnchors: anchors, links: checked.links, decorativeVisibilityRulesChecked: checkContentVisibility(rules, doc, checked.essentials) });
      }
      checkedTrees.push({ tree, cases }); documents.push(docs);
    }
    for (let i = 0; i < 2; i++) assert.deepEqual(canonical(documents[0][i].body), canonical(documents[1][i].body), 'Complete native/React body parity on both routes');
    const paths = production.files.map(file => file.path).sort(); assert.equal(new Set(paths).size, 61);
    for (const path of paths) assert.ok(!path.startsWith('/') && !path.split('/').includes('..'), 'Safe pinned production path');
    const nativeTrees = ['reference/current-published', ...(nativeRoot ? [join(nativeRoot, 'dist')] : [])];
    const changed = new Set(['index.html', 'services/index.html', 'pages.css']);
    for (const tree of nativeTrees) {
      assert.deepEqual(await inventory(resolve(root, tree)), paths, `${tree}: exactly the 61 production files; no QA payloads`);
      for (const file of production.files) {
        const bytes = await read(join(tree, file.path));
        if (!changed.has(file.path)) { assert.equal(bytes.length, file.bytes, `${tree}: preserved size ${file.path}`); assert.equal(hash(bytes), file.sha256, `${tree}: preserved ${file.path}`); }
        if (nativeRoot) assert.ok(bytes.equals(await read(`reference/current-published/${file.path}`)), `${tree}: exact current snapshot ${file.path}`);
      }
    }
    const assets = baseline.assets.filter(asset => asset.path !== 'pages.css'); assert.equal(baseline.assets.length, 56); assert.equal(assets.length, 55);
    const assetTrees = ['public', 'dist', ...nativeTrees];
    for (const tree of assetTrees) for (const asset of assets) {
      const bytes = await read(join(tree, asset.path)); assert.equal(bytes.length, asset.bytes, `${tree}: asset size ${asset.path}`); assert.equal(hash(bytes), asset.sha256, `${tree}: asset bytes ${asset.path}`);
    }
    const currentManifest = JSON.parse(await read('reference/preservation-manifest.json'));
    assert.deepEqual(currentManifest.assets.map(a => a.path), baseline.assets.map(a => a.path), 'Same 56 shared asset paths');
    for (const asset of currentManifest.assets) { const bytes = await read(`public/${asset.path}`); assert.equal(asset.bytes, bytes.length); assert.equal(asset.sha256, hash(bytes), `Current asset hash: ${asset.path}`); }
    for (const key of ['audience', 'projectId', 'publicUrl', 'publishedUrl', 'routes']) assert.deepEqual(currentManifest[key], baseline[key], `Preserved identity/audience: ${key}`);
    return {
      status: 'passed', checkedAt: new Date().toISOString(), nodeVersion: process.version, baselineVersion: 46, baselineCommit: COMMIT, scope: '#top > footer only', nativeRoot,
      verificationBasis: nativeRoot ? 'Actual native checkout, bundled native snapshot and built React export' : 'Bundled native snapshot and built React export; no external native checkout is claimed',
      pinnedBaselineArtifacts: Object.entries(pinned).map(([path, bytes]) => ({ path: `${BASE}/${path}`, bytes: bytes.length, sha256: hash(bytes) })),
      completeBodiesOutsideFooterUnchanged: true, completeNativeReactBodyParity: true, existingIDsAndDestinationMultisetPreserved: true, privacyMarkupAndRuntimeUnchanged: true,
      exactVisibleFooterCopy: true, exactAuthenticAssetsAndAccessibleNames: true, noAdditionalDestinationOrClaim: true,
      headerPrefix: { bytes: headerPrefix.length, sha256: hash(headerPrefix) },
      rendererCopies: rendererPaths.map((path, i) => ({ path, bytes: rendererCopies[i].length, sha256: hash(rendererCopies[i]) })),
      css: { unchangedPrefixBytes: cssBaseline.length, unchangedPrefixSha256: hash(cssBaseline), appendedBytes: css.length - cssBaseline.length, appendedSha256: hash(css.subarray(cssBaseline.length)), totalSha256: hash(css), styleRules: rules.length, selectorCount: rules.reduce((n, rule) => n + rule.selectors.length, 0), everySelectorFooterRooted: true, onlyFooterCustomProperties: true, contexts: [...new Set(rules.flatMap(rule => rule.contexts))], exactCopies: ['public/pages.css', ...cssPaths] },
      productionFiles: 61, unchangedProductionFiles: 58, nativeTrees, unchangedSharedAssets: 55, assetTrees, currentAssetManifestEntries: 56, checkedTrees,
      comparison: 'DOM equality ignores comments and formatting-only whitespace. All source prefixes, authored CSS prefixes, image attributes, runtime scripts and preserved asset bytes are compared exactly.',
      limitations: ['Static DOM/source audit only; JSDOM does not execute scripts or load resources.', 'Responsive geometry, actual font rendering, focus, contrast and Privacy/Back to top behavior require the separate real-browser checks.', 'No publication, live deployment or physical-device verification is claimed.'],
    };
  } finally { for (const window of windows) window.close(); }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  let output = null;
  try {
    const args = process.argv.slice(2), options = {};
    while (args.length) {
      const flag = args.shift(); assert.ok(['--native-root', '--output'].includes(flag) && args.length, 'Usage: node verify-footer-scope.mjs [--native-root PATH] [--output PATH]');
      const value = args.shift(); assert.ok(!value.startsWith('--'), `Missing value for ${flag}`);
      if (flag === '--native-root') { assert.ok(!options.nativeRoot, 'Duplicate --native-root'); options.nativeRoot = value; }
      else { assert.ok(!output, 'Duplicate --output'); output = resolve(value); }
    }
    const report = await verifyFooterScope(options), json = `${JSON.stringify(report, null, 2)}\n`;
    if (output) await writeFile(output, json); process.stdout.write(json);
  } catch (error) {
    const report = { status: 'failed', checkedAt: new Date().toISOString(), baselineVersion: 46, baselineCommit: COMMIT, scope: '#top > footer only', failure: { name: error.name, message: error.message }, note: 'No passing audit, browser verification or publication is claimed.' };
    const json = `${JSON.stringify(report, null, 2)}\n`;
    if (output) { try { await writeFile(output, json); } catch (writeError) { report.outputError = writeError.message; } }
    process.stderr.write(`${JSON.stringify(report, null, 2)}\n`); process.exitCode = 1;
  }
}
