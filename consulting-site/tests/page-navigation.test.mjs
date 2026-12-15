import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { legacyRouteScript, legacyDestination, pageForPath, serviceHref } from '../src/gallery/page-navigation.js';

const homeAnchors = ['#services', '#proof', '#personio', '#personio-systems', '#engage', '#result-salesforce', '#result-pebl-self-serve', '#result-intuit', '#service-systems-detail'];
function simulate(pathname, hash, search = '?ref=portfolio') {
  const redirects = [], events = {};
  const location = { pathname, hash, search, replace: url => redirects.push(url) };
  vm.runInNewContext(legacyRouteScript, { location, addEventListener: (name, fn) => { events[name] = fn; } });
  return { redirects, location, events };
}

test('old Services bookmarks reach their moved Home sections without redirect loops or losing query/hash', () => {
  for (const hash of homeAnchors) {
    for (const path of ['/services', '/services/', '/services/index.html']) {
      const f = simulate(path, hash);
      assert.deepEqual(f.redirects, ['/?ref=portfolio' + hash]);
      assert.equal(legacyDestination(path, hash, '?ref=portfolio'), f.redirects[0]);
    }
    const f = simulate('/', hash);
    assert.deepEqual(f.redirects, []);
    f.events.hashchange();
    assert.deepEqual(f.redirects, [], 'A Home section never redirects away from its owning page');
    assert.equal(serviceHref(hash), '/' + hash);
  }
});

test('old Home work-history bookmarks reach Experience; contact and unrelated links remain on their page', () => {
  for (const hash of ['#experience', '#career-gallery-intuit-detail']) {
    const f = simulate('/', hash);
    assert.deepEqual(f.redirects, ['/services/?ref=portfolio' + hash]);
    assert.equal(legacyDestination('/', hash, '?ref=portfolio'), f.redirects[0]);
    f.location.pathname = '/services/';
    f.events.hashchange();
    assert.equal(f.redirects.length, 1);
  }
  for (const path of ['/', '/services/']) for (const hash of ['#contact', '#top', '#unknown']) {
    assert.deepEqual(simulate(path, hash).redirects, []);
    assert.equal(legacyDestination(path, hash), null);
  }
  assert.equal(pageForPath('/services'), 'services');
  assert.equal(pageForPath('/services/'), 'services');
  assert.equal(pageForPath('/services/index.html'), 'services');
  assert.equal(pageForPath('/'), 'home');
  assert.equal(serviceHref('https://example.com/'), 'https://example.com/');
});
