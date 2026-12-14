import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM, VirtualConsole } from 'jsdom';
import { initializeContactForm } from '../src/behavior/contact-form.js';
import { submitContact } from '../src/behavior/contact-submit.js';
import { contactContents } from '../src/gallery/contact.js';
import { contact } from '../src/data/contact-data.js';

const keys = ['name', 'company', 'email', 'message'];
const draft = {
  name: '  Jane Doe  ',
  company: '  Example & Co  ',
  email: '  jane@example.com  ',
  message: '  Help with our CPQ renewal flow.  ',
};
const payload = {
  name: 'Jane Doe',
  company: 'Example & Co',
  email: 'jane@example.com',
  message: 'Help with our CPQ renewal flow.',
};
const tick = () => new Promise(resolve => setTimeout(resolve, 0));
const deferred = () => {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
};

function setup(t) {
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', error => errors.push(error.message));
  const dom = new JSDOM(`<section id="contact">${contactContents(contact)}</section>`, {
    url: 'https://portfolio.example/',
    runScripts: 'outside-only',
    virtualConsole,
  });
  const { window } = dom;
  const { document } = window;
  const previous = new Map();
  for (const [key, value] of Object.entries({ window, document, navigator: window.navigator, localStorage: window.localStorage, sessionStorage: window.sessionStorage, XMLHttpRequest: window.XMLHttpRequest })) {
    previous.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  }
  const form = document.querySelector('#contact-form');
  const fields = Object.fromEntries(keys.map(key => [key, form.elements.namedItem(key)]));
  const cleanups = [];
  let resets = 0;
  form.addEventListener('reset', () => { resets += 1; });
  t.after(() => {
    for (const cleanup of cleanups.reverse()) cleanup();
    dom.window.close();
    for (const [key, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  });
  return {
    window, document, form, fields, errors,
    fieldset: form.querySelector('fieldset'),
    button: form.querySelector('[type="submit"]'),
    status: form.querySelector('#form-status'),
    get resets() { return resets; },
    start(options = {}) {
      const cleanup = initializeContactForm({ form, ...options });
      cleanups.push(cleanup);
      return cleanup;
    },
    fill(values = draft) {
      for (const key of keys) fields[key].value = values[key] ?? '';
    },
    values() { return Object.fromEntries(keys.map(key => [key, fields[key].value])); },
    submit() {
      const event = new window.Event('submit', { bubbles: true, cancelable: true });
      form.dispatchEvent(event);
      return event;
    },
  };
}

test('contact validates required fields and passes exactly four trimmed values', async t => {
  const fixture = setup(t);
  const submissions = [];
  assert.equal(fixture.fieldset.disabled, true, 'prerendered form waits for its handler');
  fixture.start({ submit: async value => { submissions.push(value); return { status: 'not-configured' }; } });
  assert.equal(fixture.fieldset.disabled, false);
  for (const [key, value] of [['name', '   '], ['email', ''], ['email', 'jane@'], ['message', '\n   \n']]) {
    fixture.fill({ ...draft, [key]: value });
    assert.equal(fixture.submit().defaultPrevented, true);
    assert.equal(fixture.fields[key].validity.valid, false, `${key} must be valid before submission`);
    assert.equal(submissions.length, 0);
    assert.equal(fixture.button.disabled, false);
  }
  fixture.fill();
  fixture.submit();
  await tick();
  assert.deepEqual(submissions, [payload]);
  assert.deepEqual(Object.keys(submissions[0]), keys, 'adapter receives no extra fields');
  fixture.fill({ ...draft, company: '   ' });
  fixture.submit();
  await tick();
  assert.deepEqual(submissions[1], { ...payload, company: '' }, 'company is optional');
});

test('Send is explained by a visible processing notice without an extra consent checkbox', t => {
  const fixture = setup(t);
  assert.equal(fixture.form.getAttribute('aria-describedby'), 'contact-privacy-note');
  const notice = fixture.document.querySelector('#contact-privacy-note');
  assert.match(notice.textContent, /By sending, you agree LetsAimIt may use your details to respond/);
  assert.match(notice.textContent, /approved admins/);
  assert.equal(notice.closest('[hidden], [inert], [aria-hidden="true"]'), null);
  assert.equal(fixture.form.querySelector('input[type=checkbox]'), null);
});

test('default adapter is not configured and leaves the draft without sending or resetting', async t => {
  const fixture = setup(t);
  const sideEffects = [];
  const record = name => () => { sideEffects.push(name); throw new Error(`Unexpected ${name}`); };
  t.mock.method(globalThis, 'fetch', record('fetch'));
  fixture.window.fetch = record('window.fetch');
  t.mock.method(fixture.window.XMLHttpRequest.prototype, 'open', record('XMLHttpRequest'));
  fixture.window.navigator.sendBeacon = record('sendBeacon');
  t.mock.method(fixture.window.Storage.prototype, 'setItem', record('storage write'));
  t.mock.method(fixture.window, 'open', record('window.open'));
  assert.deepEqual(await submitContact(Object.freeze({ ...payload })), { status: 'not-configured' });
  fixture.start();
  fixture.fill();
  const before = fixture.values();
  assert.equal(fixture.submit().defaultPrevented, true);
  await tick();
  assert.deepEqual(fixture.values(), before);
  assert.equal(fixture.resets, 0);
  assert.equal(fixture.status.textContent, 'Message not sent. Please use email below.');
  assert.equal(fixture.button.disabled, false);
  assert.equal(fixture.button.textContent, 'Send message');
  assert.equal(fixture.form.hasAttribute('aria-busy'), false);
  assert.equal(fixture.window.location.href, 'https://portfolio.example/');
  assert.deepEqual(sideEffects, []);
  assert.deepEqual(fixture.errors, [], 'no unsupported navigation was attempted');
});

test('thrown, missing and unknown results preserve values and report unconfirmed delivery', async t => {
  const fixture = setup(t);
  let outcome;
  fixture.start({ submit: async () => outcome() });
  fixture.fill();
  const before = fixture.values();
  for (outcome of [() => { throw new Error('Unavailable'); }, () => undefined, () => ({ status: 'accepted' })]) {
    fixture.submit();
    await tick();
    assert.deepEqual(fixture.values(), before);
    assert.equal(fixture.resets, 0);
    assert.equal(fixture.status.textContent, 'We couldn’t confirm your message. Your details are still here; please retry.');
    assert.equal(fixture.button.disabled, false);
    assert.equal(fixture.form.hasAttribute('aria-busy'), false);
  }
  fixture.fields.message.dispatchEvent(new fixture.window.Event('input', { bubbles: true }));
  assert.equal(fixture.status.textContent, '', 'editing clears the stale result');
});

test('confirmed sent response resets an unchanged draft and restores the submit action', async t => {
  const fixture = setup(t);
  fixture.start({ submit: async () => ({ status: 'sent' }) });
  fixture.fill();
  fixture.submit();
  assert.equal(fixture.form.getAttribute('aria-busy'), 'true');
  assert.equal(fixture.button.disabled, true);
  assert.equal(fixture.button.textContent, 'Sending…');
  await tick();
  assert.deepEqual(fixture.values(), { name: '', company: '', email: '', message: '' });
  assert.equal(fixture.resets, 1);
  assert.equal(fixture.status.textContent, 'Message received. The admin team can now respond by email.');
  assert.equal(fixture.button.disabled, false);
  assert.equal(fixture.button.textContent, 'Send message');
  assert.equal(fixture.form.hasAttribute('aria-busy'), false);
});

test('pending submission ignores duplicates and accepts a retry after completion', async t => {
  const fixture = setup(t);
  const requests = [deferred(), deferred()];
  let calls = 0;
  fixture.start({ submit: () => requests[calls++].promise });
  fixture.fill();
  fixture.submit();
  assert.equal(fixture.submit().defaultPrevented, true);
  assert.equal(calls, 1);
  assert.equal(fixture.button.disabled, true);
  requests[0].resolve({ status: 'not-configured' });
  await tick();
  fixture.submit();
  assert.equal(calls, 2, 'settled submission releases the pending guard');
  requests[1].resolve({ status: 'not-configured' });
  await tick();
  assert.equal(fixture.resets, 0);
  assert.equal(fixture.button.disabled, false);
});

test('server field validation preserves the draft and focuses the field for correction', async t => {
  const fixture = setup(t);
  fixture.start({ submit: async () => ({ status: 'failed', field: 'email' }) });
  fixture.fill();
  const before = fixture.values();
  fixture.submit();
  await tick();
  assert.deepEqual(fixture.values(), before);
  assert.equal(fixture.resets, 0);
  assert.equal(fixture.document.activeElement, fixture.fields.email);
  assert.match(fixture.status.textContent, /please retry/);
});

test('edits made while pending survive a confirmed sent response', async t => {
  const fixture = setup(t);
  const request = deferred();
  fixture.start({ submit: () => request.promise });
  fixture.fill();
  fixture.submit();
  fixture.fields.message.value = 'A new question written while the first note was pending.';
  fixture.fields.message.dispatchEvent(new fixture.window.Event('input', { bubbles: true }));
  fixture.fields.company.value = 'New company';
  fixture.fields.company.dispatchEvent(new fixture.window.Event('change', { bubbles: true }));
  const edited = fixture.values();
  request.resolve({ status: 'sent' });
  await tick();
  assert.deepEqual(fixture.values(), edited);
  assert.equal(fixture.resets, 0);
  assert.equal(fixture.status.textContent, 'Message received. Your new edits have been kept.');
  assert.equal(fixture.button.disabled, false);
});

test('cleanup removes listeners and prevents a late response from changing the draft', async t => {
  const fixture = setup(t);
  const request = deferred();
  let calls = 0;
  const cleanup = fixture.start({ submit: () => { calls += 1; return request.promise; } });
  fixture.fill();
  const before = fixture.values();
  fixture.submit();
  cleanup();
  cleanup();
  assert.equal(fixture.fieldset.disabled, true);
  assert.equal(fixture.button.disabled, false);
  assert.equal(fixture.button.textContent, 'Send message');
  assert.equal(fixture.form.hasAttribute('aria-busy'), false);
  request.resolve({ status: 'sent' });
  await tick();
  assert.deepEqual(fixture.values(), before);
  assert.equal(fixture.resets, 0);
  assert.equal(fixture.status.textContent, '');
  assert.equal(fixture.submit().defaultPrevented, false, 'submit listener was removed');
  assert.equal(calls, 1);
});

test('reinitializing the same form leaves one active controller', async t => {
  const fixture = setup(t);
  let oldCalls = 0, newCalls = 0;
  const previousCleanup = fixture.start({ submit: async () => { oldCalls += 1; return { status: 'not-configured' }; } });
  fixture.start({ submit: async () => { newCalls += 1; return { status: 'not-configured' }; } });
  assert.equal(fixture.fieldset.disabled, false);
  fixture.fill();
  fixture.submit();
  await tick();
  assert.equal(oldCalls, 0);
  assert.equal(newCalls, 1);
  previousCleanup();
  fixture.submit();
  await tick();
  assert.equal(oldCalls, 0);
  assert.equal(newCalls, 2, 'old cleanup cannot remove the current controller');
});

test('initialization without a contact form is a safe no-op', t => {
  const fixture = setup(t);
  fixture.document.body.innerHTML = '<main><h1>Services</h1></main>';
  const cleanup = initializeContactForm();
  assert.equal(typeof cleanup, 'function');
  assert.doesNotThrow(() => { cleanup(); cleanup(); });
  assert.doesNotThrow(() => initializeContactForm({ form: null })());
});
