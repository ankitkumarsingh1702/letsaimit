import assert from 'node:assert/strict';
import test from 'node:test';
import { articles } from '../src/features/blog/articles.js';
import { PUBLIC_PAGES, buildPageGraph } from '../src/lib/seo.js';
import { localPages } from '../src/features/locations/local-pages.js';

test('December parent answers have real inbound links, distinct FAQ anchors and supported coaching actions', () => {
  const guides = articles.filter(article => article.publishedAt === '2026-12-28');
  assert.equal(guides.length, 10);
  const paths = new Set(PUBLIC_PAGES.map(page => page.path));
  for (const guide of guides) {
    const incoming = articles.filter(article => article !== guide && article.reading.some(link => link.url === guide.path));
    const service = localPages.some(page => page.links.some(link => link.path === guide.path));
    assert.ok(service || incoming.some(article => article.publishedAt < '2026-12-28'), guide.id + ' needs an existing entry point');
    assert.ok(incoming.length + Number(service) >= 2, guide.id + ' needs two independent contextual links');
    assert.ok(guide.sections.some(section => section.table), guide.id + ' needs a usable reference table');
    assert.ok(guide.faq.length >= 3);
    const anchors = [...guide.sections, ...guide.faq].map(item => item.id);
    assert.ok(anchors.every(id => /^[a-z0-9-]+$/.test(id)));
    assert.equal(new Set(anchors).size, anchors.length);
    for (const {url} of guide.reading) {
      if (url.startsWith('/')) assert.ok(paths.has(url.split('#')[0]), url);
      else assert.equal(new URL(url).protocol, 'https:');
    }
    for (const id of guide.related) assert.ok(articles.some(other => other !== guide && other.id === id), id);
    const expected = {
      'basketball-parent-answers.js': 'Basketball',
      'football-parent-answers.js': 'Football',
      'fitness-parent-answers.js': 'Not sure',
    }[guide.contentSource.split('/').at(-1)];
    assert.equal(guide.coachingCta.sport, expected);
    assert.equal(guide.coachingCta.path, expected === 'Not sure' ? '/programme/' : '/bengaluru/' + expected.toLowerCase() + '-coaching/');
    assert.equal(guide.coachingCta.context, undefined);
    const graph = buildPageGraph(guide.page, { origin: 'https://letsaimit.com' })['@graph'];
    assert.ok(graph.find(n => n['@type'] === 'Article').wordCount >= 500);
  }
});
