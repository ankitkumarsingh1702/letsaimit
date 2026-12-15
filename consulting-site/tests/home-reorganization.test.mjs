import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';

const documentFor = async path => new JSDOM(await readFile(new URL(path, import.meta.url), 'utf8'), { url: 'https://portfolio.example/' }).window.document;
const home = await documentFor('../dist/index.html');
const experience = await documentFor('../dist/services/index.html');
const original = await documentFor('../reference/current-published/index.html');

test('Home offers the complete advisory journey while the original work history belongs to Experience', () => {
  assert.deepEqual([...home.querySelector('main').children].map(node => node.id || node.classList[0]), ['hero', 'credibility', 'leaks', 'services', 'proof', 'engage', 'recommendations', 'contact']);
  assert.deepEqual([...experience.querySelector('main').children].map(node => node.id), ['experience']);
  assert.equal(home.querySelector('#experience'), null);
  assert.equal(home.querySelector('.work-strip'), null);
  assert.equal(home.querySelectorAll('h1').length, 1);
  assert.equal(experience.querySelectorAll('h1').length, 1);
  assert.equal(experience.querySelector('h1').textContent, 'Work experience');
  assert.deepEqual([...experience.querySelectorAll('.career-gallery-title')].map(node => node.textContent), [...original.querySelectorAll('.career-gallery-title')].map(node => node.textContent));
  for (const doc of [home, experience]) {
    const ids = [...doc.querySelectorAll('[id]')].map(node => node.id);
    assert.equal(new Set(ids).size, ids.length, 'Moved sections have no duplicate ids');
  }
  for (const link of experience.querySelectorAll('.career-gallery-launch[href^="/#"]')) assert.ok(home.getElementById(link.hash.slice(1)), 'Every cross-page career result target exists on Home');
  assert.equal(home.querySelector('.hero-cta').href, 'https://calendar.app.google/U41uRb5JkxNTtpQ98');
  assert.equal(home.querySelector('.hero-services-link').getAttribute('href'), '#services');
  assert.equal(home.querySelectorAll('#contact-form input:not([type="hidden"]), #contact-form textarea').length, 4);
});

test('Credibility retains the three approved facts and Personio separates findings from future targets', () => {
  const cards = [...home.querySelectorAll('#credibility .credibility-card')];
  assert.equal(cards.length, 3);
  for (const [index, phrases] of [['19 yrs', 'Industry experience'], ['$1.7B', 'Migration program'], ['50%', 'Faster quoting']].entries()) for (const phrase of phrases) assert.ok(cards[index].textContent.includes(phrase));
  const facts = home.querySelector('#personio').textContent + ' ' + home.querySelector('#personio-systems').textContent;
  for (const value of ['€646K', '1,233', '80%+', '12,200']) assert.ok(facts.includes(value));
  assert.match(facts, /exposure|risk/i);
  assert.match(facts, /rework/i);
  assert.match(facts, /target/i);
  assert.match(facts, /requirements/i);
  assert.doesNotMatch(facts, /saved €646K|saved 1,233|achieved 80%|63,540|1,950|32\.4%|62\.5%/i);
});
