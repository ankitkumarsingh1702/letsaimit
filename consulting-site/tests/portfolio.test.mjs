import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { initializePortfolio } from '../src/behavior/portfolio.js';
import { initializeServicesCarousel } from '../src/behavior/services-carousel.js';
import serviceGroups from '../src/data/service-groups.js';

const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const servicesHtml = await readFile(new URL('../dist/services/index.html', import.meta.url), 'utf8');
const tick = () => new Promise(resolve => setTimeout(resolve, 0));

// Independent accepted six-service copy and audience fixture. These descriptions
// explain the requested scope without adding customer outcomes or credentials.
const approvedServices = {
  'Lead-to-Cash Transformation': {
    paragraph: 'I help connect the full journey from a sales lead to payment. I review how teams and systems work together, design the processes and system connections, and build a practical roadmap for automation and change.',
    audience: 'CIOs, CFOs and CROs', illustration: 'lead-to-cash',
  },
  'Fractional Product Leadership': {
    paragraph: 'I provide part-time product leadership to set direction and turn priorities into a clear roadmap. I bring teams together, guide vendor decisions and help move the work from planning to delivery.',
    audience: 'CEOs, CPOs and CTOs', illustration: 'product-leadership',
  },
  'Salesforce CPQ & Revenue Cloud': {
    paragraph: 'I help teams make sales quoting, pricing and approvals easier in Salesforce CPQ and Revenue Cloud. I work on renewals, contract changes and updating older quoting setups so the process supports how the business sells.',
    audience: 'Enterprise Applications and RevOps teams', illustration: 'cpq',
  },
  'Billing & Monetization': {
    paragraph: 'I help turn subscription and usage-based pricing into a workable billing process. I connect billing with sales and finance systems, and simplify the steps from tracking charges to creating invoices.',
    audience: 'CFOs and billing leads', illustration: 'billing',
  },
  'M&A and Data Migration': {
    paragraph: 'I help bring systems and data together after an acquisition or platform change. I plan how to move contracts, subscriptions and invoices, check the financial totals, and prepare the switch to the new setup.',
    audience: 'CIOs and transformation leaders', illustration: 'migration',
  },
  'AI-Enabled Revenue Operations': {
    paragraph: 'I help teams find practical ways to use AI in quoting, approvals and revenue workflows. I connect useful revenue data with the steps people follow, and plan automation around the work the business needs to do.',
    audience: 'CTOs, RevOps and Product teams', illustration: 'ai-revenue',
  },
};

function setup(page = 'home') {
  const dom = new JSDOM(page === 'services' ? servicesHtml : html, {
    url: page === 'services' ? 'https://portfolio.example/services/' : 'https://portfolio.example/',
    pretendToBeVisual: true,
    runScripts: 'outside-only',
  });
  const previous = new Map();
  const globals = {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    localStorage: dom.window.localStorage,
    FormData: dom.window.FormData,
    requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window),
    cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window),
    IS_REACT_ACT_ENVIRONMENT: true,
  };
  for (const [key, value] of Object.entries(globals)) {
    previous.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  }
  const copies = [];
  Object.defineProperty(dom.window.navigator, 'clipboard', {
    configurable: true,
    value: { writeText: async value => { copies.push(value); } },
  });
  const navigations = [];
  return {
    dom, copies, navigations,
    start: () => initializePortfolio({ navigate: href => navigations.push(href) }),
    restore() {
      dom.window.close();
      for (const [key, descriptor] of previous) {
        if (descriptor) Object.defineProperty(globalThis, key, descriptor);
        else delete globalThis[key];
      }
    },
  };
}

// These tests exercise the existing public behavior. Nothing is sent to a server
// or email application; the navigation boundary is captured in memory.
test('Experience career links reach visible Home metrics and preserve independent details', () => {
  const fixture = setup('services');
  const targetPage = new JSDOM(html);
  let stop;
  try {
    stop = fixture.start();
    const cards = [...document.querySelectorAll('.career-gallery-card')];
    const first = cards[0].querySelector('details');
    first.open = true;
    first.dispatchEvent(new window.Event('toggle'));
    assert.equal(first.querySelector('summary').getAttribute('aria-expanded'), 'true');
    assert.equal(cards[1].querySelector('details').open, false);
    const link = document.querySelector('.career-gallery-launch[href="/#result-intuit"]');
    assert.equal(link.pathname, '/');
    const destination = targetPage.window.document.getElementById(link.hash.slice(1));
    assert.equal(destination.closest('details'), null);
    assert.equal(destination.closest('section').id, 'proof');
    assert.equal(destination.querySelector('dt').textContent, '240 hrs / qtr');
    assert.equal(destination.closest('article').querySelector('details'), null);
    stop(); stop = undefined;
    first.open = false;
    first.dispatchEvent(new window.Event('toggle'));
    assert.equal(first.querySelector('summary').getAttribute('aria-expanded'), 'true', 'unmount removes listener');
  } finally {
    stop?.(); targetPage.window.close(); fixture.restore();
  }
});

