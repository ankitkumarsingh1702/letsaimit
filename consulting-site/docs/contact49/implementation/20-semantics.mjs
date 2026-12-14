// Run: node contact49/implementation/20-semantics.mjs [native-dist-directory]
// Static DOM/declaration checks only; no scripts, requests, or browser are run.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(resolve(here, '../../react-work/dhiraj-portfolio-react/package.json'));
const { JSDOM } = require('jsdom');
const dist = resolve(process.argv[2] || resolve(here, '../../dhiraj-portfolio/.sites-checkout/dist'));
const html = readFileSync(resolve(dist, 'index.html'), 'utf8');
const css = readFileSync(resolve(dist, 'contact-editorial.css'), 'utf8');
const document = new JSDOM(html).window.document;
const contact = document.querySelector('#contact');
const checks = [];
const check = (name, pass, evidence) => checks.push({ name, pass: Boolean(pass), evidence });
const text = node => node?.textContent.replace(/\s+/g, ' ').trim() ?? '';
const all = (selector, root = contact) => [...(root?.querySelectorAll(selector) ?? [])];
const attrs = (node, values) => !!node && Object.entries(values).every(([k, v]) => node.getAttribute(k) === v);
const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)];
const declarations = selector => Object.fromEntries((rules.find(m => m[1].trim().split(/\s*,\s*/).includes(selector))?.[2] ?? '').split(';').filter(s => s.includes(':')).map(s => { const i = s.indexOf(':'); return [s.slice(0, i).trim(), s.slice(i + 1).trim()]; }));
const hasCSS = (selector, expected) => Object.entries(expected).every(([k, v]) => declarations(selector)[k] === v);
const form = contact?.querySelector('#contact-form');
const fields = all('input, textarea, select', form);
const expected = [
  ['Name', 'name', 'INPUT', 'text', 'name', true],
  ['Company', 'company', 'INPUT', 'text', 'organization', false],
  ['Work email', 'email', 'INPUT', 'email', 'email', true],
  ['How can I help?', 'message', 'TEXTAREA', null, null, true],
];
check('Named contact section and form', all('#contact', document).length === 1 && text(document.querySelector('#contact-title')) === 'Get in touch' && attrs(contact, { 'aria-labelledby': 'contact-title' }) && attrs(form, { 'aria-labelledby': 'contact-title' }), 'Get in touch / contact-title');
check('Exactly four fields and labels', fields.length === 4 && all('label', form).length === 4 && fields.map(f => f.name).join(',') === 'name,company,email,message', fields.map(f => f.name));
for (const [labelText, name, tag, type, autocomplete, required] of expected) {
  const field = fields.find(f => f.name === name), label = field?.closest('label');
  check(`${name}: label, for, id and name`, text(label) === labelText && attrs(field, { id: `contact-${name}`, name }) && label?.htmlFor === field?.id && label?.control === field && all(`#contact-${name}`, document).length === 1, { label: text(label), for: label?.htmlFor, id: field?.id, name: field?.name });
  check(`${name}: type, required and autocomplete`, field?.tagName === tag && field?.getAttribute('type') === type && field?.required === required && field?.getAttribute('autocomplete') === autocomplete, { type: field?.getAttribute('type'), required: field?.required, autocomplete: field?.getAttribute('autocomplete') });
}
check('Fields directly present without disclosure or hidden markup', fields.every(f => !f.closest('[hidden], [aria-hidden="true"], details')) && all('details').length === 0, 'No hidden or disclosure ancestors');
check('Name and Company share the desktop row', all('.form-two', form).length === 1 && all('.form-two input', form).map(f => f.name).join(',') === 'name,company', 'name,company');
check('One surface and initially disabled fieldset', all('.contact-surface').length === 1 && form?.parentElement.classList.contains('contact-surface') && all('fieldset', form).length === 1 && form?.querySelector('fieldset')?.disabled && fields.every(f => f.closest('fieldset') === form.querySelector('fieldset')), 'Disabled in static HTML; handler enablement is outside scope');
const submit = form?.querySelector('button[type="submit"]'), status = form?.querySelector('#form-status');
check('Single standard submit action', all('button', form).length === 1 && text(submit) === 'Send message' && !form?.getAttribute('action')?.startsWith('mailto:'), text(submit));
check('Empty polite, atomic status', attrs(status, { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }) && text(status) === '', status?.outerHTML);
check('No placeholders or delivery promise in initial content', all('[placeholder]').length === 0 && text(contact) === 'Get in touch Name Company Work email How can I help? Send message LinkedIn Email', text(contact));
const direct = contact?.querySelector('.contact-direct'), links = all('a', direct), copy = direct?.querySelector('button.copy-email');
const email = 'dhirajkmishra184@gmail.com', linkedIn = 'https://www.linkedin.com/in/dhiraj-mishra-20274717';
check('Only two links and one copy button below the form', all('a').length === 2 && links.length === 2 && all('button').length === 2 && all('button', direct).length === 1 && [...(direct?.children ?? [])].map(n => n.tagName).join(',') === 'A,A,BUTTON' && direct?.previousElementSibling?.classList.contains('contact-surface'), links.map(a => ({ label: text(a), href: a.getAttribute('href') })));
check('Exact LinkedIn profile with rel me', attrs(links[0], { href: linkedIn, 'aria-label': 'Dhiraj Mishra on LinkedIn' }) && links[0]?.relList.contains('me') && text(links[0]) === 'LinkedIn', links[0]?.outerHTML);
check('Exact mailto with accessible address', attrs(links[1], { href: `mailto:${email}`, 'aria-label': `Email Dhiraj Mishra: ${email}` }) && text(links[1]) === 'Email', links[1]?.getAttribute('href'));
check('Copy button has real address and accessible name', attrs(copy, { type: 'button', 'data-email': email, 'aria-label': 'Copy email address' }) && !copy?.closest('form') && text(copy) === '', copy?.getAttribute('aria-label'));
const images = all('img', links[0]), sources = ['/assets/brands/linkedin.svg', '/assets/brands/linkedin-white.png'];
check('Bundled LinkedIn variants are decorative and 18px', images.length === 2 && images.every((img, i) => attrs(img, { src: sources[i], alt: '', width: '18', height: '18' }) && img.classList.contains(i ? 'brand-variant-dark' : 'brand-variant-light') && !img.hasAttribute('tabindex')), images.map(img => img.getAttribute('src')));
const baselineFiles = JSON.parse(readFileSync(resolve(here, '../baseline-v48/production-manifest.json'), 'utf8')).files;
check('LinkedIn assets match existing v48 bundle', sources.every(src => { const path = src.slice(1), built = resolve(dist, path), baseline = baselineFiles.find(file => file.path === path); if (!existsSync(built) || !baseline) return false; const bytes = readFileSync(built); return bytes.length === baseline.bytes && createHash('sha256').update(bytes).digest('hex') === baseline.sha256; }), { sources, comparison: 'Exact bytes and SHA-256 against the pinned v48 production inventory; images are not duplicated in the baseline snapshot.' });
const svg = all('svg', direct);
check('Mail and copy icons are decorative and nonfocusable', svg.length === 2 && svg.every(icon => attrs(icon, { 'aria-hidden': 'true', focusable: 'false', width: '18', height: '18' }) && !icon.hasAttribute('tabindex')), svg.map(icon => ({ hidden: icon.getAttribute('aria-hidden'), focusable: icon.getAttribute('focusable') })));
check('Centered social-row CSS declarations', hasCSS('#contact .contact-direct', { display: 'flex', 'align-items': 'center', 'justify-content': 'center', 'flex-wrap': 'wrap' }), declarations('#contact .contact-direct'));
check('Link and copy icon alignment declarations', ['#contact .contact-direct-link', '#contact .copy-email'].every(selector => hasCSS(selector, { display: 'inline-flex', 'align-items': 'center', 'justify-content': 'center' })), 'inline-flex / align-items:center / justify-content:center');
check('18px icon sizing declarations', ['#contact .contact-direct-link img', '#contact .contact-icon'].every(selector => hasCSS(selector, { width: '18px', height: '18px', flex: '0 0 18px' })), '18×18px');
check('44px copy target declarations', hasCSS('#contact .copy-email', { width: '44px', 'min-width': '44px', height: '44px', 'min-height': '44px' }), '44×44px');
check('Paper decoration has no textual or pointer semantics', ['#contact .contact-surface::before', '#contact .contact-surface::after'].every(selector => hasCSS(selector, { content: "''", 'pointer-events': 'none' })), 'Empty pseudo-elements; pointer-events:none');
const failed = checks.filter(check => !check.pass);
const report = { checkedAt: new Date().toISOString(), input: resolve(dist, 'index.html'), htmlSha256: createHash('sha256').update(html).digest('hex'), cssSha256: createHash('sha256').update(css).digest('hex'), scope: 'Static built HTML and first matching CSS declarations; no rendered-layout, clipboard, runtime-submission, delivery, network or search-ranking claims.', passed: checks.length - failed.length, failed: failed.length, checks };
const output = resolve(here, 'result20-semantics.json');
writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ output, passed: report.passed, failed: report.failed, failures: failed.map(check => check.name) }));
process.exitCode = failed.length ? 1 : 0;
