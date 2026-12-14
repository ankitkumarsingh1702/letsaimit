import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { initializePortfolio } from '../src/behavior/portfolio.js';

const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const servicesHtml = await readFile(new URL('../dist/services/index.html', import.meta.url), 'utf8');
const tick = () => new Promise(resolve => setTimeout(resolve, 0));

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

test('contact form validates, composes the exact email draft, and resets copy state', async () => {
  const fixture = setup();
  const stop = fixture.start();
  try {
    const form = document.querySelector('#contact-form');
    const submit = () => form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    assert.equal(form.querySelector('fieldset').disabled, false);
    submit();
    assert.equal(fixture.navigations.length, 0, 'empty required fields must not open a draft');
    const values = { name: '  Jane Doe  ', company: '  Example & Co  ', email: 'jane@example.com', message: '  Help with our CPQ renewal flow.  ' };
    for (const [key, value] of Object.entries(values)) form.elements.namedItem(key).value = value;
    submit();
    assert.equal(fixture.navigations.length, 1);
    const expectedBody = 'Hi Dhiraj,\n\nHelp with our CPQ renewal flow.\n\nJane Doe\nExample & Co\njane@example.com';
    const draft = new URL(fixture.navigations[0]);
    assert.equal(draft.protocol, 'mailto:');
    assert.equal(draft.pathname, 'dhirajkmishra184@gmail.com');
    assert.equal(draft.searchParams.get('subject'), 'Lead-to-Cash conversation — Example & Co');
    assert.equal(draft.searchParams.get('body'), expectedBody);
    assert.equal(document.querySelector('.copy-message').hidden, false);
    document.querySelector('.copy-message').click();
    await tick();
    assert.equal(fixture.copies.at(-1), expectedBody);
    form.elements.namedItem('message').dispatchEvent(new window.Event('input', { bubbles: true }));
    assert.equal(document.querySelector('.copy-message').hidden, true);
    assert.equal(document.querySelector('#form-status').textContent, '');

    form.elements.namedItem('name').value = '   ';
    submit();
    assert.equal(fixture.navigations.length, 1);
    assert.equal(document.querySelector('#form-status').textContent, 'Please add your name and a short note.');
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

test('header navigation supports disclosure, Escape, links, outside dismissal and cleanup', async () => {
  const fixture = setup();
  let stop = fixture.start();
  try {
    const menu = document.querySelector('.header-menu');
    const toggle = menu.querySelector('summary');
    const toggleAndWait = () => new Promise(resolve => {
      menu.addEventListener('toggle', resolve, { once: true });
      toggle.click();
    });
    await toggleAndWait();
    assert.equal(menu.open, true);
    assert.equal(toggle.getAttribute('aria-expanded'), 'true');
    assert.equal(toggle.getAttribute('aria-label'), 'Close navigation menu');
    menu.querySelector('.theme-toggle').click();
    assert.equal(menu.open, true, 'appearance control keeps navigation open');
    assert.equal(document.documentElement.dataset.theme, 'dark');
    document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    assert.equal(menu.open, false);
    assert.equal(toggle.getAttribute('aria-expanded'), 'false');
    assert.equal(document.activeElement, toggle, 'Escape restores focus to the menu control');
    await toggleAndWait();
    menu.querySelector('a[href="#experience"]').click();
    assert.equal(menu.open, false, 'following a destination closes navigation');
    await toggleAndWait();
    document.querySelector('#hero-title').click();
    assert.equal(menu.open, false, 'a click outside the disclosure closes navigation');
    await toggleAndWait();
    stop(); stop = undefined;
    document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    assert.equal(menu.open, true, 'unmount removes global navigation listeners');
  } finally {
    stop?.();
    fixture.restore();
  }
});


test('Services has four readable sections and theme, navigation and privacy work without a contact form', async () => {
  const fixture = setup('services');
  let stop;
  try {
    assert.deepEqual([...document.querySelectorAll('main > section')].map(n => n.id), ['services', 'proof', 'personio', 'engage']);
    assert.equal(document.querySelectorAll('main details, main summary, main [hidden]').length, 0);
    assert.equal(document.querySelectorAll('#services .service-scope li').length, 27);
    assert.equal(document.querySelectorAll('#proof .result-metric').length, 6);
    assert.equal(document.querySelectorAll('#personio .result-work-notes li').length, 5);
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
    const menu = document.querySelector('.header-menu');
    menu.open = true;
    document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    assert.equal(menu.open, false);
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