test('first visit follows the OS, while a manual appearance choice survives OS changes', () => {
  const fixture = setup();
  let stop;
  try {
    const media = new window.EventTarget();
    media.matches = true;
    window.matchMedia = () => media;
    const prepaint = [...document.head.querySelectorAll('script')].find(script => !script.src);
    fixture.dom.window.eval(prepaint.textContent);
    assert.equal(document.documentElement.dataset.theme, 'dark');
    assert.equal(document.querySelector('meta[name="theme-color"]').content, '#241F23');
    stop = fixture.start();
    const change = dark => {
      media.matches = dark;
      const event = new window.Event('change');
      event.matches = dark;
      media.dispatchEvent(event);
    };
    change(false);
    assert.equal(document.documentElement.dataset.theme, 'light');
    assert.equal(document.querySelector('meta[name="theme-color"]').content, '#FAF6F0');
    document.querySelector('.theme-toggle').click();
    assert.equal(localStorage.getItem('letsaimit-appearance'), 'dark');
    change(false);
    assert.equal(document.documentElement.dataset.theme, 'dark', 'manual choice wins over the OS');
    fixture.dom.window.eval(prepaint.textContent);
    assert.equal(document.documentElement.dataset.theme, 'dark', 'saved choice is applied before paint');
    stop();
    stop = undefined;
    localStorage.removeItem('letsaimit-appearance');
    stop = fixture.start();
    stop();
    stop = undefined;
    change(false);
    assert.equal(document.documentElement.dataset.theme, 'dark', 'unmount removes the media-query listener');
  } finally {
    stop?.();
    fixture.restore();
  }
});

test('appearance, disclosures, copy and cleanup retain the original behavior', async () => {
  const fixture = setup();
  let stop;
  try {
    localStorage.setItem('letsaimit-appearance', 'dark');
    const prepaint = [...document.head.querySelectorAll('script')].find(script => !script.src);
    fixture.dom.window.eval(prepaint.textContent);
    assert.equal(document.documentElement.dataset.theme, 'dark');
    stop = fixture.start();
    const theme = document.querySelector('.theme-toggle');
    assert.equal(theme.getAttribute('aria-label'), 'Switch to light appearance');
    assert.equal(document.querySelector('meta[name="theme-color"]').content, '#241F23');
    theme.click();
    assert.equal(document.documentElement.dataset.theme, 'light');
    assert.equal(localStorage.getItem('letsaimit-appearance'), 'light');
    assert.equal(document.querySelector('meta[name="theme-color"]').content, '#FAF6F0');

    const disclosure = document.querySelector('#engage details.engagement-option');
    disclosure.open = true;
    disclosure.dispatchEvent(new window.Event('toggle'));
    assert.equal(disclosure.querySelector('summary').getAttribute('aria-expanded'), 'true');
    disclosure.open = false;
    disclosure.dispatchEvent(new window.Event('toggle'));
    assert.equal(disclosure.querySelector('summary').getAttribute('aria-expanded'), 'false');

    document.querySelector('.copy-email').click();
    await tick();
    assert.deepEqual(fixture.copies, ['dhirajkmishra184@gmail.com']);
    assert.equal(document.querySelector('#toast').textContent, 'Email address copied.');
    assert.equal(document.querySelector('#toast').classList.contains('visible'), true);

    stop();
    stop = undefined;
    theme.click();
    assert.equal(document.documentElement.dataset.theme, 'light', 'unmounted listeners are removed');
    stop = fixture.start();
    theme.click();
    assert.equal(document.documentElement.dataset.theme, 'dark', 'remount registers one listener');
  } finally {
    stop?.();
    fixture.restore();
  }
});

