import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { initializeRecommendations } from '../src/behavior/recommendations.js';
import { testimonials, recommendationsHref, recommendationsLabel } from '../src/data/recommendations-data.js';

const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const fixture = () => new JSDOM(html, { pretendToBeVisual: true, url: 'https://portfolio.example/' });

test('recommendations are complete without scripting, with the exact existing external destination', () => {
  const dom = fixture();
  try {
    const section = dom.window.document.querySelector('#recommendations');
    const quotes = [...section.querySelectorAll('.rec-quote')];
    assert.equal(quotes.length, testimonials.length);
    quotes.forEach((quote, i) => {
      assert.equal(quote.querySelector('blockquote p').textContent, `“${testimonials[i].quote}”`);
      assert.equal(quote.querySelector('strong').textContent, testimonials[i].name);
      assert.equal(quote.querySelector('.rec-role').textContent, testimonials[i].role.replace(/\s*·\s*/g, ', '));
      assert.equal(quote.hasAttribute('aria-hidden'), false);
      assert.equal(quote.hasAttribute('inert'), false);
    });
    assert.ok(section.querySelector('[data-rec-selectors]').hidden);
    assert.ok(section.querySelector('[data-rec-next]').hidden);
    assert.equal(section.querySelector('.rec-link').textContent, recommendationsLabel);
    assert.equal(section.querySelector('.rec-link').href, recommendationsHref);
  } finally { dom.window.close(); }
});

test('readers can reach all six authentic recommendations and wrap in both directions', () => {
  const dom = fixture();
  const document = dom.window.document;
  const cleanup = initializeRecommendations(document);
  try {
    const reader = document.querySelector('[data-recommendation-reader]');
    const choices = [...reader.querySelectorAll('[data-rec-index]')];
    const quotes = [...reader.querySelectorAll('.rec-quote')];
    const next = reader.querySelector('[data-rec-next]');
    const previous = reader.querySelector('[data-rec-previous]');
    const check = index => {
      const visible = quotes.filter(quote => quote.getAttribute('aria-hidden') === 'false');
      assert.equal(visible.length, 1);
      assert.equal(visible[0].querySelector('strong').textContent, testimonials[index].name);
      assert.equal(visible[0].hasAttribute('inert'), false);
      assert.equal(quotes.filter(quote => quote.hasAttribute('inert')).length, 5);
      assert.equal(reader.querySelector('[data-rec-position]').textContent, `${index + 1} of 6`);
      assert.equal(choices.filter(choice => choice.getAttribute('aria-pressed') === 'true').length, 1);
      assert.equal(choices[index].getAttribute('aria-pressed'), 'true');
      assert.equal(choices[index].getAttribute('aria-hidden'), 'false');
      assert.deepEqual(choices.filter(choice => choice.getAttribute('aria-hidden') === 'false').map(choice => Number(choice.dataset.recIndex)), Array.from({length:3}, (_,i) => Math.floor(index / 3) * 3 + i));
    };
    for (let i = 0; i < 6; i++) { check(i); next.click(); }
    check(0);
    previous.click();
    check(5);
    choices[3].click();
    check(3);
    assert.equal(reader.querySelector('.rec-link').href, recommendationsHref);
  } finally { cleanup(); dom.window.close(); }
});

test('keyboard group changes retain visible focus, and cleanup/remount restores usable fallback', () => {
  const dom = fixture();
  const document = dom.window.document;
  let cleanup = initializeRecommendations(document);
  try {
    const reader = document.querySelector('[data-recommendation-reader]');
    const choices = [...reader.querySelectorAll('[data-rec-index]')];
    const press = key => document.activeElement.dispatchEvent(new dom.window.KeyboardEvent('keydown', {key, bubbles: true, cancelable: true}));
    choices[0].focus();
    press('End');
    assert.equal(document.activeElement, choices[5]);
    assert.equal(choices[5].getAttribute('aria-hidden'), 'false');
    press('ArrowRight');
    assert.equal(document.activeElement, choices[0]);
    press('ArrowLeft');
    assert.equal(document.activeElement, choices[5]);
    press('Home');
    assert.equal(document.activeElement, choices[0]);
    choices[1].focus();
    press('ArrowRight');
    assert.equal(document.activeElement, choices[2], 'arrow movement follows the focused person, even when they were not selected');
    choices[2].click();
    press('ArrowRight');
    assert.equal(document.activeElement, choices[3]);
    assert.equal(choices[3].getAttribute('aria-hidden'), 'false');
    cleanup();
    assert.equal(document.activeElement, reader.querySelector('.rec-link'), 'cleanup never leaves focus inside concealed controls');
    assert.equal(reader.hasAttribute('data-rec-enhanced'), false);
    assert.equal(reader.querySelectorAll('.rec-quote[aria-hidden], .rec-quote[inert]').length, 0);
    assert.equal(reader.querySelector('[data-rec-selectors]').hidden, true);
    reader.querySelector('[data-rec-next]').click();
    assert.equal(reader.querySelector('[data-rec-position]').textContent, '1 of 6');
    cleanup = initializeRecommendations(document);
    reader.querySelector('[data-rec-next]').click();
    assert.equal(reader.querySelector('[data-rec-position]').textContent, '2 of 6');
  } finally { cleanup(); dom.window.close(); }
});
