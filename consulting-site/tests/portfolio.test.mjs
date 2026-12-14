import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { initializePortfolio } from '../src/behavior/portfolio.js';
import serviceGroups from '../src/data/service-groups.js';
import baselineContent from '../docs/history/version-39/content.js';

const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const servicesHtml = await readFile(new URL('../dist/services/index.html', import.meta.url), 'utf8');
const tick = () => new Promise(resolve => setTimeout(resolve, 0));

// Independent approved-copy fixture: each paragraph incorporates the three
// capability strings retained in the archived v39 service record. Exact copy
// checks protect qualifiers and vendor names as well as the paragraph count.
const approvedServiceParagraphs = {
  'GTM Strategy': 'I match customer segments to sales-led, self-serve and partner approaches, work on the quote-to-signature funnel and conversion, and align revenue operations (RevOps), Finance and financial planning and analysis (FP&A) around shared growth metrics.',
  'Product & Pricing Strategy': 'I design packaging and price books for one-time, subscription and usage-based models, and enable pricing experiments without waiting in engineering queues.',
  'Partner Ecosystem': 'I build tiered programs for systems integrators (SIs), independent software vendors (ISVs) and resellers, with partner price books, rules and discount matrices, plus marketplace, commission and payout automation.',
  'Salesforce CRM': 'I design opportunity-to-order processes and approvals, build data foundations for forecasting and health scoring, and apply AI to CRM data, including Claude via Salesforce MCP.',
  'CPQ & Revenue Cloud': 'I work with Salesforce CPQ, Revenue Cloud and Apttus on ramp deals, renewal price uplifts and contract amendments, with instant quoting and approval workflows.',
  'Billing Systems': 'I work with Salesforce Billing, Chargebee, Zuora and GoTransverse on global indirect tax and invoice compliance, revenue recognition and cash reconciliation.',
  'Data Migration': 'I migrate contracts, invoices and subscriptions, reconcile lifetime value (LTV) and verify financial accuracy, and establish data-quality rules that hold after go-live.',
  'M&A Integration': "I move an acquired company's lead-to-cash onto the parent company's systems, set up order-to-cash, procure-to-pay and general ledger for new legal entities, and consolidate tools with SOX-ready controls.",
  'Middleware & Integration': 'I connect CRM, CPQ, Billing and ERP (NetSuite, Oracle, SAP) in both directions using Workato, Oracle SOA, SAP PI and API-led architecture, and build Snowflake and Fivetran data pipelines.',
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
test('Home career links reach visible metrics on the Services page and preserve independent details', () => {
  const fixture = setup();
  const targetPage = new JSDOM(servicesHtml);
  let stop;
  try {
    stop = fixture.start();
    const cards = [...document.querySelectorAll('.career-gallery-card')];
    const first = cards[0].querySelector('details');
    first.open = true;
    first.dispatchEvent(new window.Event('toggle'));
    assert.equal(first.querySelector('summary').getAttribute('aria-expanded'), 'true');
    assert.equal(cards[1].querySelector('details').open, false);
    const link = document.querySelector('.career-gallery-launch[href="/services/#result-intuit"]');
    assert.equal(link.pathname, '/services/');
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

    const disclosure = document.querySelector('.career-gallery-card details');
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

test('header has direct Home and Services links; appearance changes never open navigation', async () => {
  for (const page of ['home', 'services']) {
    const fixture = setup(page);
    let stop;
    try {
      const nav = document.querySelector('.page-nav');
      assert.deepEqual([...nav.querySelectorAll('a')].map(a => [a.textContent, a.getAttribute('href')]), [['Home', '/'], ['Services', '/services/']]);
      assert.equal(nav.querySelector('[aria-current="page"]').textContent, page === 'home' ? 'Home' : 'Services');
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

test('Services has three readable sections and theme, navigation and privacy work without a contact form', async () => {
  const fixture = setup('services');
  let stop;
  try {
    assert.deepEqual([...document.querySelectorAll('main > section')].map(n => n.id), ['services', 'proof', 'engage']);
    assert.equal(document.querySelectorAll('main details, main summary, main [hidden]').length, 0);
    assert.deepEqual(serviceGroups.map(group => ({
      ...group,
      services: group.services.map(({ paragraph, ...service }) => service),
    })), baselineContent.serviceGroups, 'Original categories, service titles and all 27 source capabilities remain intact');
    assert.equal(serviceGroups.flatMap(group => group.services.flatMap(service => service.bullets)).length, 27);
    const section = document.querySelector('#services');
    assert.equal(section.querySelectorAll('p').length, 9);
    assert.equal(section.querySelectorAll('p.service-paragraph').length, 9);
    assert.equal(section.querySelector('ul, ol, li, [role="list"], [role="listitem"], details, summary, [hidden], [inert], [aria-expanded]'), null);
    const articles = [...section.querySelectorAll('article.service-story')];
    assert.equal(articles.length, 3);
    assert.deepEqual([...section.querySelectorAll('span.service-name')].map(node => node.textContent), Object.keys(approvedServiceParagraphs));
    for (const [index, group] of serviceGroups.entries()) {
      const article = articles[index];
      const id = 'service-' + group.name.toLowerCase();
      assert.equal(article.getAttribute('aria-labelledby'), id + '-title');
      assert.ok(article.classList.contains('service-story--' + group.name.toLowerCase()));
      for (const suffix of ['title', 'detail']) assert.equal(document.querySelectorAll('#' + id + '-' + suffix).length, 1);
      assert.equal(article.querySelector('h2.category-title#' + id + '-title')?.textContent, group.name);
      const prose = article.querySelector('div.service-prose#' + id + '-detail');
      assert.ok(prose, 'Existing category detail anchor contains the paragraphs');
      const paragraphs = [...prose.querySelectorAll('p.service-paragraph')];
      assert.equal(paragraphs.length, 3);
      assert.equal(article.firstElementChild, prose, 'Restored v40 prose wrapper');
      assert.deepEqual([...prose.children].map(n => n.tagName), ['DIV', 'P', 'P']);
      assert.equal(article.querySelectorAll('.service-note, .service-schematic, .service-connectors, svg').length, 0, 'Rejected illustrations removed');
      assert.ok(prose.querySelector('.service-opening > h2.category-title'));
      for (const [serviceIndex, service] of group.services.entries()) {
        const expected = approvedServiceParagraphs[service.title];
        assert.equal(typeof expected, 'string', 'Every original service has approved complete copy');
        assert.equal(service.paragraph, expected, 'Canonical data retains the approved capability wording');
        assert.equal(paragraphs[serviceIndex].textContent, service.title + '. ' + expected, 'All capabilities and qualifiers are visible before JavaScript');
        const name = paragraphs[serviceIndex].querySelector('span.service-name');
        assert.equal(name?.textContent, service.title);
        assert.equal(paragraphs[serviceIndex].firstChild, name);
        assert.equal(name.childElementCount, 0);
        assert.equal(paragraphs[serviceIndex].closest('[aria-hidden="true"]'), null);
        assert.equal(name.getAttribute('data-service-tone'), null, 'Restored category-level v40 highlights');
      }
    }
    assert.equal(document.querySelectorAll('#proof .result-metric').length, 9);
    assert.equal(document.querySelectorAll('#proof .result-work-notes li').length, 5);
    const personioSystems = document.querySelector('article#personio-systems');
    assert.ok(personioSystems, 'Removing the Personio count must retain the complete card');
    assert.equal(personioSystems.querySelectorAll('.result-work-notes li').length, 3);
    assert.equal(personioSystems.querySelector('#result-personio-fields dd').textContent, 'Fields inventoried');
    assert.doesNotMatch(personioSystems.textContent, /1,?950/);
    assert.equal(document.querySelectorAll('#engage .engagement-option').length, 4);
    assert.equal(document.querySelector('.page-nav [aria-current="page"]').textContent, 'Services');
    assert.equal(document.querySelector('.engagement-cta').getAttribute('href'), '/#contact');
    assert.equal(document.querySelector('#contact-form'), null);
    stop = fixture.start();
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

test('Services prerender hydrates on its direct route without changing content or wrappers', async () => {
  const fixture = setup('services');
  const warnings = [], recoverable = [];
  const originalError = console.error;
  let root;
  const { act, createElement } = await import('react');
  try {
    const before = [...document.querySelectorAll('main > section')].map(n => n.outerHTML);
    console.error = (...args) => warnings.push(args.map(String).join(' '));
    const { hydrateRoot } = await import('react-dom/client');
    const { App } = await import('../.ssr/entry-server.mjs');
    await act(async () => { root = hydrateRoot(document.body, createElement(App, { page: 'services' }), { onRecoverableError: error => recoverable.push(error.message) }); });
    assert.deepEqual(warnings, []);
    assert.deepEqual(recoverable, []);
    assert.deepEqual([...document.querySelectorAll('main > section')].map(n => n.outerHTML), before);
    await act(async () => document.querySelector('.theme-toggle').click());
    assert.equal(document.documentElement.dataset.theme, 'dark');
  } finally {
    if (root) await act(async () => root.unmount());
    console.error = originalError; fixture.restore();
  }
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