test('contact form exposes four fields and preserves unsent values without navigation', async () => {
  const fixture = setup();
  const stop = fixture.start();
  try {
    const form = document.querySelector('#contact-form');
    const fields = Object.fromEntries(['name', 'company', 'email', 'message'].map(key => [key, form.elements.namedItem(key)]));
    const status = form.querySelector('#form-status');
    const submit = () => form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    const validityResults = [];
    const reportValidity = form.reportValidity.bind(form);
    form.reportValidity = () => {
      const valid = reportValidity();
      validityResults.push(valid);
      return valid;
    };

    assert.equal(form.querySelector('fieldset').disabled, false);
    assert.deepEqual([...form.querySelectorAll('input, textarea')].map(field => [field.name, field.labels[0]?.textContent.trim(), field.required]), [
      ['name', 'Name', true],
      ['company', 'Company', false],
      ['email', 'Work email', true],
      ['message', 'How can I help?', true],
    ]);
    for (const field of Object.values(fields)) {
      assert.equal(field.closest('details, [hidden], [inert], [aria-hidden="true"]'), null, `${field.name} is directly visible without opening a disclosure`);
      assert.equal(field.matches(':disabled'), false, `${field.name} is enabled after startup`);
    }
    assert.equal(form.querySelector('[type="submit"]').textContent, 'Send message');
    assert.equal(document.querySelector('.copy-message'), null);
    assert.equal(status.getAttribute('role'), 'status');
    assert.equal(status.textContent, '');

    assert.equal(submit(), false, 'the controller prevents native form navigation');
    await tick();
    assert.deepEqual(validityResults, [false]);
    assert.deepEqual(fixture.navigations, [], 'empty required fields must not navigate');
    assert.deepEqual(fixture.copies, []);
    assert.equal(status.textContent, '');

    const values = { name: '  Jane Doe  ', company: '  Example & Co  ', email: 'jane@example.com', message: '  Help with our CPQ renewal flow.  ' };
    for (const [key, value] of Object.entries(values)) fields[key].value = value;
    fields.email.value = 'not-an-email';
    assert.equal(submit(), false);
    await tick();
    assert.equal(fields.email.validity.typeMismatch, true);
    assert.deepEqual(validityResults, [false, false]);
    assert.deepEqual(fixture.navigations, [], 'invalid email must not navigate');
    assert.deepEqual(fixture.copies, []);
    assert.equal(status.textContent, '');

    fields.email.value = values.email;
    assert.equal(submit(), false);
    await tick();
    assert.deepEqual(validityResults, [false, false, true]);
    assert.equal(status.textContent, 'Message not sent. Please use email below.');
    assert.deepEqual(Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, field.value])), values, 'the default adapter preserves the original input values');
    assert.deepEqual(fixture.navigations, [], 'valid submissions must not open an email draft');
    assert.deepEqual(fixture.copies, [], 'submitting does not copy a message');

    fields.message.value = 'A revised note about our CPQ renewal flow.';
    fields.message.dispatchEvent(new window.Event('input', { bubbles: true }));
    assert.equal(status.textContent, '', 'editing clears the unsent status');

    for (const key of ['name', 'message']) {
      fields[key].value = '   ';
      fields[key].dispatchEvent(new window.Event('input', { bubbles: true }));
    }
    assert.equal(submit(), false);
    await tick();
    assert.deepEqual(validityResults, [false, false, true, false], 'whitespace-only required values are rejected through reportValidity');
    assert.equal(fields.name.validity.customError, true);
    assert.equal(fields.message.validity.customError, true);
    assert.equal(status.textContent, '');
    assert.deepEqual(fixture.navigations, []);
    assert.deepEqual(fixture.copies, []);
  } finally {
    stop();
    fixture.restore();
  }
});

test('clipboard fallback and privacy dialog handlers remain available', async () => {
  const fixture = setup();
  navigator.clipboard.writeText = async () => { throw new Error('Denied for test'); };
  let fallbackText;
  document.execCommand = command => {
    assert.equal(command, 'copy');
    fallbackText = document.querySelector('textarea[style]').value;
    return true;
  };
  const dialog = document.querySelector('#privacy-dialog');
  dialog.showModal = () => { dialog.open = true; };
  dialog.close = () => { dialog.open = false; };
  dialog.getBoundingClientRect = () => ({ left: 100, right: 300, top: 100, bottom: 300 });
  const stop = fixture.start();
  try {
    const copyButton = document.querySelector('.copy-email');
    copyButton.focus();
    copyButton.click();
    await tick();
    assert.equal(fallbackText, 'dhirajkmishra184@gmail.com');
    assert.equal(document.activeElement, copyButton);
    assert.equal(document.querySelector('textarea[style]'), null);

    document.querySelector('.privacy-button').click();
    assert.equal(dialog.open, true);
    dialog.dispatchEvent(new window.MouseEvent('click', { clientX: 150, clientY: 150 }));
    assert.equal(dialog.open, true, 'clicks within the dialog do not close it');
    dialog.dispatchEvent(new window.MouseEvent('click', { clientX: 10, clientY: 10 }));
    assert.equal(dialog.open, false);
    document.querySelector('.privacy-button').click();
    document.querySelector('.dialog-close').click();
    assert.equal(dialog.open, false);
  } finally {
    stop();
    fixture.restore();
  }
});

