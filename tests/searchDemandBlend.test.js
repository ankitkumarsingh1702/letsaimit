import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { articles } from '../src/features/blog/articles.js';
import { BLOG_ATTRIBUTION_PATHS, BLOG_LEGACY_ATTRIBUTION_PATHS, BLOG_REFRESHED_ATTRIBUTION_PATHS } from '../src/lib/blogAttribution.js';

const before = JSON.parse(await readFile(new URL('./fixtures/search-demand-original-contract.json', import.meta.url), 'utf8'));
const localBasketballBefore = JSON.parse(await readFile(new URL('./fixtures/local-basketball-guide-before-growth.json', import.meta.url), 'utf8'));
const refreshed = before.selected.map(original => articles.find(article => article.path === original.path));
const paragraphText = article => [article.intro, ...article.sections.flatMap(section => section.paragraphs)].join(' ');
const correctedAnswers = new Set(['faq-how-long-learn-basketball', 'faq-best-age-start-basketball']);
const htmlEscape = value => value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#x27;'}[char]));

test('the historical four-guide refresh and subsequent local basketball update preserve all other article content', () => {
  const earlier = articles.filter(article => article.publishedAt < '2026-12-28');
  assert.equal(earlier.length, before.selected.length + Object.keys(before.unchanged).length);
  for (const original of before.selected) {
    const article = articles.find(item => item.path === original.path);
    assert.ok(article);
    for (const field of ['id', 'page', 'path', 'publishedAt']) assert.equal(article[field], original[field]);
    assert.deepEqual(article.sections.map(section => section.id), original.sectionIds);
  }
  for (const [path, digest] of Object.entries(before.unchanged)) {
    const article = articles.find(item => item.path === path);
    // The later local-guide change is separately authorized. Restore only its
    // declared editorial fields to prove every other original field is intact.
    const historical = structuredClone(article);
    if (path === localBasketballBefore.path) {
      historical.intro = localBasketballBefore.intro;
      historical.sections.find(section => section.id === localBasketballBefore.bookingSectionId).paragraphs = localBasketballBefore.bookingParagraphs;
      delete historical.coachingCta;
    }
    assert.equal(createHash('sha256').update(JSON.stringify(historical)).digest('hex'), digest, path);
  }
});

test('new reader answers live in introductions and main sections while FAQ questions remain stable', () => {
  let corrections = 0;
  for (const original of before.selected) {
    const article = articles.find(item => item.path === original.path);
    assert.deepEqual(article.faq.map(item => item.question), original.faq.map(item => item.question));
    assert.equal(article.faq.length, original.faq.length);
    for (let i = 0; i < article.faq.length; i++) {
      const item = article.faq[i];
      if (correctedAnswers.has(item.id)) {
        corrections++;
        assert.notEqual(item.answer, original.faq[i].answer);
        assert.doesNotMatch(item.answer, /4[–-]8 weeks|quick progress|quickly pick up/i);
      } else assert.deepEqual(item, original.faq[i]);
    }
    assert.doesNotMatch(paragraphText(article), /Parents searching|Semrush|keyword density|search volume|\b\d+\s+impressions\b/i);
  }
  assert.equal(corrections, 2, 'only existing unsupported basketball timeline answers are corrected');
});

test('fitness and age-five football answer practical parent needs without inventing a new service', () => {
  const fitness = refreshed.find(article => article.id === 'kids-fitness-programmes-bangalore');
  assert.match(paragraphText(fitness), /physical training/i);
  assert.match(paragraphText(fitness), /personal trainer|one-to-one/i);
  assert.match(paragraphText(fitness), /football and basketball/i);
  assert.match(paragraphText(fitness), /supervised group/i);
  assert.match(paragraphText(fitness), /rather than sold as .*one-to-one personal-training service/i);
  assert.match(paragraphText(fitness), /Nambiar Bellezea/);
  assert.match(paragraphText(fitness), /Nambiar Ellegenza/);
  const football = refreshed.find(article => article.id === 'football-coaching-by-age-5-to-14-bangalore');
  assert.match(football.intro, /five-year-old/i);
  const first = football.sections.find(section => section.id === 'football-for-5-year-olds').paragraphs.join(' ');
  assert.match(first, /stop.signal|stop-and-go/);
  assert.match(first, /turn|demonstration/);
  assert.match(paragraphText(football), /confirm/i);
  assert.equal(football.coachingCta.sport, 'Football');
});

