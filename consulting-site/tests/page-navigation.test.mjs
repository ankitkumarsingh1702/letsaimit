import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { legacyRouteScript, legacyDestination, pageForPath } from '../src/gallery/page-navigation.js';

test('old bookmarks keep their query and exact target on the new Services route', () => {
  for (const hash of ['#services','#proof','#personio','#engage','#result-salesforce','#result-pebl-self-serve','#result-intuit']) {
    const redirects = [], events = {};
    const location = { pathname:'/', hash, search:'?ref=portfolio', replace: url=>redirects.push(url) };
    vm.runInNewContext(legacyRouteScript, { location, addEventListener:(name,fn)=>{events[name]=fn;} });
    assert.deepEqual(redirects, ['/services/?ref=portfolio'+hash]);
    assert.equal(legacyDestination('/',hash,'?ref=portfolio'), redirects[0]);
    location.hash='#contact'; events.hashchange();
    assert.equal(redirects.length,1,'Home destinations never redirect');
    location.pathname='/services/'; location.hash=hash; events.hashchange();
    assert.equal(redirects.length,1,'Services never redirects to itself');
  }
  assert.equal(pageForPath('/services'),'services');
  assert.equal(pageForPath('/services/'),'services');
  assert.equal(pageForPath('/services/index.html'),'services');
  assert.equal(pageForPath('/'),'home');
  assert.equal(legacyDestination('/index.html','#proof'),'/services/#proof');
});