test('prerendered React hydrates without mismatches or additional layout wrappers', async () => {
  const fixture = setup();
  let root;
  const recoverable = [];
  const warnings = [];
  const originalError = console.error;
  const { act, createElement } = await import('react');
  try {
    assert.equal(document.querySelector('#contact-form fieldset').disabled, true);
    assert.equal(document.querySelector('h1').textContent.trim().length > 0, true);
    const initialTags = [...document.body.children].map(element => element.tagName);
    const initialSections = [...document.querySelectorAll('main > section')].map(element => element.id);
    console.error = (...args) => warnings.push(args.map(String).join(' '));
    const { hydrateRoot } = await import('react-dom/client');
    const { App } = await import('../.ssr/entry-server.mjs');
    await act(async () => {
      root = hydrateRoot(document.body, createElement(App), {
        onRecoverableError: error => recoverable.push(error.message),
      });
    });
    assert.deepEqual(recoverable, []);
    assert.deepEqual(warnings, []);
    assert.deepEqual([...document.body.children].map(element => element.tagName), initialTags);
    assert.deepEqual([...document.querySelectorAll('main > section')].map(element => element.id), initialSections);
    assert.equal(document.querySelector('#contact-form fieldset').disabled, false);
    assert.equal(document.querySelector('#root'), null);
    await act(async () => { document.querySelector('.theme-toggle').click(); });
    assert.equal(document.documentElement.dataset.theme, 'dark');
    assert.equal(document.querySelectorAll('.paper').length, 1);
  } finally {
    if (root) await act(async () => root.unmount());
    console.error = originalError;
    fixture.restore();
  }
});

test('header has direct Home and Experience links; appearance changes never open navigation', async () => {
  for (const page of ['home', 'services']) {
    const fixture = setup(page);
    let stop;
    try {
      const nav = document.querySelector('.page-nav');
      assert.deepEqual([...nav.querySelectorAll('a')].map(a => [a.textContent, a.getAttribute('href')]), [['Home', '/'], ['Experience', '/services/']]);
      assert.equal(nav.querySelector('[aria-current="page"]').textContent, page === 'home' ? 'Home' : 'Experience');
      assert.equal(document.querySelector('#header-menu-panel, .header-menu, .menu-toggle'), null);
      stop = fixture.start();
      document.querySelector('.theme-toggle').click();
      assert.equal(document.documentElement.dataset.theme, 'dark');
      assert.equal(document.querySelector('header details, #header-menu-panel'), null);
      document.querySelector('.theme-toggle').click();
      assert.equal(document.documentElement.dataset.theme, 'light');
    } finally { stop?.(); fixture.restore(); }
  }
});

