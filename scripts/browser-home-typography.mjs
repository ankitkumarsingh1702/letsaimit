import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';

// Real App, Header, Home, Footer, dialogs and production CSS. Only the provider
// boundary is disabled. This never opens the connected user's Chrome profile.
const root = fileURLToPath(new URL('../', import.meta.url));
const artifacts = process.env.BROWSER_ARTIFACT_DIR;
const baseline = process.env.HOME_TYPOGRAPHY_BASELINE === '1';
if (artifacts) await mkdir(artifacts, { recursive: true });
const cacheDir = await mkdtemp(join(tmpdir(), 'letsaimit-home-type-'));
const sourceSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
const dirtyFiles = execFileSync('git', ['diff', '--name-only'], { cwd: root, encoding: 'utf8' }).trim().split('\n').filter(Boolean);
const sourceDigests = {};
for (const name of ['src/main.jsx', 'src/components/Header.jsx', 'src/components/SocialDock.jsx', 'src/styles/type-scale.css', 'src/styles/home-typography.css', 'src/styles/blog-typography.css', 'src/styles/registration-typography.css', 'scripts/browser-home-typography.mjs']) {
  try { sourceDigests[name] = createHash('sha256').update(await readFile(join(root, name))).digest('hex'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
}
const server = await createServer({ root, cacheDir, configFile: false, appType: 'custom',
  plugins: [{ name: 'home-typography-readonly', enforce: 'pre',
    resolveId(id) {
      if (id.endsWith('/lib/supabase.js') || id === './supabase.js') return '\0home-null-provider';
      if (id.endsWith('/lib/analytics.js')) return '\0home-no-analytics';
    },
    async load(id) {
      if (id === '\0home-null-provider') return 'export const getSupabaseClient=()=>null;';
      if (id === '\0home-no-analytics') return 'export const analyticsConfigured=false; export const installClickAnalytics=()=>()=>{}; export const startAnalytics=()=>{}; export const declineAnalytics=()=>{}; export const trackPageView=()=>{};';
      if (baseline && id === join(root, 'src/main.jsx')) return (await readFile(id, 'utf8')).replace(/^import\s+["']\.\/styles\/(?:type-scale|home-typography|blog-typography|registration-typography)\.css["'];?\s*$/gm, '');
    },
    configureServer(vite) { vite.middlewares.use(async (req, res, next) => {
      if (new URL(req.url, 'http://fixture.invalid').pathname !== '/') return next();
      res.setHeader('Content-Type', 'text/html');
      res.end(await vite.transformIndexHtml(req.url, '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Home typography regression</title></head><body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body></html>'));
    }); },
  }, react()], server: { host: '127.0.0.1', port: 0, hmr: false } });

const roles = {
  heading: '#home-facts-title, #home-play-title, #home-coach-title, #parent-stories-title, .home-society h2',
  intro: '.hero-intro-copy > p, .facts-intro > p, .home-gallery .section-aside > p, .home-coach-copy > p',
  register: '.header-trial, .home-intro > .btn, .footer-trial',
  action: '.home-gallery .section-aside .text-link, .home-coach-copy > .text-link, .home-society .text-link',
  activity: '.hero-activities li, .facts-mobile-activities span, .coach-feature-chip',
  metric: '.fact-value',
};
const cases = [
  { width: 360, height: 780 }, { width: 390, height: 844 },
  { width: 768, height: 1024 }, { width: 1440, height: 900 },
  { width: 320, height: 780 }, { width: 320, height: 780, scale: 2 },
  { width: 1440, height: 900, scale: 2 },
];
const results = [];
let scopeIsolation;
let browser;
try {
  await server.listen();
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  const channel = process.env.PLAYWRIGHT_CHANNEL === undefined ? 'chrome' : process.env.PLAYWRIGHT_CHANNEL;
  browser = await chromium.launch({ headless: true, ...(channel ? { channel } : {}) });
  for (const config of cases) {
    const scale = config.scale || 1;
    const name = `${config.width}x${config.height}-${scale * 100}pct`;
    if (process.env.HOME_TYPOGRAPHY_CASE_FILTER && !name.includes(process.env.HOME_TYPOGRAPHY_CASE_FILTER)) continue;
    const context = await browser.newContext({ viewport: { width: config.width, height: config.height }, isMobile: config.width < 768, hasTouch: config.width < 768, reducedMotion: 'reduce' });
    const blocked = [], mutations = [], errors = [], failures = [];
    await context.route('**/*', route => {
      const request = route.request();
      if (new URL(request.url()).origin !== origin) { blocked.push(request.url().split('?')[0]); return route.abort(); }
      if (!['GET', 'HEAD'].includes(request.method())) { mutations.push(request.method()); return route.abort(); }
      return route.continue();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => errors.push(error.message));
    const check = (condition, message) => { if (!condition) failures.push(message); };
    const near = (actual, expected) => Math.abs(actual - expected) <= 0.15;
    let geometry;
    try {
      await page.goto(origin + '/', { waitUntil: 'networkidle', timeout: 30000 });
      await page.locator('body[data-page="home"] #home-title').waitFor();
      await page.evaluate(async factor => {
        await document.fonts.ready;
        if (factor !== 1) document.documentElement.style.fontSize = `${factor * 100}%`;
        await Promise.all(document.getAnimations().filter(a => Number.isFinite(a.effect?.getComputedTiming().endTime)).map(a => a.finished.catch(() => {})));
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      }, scale);
      geometry = await page.evaluate(roleSelectors => {
        const box = r => ({ left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height });
        const style = element => { const s = getComputedStyle(element); return { family: s.fontFamily, size: parseFloat(s.fontSize), line: parseFloat(s.lineHeight), weight: s.fontWeight, spacing: s.letterSpacing }; };
        const visible = element => { const s = getComputedStyle(element); return s.display !== 'none' && s.visibility !== 'hidden' && element.getClientRects().length > 0; };
        const roleData = Object.fromEntries(Object.entries(roleSelectors).map(([role, selector]) => [role, [...document.querySelectorAll(selector)].filter(visible).map(element => ({ text: element.textContent.trim(), style: style(element), rect: box(element.getBoundingClientRect()), href: element.getAttribute('href') }))]));
        const selector = '#home-title, #home-facts-title, #home-play-title, #home-coach-title, #parent-stories-title, .home-society h2, .hero-intro-copy > p, .facts-intro > p, .home-gallery .section-aside > p, .home-coach-copy > p, .header-trial, .home-intro > .btn, .footer-trial, .home-gallery .section-aside .text-link, .home-coach-copy > .text-link, .home-society .text-link, .hero-activities li, .facts-mobile-activities span, .coach-feature-chip, .fact-value, .fact-label';
        const textBounds = [...document.querySelectorAll(selector)].filter(visible).map(element => {
          const bounds = element.getBoundingClientRect(), ranges = [];
          const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, { acceptNode(node) { return node.textContent.trim() && !node.parentElement.closest('[aria-hidden="true"]') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
          while (walker.nextNode()) { const range = document.createRange(); range.selectNodeContents(walker.currentNode); ranges.push(...[...range.getClientRects()].filter(r => r.width && r.height).map(box)); }
          const clippedBy = [];
          for (let ancestor = element; ancestor && ancestor !== document.documentElement; ancestor = ancestor.parentElement) {
            const s = getComputedStyle(ancestor), r = ancestor.getBoundingClientRect();
            // Scrollable story/thumbnail rails are intentionally clipped. Font
            // ascenders can exceed a tight line box without any painted clip.
            if (['hidden', 'clip'].includes(s.overflowX) && ranges.some(text => text.left < r.left - 1 || text.right > r.right + 1)) clippedBy.push(ancestor.className || ancestor.tagName);
            if (['hidden', 'clip'].includes(s.overflowY) && ranges.some(text => text.top < r.top - 1 || text.bottom > r.bottom + 1)) clippedBy.push(ancestor.className || ancestor.tagName);
          }
          const card = element.closest('.fact-card'), cardBounds = card?.getBoundingClientRect();
          return { selector: element.id || element.className, text: element.textContent.trim(), rect: box(bounds), ranges, clippedBy,
            fits: ranges.every(r => r.left >= bounds.left - 1 && r.right <= bounds.right + 1 && (!cardBounds || r.left >= cardBounds.left - 1 && r.right <= cardBounds.right + 1)) && clippedBy.length === 0 };
        });
        const pairs = [['#home-title','.home-intro'], ['.facts-intro h2','.facts-intro p'], ['#home-play-title','.home-gallery .section-aside'], ['.home-coach-copy h2','.home-coach-copy p'], ['.home-coach-copy p','.home-coach-copy .text-link'], ['.home-society h2','.home-society .text-link']].map(([first, second]) => {
          const a = document.querySelector(first).getBoundingClientRect(), b = document.querySelector(second).getBoundingClientRect();
          return { first, second, overlap: Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1 };
        });
        // All eight cards are checked in their own coordinates. Offscreen rail
        // cards are intentional; quote/author collisions inside a card are not.
        const stories = [...document.querySelectorAll('.ps-card')].map(card => {
          const quote = card.querySelector('.ps-quote').getBoundingClientRect(), author = card.querySelector('.ps-author').getBoundingClientRect(), bounds = card.getBoundingClientRect();
          const tag = card.querySelector('.ps-story-tag').getBoundingClientRect();
          return { author: card.querySelector('.ps-author').textContent, card: box(bounds), quote: box(quote), authorBox: box(author), tag: box(tag),
            quoteStyle: style(card.querySelector('.ps-quote')), authorStyle: style(card.querySelector('.ps-author strong')), relationshipStyle: style(card.querySelector('.ps-author span')),
            quoteAuthorClear: quote.bottom <= author.top + 1,
            tagQuoteClear: tag.bottom <= quote.top + 1,
            authorFits: author.left >= bounds.left - 1 && author.right <= bounds.right + 1 && author.bottom <= bounds.bottom + 1,
            authorContentFits: [...card.querySelectorAll('.ps-author strong, .ps-author span')].every(e => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1) };
        });
        const captions = [...document.querySelectorAll('.moment-chip figcaption, .ps-context figcaption')].filter(visible).map(element => ({ text: element.textContent.trim(), rect: box(element.getBoundingClientRect()), fits: element.scrollWidth <= element.clientWidth + 1 && element.scrollHeight <= element.clientHeight + 1 }));
        return { viewport: { width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }, rootSize: getComputedStyle(document.documentElement).fontSize, fontLoaded: document.fonts.check('16px "Plus Jakarta Sans"') && [...document.fonts].some(face => face.family.includes('Plus Jakarta Sans') && face.status === 'loaded'), hero: style(document.querySelector('#home-title')), roles: roleData, textBounds, pairs, stories, captions };
      }, roles);
      check(geometry.viewport.width === config.width, 'fixture preserves actual CSS viewport width');
      check(geometry.viewport.scrollWidth <= config.width + 1, `document overflow: ${geometry.viewport.scrollWidth} > ${config.width}`);
      check(geometry.fontLoaded, 'Plus Jakarta Sans font loaded');
      const expected = { heading: config.width <= 700 ? [36, 42] : config.width <= 1023 ? [44, 50] : [56, 62], intro: [18, 28], register: [16, 24], action: [16, 24], activity: [14, 20], metric: config.width <= 700 ? [44, 48] : config.width <= 1023 ? [60, 64] : [72, 76] };
      const expectedCounts = { heading: 5, intro: 4, register: 3, action: 3, activity: config.width <= 1180 ? 8 : 5, metric: 4 };
      const expectedWeights = { heading: '700', intro: '400', register: '600', action: '600', activity: '600', metric: '600' };
      for (const [role, values] of Object.entries(geometry.roles)) {
        check(values.length === expectedCounts[role], `${role} retains ${expectedCounts[role]} visible role instances, got ${values.length}`);
        check(values.every(value => JSON.stringify(value.style) === JSON.stringify(values[0].style)), `${role} instances use identical computed typography`);
        for (const value of values) {
          const [size, line] = expected[role].map(v => v * scale);
          check(near(value.style.size, size) && near(value.style.line, line), `${role} ${JSON.stringify(value.text)} expected ${size}/${line}, got ${value.style.size}/${value.style.line}`);
          check(value.style.family.includes('Plus Jakarta Sans'), `${role} uses agreed font`);
          check(value.style.weight === expectedWeights[role], `${role} ${JSON.stringify(value.text)} expected weight ${expectedWeights[role]}, got ${value.style.weight}`);
          if (['register', 'action'].includes(role)) check(value.rect.height >= 43, `${role} ${JSON.stringify(value.text)} has at least 44px target`);
          if (role === 'register') check(value.href === '/register/', 'Register CTA retains registration route');
          if (role === 'action') check(value.href === ({ 'Explore the programme': '/programme/', 'Meet your coach': '/coach/', 'For your society': '/societies/' })[value.text], `${value.text} retains its route`);
        }
      }
      check(near(geometry.hero.size, (config.width <= 380 ? 44 : config.width <= 700 ? 48 : config.width <= 1023 ? 72 : 88) * scale), 'hero scales at its declared responsive size');
      check(geometry.hero.weight === '800', 'hero retains its display weight');
      for (const value of geometry.textBounds) check(value.fits, `text escapes its own container: ${value.selector} ${JSON.stringify(value.text)}`);
      for (const pair of geometry.pairs) check(!pair.overlap, `text blocks overlap: ${pair.first} / ${pair.second}`);
      check(geometry.stories.length === 8, 'all eight real parent story cards are checked');
      for (const story of geometry.stories) {
        check(story.quoteAuthorClear && story.tagQuoteClear && story.authorFits && story.authorContentFits, `story text/author overlap or clipping: ${story.author}`);
        check(near(story.quoteStyle.size, 16 * scale) && near(story.quoteStyle.line, 24 * scale), 'story body scales with preferred text size');
        check(near(story.authorStyle.size, 16 * scale) && near(story.authorStyle.line, 24 * scale), 'story author scales with action role');
        check(near(story.relationshipStyle.size, 14 * scale) && near(story.relationshipStyle.line, 21 * scale), 'story caption scales with preferred text size');
      }
      for (const caption of geometry.captions) check(caption.fits, `caption fits after text enlargement: ${caption.text}`);
      // The dock appears only after an ordinary scroll. Enlarged header text
      // must not cover its fixed trigger, even while --header stays unchanged.
      await page.evaluate(() => scrollTo(0, innerHeight + 100));
      const connect = page.getByRole('button', { name: 'Connect — show social links', exact: true });
      await connect.waitFor({ state: 'visible' });
      geometry.dock = await connect.evaluate(async trigger => {
        await Promise.all(trigger.getAnimations({ subtree: true }).filter(a => Number.isFinite(a.effect?.getComputedTiming().endTime)).map(a => a.finished.catch(() => {})));
        const box = r => ({ left:r.left, top:r.top, right:r.right, bottom:r.bottom, width:r.width, height:r.height });
        const h = document.querySelector('.site-header').getBoundingClientRect(), t = trigger.getBoundingClientRect();
        const hit = document.elementFromPoint(t.left + t.width / 2, t.top + t.height / 2);
        return { scrollY, header:box(h), trigger:box(t), hitTag:hit?.tagName, hitClass:hit?.className, triggerContainsHit:!!hit && trigger.contains(hit), clearOfHeader:t.top >= h.bottom - 1 };
      });
      check(geometry.dock.triggerContainsHit && geometry.dock.clearOfHeader, 'Connect trigger remains hittable below enlarged header: ' + JSON.stringify(geometry.dock));
      if (geometry.dock.triggerContainsHit && geometry.dock.clearOfHeader) {
        await connect.click();
        const panel = page.getByRole('navigation', { name: 'Social and contact links', exact: true });
        await panel.waitFor({ state: 'visible' });
        geometry.dock.panel = await panel.evaluate(element => {
          const r=element.getBoundingClientRect();
          return { left:r.left, top:r.top, right:r.right, bottom:r.bottom, clientHeight:element.clientHeight, scrollHeight:element.scrollHeight, overflowY:getComputedStyle(element).overflowY, linkCount:element.querySelectorAll('a').length };
        });
        const panelBox=geometry.dock.panel;
        check(panelBox.left >= -1 && panelBox.right <= config.width+1 && panelBox.top >= geometry.dock.header.bottom-1 && panelBox.bottom <= config.height+1, 'Connect panel fits below header and inside viewport');
        check(panelBox.linkCount === 4, 'Connect retains all four contact options');
        geometry.dock.links = [];
        for (const link of await panel.getByRole('link').all()) {
          await link.scrollIntoViewIfNeeded();
          const hit = await link.evaluate(element => { const r=element.getBoundingClientRect(), hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return { label:element.getAttribute('aria-label'), top:r.top,bottom:r.bottom,centerHittable:!!hit && element.contains(hit) }; });
          geometry.dock.links.push(hit);
          check(hit.centerHittable && hit.top >= geometry.dock.header.bottom-1 && hit.bottom <= config.height+1, 'Connect option can be reached without following an external link');
        }
        if(artifacts) await page.screenshot({path:join(artifacts,`${name}-connect.png`),animations:'disabled'});
        await page.keyboard.press('Escape');
        check(await connect.evaluate(element=>document.activeElement===element), 'Connect close restores trigger focus');
      } else if(artifacts) await page.screenshot({path:join(artifacts,`${name}-connect-obstructed.png`),animations:'disabled'});
      // Read-only controls must remain usable after enlargement and reflow.
      await page.evaluate(() => window.scrollTo(0, 0));
      const menu = page.getByRole('button', { name: 'Open menu', exact: true });
      if (await menu.isVisible()) {
        await menu.click();
        await page.getByRole('navigation', { name: 'Mobile navigation', exact: true }).waitFor();
        check(await page.getByRole('navigation', { name: 'Mobile navigation', exact: true }).getByRole('link', { name: 'Programme', exact: true }).getAttribute('href') === '/programme/', 'menu retains route');
        await page.keyboard.press('Escape');
        check(await menu.evaluate(e => document.activeElement === e), 'menu close restores opener focus');
        check(await menu.evaluate(e => e.matches(':focus-visible')), 'keyboard close keeps a visible focus state');
      }
      const galleryOpener = page.getByRole('button', { name: /^View all \d+ photos$/ });
      await galleryOpener.click();
      const gallery = page.getByRole('dialog', { name: 'Our gallery', exact: true });
      await gallery.waitFor();
      const initialPhoto = await gallery.getByRole('status').textContent();
      await gallery.getByRole('button', { name: 'Next photo', exact: true }).click();
      check(await gallery.getByRole('status').textContent() !== initialPhoto, 'gallery next changes selected photo');
      await gallery.getByRole('button', { name: 'Close photo gallery', exact: true }).click();
      await gallery.waitFor({ state: 'hidden' });
      await page.waitForFunction(() => document.activeElement?.classList.contains('gallery-all'));
      check(await galleryOpener.evaluate(e => document.activeElement === e), 'gallery close restores opener focus');
      const storyOpener = page.locator('.ps-open').first();
      await storyOpener.click();
      const story = page.locator('#parent-story-dialog[open]'); await story.waitFor();
      await story.getByRole('button', { name: 'Close parent story', exact: true }).click();
      await story.waitFor({ state: 'hidden' });
      check(await storyOpener.evaluate(e => document.activeElement === e), 'story close restores opener focus');
      check(await page.locator('dialog[open]').count() === 0, 'read-only dialogs close cleanly');
      check(mutations.length === 0, 'no business mutation requested');
      check(blocked.length === 0, 'no external service request attempted');
      check(errors.length === 0, 'no browser runtime errors: ' + errors.join('; '));
      await page.evaluate(() => window.scrollTo(0, 0));
    } catch (error) { failures.push(error.stack || error.message); }
    if (artifacts) {
      // Position the card below the sticky header before a bounded capture;
      // locator.screenshot() centers oversized cards underneath that header.
      const cardClip = await page.locator('.ps-card').first().evaluate(async element => {
        const r = element.getBoundingClientRect(), top = r.top + scrollY;
        scrollTo(0, top - document.querySelector('.site-header').getBoundingClientRect().height - 16);
        await new Promise(resolve => requestAnimationFrame(resolve));
        const settled = element.getBoundingClientRect();
        return { x: Math.max(0, settled.left + scrollX), y: settled.top + scrollY, width: settled.width, height: settled.height };
      });
      await page.screenshot({ path: join(artifacts, `${name}-first-story.png`), fullPage: true, clip: cardClip, animations: 'disabled' }).catch(error => failures.push('story screenshot: ' + error.message));
      await page.screenshot({ path: join(artifacts, `${name}.png`), fullPage: true, animations: 'disabled' }).catch(error => failures.push('screenshot: ' + error.message));
      await writeFile(join(artifacts, `${name}.json`), JSON.stringify({ config, scale, geometry, blocked, mutations, errors, failures }, null, 2));
    }
    results.push({ name, failures, passed: failures.length === 0 });
    console.log(`${failures.length ? 'FAIL' : 'PASS'} Home typography ${name}${failures.length ? ': ' + failures.join('; ') : ''}`);
    await context.close();
  }
  // The rollout is Home/Blog plus shared registration components: it must not change another
  // actual route's computed typography. Compare the same live DOM with that
  // rollout stylesheets enabled/disabled, rather than snapshotting unrelated CSS.
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    await context.route('**/*', route => new URL(route.request().url()).origin === origin && ['GET','HEAD'].includes(route.request().method()) ? route.continue() : route.abort());
    const page = await context.newPage();
    await page.goto(origin + '/', { waitUntil: 'networkidle', timeout: 30000 });
    await page.evaluate(() => { history.pushState(null, '', '/programme/'); dispatchEvent(new PopStateEvent('popstate')); });
    await page.locator('body[data-page="programme"] #programme-heading').waitFor();
    const isolation = await page.evaluate(async () => {
      await document.fonts.ready;
      const snapshot = () => [...document.querySelectorAll('#programme-heading, .pg-hero-copy > p, .header-trial, .footer-trial, .pg-session-steps h3, .pg-facts dd')].map(element => {
        const s = getComputedStyle(element); return { text: element.textContent.trim(), family: s.fontFamily, size: s.fontSize, line: s.lineHeight, weight: s.fontWeight, spacing: s.letterSpacing };
      });
      const loaded = snapshot(), sheets = [...document.styleSheets].filter(sheet => /\/src\/styles\/(type-scale|home-typography|blog-typography|registration-typography)\.css$/.test(sheet.ownerNode?.dataset?.viteDevId || ''));
      sheets.forEach(sheet => { sheet.disabled = true; });
      await new Promise(resolve => requestAnimationFrame(resolve));
      const omitted = snapshot();
      sheets.forEach(sheet => { sheet.disabled = false; });
      return { sheetPresent: sheets.length >= 2, homeHeaderHeightInline: document.body.style.getPropertyValue('--typography-header-height'), loaded, omitted, equal: JSON.stringify(loaded) === JSON.stringify(omitted) };
    });
    scopeIsolation = isolation;
    if (artifacts) await writeFile(join(artifacts, 'programme-scope-isolation.json'), JSON.stringify(isolation, null, 2));
    assert.ok(baseline || isolation.sheetPresent, 'Home stylesheet is present for the scope-isolation regression');
    assert.equal(isolation.equal, true, 'Home rollout preserves Programme computed typography');
    assert.equal(isolation.homeHeaderHeightInline, '', 'Home header measurement is removed on Programme transition');
    console.log('PASS Home typography scope: Programme computed typography unchanged');
    await context.close();
  }
  if (artifacts) await writeFile(join(artifacts, 'summary.json'), JSON.stringify({ sourceSha, dirtyFiles, sourceDigests, baseline, providerBoundary: 'null Supabase client; analytics disabled; external and non-GET/HEAD requests blocked', cases: results, passed: results.filter(r => r.passed).length, total: results.length, scopeIsolation }, null, 2));
  assert.equal(results.filter(r => !r.passed).length, 0, 'Home typography cases must pass; inspect per-case geometry and screenshots');
} finally { await browser?.close(); await server.close(); await rm(cacheDir, { recursive: true, force: true }); }