test('basketball prose separates beginner learning from choosing a local programme and avoids a fixed learning deadline', () => {
  const beginner = refreshed.find(article => article.id === 'how-to-learn-basketball-for-beginners-and-kids-bangalore');
  assert.match(beginner.intro, /how to play basketball/i);
  assert.match(paragraphText(beginner), /pass/);
  assert.match(paragraphText(beginner), /stop/);
  assert.doesNotMatch(paragraphText(beginner), /fastest progress|noticeably speeds|4[–-]8 weeks/i);
  const table = beginner.sections.find(section => section.table).table;
  assert.doesNotMatch(JSON.stringify(table), /Week [1-4]/i);
  const choosing = refreshed.find(article => article.id === 'choosing-basketball-coaching-bengaluru');
  assert.match(paragraphText(choosing), /instructor/i);
  assert.match(paragraphText(choosing), /fee/i);
  assert.match(paragraphText(choosing), /entry/i);
  for (const article of [beginner, choosing]) {
    assert.equal(article.coachingCta.sport, 'Basketball');
    assert.equal(article.coachingCta.path, '/bengaluru/basketball-coaching/');
  }
});

test('the separately authorized source expansion preserves the historical ten and adds only these four refreshes', () => {
  assert.deepEqual(BLOG_LEGACY_ATTRIBUTION_PATHS, before.blogAttributionPaths);
  assert.deepEqual(BLOG_ATTRIBUTION_PATHS, [...before.blogAttributionPaths, ...BLOG_REFRESHED_ATTRIBUTION_PATHS]);
  assert.deepEqual([...BLOG_REFRESHED_ATTRIBUTION_PATHS].sort(), refreshed.map(article => article.path).sort());
  assert.equal(BLOG_ATTRIBUTION_PATHS.length, 14);
  for (const article of refreshed) {
    assert.equal(article.coachingCta.closing, true);
    assert.ok(BLOG_ATTRIBUTION_PATHS.includes(article.path));
  }
});

test('all refreshed body answers and existing trusted trial/call actions render outside the FAQ', async () => {
  const [{createServer}, React, {renderToStaticMarkup}] = await Promise.all([import('vite'), import('react'), import('react-dom/server')]);
  const vite = await createServer({server:{middlewareMode:true, hmr:false}, appType:'custom'});
  try {
    const [{BlogArticle}, {SiteActionsProvider}] = await Promise.all([
      vite.ssrLoadModule('/src/pages/BlogArticle.jsx'), vite.ssrLoadModule('/src/context/SiteActions.jsx'),
    ]);
    for (const article of refreshed) {
      const html = renderToStaticMarkup(React.createElement(SiteActionsProvider, {value:{openForm:()=>assert.fail('SSR cannot submit a form')}}, React.createElement(BlogArticle, {article})));
      const faqStart = html.indexOf('aria-labelledby="article-faq-title"');
      assert.ok(faqStart > 0);
      const main = html.slice(0, faqStart);
      assert.ok(main.includes(htmlEscape(article.intro)));
      for (const section of article.sections) for (const paragraph of section.paragraphs) assert.ok(main.includes(htmlEscape(paragraph)), article.id + '/' + section.id);
      assert.equal((html.match(/id="article-first-session-title"/g)||[]).length, 1);
      assert.equal((html.match(/id="article-coaching-title"/g)||[]).length, 1);
      assert.match(html, /data-action="trial"/);
      assert.match(html, /href="tel:\+918868886074"/);
      assert.match(html, new RegExp(`href="${article.coachingCta.path}"`));
    }
  } finally { await vite.close(); }
});