test('Home Services has three semantic groups with six illustrated cards and preserves page behavior', async () => {
  const fixture = setup();
  let stop;
  try {
    assert.ok(document.querySelector('main > #services'));
    assert.equal(document.querySelectorAll('#proof [hidden], #proof details, #proof summary').length, 0);
    assert.deepEqual(serviceGroups.map(group => group.name), ['Strategy', 'Systems', 'Transformation']);
    assert.deepEqual(serviceGroups.map(group => group.services.length), [2, 2, 2]);
    const section = document.querySelector('#services');
    const carousel = section.querySelector('[data-service-carousel]');
    const track = carousel.querySelector('.services-track');
    const groups = [...track.querySelectorAll('.service-story')];
    const cards = [...track.querySelectorAll('article.service-card')];
    const arrows = carousel.querySelector('.services-arrows');
    assert.equal(section.querySelectorAll('p.service-paragraph').length, 6);
    assert.equal(section.querySelector('details, summary, [inert], [aria-expanded]'), null, 'Services has no accordion or concealed descriptions');
    assert.equal(groups.length, 3);
    assert.equal(cards.length, 6);
    assert.deepEqual(cards.map(card => card.dataset.serviceIndex), ['0', '1', '2', '3', '4', '5']);
    assert.deepEqual([...section.querySelectorAll('.service-card-title')].map(node => node.textContent), Object.keys(approvedServices));
    assert.equal(section.querySelector('#services-title')?.tagName, 'H2');
    assert.equal(track.getAttribute('role'), 'region');
    assert.equal(track.getAttribute('aria-roledescription'), 'carousel');
    assert.equal(track.getAttribute('aria-label'), 'Advisory services');
    assert.equal(track.tabIndex, 0, 'The track is keyboard focusable');
    track.focus();
    assert.equal(document.activeElement, track);
    assert.equal(arrows.hidden, true, 'Script-dependent controls are hidden before startup');
    assert.equal(carousel.hasAttribute('data-carousel-ready'), false);
    const groupIds = ['strategy', 'systems', 'transformation'];
    for (const [index, group] of serviceGroups.entries()) {
      const story = groups[index];
      const id = 'service-' + groupIds[index];
      assert.equal(story.getAttribute('role'), 'group');
      assert.equal(story.getAttribute('aria-labelledby'), id + '-title');
      assert.equal(story.dataset.serviceCategory, groupIds[index]);
      assert.ok(story.classList.contains('service-story--' + groupIds[index]));
      for (const suffix of ['title', 'detail']) assert.equal(document.querySelectorAll('#' + id + '-' + suffix).length, 1);
      const category = story.querySelector('h3.service-card-category#' + id + '-title');
      assert.equal(category?.textContent, group.name, 'Each category has its own level-three heading');
      assert.equal(category.closest('[hidden], [inert], [aria-hidden="true"]'), null);
      assert.equal(story.querySelectorAll('h3').length, 1);
      const groupCards = [...story.children];
      assert.equal(groupCards.length, 2);
      assert.equal(story.querySelectorAll('p.service-paragraph').length, 2);
      for (const [serviceIndex, service] of group.services.entries()) {
        const expected = approvedServices[service.title];
        assert.ok(expected, 'Every accepted service has independently approved scope and audience');
        assert.deepEqual({ paragraph: service.paragraph, audience: service.audience, illustration: service.illustration }, expected);
        const card = groupCards[serviceIndex];
        assert.ok(card.matches('article.service-card'));
        assert.equal(card.dataset.serviceGroup, groupIds[index]);
        const heading = card.querySelector('h4.service-card-title');
        assert.ok(heading, 'Each service has a level-four heading below its category');
        assert.equal(card.getAttribute('aria-labelledby'), heading.id);
        assert.equal(heading.textContent, service.title, 'Service headings retain the exact approved names');
        assert.equal(heading.childElementCount, 0);
        assert.equal(heading.closest('[hidden], [inert], [aria-hidden="true"]'), null);
        const paragraph = card.querySelector('p.service-paragraph');
        assert.equal(paragraph.textContent, expected.paragraph, 'The complete accepted scope is readable');
        assert.equal(paragraph.childElementCount, 0);
        assert.equal(paragraph.closest('[hidden], [inert], [aria-hidden="true"]'), null);
        const audience = card.querySelector('p.service-audience');
        assert.equal(audience.textContent, 'For ' + expected.audience);
        assert.equal(audience.closest('[hidden], [inert], [aria-hidden="true"]'), null);
        const illustration = card.querySelector('svg.service-illustration');
        assert.equal(illustration?.dataset.serviceIllustration, expected.illustration);
        assert.equal(illustration.namespaceURI, 'http://www.w3.org/2000/svg');
        assert.equal(illustration.getAttribute('viewBox'), '0 0 240 96');
        assert.equal(illustration.getAttribute('aria-hidden'), 'true');
        assert.equal(illustration.getAttribute('focusable'), 'false');
        assert.ok(illustration.querySelectorAll('path, rect, circle, ellipse').length >= 3, 'Each illustration is a native, relevant diagram');
        assert.equal(illustration.querySelector('image, foreignObject, script'), null, 'Illustrations need no external content or executable SVG');
        const contact = card.querySelector('a.service-card-contact');
        assert.equal(contact.getAttribute('href'), '/#contact');
        assert.equal(contact.getAttribute('aria-label'), 'Discuss ' + service.title);
      }
    }
    for (const selector of ['.services-index', '.services-pagination']) {
      const jumps = [...carousel.querySelectorAll(selector + ' [data-service-jump]')];
      assert.deepEqual(jumps.map(link => link.dataset.serviceJump), groupIds);
      for (const link of jumps) {
        assert.equal(link.getAttribute('href'), '#service-' + link.dataset.serviceJump + '-detail');
        assert.equal(document.getElementById(link.hash.slice(1))?.dataset.serviceGroup, link.dataset.serviceJump, 'Each category link resolves to its first service card');
        assert.ok(link.getAttribute('aria-label') || link.textContent.trim(), 'Every navigation link has a name');
      }
    }
    assert.equal(new Set([...section.querySelectorAll('[data-service-illustration]')].map(svg => svg.innerHTML)).size, 6, 'All six service diagrams are distinct');
    assert.equal(document.querySelectorAll('#proof .result-metric').length, 10);
    assert.equal(document.querySelectorAll('#proof .result-company').length, 6);
    const personioSystems = document.querySelector('article#personio-systems');
    assert.ok(personioSystems, 'The complete Personio card remains');
    assert.match(personioSystems.querySelector('h3').textContent, /Plans and requirements/);
    assert.doesNotMatch(personioSystems.textContent, /1,?950/);
    assert.equal(document.querySelectorAll('#engage .engagement-option').length, 6);
    assert.equal(document.querySelector('.page-nav [aria-current="page"]').textContent, 'Home');
    assert.equal(document.querySelector('.engagement-cta').getAttribute('href'), 'https://calendar.app.google/U41uRb5JkxNTtpQ98');
    assert.ok(document.querySelector('#contact-form'));
    const proofAndEngage = ['proof', 'engage'].map(id => document.getElementById(id).outerHTML);
    stop = fixture.start();
    assert.equal(carousel.hasAttribute('data-carousel-ready'), true);
    assert.equal(arrows.hidden, false, 'Startup reveals the carousel controls');
    for (const button of arrows.querySelectorAll('button')) {
      assert.equal(button.type, 'button');
      assert.equal(button.getAttribute('aria-controls'), track.id);
      assert.ok(button.getAttribute('aria-label') || button.textContent.trim());
    }
    assert.deepEqual(['proof', 'engage'].map(id => document.getElementById(id).outerHTML), proofAndEngage, 'Carousel startup leaves Proof and Engage unchanged');
    document.querySelector('.theme-toggle').click();
    assert.equal(document.documentElement.dataset.theme, 'dark');
    const dialog = document.querySelector('#privacy-dialog');
    dialog.showModal = () => { dialog.open = true; };
    dialog.close = () => { dialog.open = false; };
    document.querySelector('.privacy-button').click();
    assert.equal(dialog.open, true);
    document.querySelector('.dialog-close').click();
    assert.equal(dialog.open, false);
    assert.equal(document.querySelector('.header-menu, #header-menu-panel'), null);
  } finally { stop?.(); fixture.restore(); }
});

