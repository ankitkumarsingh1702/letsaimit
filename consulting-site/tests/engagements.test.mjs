import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import engagements from '../src/data/engagements-data.js';
import { engagementsContents } from '../src/gallery/engagements.js';
import { initializePortfolio } from '../src/behavior/portfolio.js';

const normalize = value => value.replace(/\s+/g, ' ').trim();
const approvedOffers = [
  ['Lead-to-Cash Health Check', '1–2 weeks', ['Gap analysis', 'Revenue leakage assessment', 'Prioritized roadmap']],
  ['CPQ & Billing Advisory', '2–4 weeks', ['Solution architecture', 'Platform assessment', 'Implementation plan']],
  ['Transformation Project', '2–6 months', ['Requirements', 'Roadmap', 'Delivery governance', 'Go-live support']],
  ['Fractional Product Leader', '10–20 hrs/week', ['Ongoing strategy', 'Execution support', 'Stakeholder alignment']],
  ['AI Readiness Assessment', '1–2 weeks', ['AI use cases', 'Feasibility assessment', 'Business value assessment', 'Adoption roadmap']],
  ['Expert Advisory', 'Hourly or on demand', ['Independent expert opinion', 'Solution review']],
];

function setup(t) {
  const dom = new JSDOM(`<!doctype html><html data-page="home" data-theme="light"><head><meta name="theme-color" content="#FAF6F0"></head><body>
    <button class="theme-toggle" type="button">Appearance</button>
    <main id="main"><section class="section reading engagement-section" id="engage" aria-labelledby="engage-title">${engagementsContents(engagements)}</section></main>
    <div id="toast" role="status"></div>
  </body></html>`, { url: 'https://consulting.example/', pretendToBeVisual: true });
  const { window } = dom;
  const previous = new Map();
  const globals = {
    window,
    document: window.document,
    localStorage: window.localStorage,
    requestAnimationFrame: window.requestAnimationFrame.bind(window),
    cancelAnimationFrame: window.cancelAnimationFrame.bind(window),
    fetch: async () => { throw new Error('Engagement tests must not make network requests'); },
  };
  for (const [key, value] of Object.entries(globals)) {
    previous.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  }
  let cleanup;
  t.after(() => {
    cleanup?.();
    window.close();
    for (const [key, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  });
  return {
    window,
    document: window.document,
    section: window.document.getElementById('engage'),
    start() { cleanup = initializePortfolio(); },
  };
}

test('all six offers expose their descriptions before opening timing and deliverables', t => {
  const { section } = setup(t);
  const offers = [...section.querySelectorAll('details')];
  assert.equal(offers.length, approvedOffers.length);
  for (const [index, [title, timing, deliverables]] of approvedOffers.entries()) {
    const offer = offers[index];
    const summary = offer.querySelector('summary');
    assert.equal(offer.open, false, `${title} starts collapsed`);
    assert.equal(offer.hasAttribute('open'), false);
    assert.equal(normalize(summary.querySelector('.engagement-option-title').textContent), title);
    const description = summary.querySelector('.engagement-description');
    assert.equal(normalize(description.textContent), normalize(engagements[index].description));
    assert.ok(description.textContent.trim().length > 0);
    assert.equal(summary.querySelector('[hidden], [inert], [aria-hidden="true"]'), null, 'title and complete description remain in the visible summary');
    assert.equal(normalize(offer.querySelector('dt').textContent), 'Timing');
    assert.equal(normalize(offer.querySelector('dd').textContent), timing);
    assert.deepEqual([...offer.querySelectorAll('li')].map(node => normalize(node.textContent)), deliverables);
    assert.equal(summary.querySelector('dl, ul'), null, 'timing and deliverables belong to the expandable content');
  }
  assert.doesNotMatch(section.textContent, /Suggested duration/i);
});

test('native summaries are focusable and portfolio toggle state preserves independent offers', t => {
  const fixture = setup(t);
  const offers = [...fixture.section.querySelectorAll('details')];
  for (const offer of offers) {
    const summary = offer.querySelector('summary');
    assert.equal(offer.firstElementChild, summary, 'the first summary supplies native disclosure behavior');
    assert.equal(offer.querySelectorAll('summary').length, 1);
    assert.equal(offer.hasAttribute('name'), false, 'offers are independent rather than a mutually exclusive accordion');
    assert.equal(summary.hasAttribute('role'), false, 'native summary semantics are retained');
    assert.equal(summary.querySelector('a, button, input, select, textarea, [tabindex]'), null, 'the summary has no competing interactive control');
    assert.notEqual(summary.getAttribute('aria-expanded'), 'true');
    summary.focus();
    assert.equal(fixture.document.activeElement, summary);
  }
  fixture.start();
  // JSDOM cannot verify browser keyboard default actions or layout visibility.
  // Reflect native open changes and exercise the real portfolio toggle listener.
  const toggle = (offer, open) => {
    offer.open = open;
    offer.dispatchEvent(new fixture.window.Event('toggle'));
    assert.equal(offer.querySelector('summary').getAttribute('aria-expanded'), String(open));
  };
  toggle(offers[0], true);
  assert.equal(offers[1].open, false);
  toggle(offers[1], true);
  assert.equal(offers[0].open, true);
  toggle(offers[0], false);
  assert.equal(offers[1].open, true, 'closing one offer leaves the other expanded');
  assert.equal(offers[1].querySelector('summary').getAttribute('aria-expanded'), 'true');
  toggle(offers[1], false);
  assert.ok(offers.slice(2).every(offer => !offer.open));
});

test('engagement booking uses the approved calendar without a modal or embedded interaction', t => {
  const { section } = setup(t);
  const booking = section.querySelector('.engagement-cta');
  assert.equal(booking.href, 'https://calendar.app.google/U41uRb5JkxNTtpQ98');
  assert.equal(normalize(booking.textContent), 'Book a call');
  assert.equal(booking.target, '_blank');
  assert.ok(booking.relList.contains('noopener'));
  assert.equal(section.querySelector('dialog, [role="dialog"], [aria-modal="true"], iframe, script, form'), null);
  assert.equal(section.querySelector('[onclick], [onkeydown], [onkeyup]'), null);
});
