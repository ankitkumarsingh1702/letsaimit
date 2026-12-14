/**
 * Contributor 20: v45 -> engagement-board scope audit.
 * Copy to scripts/verify-scoped-revision.mjs; run from the built React root:
 *   node scripts/verify-scoped-revision.mjs --native-root /path/to/.sites-checkout
 * Without the option, the export is checked against its bundled native reference.
 * --native-root additionally verifies the actual managed checkout.
 * This is a static audit. Browser geometry, contrast and behavior remain separate QA.
 * No network, browser, build, publication or dependency installation is performed.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';

const BASE = 'docs/history/version-45';
const COMMIT = 'c8c3541cbfd7c34d0a02191a9d5cf0a1799c0b75';
const ROOT = resolve(process.cwd());
const args = process.argv.slice(2);
assert.ok(args.length === 0 || (args.length === 2 && args[0] === '--native-root'), 'Usage: node scripts/verify-scoped-revision.mjs [--native-root PATH]');
const NATIVE = args[1] ? resolve(args[1]) : null;
const PINNED = {
  'preservation-manifest.json': 'dbbc10c2d84c8904f94840672afde3453f5305573577e935f6e6fad9a3208afa',
  'index.html': '523bdf161c847ac581ede491a4182333f54975889ec3613c5a48bb28eb537c39',
  'services-index.html': '904ec0a479b9b14b93a2b99e8dbe1fad933cf98ffc94c3b64978abb61f96dbd0',
  'pages.css': '6b266e20965d06bc59a63eb2cdae83e982ebae9d7efd198118713024fd573915',
  'engagements.js': 'cc143aa61c3a9d861a0073ff8b795ccaa4ae21472e8360a6ac55b4e507d004d7',
  'content.js': '1847f9267e25f941a60759468169b81cea860968c72a2cf06b41a39347039fa9',
};
const TONES = ['plum', 'coral', 'violet', 'honey'];
const hash = value => createHash('sha256').update(value).digest('hex');
const read = path => readFile(resolve(ROOT, path));
const load = path => import(pathToFileURL(resolve(ROOT, path)).href);
const text = node => node.textContent.replace(/\s+/g, ' ').trim();
const attributes = node => Object.fromEntries([...node.attributes].map(a => [a.name, a.value]).sort(([a], [b]) => a.localeCompare(b)));
const links = document => [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
const windows = [];
const observations = { baselineArtifacts: [], completedStages: [] };
let projectValidated = false;

function documentFrom(bytes, route = '/') {
  const dom = new JSDOM(bytes.toString(), { url: `https://portfolio.example${route}` });
  windows.push(dom.window);
  return dom.window.document; // Scripts/resources are deliberately not executed or loaded.
}
function canonical(node) {
  if (!node || node.nodeType === 8) return null;
  if (node.nodeType === 3) {
    const value = node.textContent.replace(/\s+/g, ' ');
    return value.trim() ? { text: value } : null;
  }
  return { tag: node.tagName, attrs: attributes(node), children: [...node.childNodes].map(canonical).filter(Boolean) };
}
function one(parent, selector, label = selector) {
  const found = parent.querySelectorAll(selector);
  assert.equal(found.length, 1, `${label}: exactly one element`);
  return found[0];
}
function outsideEngage(document) {
  const body = document.body.cloneNode(true);
  one(body, '#engage').remove();
  return canonical(body);
}

// A small fail-closed CSS scanner, rather than a regex that skips nested rules.
// Strings, comments, functions and attribute selectors cannot disguise delimiters.
function uncomment(source) {
  let out = '', quote = '';
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (quote) {
      out += c;
      if (c === '\\') { assert.ok(i + 1 < source.length, 'Unterminated CSS escape'); out += source[++i]; }
      else if (c === quote) quote = '';
    } else if (c === '"' || c === "'") { quote = c; out += c; }
    else if (c === '/' && source[i + 1] === '*') {
      const end = source.indexOf('*/', i + 2);
      assert.notEqual(end, -1, 'Unterminated CSS comment');
      out += source.slice(i, end + 2).replace(/[^\n]/g, ' '); i = end + 1;
    } else out += c;
  }
  assert.equal(quote, '', 'Unterminated CSS string');
  return out;
}
function delimiter(source, start, stops) {
  let quote = '', round = 0, square = 0;
  for (let i = start; i < source.length; i++) {
    const c = source[i];
    if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (c === '\\') { i++; continue; }
    if (!round && !square && stops.includes(c)) return i;
    if (c === '(') round++;
    if (c === ')') round--;
    if (c === '[') square++;
    if (c === ']') square--;
    assert.ok(round >= 0 && square >= 0, 'Unbalanced CSS grouping');
  }
  assert.ok(!quote && !round && !square, 'Unterminated CSS grouping');
  return source.length;
}
function splitTop(source, character) {
  const parts = [];
  for (let start = 0; start <= source.length;) {
    const end = delimiter(source, start, character);
    parts.push(source.slice(start, end).trim());
    if (end === source.length) break;
    start = end + 1;
  }
  return parts;
}
function closingBrace(source, open) {
  let level = 1, cursor = open + 1;
  while (cursor < source.length) {
    const at = delimiter(source, cursor, '{}');
    assert.ok(at < source.length, 'Unterminated CSS rule');
    level += source[at] === '{' ? 1 : -1;
    if (!level) return at;
    cursor = at + 1;
  }
  assert.fail('Unterminated CSS rule');
}
function parseCss(source, context = []) {
  const rules = [];
  for (let cursor = 0; cursor < source.length;) {
    while (/\s/.test(source[cursor] || '') && cursor < source.length) cursor++;
    if (cursor === source.length) break;
    const open = delimiter(source, cursor, '{};');
    assert.equal(source[open], '{', `Expected a CSS rule near ${source.slice(cursor, cursor + 90)}`);
    const prelude = source.slice(cursor, open).trim(), close = closingBrace(source, open);
    const body = source.slice(open + 1, close);
    if (prelude.startsWith('@')) {
      const name = /^@([a-z-]+)\b/i.exec(prelude)?.[1]?.toLowerCase();
      assert.ok(['media', 'container', 'supports'].includes(name), `Unapproved/global at-rule: ${prelude}`);
      assert.ok(prelude.slice(name.length + 1).trim(), `Missing condition: ${prelude}`);
      rules.push(...parseCss(body, [...context, prelude]));
    } else {
      assert.ok(prelude, 'Empty CSS selector');
      assert.equal(delimiter(body, 0, '{}'), body.length, 'Nested style/declaration blocks are not allowed; repeat the explicit #engage root');
      const declarations = splitTop(body, ';').filter(Boolean).map(part => {
        const colon = delimiter(part, 0, ':');
        const property = part.slice(0, colon).trim(), value = part.slice(colon + 1).trim();
        assert.ok(colon < part.length && /^(?:--[\w-]+|[a-z-][\w-]*)$/i.test(property) && value, `Invalid CSS declaration: ${part}`);
        return { property: property.toLowerCase(), value };
      });
      rules.push({ selectors: splitTop(prelude, ','), declarations, context });
    }
    cursor = close + 1;
  }
  return rules;
}
function selectorParts(selector) {
  assert.ok(selector && !/[\\&{};]/.test(selector), `Unsupported selector syntax: ${selector}`);
  const parts = []; let start = 0, pending = null;
  while (start < selector.length) {
    const end = delimiter(selector, start, ' \t\r\n>+~|');
    const compound = selector.slice(start, end).trim();
    if (compound) { parts.push({ compound, combinator: parts.length ? (pending || ' ') : null }); pending = null; }
    if (end === selector.length) break;
    const c = selector[end];
    if (/\s/.test(c)) { if (parts.length && !pending) pending = ' '; }
    else { assert.ok(parts.length && (pending === null || pending === ' '), `Invalid combinator: ${selector}`); pending = c; }
    start = end + 1;
  }
  assert.ok(parts.length && (!pending || pending === ' '), `Incomplete selector: ${selector}`);
  return parts;
}
function directAtoms(compound) {
  // Ignore IDs/classes inside :is(), :not(), :has() and attribute values.
  let simple = '', servicePage = false;
  for (let i = 0; i < compound.length; i++) {
    if (compound[i] === '[' || compound[i] === '(') {
      const opening = compound[i], ending = opening === '[' ? ']' : ')';
      let depth = 1, quote = '', j = i + 1;
      for (; j < compound.length && depth; j++) {
        const c = compound[j];
        if (quote) { if (c === quote) quote = ''; }
        else if (c === '"' || c === "'") quote = c;
        else if (c === opening) depth++;
        else if (c === ending) depth--;
      }
      assert.equal(depth, 0, `Unbalanced selector: ${compound}`);
      if (opening === '[' && /^\[\s*data-page\s*=\s*(?:"services"|'services'|services)\s*\]$/.test(compound.slice(i, j))) servicePage = true;
      i = j - 1;
    } else simple += compound[i];
  }
  return { simple, servicePage };
}
function assertScoped(selector) {
  const parts = selectorParts(selector), atoms = parts.map(part => directAtoms(part.compound));
  const scope = atoms.findIndex(atom => /#engage(?![\w-])/.test(atom.simple) && /\.engagement-section(?![\w-])/.test(atom.simple));
  assert.ok(scope > 0, `Selector lacks the mandatory #engage.engagement-section root: ${selector}`);
  assert.ok(/#main(?![\w-])/.test(atoms[scope - 1].simple) && parts[scope].combinator === '>', `Selector must retain #main > #engage: ${selector}`);
  assert.ok(atoms.slice(0, scope).some(atom => atom.servicePage), `Selector lacks the Services page gate: ${selector}`);
  let descendant = false;
  for (const part of parts.slice(scope + 1)) {
    if (part.combinator === ' ' || part.combinator === '>') descendant = true;
    else assert.ok(descendant && ['+', '~'].includes(part.combinator), `Selector escapes #engage through a sibling combinator: ${selector}`);
  }
}
function hazardous(property, raw) {
  const value = raw.replace(/\s*!important\s*$/i, '').trim().toLowerCase();
  if (property === 'display') return value === 'none';
  if (property === 'visibility') return /^(hidden|collapse)$/.test(value);
  if (property === 'content-visibility') return value === 'hidden';
  if (property === 'opacity') return Number(value) === 0;
  if (['font-size', 'line-height'].includes(property)) return /^0(?:\.0*)?(?:px|rem|em|%)?$/.test(value);
  if (['color', '-webkit-text-fill-color'].includes(property)) return value === 'transparent';
  if (property.startsWith('overflow')) return /\b(hidden|clip)\b/.test(value);
  if (['clip', 'clip-path'].includes(property)) return !['none', 'auto'].includes(value);
  if (/line-clamp$/.test(property)) return !['none', 'unset', 'initial'].includes(value);
  if (property === 'text-overflow') return value === 'ellipsis';
  if (property === 'white-space') return /\b(nowrap|pre)\b/.test(value);
  if (property === 'position') return /^(absolute|fixed)$/.test(value);
  if (['height', 'block-size', 'max-height', 'max-block-size'].includes(property)) return !/^(auto|none|min-content|max-content|fit-content)$/.test(value);
  if (property === 'transform') return /\bscale(?:x|y|3d)?\s*\(/.test(value);
  if (property === 'filter') return /opacity\(\s*0(?:%|\s*\))/.test(value);
  return false;
}
function auditCssVisibility(rules, document, essentials) {
  const protectedNodes = new Set();
  for (const essential of essentials) for (let node = essential; node && node.id !== 'main'; node = node.parentElement) protectedNodes.add(node);
  const initialTheme = document.documentElement.getAttribute('data-theme');
  let checked = 0;
  try {
    for (const rule of rules) for (const declaration of rule.declarations) {
      if (declaration.property === 'content') assert.ok(/^(?:''|""|none|normal)(?:\s*!important)?$/i.test(declaration.value), 'CSS must not add invented visible text');
      if (!hazardous(declaration.property, declaration.value)) continue;
      for (const selector of rule.selectors) {
        if (/::(?:before|after)$/.test(selector.trim())) continue; // Empty decorative pseudo-elements may be clipped/removed.
        const matched = new Set();
        for (const theme of ['light', 'dark']) {
          document.documentElement.setAttribute('data-theme', theme);
          // Check conditional focus/hover rules conservatively, without claiming a rendered state.
          const probe = selector.replace(/:(?:hover|active|focus-visible|focus-within|focus|visited|link|target)(?![\w-])/g, '');
          let nodes;
          try { nodes = document.querySelectorAll(probe); } catch { assert.fail(`Cannot prove visibility for selector: ${selector}`); }
          for (const node of nodes) matched.add(node);
        }
        assert.ok(matched.size, `Cannot prove a hiding/clipping rule is decorative: ${selector}`);
        for (const node of matched) {
          assert.ok(!protectedNodes.has(node) && node.closest('[aria-hidden="true"]'), `Essential content may be hidden/clipped by ${selector} { ${declaration.property}: ${declaration.value} }`);
        }
        checked++;
      }
    }
  } finally {
    if (initialTheme === null) document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', initialTheme);
  }
  return checked;
}

function checkEngagement(document, old, content, label) {
  const section = one(document, '#engage'), baselineSection = one(old, '#engage');
  assert.deepEqual(attributes(section), attributes(baselineSection), `${label}: section wrapper attributes preserved`);
  const heading = one(section, ':scope > .section-heading > h2');
  assert.equal(heading.outerHTML, one(baselineSection, 'h2').outerHTML, `${label}: exact h2 outerHTML`);
  assert.equal(section.querySelectorAll('h2').length, 1);
  const intro = one(section, '.engagement-brief > .engagement-intro');
  const cta = one(section, '.engagement-brief > .engagement-contact > a.engagement-cta');
  const overview = one(section, '.engagement-workspace > .engagement-toolbar > .engagement-overview');
  assert.equal(text(intro), content.sections.engagements.intro, `${label}: full exact scope/length/fees introduction`);
  assert.equal(cta.outerHTML, one(baselineSection, '.engagement-cta').outerHTML, `${label}: exact CTA outerHTML`);
  assert.equal(cta.getAttribute('href'), '/#contact');
  assert.equal(text(overview), content.sections.engagements.headline, `${label}: canonical added overview`);
  assert.equal(content.sections.engagements.headline, 'Four ways to engage.');
  const board = one(section, ':scope > .engagement-board'), brief = one(board, ':scope > .engagement-brief');
  const workspace = one(board, ':scope > .engagement-workspace');
  assert.deepEqual([...section.children], [heading.parentElement, board], `${label}: heading and one board only`);
  assert.deepEqual([...board.children], [brief, workspace], `${label}: brief precedes workspace`);
  const swatches = one(workspace, '.engagement-toolbar > .engagement-swatches');
  assert.equal(swatches.getAttribute('aria-hidden'), 'true');
  assert.deepEqual([...swatches.children].map(node => [node.tagName, node.getAttribute('data-engagement-tone'), text(node)]), TONES.map(tone => ['SPAN', tone, '']));
  assert.equal(swatches.querySelector('[tabindex], [role], a, button'), null, 'Swatches remain noninteractive decoration');
  const options = [...section.querySelectorAll('.engagement-options > article.engagement-option')];
  assert.equal(options.length, 4, `${label}: exactly four alternatives`);
  assert.equal(section.querySelectorAll('article').length, 4);
  const essentials = [heading, intro, cta, overview];
  options.forEach((option, index) => {
    const title = one(option, ':scope > h3'), paragraph = one(option, ':scope > .engagement-ribbon > p');
    assert.equal(option.getAttribute('data-engagement-tone'), TONES[index]);
    assert.equal(title.id, `engagement-option-${index + 1}-title`);
    assert.equal(option.getAttribute('aria-labelledby'), title.id);
    assert.equal(text(title), content.engagements[index].title, `${label}: exact title ${index + 1}`);
    assert.equal(text(paragraph), content.engagements[index].description, `${label}: complete exact description ${index + 1}`);
    assert.equal(option.querySelectorAll('p').length, 1, 'A description stays in one complete paragraph');
    assert.equal(paragraph.childElementCount, 0, 'The complete description is not split into decorative fragments');
    essentials.push(title, paragraph);
  });
  assert.equal(section.querySelector('details, summary, [hidden], [inert], [style], script, style, template, dialog, button, input, select, textarea, progress, meter, [role="button"], [role="progressbar"], img, svg, canvas, iframe'), null, `${label}: no hidden content, extra controls or imagery`);
  for (const node of essentials) {
    assert.equal(node.closest('[aria-hidden="true"], [hidden], [inert], details, template, dialog'), null, `${label}: essential text available in initial HTML`);
    for (const child of node.querySelectorAll('*')) assert.equal(child.closest('[aria-hidden="true"], [hidden], [inert]'), null);
  }
  const remainder = section.cloneNode(true);
  for (const selector of ['h2', '.engagement-intro', '.engagement-cta', '.engagement-overview', '.engagement-option h3', '.engagement-ribbon > p']) for (const node of remainder.querySelectorAll(selector)) node.remove();
  assert.equal(text(remainder), '', `${label}: no additional visible or hidden copy beyond the canonical overview`);
  return { section, essentials };
}

async function main() {
  const pkg = JSON.parse((await read('package.json')).toString());
  assert.equal(pkg.name, 'dhiraj-portfolio-react', 'Run this verifier from the React project root');
  projectValidated = true;
  for (const [file, expected] of Object.entries(PINNED)) {
    const bytes = await read(`${BASE}/${file}`);
    assert.equal(hash(bytes), expected, `Immutable v45 baseline changed: ${file}`);
    observations.baselineArtifacts.push({ path: `${BASE}/${file}`, bytes: bytes.length, sha256: hash(bytes) });
  }
  const baseline = JSON.parse((await read(`${BASE}/preservation-manifest.json`)).toString());
  assert.equal(baseline.siteVersion, 45);
  assert.equal(baseline.sourceCommit, COMMIT);
  const baselineContent = (await load(`${BASE}/content.js`)).default;
  const engagementData = (await load('src/data/engagements-data.js')).default;
  const currentContent = (await load('reference/content.js')).default;
  assert.deepEqual(engagementData, baselineContent.engagements, 'Canonical React engagement data is unchanged');
  assert.deepEqual(currentContent, baselineContent, 'All canonical native reference data is unchanged');
  if (NATIVE) assert.deepEqual((await load(join(NATIVE, 'content.js'))).default, baselineContent, 'All canonical native source data is unchanged');
  const { results, personio } = await load('src/data/results-data.js');
  assert.deepEqual(results, baselineContent.results, 'Earlier canonical Results assertion remains represented');
  assert.deepEqual(personio, baselineContent.personio, 'Earlier canonical Personio assertion remains represented');
  observations.completedStages.push('Pinned v45 provenance and canonical data');

  const oldHome = documentFrom(await read(`${BASE}/index.html`));
  const oldServices = documentFrom(await read(`${BASE}/services-index.html`), '/services/');
  assert.equal(text(one(oldServices, '#engage > .section-heading > p')), baselineContent.sections.engagements.intro);
  const baselineOptions = [...oldServices.querySelectorAll('#engage .engagement-option')];
  assert.deepEqual(baselineOptions.map(node => ({ title: text(one(node, 'h3')), description: text(one(node, 'p')) })), baselineContent.engagements);
  const cssBaseline = await read(`${BASE}/pages.css`), css = await read('public/pages.css');
  assert.ok(css.length > cssBaseline.length, 'The new engagement rules must be appended to pages.css');
  assert.ok(css.subarray(0, cssBaseline.length).equals(cssBaseline), 'All v45 pages.css bytes remain an unchanged prefix');
  const suffix = css.subarray(cssBaseline.length).toString('utf8'), rules = parseCss(uncomment(suffix));
  assert.ok(rules.length, 'Appended CSS has style rules');
  for (const rule of rules) for (const selector of rule.selectors) assertScoped(selector);
  const cssCopies = [];
  for (const path of ['dist/pages.css', 'reference/current-published/pages.css', ...(NATIVE ? [join(NATIVE, 'dist/pages.css')] : [])]) {
    const bytes = await read(path);
    assert.ok(bytes.equals(css), `Exact native/React pages.css parity: ${path}`);
    cssCopies.push({ path, bytes: bytes.length, sha256: hash(bytes) });
  }

  const sourceFiles = ['src/gallery/engagements.js', 'reference/engagements.js', ...(NATIVE ? [join(NATIVE, 'engagements.js')] : [])];
  const rendererBytes = await Promise.all(sourceFiles.map(read));
  rendererBytes.slice(1).forEach((bytes, i) => assert.ok(bytes.equals(rendererBytes[0]), `Exact shared native renderer: ${sourceFiles[i + 1]}`));
  for (const name of ['section-headings.js']) {
    const shared = await read(`src/gallery/${name}`);
    assert.ok(shared.equals(await read(`reference/${name}`)), 'Bundled native heading renderer parity');
    if (NATIVE) assert.ok(shared.equals(await read(join(NATIVE, name))), 'Actual native heading renderer parity');
  }
  const renderer = await load('src/gallery/engagements.js');
  const renderedSection = one(documentFrom(renderer.engagementsSection(engagementData)), '#engage');
  const checkedTrees = [], documents = [];
  for (const tree of ['reference/current-published', 'dist']) {
    const home = documentFrom(await read(`${tree}/index.html`));
    const services = documentFrom(await read(`${tree}/services/index.html`), '/services/');
    assert.deepEqual(canonical(home.body), canonical(oldHome.body), `${tree}: every Home body element is exact v45`);
    assert.deepEqual(outsideEngage(services), outsideEngage(oldServices), `${tree}: every Services body element outside #engage is exact v45`);
    for (const selector of ['#services', '#proof', '.site-header', '.site-footer']) assert.deepEqual(canonical(one(services, selector)), canonical(one(oldServices, selector)), `${tree}: preserved ${selector}`);
    assert.deepEqual([...services.querySelectorAll('main > section')].map(node => node.id), ['services', 'proof', 'engage']);
    assert.equal(services.querySelectorAll('#services .service-paragraph').length, 9);
    assert.equal(services.querySelectorAll('#services svg').length, 0);
    const checked = checkEngagement(services, oldServices, baselineContent, tree);
    assert.deepEqual(canonical(checked.section), canonical(renderedSection), `${tree}: generated section uses the identical shared renderer output`);
    let localAnchorCount = 0;
    for (const [document, previous, route] of [[home, oldHome, '/'], [services, oldServices, '/services/']]) {
      const ids = [...document.querySelectorAll('[id]')].map(node => node.id);
      assert.equal(new Set(ids).size, ids.length, `${tree}${route}: unique IDs`);
      for (const node of previous.querySelectorAll('[id]')) assert.ok(document.getElementById(node.id), `${tree}${route}: preserved #${node.id}`);
      assert.deepEqual(links(document), links(previous), `${tree}${route}: every existing link and link order preserved`);
      assert.deepEqual([...document.querySelectorAll('link[rel="stylesheet"]')].map(node => node.getAttribute('href')), [...previous.querySelectorAll('link[rel="stylesheet"]')].map(node => node.getAttribute('href')), `${tree}${route}: stylesheet list is unchanged`);
      assert.deepEqual([...document.querySelectorAll('style')].map(canonical), [...previous.querySelectorAll('style')].map(canonical), `${tree}${route}: no unreviewed inline stylesheet`);
      for (const href of links(document)) {
        const target = new URL(href, `${baseline.publicUrl}${route}`);
        if (target.origin !== new URL(baseline.publicUrl).origin || !target.hash) continue;
        const destination = /^\/(?:index\.html)?$/.test(target.pathname) ? home : /^\/services(?:\/|\/index\.html)?$/.test(target.pathname) ? services : null;
        assert.ok(destination, `${tree}${route}: unknown local anchor route ${href}`);
        assert.ok(destination.getElementById(decodeURIComponent(target.hash.slice(1))), `${tree}${route}: resolved ${href}`);
        localAnchorCount++;
      }
    }
    const visibilityRules = auditCssVisibility(rules, services, checked.essentials);
    checkedTrees.push({ tree, routes: ['/', '/services/'], homeBodySha256: hash(JSON.stringify(canonical(home.body))), servicesOutsideEngageSha256: hash(JSON.stringify(outsideEngage(services))), sectionSha256: hash(JSON.stringify(canonical(checked.section))), engagementOptions: 4, essentialTextElements: checked.essentials.length, resolvedLocalAnchors: localAnchorCount, decorativeVisibilityRulesChecked: visibilityRules });
    documents.push({ home, services });
  }
  for (const key of ['home', 'services']) assert.deepEqual(canonical(documents[0][key].body), canonical(documents[1][key].body), `Complete native/React ${key} body parity`);
  if (NATIVE) for (const file of ['index.html', 'services/index.html']) assert.ok((await read(`reference/current-published/${file}`)).equals(await read(join(NATIVE, 'dist', file))), `Reference snapshot is the exact built native document: ${file}`);
  observations.completedStages.push('Every route, outside-scope DOM, exact engagement copy, anchors, renderer and CSS scope');

  const assets = baseline.assets.filter(asset => asset.path !== 'pages.css');
  assert.equal(baseline.assets.length, 56);
  assert.equal(assets.length, 55, 'Exactly 55 unaffected assets');
  assert.equal(new Set(assets.map(asset => asset.path)).size, assets.length);
  const assetTrees = ['public', 'dist', 'reference/current-published', ...(NATIVE ? [join(NATIVE, 'dist')] : [])];
  for (const tree of assetTrees) for (const asset of assets) {
    assert.ok(!asset.path.startsWith('/') && !asset.path.split('/').includes('..'), 'Safe manifest asset path');
    const bytes = await read(join(tree, asset.path));
    assert.equal(bytes.length, asset.bytes, `${tree}: unchanged length for ${asset.path}`);
    assert.equal(hash(bytes), asset.sha256, `${tree}: unchanged ${asset.path}`);
  }
  observations.completedStages.push('55 unaffected assets in each native/React/reference tree');
  return {
    status: 'passed', checkedAt: new Date().toISOString(), nodeVersion: process.version,
    baselineVersion: 45, baselineCommit: COMMIT, scope: '#engage only', nativeRoot: NATIVE,
    verificationBasis: NATIVE ? 'Actual native checkout and bundled native reference versus React' : 'Bundled native reference versus React; no external checkout is required or claimed',
    ...observations, checkedTrees,
    homeBodyUnchanged: true, everyServicesElementOutsideEngageUnchanged: true,
    preservedEarlierScope: 'The complete v45 #services and #proof subtrees, header, footer and all other outside-engage elements are equal, preserving the previous Results/Personio assertions.',
    exactHeadingOuterHTML: one(oldServices, '#engage h2').outerHTML,
    exactCTAOuterHTML: one(oldServices, '#engage .engagement-cta').outerHTML,
    exactIntroduction: baselineContent.sections.engagements.intro,
    exactEngagements: baselineContent.engagements, onlyAdditionalCopy: baselineContent.sections.engagements.headline,
    canonicalDataUnchanged: true, existingIDsAndLinksPreserved: true, localAnchorsResolved: true,
    noHiddenEssentialMarkup: true, noAppendedCSSHidingEssentialContentDetected: true,
    css: { unchangedPrefixBytes: cssBaseline.length, unchangedPrefixSha256: hash(cssBaseline), appendedBytes: css.length - cssBaseline.length, appendedSha256: hash(css.subarray(cssBaseline.length)), totalSha256: hash(css), styleRules: rules.length, selectorCount: rules.reduce((sum, rule) => sum + rule.selectors.length, 0), allSelectorsStrictlyEngageRooted: true, groupingContexts: [...new Set(rules.flatMap(rule => rule.context))], copies: cssCopies, auditedSelectors: rules.map(rule => ({ selectors: rule.selectors, context: rule.context })) },
    unaffectedAssetsAndStyles: assets.length, unchangedAssetTrees: assetTrees,
    unchangedAssets: assets.map(({ path, bytes, sha256 }) => ({ path, bytes, sha256 })),
    exactNativeRendererAndCSS: true, rendererCopies: sourceFiles.map((path, index) => ({ path, bytes: rendererBytes[index].length, sha256: hash(rendererBytes[index]) })),
    comparison: 'DOM equality ignores comments and formatting-only whitespace; text is otherwise unchanged. Heading/CTA outerHTML and source/CSS/assets are compared exactly.',
    limitations: ['Static source/DOM audit only; no scripts or external resources were executed by JSDOM.', 'Responsive geometry, computed visibility, contrast, keyboard behavior and screenshots require the separate browser harness.', 'This report makes no claim about publication, live deployment or physical-device testing.'],
  };
}

try {
  const report = await main();
  await writeFile(resolve(ROOT, 'docs/scoped-revision-check.json'), `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report, null, 2));
} catch (error) {
  const report = { status: 'failed', checkedAt: new Date().toISOString(), baselineVersion: 45, baselineCommit: COMMIT, scope: '#engage only', ...observations, failure: { name: error.name, message: error.message }, note: 'No passing verification or publication is claimed.' };
  if (projectValidated) await writeFile(resolve(ROOT, 'docs/scoped-revision-check.json'), `${JSON.stringify(report, null, 2)}\n`);
  console.error(JSON.stringify(report, null, 2));
  process.exitCode = 1;
} finally {
  for (const window of windows) window.close();
}