test('Home carousel and direct Experience route hydrate without changing content or wrappers', async () => {
  for (const page of ['home', 'services']) {
  const fixture = setup(page);
  const warnings = [], recoverable = [];
  const originalError = console.error;
  let root;
  const { act, createElement } = await import('react');
  try {
    const sectionMarkup = section => {
      if (section.id !== 'services') return section.outerHTML;
      const carousel = section.querySelector('[data-service-carousel]');
      const track = carousel.querySelector('.services-track');
      const ready = carousel.hasAttribute('data-carousel-ready');
      const groupIds = [...new Set([...track.querySelectorAll('[data-service-group]')].map(card => card.dataset.serviceGroup))];
      assert.deepEqual(groupIds, ['strategy', 'systems', 'transformation']);
      assert.equal(carousel.getAttribute('data-carousel-ready'), ready ? '' : null);
      assert.ok(groupIds.includes(carousel.dataset.activeGroup), 'The current category identifies an existing group');
      for (const selector of ['.services-index', '.services-pagination']) {
        const jumps = [...carousel.querySelectorAll(selector + ' [data-service-jump]')];
        assert.equal(jumps.length, 3);
        assert.equal(jumps.filter(link => link.getAttribute('aria-current') === 'true').length, 1);
        for (const link of jumps) {
          assert.equal(link.getAttribute('aria-current'), String(link.dataset.serviceJump === carousel.dataset.activeGroup), 'Navigation state matches the active category');
        }
      }
      const previous = carousel.querySelector('button[data-service-prev]');
      const next = carousel.querySelector('button[data-service-next]');
      const maximum = Math.max(0, track.scrollWidth - track.clientWidth);
      const left = Math.max(0, Math.min(maximum, track.scrollLeft));
      assert.equal(previous.disabled, ready ? left <= 2 : true);
      assert.equal(next.disabled, ready ? maximum - left <= 2 : false);
      assert.equal(carousel.querySelector('.services-arrows').hidden, !ready);
      // Only controller-derived state is normalized, and only on a Services-section clone.
      // Every other node and attribute, plus all Proof and Engage markup, stays strict.
      const clone = section.cloneNode(true);
      const clonedCarousel = clone.querySelector('[data-service-carousel]');
      clonedCarousel.removeAttribute('data-carousel-ready');
      clonedCarousel.removeAttribute('data-autoplay-state');
      clonedCarousel.removeAttribute('data-active-group');
      for (const link of clonedCarousel.querySelectorAll('[data-service-jump]')) link.removeAttribute('aria-current');
      for (const button of clonedCarousel.querySelectorAll('button[data-service-prev], button[data-service-next]')) button.removeAttribute('disabled');
      clonedCarousel.querySelector('.services-arrows').removeAttribute('hidden');
      return clone.outerHTML;
    };
    const sections = () => [...document.querySelectorAll(page === 'home' ? 'main > #services, main > #proof, main > #engage' : 'main > section')].map(sectionMarkup);
    const before = sections();
    console.error = (...args) => warnings.push(args.map(String).join(' '));
    const { hydrateRoot } = await import('react-dom/client');
    const { App } = await import('../.ssr/entry-server.mjs');
    await act(async () => { root = hydrateRoot(document.body, createElement(App, { page }), { onRecoverableError: error => recoverable.push(error.message) }); });
    assert.deepEqual(warnings, []);
    assert.deepEqual(recoverable, []);
    assert.deepEqual(sections(), before);
    await act(async () => document.querySelector('.theme-toggle').click());
    assert.equal(document.documentElement.dataset.theme, 'dark');
  } finally {
    if (root) await act(async () => root.unmount());
    console.error = originalError; fixture.restore();
  }
  }
});


