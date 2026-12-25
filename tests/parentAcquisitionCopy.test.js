import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { localPages } from '../src/features/locations/local-pages.js';
import { articles } from '../src/features/blog/articles.js';
import { PAGE_META, buildPageGraph } from '../src/lib/seo.js';
import { findElements, mainMarkdown, parseHtml } from '../scripts/discovery.mjs';

const basketball = localPages.find(page => page.page === 'local-basketball');
const fitness = articles.find(article => article.id === 'kids-fitness-programmes-bangalore');
const localBasketballGuide = articles.find(article => article.id === 'basketball-coaching-sarjapur-road-chandapura-bangalore');
const origin = 'https://letsaimit.com';
const hasClass = (node, name) => (node.attributes.class || '').split(/\s+/).includes(name);
const text = node => typeof node === 'string' ? node : node.children.map(text).join('');

test('basketball keeps its current search title and makes the trial decision truthful across metadata and schema', () => {
  assert.equal(PAGE_META[basketball.page].title, 'Basketball Coaching for Kids in Bangalore | Free Trial', 'retain the recent title during the observation window');
  assert.ok(basketball.description.length <= 160);
  for (const phrase of ['5–14', 'Sarjapur Road', 'Chandapura', 'Beginners', 'free trial', 'batch times', 'access', 'fees']) assert.ok(basketball.description.includes(phrase));
  for (const phrase of ['basketball instructor', 'community entry', 'monthly fee quote', 'free after confirmation']) assert.ok(basketball.quickAnswer.includes(phrase));
  assert.match(basketball.intro, /Nambiar Ellegenza \(off Sarjapur Road\).*Nambiar Bellezea \(near Chandapura\)/);
  assert.match(basketball.nextStep.description, /before you visit.*before paid enrolment/);
  assert.match(basketball.sections.flatMap(section => section.paragraphs).join(' '), /U\.S\. Soccer licences cover football coaching specifically/);
  assert.doesNotMatch([basketball.quickAnswer, basketball.nextStep.description].join(' '), /limited seats|guaranteed|instant confirmation|certified basketball|₹\s*\d/i);
  const graph = buildPageGraph(basketball.page, { origin })['@graph'];
  const service = graph.find(node => [node['@type']].flat().includes('Service'));
  assert.equal(service.description, basketball.description);
  assert.ok(!Object.hasOwn(service, 'offers'));
});

test('fitness readers receive an optional basketball next step without inventing a separate fitness class', () => {
  assert.deepEqual(articles.filter(article => article.coachingCta?.context === 'fitness-article').map(article => article.id), [fitness.id]);
  assert.equal(fitness.coachingCta.path, basketball.path);
  assert.equal(fitness.coachingCta.sport, 'Basketball');
  assert.equal(fitness.coachingCta.context, 'fitness-article');
  assert.match(fitness.coachingCta.description, /Fitness is part of our football and basketball sessions/);
  assert.match(fitness.coachingCta.description, /Confirm.*instructor.*community entry.*monthly fee.*before paid enrolment/);
  assert.match(fitness.faq.find(item => /separate kids’ fitness classes/.test(item.question)).answer, /^No\./);
  assert.ok(fitness.reading.some(link => link.url === basketball.path));
});

