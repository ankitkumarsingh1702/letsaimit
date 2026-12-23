import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { articles } from '../src/features/blog/articles.js';
import { PAGE_META, PUBLIC_PAGES, buildPageGraph, isIndexablePage } from '../src/lib/seo.js';
import { findElements, mainMarkdown, parseHtml } from '../scripts/discovery.mjs';

const ids = [
  'balance-coordination-games-kids', 'running-stopping-games-for-kids',
  'outdoor-fitness-games-kids-little-equipment', 'movement-games-siblings-different-ages',
  'football-games-five-year-olds-at-home', 'catching-throwing-games-for-kids',
  'watching-kids-sports-trial-parent-checklist', 'asking-coach-one-practice-goal',
  'football-turn-taking-games-five-year-olds', 'checking-kids-football-coach-certificates',
];
const footballIds = new Set([ids[4], ids[8], ids[9]]);
const origin = 'https://letsaimit.com';
const text = node => typeof node === 'string' ? node : node.children.map(text).join('');

test('ten additional editorial guides have their own native public contracts without replacing the working seed pages', () => {
  const added = articles.filter(article => article.publishedAt === '2026-12-23');
  assert.deepEqual(added.map(article => article.id), ids);
  assert.equal(articles.length, 46);
  assert.equal(PUBLIC_PAGES.length, 72);
  assert.equal(new Set(articles.map(article => article.path)).size, articles.length);
  for (const article of added) {
    assert.equal(article.page, `blog-${article.id}`);
    assert.equal(article.path, `/blogs/${article.id}/`);
    assert.equal(article.author, 'LetsAimIt team');
    assert.ok(PAGE_META[article.page].sources.includes(article.contentSource));
    assert.equal(isIndexablePage(article.page, origin), true);
    assert.equal(isIndexablePage(article.page, 'https://uat.letsaimit.com'), false);
    assert.equal(article.coachingCta.context, undefined, 'new content cannot be mislabelled as the original fitness-article placement');
    assert.equal(article.coachingCta.sport, footballIds.has(article.id) ? 'Football' : 'Not sure');
    assert.equal(article.coachingCta.path, footballIds.has(article.id) ? '/bengaluru/football-coaching/' : '/programme/');
    assert.ok(article.reading.some(link => link.url.startsWith('/blogs/') && link.url !== article.path));
  }
  for (const id of ['kids-fitness-programmes-bangalore', 'personal-trainer-and-physical-training-for-kids-bangalore', 'football-coaching-by-age-5-to-14-bangalore']) {
    const seed = articles.find(article => article.id === id);
    assert.ok(seed, 'retain the established primary owner of each working query family');
    assert.ok(seed.reading.some(link => ids.some(id => link.url === `/blogs/${id}/`)), 'working pages must expose useful incoming links to new guides');
  }
});

test('all ten actual rendered guides expose truthful public metadata, crawlable content and opt-in trial/call actions', async t => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  t.after(() => vite.close());
  const { render } = await vite.ssrLoadModule('/src/entry-server.jsx');
  for (const id of ids) {
    const article = articles.find(article => article.id === id);
    const html = render(article.page), tree = parseHtml(html);
    const headings = findElements(tree, node => node.tag === 'h1');
    assert.deepEqual(headings.map(text), [article.title], id);
    const cards = findElements(tree, node => node.tag === 'aside' && node.attributes['aria-labelledby'] === 'article-coaching-title');
    assert.equal(cards.length, 1, id);
    const trial = findElements(cards[0], node => node.tag === 'button' && node.attributes['data-action'] === 'trial');
    assert.equal(trial.length, 1, id);
    assert.equal(trial[0].attributes.type, 'button');
    const phone = findElements(cards[0], node => node.tag === 'a' && node.attributes.href?.startsWith('tel:'));
    assert.equal(phone.length, 1, id);
    assert.equal(phone[0].attributes.href, 'tel:+918868886074');
    assert.equal(text(phone[0]), article.coachingCta.callLabel);
    assert.ok(html.indexOf('id="article-coaching-title"') < html.indexOf('class="blog-article-contents"'));
    const markdown = mainMarkdown(html, origin + article.path);
    assert.ok(markdown.includes(article.intro), id);
    for (const section of article.sections) assert.ok(markdown.includes(section.heading), id + ': visible section');
    assert.ok(markdown.includes('tel:+918868886074'), id + ': no dead-end content');
    const graph = buildPageGraph(article.page, { origin })['@graph'];
    const story = graph.find(node => node['@type'] === 'Article');
    assert.equal(story.headline, article.title);
    assert.equal(story.url, origin + article.path);
    assert.equal(story.author['@id'], origin + '/#organization');
    assert.ok(!graph.some(node => node['@type'] === 'JobPosting'), 'ordinary guides do not gain fictitious indexing eligibility');
  }
});

test('the blog hub promotes the working fitness guide and makes every new guide crawlable', async t => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  t.after(() => vite.close());
  const { render } = await vite.ssrLoadModule('/src/entry-server.jsx');
  const html = render('blogs'), tree = parseHtml(html);
  const featured = findElements(tree, node => node.tag === 'article' && (node.attributes.class || '').split(' ').includes('blog-bento-lead'));
  assert.equal(featured.length, 1);
  assert.ok(findElements(featured[0], node => node.tag === 'a').some(node => node.attributes.href === '/blogs/kids-fitness-programmes-bangalore/'));
  const links = findElements(tree, node => node.tag === 'a').map(node => node.attributes.href);
  for (const id of ids) assert.ok(links.includes(`/blogs/${id}/`), id + ': crawlable hub link');
});