function setupServicesRotation() {
  const fixture = setup();
  const view = fixture.dom.window;
  const carousel = document.querySelector('[data-service-carousel]');
  const track = carousel.querySelector('.services-track');
  const timers = new Map(), frames = new Map();
  let sequence = 0, hidden = false, observeVisibility, disconnected = false;
  const motion = new view.EventTarget();
  motion.matches = false;
  view.matchMedia = () => motion;
  view.setTimeout = (callback, delay) => { const id = ++sequence; timers.set(id, { callback, delay }); return id; };
  view.clearTimeout = id => timers.delete(id);
  view.requestAnimationFrame = callback => { const id = ++sequence; frames.set(id, callback); return id; };
  view.cancelAnimationFrame = id => frames.delete(id);
  view.IntersectionObserver = class {
    constructor(callback) { observeVisibility = callback; }
    observe() {}
    disconnect() { disconnected = true; }
  };
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  Object.defineProperties(track, { scrollWidth: { value: 600 }, clientWidth: { value: 200 } });
  track.getBoundingClientRect = () => ({ left: 0 });
  [...track.querySelectorAll('.service-card')].forEach((card, index) => {
    card.getBoundingClientRect = () => ({ left: index * 100 - track.scrollLeft });
  });
  track.scrollTo = ({ left }) => { track.scrollLeft = left; track.dispatchEvent(new view.Event('scroll')); };
  const flush = () => {
    for (const [id, callback] of [...frames]) { frames.delete(id); callback(); }
  };
  let stop = initializeServicesCarousel();
  return {
    carousel, track, timers, frames, motion,
    event: type => carousel.dispatchEvent(new view.Event(type)),
    advance() {
      assert.equal(timers.size, 1, 'Only one autoplay timer may be active');
      const [id, timer] = [...timers][0];
      assert.equal(timer.delay, 6000);
      timers.delete(id); timer.callback(); flush();
    },
    visibility(value) { hidden = value; document.dispatchEvent(new view.Event('visibilitychange')); },
    inView(value) { observeVisibility([{ isIntersecting: value }]); },
    motionPreference(value) { motion.matches = value; motion.dispatchEvent(new view.Event('change')); },
    reinitialize() { stop = initializeServicesCarousel(); },
    stop: () => stop(),
    disconnected: () => disconnected,
    flush,
    restore() { stop(); fixture.restore(); },
  };
}