test('real rendered basketball and fitness pages expose trial, hero call and crawlable contextual link actions', async t => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  t.after(() => vite.close());
  const { render } = await vite.ssrLoadModule('/src/entry-server.jsx');
  const basketballHtml = render(basketball.page), basketballTree = parseHtml(basketballHtml);
  const hero = findElements(basketballTree, node => hasClass(node, 'local-hero'))[0];
  const next = findElements(basketballTree, node => hasClass(node, 'local-next'))[0];
  for (const region of [hero, next]) {
    const buttons = findElements(region, node => node.tag === 'button' && node.attributes['data-action'] === 'trial');
    assert.equal(buttons.length, 1);
    assert.equal(buttons[0].attributes.type, 'button');
    assert.equal(text(buttons[0]), basketball.trialLabel);
  }
  const heroCalls = findElements(hero, node => node.tag === 'a' && node.attributes.href?.startsWith('tel:'));
  assert.equal(heroCalls.length, 1, 'parents can find a call action within the hero rather than waiting for the scroll-triggered dock');
  assert.equal(heroCalls[0].attributes.href, 'tel:+918868886074');
  assert.equal(text(heroCalls[0]), 'Call about basketball coaching');
  assert.equal(findElements(hero, node => node.tag === 'a' && node.attributes.href === '/register/').length, 1, 'retain the existing registration route');
  const footballTree = parseHtml(render('local-football'));
  const footballHero = findElements(footballTree, node => hasClass(node, 'local-hero'))[0];
  assert.equal(findElements(footballHero, node => node.tag === 'a' && node.attributes.href?.startsWith('tel:')).length, 0, 'scope this contact experiment to basketball');
  const basketballMarkdown = mainMarkdown(basketballHtml, origin + basketball.path);
  assert.ok(basketballMarkdown.includes('[Call about basketball coaching](<tel:+918868886074>)'));
  assert.ok(basketballMarkdown.includes(basketball.quickAnswer));
  assert.ok(basketballMarkdown.includes(basketball.nextStep.description));

  const fitnessHtml = render(fitness.page), fitnessTree = parseHtml(fitnessHtml);
  const cards = findElements(fitnessTree, node => node.tag === 'aside' && node.attributes['aria-labelledby'] === 'article-coaching-title');
  assert.equal(cards.length, 1);
  const link = findElements(cards[0], node => node.tag === 'a')[0];
  assert.equal(link.attributes.href, basketball.path);
  assert.equal(text(link), fitness.coachingCta.linkLabel);
  const button = findElements(cards[0], node => node.tag === 'button')[0];
  assert.equal(button.attributes['data-action'], 'trial');
  assert.equal(text(button), fitness.coachingCta.trialLabel);
  assert.ok(fitnessHtml.indexOf('id="article-coaching-title"') < fitnessHtml.indexOf('class="blog-article-contents"'), 'a contextual next step appears before the long guide');
  const fitnessMarkdown = mainMarkdown(fitnessHtml, origin + fitness.path);
  assert.ok(fitnessMarkdown.includes(fitness.coachingCta.description));
  assert.ok(fitnessMarkdown.includes(`[${fitness.coachingCta.linkLabel}](<${origin + basketball.path}>)`));
});

test('the local basketball guide offers the real trial action and describes request follow-up accurately', async t => {
  assert.equal(localBasketballGuide.coachingCta.sport, 'Basketball');
  assert.equal(localBasketballGuide.coachingCta.path, basketball.path);
  assert.equal(localBasketballGuide.coachingCta.context, undefined, 'do not mislabel the separate fitness placement');
  assert.equal(localBasketballGuide.coachingCta.closing, undefined, 'retain the explicitly selected closing-CTA cohort');
  assert.doesNotMatch(localBasketballGuide.intro, /Families searching|near me/i);
  const booking = localBasketballGuide.sections.find(section => section.id === 'book-free-basketball-trial').paragraphs.join(' ');
  assert.match(booking, /Basketball is already selected/);
  assert.match(booking, /review the guardian consent statement/);
  assert.match(booking, /does not confirm a batch place or a visit time/);
  assert.match(booking, /When the team contacts you.*beginner or already plays/);
  assert.doesNotMatch(booking, /limited seats|instant confirmation|guaranteed|₹\s*\d/i);

  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  t.after(() => vite.close());
  const { render } = await vite.ssrLoadModule('/src/entry-server.jsx');
  const html = render(localBasketballGuide.page), tree = parseHtml(html);
  const cards = findElements(tree, node => node.tag === 'aside' && node.attributes['aria-labelledby'] === 'article-coaching-title');
  assert.equal(cards.length, 1);
  assert.ok(html.indexOf('id="article-coaching-title"') < html.indexOf('class="blog-article-contents"'));
  const trial = findElements(cards[0], node => node.tag === 'button' && node.attributes['data-action'] === 'trial');
  assert.equal(trial.length, 1);
  assert.equal(trial[0].attributes.type, 'button');
  assert.equal(text(trial[0]), 'Request a free basketball trial');
  assert.ok(findElements(cards[0], node => node.tag === 'a').some(node => node.attributes.href === 'tel:+918868886074'));
  assert.ok(findElements(cards[0], node => node.tag === 'a').some(node => node.attributes.href === basketball.path));
  assert.equal(findElements(tree, node => node.attributes?.id === 'article-first-session-title').length, 0);
  const markdown = mainMarkdown(html, origin + localBasketballGuide.path);
  assert.ok(markdown.includes(localBasketballGuide.coachingCta.description));
  assert.ok(markdown.includes('Sending the request starts a follow-up; it does not confirm a batch place or a visit time.'));
  assert.ok(markdown.includes('[Call about a basketball first session](<tel:+918868886074>)'));
});
