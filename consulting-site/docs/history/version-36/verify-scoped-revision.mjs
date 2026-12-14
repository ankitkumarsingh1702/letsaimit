import { JSDOM } from 'jsdom';
import postcss from 'postcss';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const baselineDir = 'docs/history/version-35';
const bm = JSON.parse(await readFile(baselineDir + '/preservation-manifest.json', 'utf8'));
const fontHref = '/assets/fonts/archivo-latin-variable.woff2';
function canonical(n) {
  if (n.nodeType === 8) return null;
  if (n.nodeType === 3) {
    const text = n.textContent.replace(/\s+/g, ' ');
    return text.trim() ? { text } : null;
  }
  return { tag: n.tagName,
    attrs: Object.fromEntries([...n.attributes || []].map(a => [a.name, a.value]).sort(([a], [b]) => a.localeCompare(b))),
    children: [...n.childNodes].map(canonical).filter(Boolean) };
}
const baseline = {
  home: new JSDOM(await readFile(baselineDir + '/index.html', 'utf8')),
  services: new JSDOM(await readFile(baselineDir + '/services/index.html', 'utf8')),
};
const report = { baselineVersion: 35, baselineCommit: bm.sourceCommit,
  scope: 'Only #hero-title font family, real font width/weight and optical sizing; a local font and Home-only preload. Full body markup retained.', trees: {} };
for (const tree of ['reference/current-published', 'dist']) {
  const doms = {
    home: new JSDOM(await readFile(tree + '/index.html', 'utf8')),
    services: new JSDOM(await readFile(tree + '/services/index.html', 'utf8')),
  };
  for (const page of ['home', 'services']) {
    const d = doms[page].window.document;
    assert.deepEqual(canonical(d.body), canonical(baseline[page].window.document.body), tree + '/' + page + ': full body, including hero, retained');
    assert.equal(d.querySelectorAll('h1').length, 1);
    const ids = [...d.querySelectorAll('[id]')].map(n => n.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const a of d.querySelectorAll('a[href]')) {
      const h = a.getAttribute('href');
      if (h.startsWith('#')) assert.ok(d.getElementById(h.slice(1)), h);
      if (h.startsWith('/#')) assert.ok(doms.home.window.document.getElementById(h.slice(2)), h);
      if (h.startsWith('/services/#')) assert.ok(doms.services.window.document.getElementById(h.split('#')[1]), h);
    }
    assert.equal(d.querySelectorAll(`link[rel="preload"][href="${fontHref}"]`).length, page === 'home' ? 1 : 0, 'Home-only headline font preload');
  }
  const services = doms.services.window.document;
  assert.equal(services.querySelectorAll('#services .service-scope h3').length, 9);
  assert.equal(services.querySelectorAll('#services .service-scope li').length, 27);
  assert.equal(services.querySelectorAll('#services details, #services summary').length, 0);
  assert.equal(doms.home.window.document.querySelectorAll('.editorial-title-band').length + services.querySelectorAll('.editorial-title-band').length, 8);
  report.trees[tree] = { fullBodyIncludingHeroUnchanged: true, portraitIntroductionActionsAndDestinationsExact: true,
    allEightOtherMainTitlesExact: true, homeOnlyHeadlineFontPreload: true, services: 9, serviceBullets: 27, serviceDisclosures: 0, anchorsValid: true };
  Object.values(doms).forEach(d => d.window.close());
}
assert.equal(await readFile('reference/current-published/services/index.html', 'utf8'), await readFile(baselineDir + '/services/index.html', 'utf8'), 'Native Services HTML byte-exact');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
let exact = 0;
for (const a of bm.assets) {
  if (a.path === 'hero-editorial.css') continue;
  assert.equal(hash(await readFile('public/' + a.path)), a.sha256, a.path);
  exact++;
}
// Preserve every declaration outside the explicit headline-font scope.
const typeProps = new Set(['font-family', 'font-stretch', 'font-synthesis', 'font-size', 'font-weight', 'line-height', 'letter-spacing']);
const roleVars = new Set(['--hero-display-size', '--hero-signoff-size']);
function protectedCss(css) {
  const root = postcss.parse(css);
  root.walkComments(n => n.remove());
  root.walkAtRules('font-face', n => {
    const family = n.nodes.find(d => d.type === 'decl' && d.prop === 'font-family')?.value;
    if (family === "'Archivo'") n.remove();
  });
  root.walkDecls(d => {
    const selector = d.parent.type === 'rule' ? d.parent.selector : '';
    if ((selector.includes('#hero-title') && typeProps.has(d.prop)) || (selector === '#main > .hero' && roleVars.has(d.prop))) d.remove();
  });
  function node(n) {
    if (n.type === 'decl') return { type: n.type, prop: n.prop, value: n.value, important: Boolean(n.important) };
    const children = (n.nodes || []).map(node).filter(Boolean);
    if (!children.length) return null;
    return { type: n.type, ...(n.selector ? { selector: n.selector } : {}), ...(n.name ? { name: n.name, params: n.params } : {}), children };
  }
  return node(root);
}
const css = await readFile('public/hero-editorial.css', 'utf8');
const oldCss = await readFile(baselineDir + '/hero-editorial.css', 'utf8');
assert.deepEqual(protectedCss(css), protectedCss(oldCss), 'All non-font and non-headline CSS declarations retained');
const tail = '#main .hero .hero-description';
assert.ok(css.includes(tail) && oldCss.includes(tail));
assert.equal(css.slice(css.indexOf(tail)), oldCss.slice(oldCss.indexOf(tail)), 'Introduction, CTA, photo and fallback CSS byte-exact');
report.nativeServicesHtmlByteExact = true;
report.originalUnchangedAssetsAndStyles = exact;
report.protectedNonHeadlineCssExact = true;
report.changedStyles = ['hero-editorial.css'];
report.newAssets = ['assets/fonts/archivo-latin-variable.woff2', 'assets/fonts/archivo-OFL.txt'];
report.typeSchema = { headlineFont: 'Locally bundled Archivo variable; original reference family unconfirmed',
  setup: '24–40px; weight700; width100; 18cqw ceiling', focal: '134.4–224px; weight900; width62; 54cqw ceiling',
  closing: '43.2–72px; weight700; width110; 18cqw ceiling', remainingSite: 'Existing Plus Jakarta Sans; unchanged' };
Object.values(baseline).forEach(d => d.window.close());
await writeFile('docs/scoped-revision-check.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