test('Services autoplay advances and wraps, pauses across pointer and focus overlap, then resumes outside', () => {
  const fixture = setupServicesRotation();
  try {
    const { carousel, track, timers } = fixture;
    assert.equal(carousel.dataset.autoplayState, 'playing');
    fixture.advance();
    assert.equal(track.scrollLeft, 100);
    fixture.event('pointerenter');
    assert.equal(timers.size, 0);
    track.focus();
    fixture.event('pointerleave');
    assert.equal(timers.size, 0, 'Leaving hover cannot override keyboard focus');
    const next = carousel.querySelector('[data-service-next]');
    next.focus();
    assert.equal(timers.size, 0, 'Focus moving within the component stays paused');
    fixture.event('pointerenter');
    const outside = document.querySelector('.theme-toggle');
    outside.focus();
    assert.equal(timers.size, 0, 'Leaving focus cannot override hover');
    fixture.event('pointerleave');
    fixture.advance();
    assert.equal(track.scrollLeft, 200);
    assert.equal(document.activeElement, outside, 'Rotation never steals focus');
    track.scrollLeft = track.scrollWidth - track.clientWidth;
    fixture.advance();
    assert.equal(track.scrollLeft, 0, 'The last card wraps to the first');
    const rotation = carousel.querySelector('[data-service-rotation]');
    rotation.click();
    assert.equal(timers.size, 0);
    assert.equal(rotation.textContent, 'Resume autoplay');
    rotation.click();
    assert.equal(timers.size, 1);
  } finally { fixture.restore(); }
});

test('Services autoplay respects visibility and reduced motion and cleans up on remount', () => {
  const fixture = setupServicesRotation();
  try {
    fixture.motionPreference(true);
    assert.equal(fixture.timers.size, 0);
    assert.equal(fixture.carousel.querySelector('[data-service-rotation]').disabled, true);
    fixture.motionPreference(false);
    assert.equal(fixture.timers.size, 1);
    fixture.visibility(true);
    assert.equal(fixture.timers.size, 0);
    fixture.visibility(false);
    fixture.inView(false);
    assert.equal(fixture.timers.size, 0);
    fixture.inView(true);
    assert.equal(fixture.timers.size, 1);
    fixture.reinitialize();
    assert.equal(fixture.timers.size, 1, 'Remount replaces the original timer');
    fixture.event('pointerenter');
    assert.equal(fixture.timers.size, 0);
    fixture.event('pointerleave');
    fixture.stop();
    assert.equal(fixture.timers.size, 0);
    assert.equal(fixture.frames.size, 0);
    assert.equal(fixture.disconnected(), true);
    fixture.event('pointerleave');
    fixture.visibility(false);
    fixture.motionPreference(false);
    assert.equal(fixture.timers.size, 0, 'Disposed listeners cannot restart rotation');
    assert.equal(fixture.carousel.hasAttribute('data-autoplay-state'), false);
  } finally { fixture.restore(); }
});

test('Back restoration applies the appearance chosen on the other page', () => {
  const fixture = setup('services');
  let stop;
  try {
    stop = fixture.start();
    document.documentElement.dataset.theme = 'light';
    localStorage.setItem('letsaimit-appearance', 'dark');
    const restore = new window.Event('pageshow');
    Object.defineProperty(restore, 'persisted', { value:true });
    window.dispatchEvent(restore);
    assert.equal(document.documentElement.dataset.theme,'dark');
    assert.equal(document.querySelector('meta[name="theme-color"]').content,'#241F23');
    stop(); stop = undefined;
    localStorage.setItem('letsaimit-appearance','light');
    window.dispatchEvent(restore);
    assert.equal(document.documentElement.dataset.theme,'dark','unmount removes restore handler');
  } finally { stop?.(); fixture.restore(); }
});

test('clipboard failure reports the Email alternative and restores focus without leaving a textarea', async () => {
  const fixture = setup();
  const clipboardAttempts = [];
  const fallbackCommands = [];
  let temporaryTextarea;
  let stop;
  try {
    navigator.clipboard.writeText = async value => {
      clipboardAttempts.push(value);
      throw new Error('Denied for test');
    };
    document.execCommand = command => {
      fallbackCommands.push(command);
      temporaryTextarea = document.querySelector('textarea[style]');
      temporaryTextarea.focus();
      return false;
    };
    stop = fixture.start();
    const copyButton = document.querySelector('.copy-email');
    copyButton.focus();
    copyButton.click();
    await tick();

    assert.deepEqual(clipboardAttempts, ['dhirajkmishra184@gmail.com']);
    assert.deepEqual(fallbackCommands, ['copy'], 'a rejected Clipboard API attempt reaches the fallback');
    assert.equal(temporaryTextarea.value, 'dhirajkmishra184@gmail.com');
    assert.equal(document.querySelector('#toast').textContent, 'Could not copy. Please use Email.');
    assert.equal(document.querySelector('#toast').classList.contains('visible'), true);
    assert.equal(document.activeElement, copyButton, 'the fallback restores the focused copy button after failure');
    assert.equal(temporaryTextarea.isConnected, false, 'the failed fallback removes its temporary textarea');
    assert.equal(document.querySelector('textarea[style]'), null);
  } finally {
    stop?.();
    fixture.restore();
  }
});
