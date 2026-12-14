import { parse } from 'parse5';
import { JSDOM } from 'jsdom';
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const baseline = await readFile('docs/history/version-27/native-index.html', 'utf8');
const current = await readFile('reference/current-published/index.html', 'utf8');
function canonical(node) {
  if (node.nodeName === '#comment' || (node.attrs || []).some(a => a.name === 'id' && a.value === 'contact')) return null;
  if (node.nodeName === '#text') {
    const value = node.value.replace(/\s+/g, ' ');
    return value.trim() ? { text: value } : null;
  }
  return { tag: node.nodeName, attrs: Object.fromEntries((node.attrs || []).map(a=>[a.name,a.value]).sort(([a],[b])=>a.localeCompare(b))), children:(node.childNodes||[]).map(canonical).filter(Boolean) };
}
const findBody = n => n.nodeName === 'body' ? n : (n.childNodes || []).map(findBody).find(Boolean);
assert.deepEqual(canonical(findBody(parse(current))),canonical(findBody(parse(baseline))), 'Every body element outside #contact must remain exact');
const dom = new JSDOM(current); const old = new JSDOM(baseline);
const d=dom.window.document; const oldD=old.window.document;
const section=d.querySelector('#contact'); const oldSection=oldD.querySelector('#contact');
assert.equal(section.querySelectorAll('h2').length,1);
assert.equal(section.querySelector('header').outerHTML,oldSection.querySelector('header').outerHTML, 'Shared title and introductory copy unchanged');
assert.equal(section.querySelector('.email-address').getAttribute('href'), oldSection.querySelector('.email-address').getAttribute('href'));
assert.equal(section.querySelector('.email-address').textContent, oldSection.querySelector('.email-address').textContent);
assert.equal(section.querySelector('.copy-email').getAttribute('data-email'), oldSection.querySelector('.copy-email').getAttribute('data-email'));
assert.equal(section.querySelectorAll('.copy-email').length,1);
assert.equal(section.querySelector('form').outerHTML, oldSection.querySelector('form').outerHTML, 'Exact form fields, limits, labels, draft explanation and fallback controls preserved');
assert.equal(section.querySelector('noscript').innerHTML, oldSection.querySelector('noscript').innerHTML);
assert.equal(section.querySelector('.contact-mail-badge').getAttribute('aria-hidden'),'true');
assert.equal(section.querySelector('.contact-fold-art').getAttribute('aria-hidden'),'true');
assert.equal(section.querySelector('.contact-mail-badge').querySelector('a,button'),null);
assert.equal(d.querySelector('#engage'),null);
const ids=[...d.querySelectorAll('[id]')].map(x=>x.id);
assert.equal(ids.length,new Set(ids).size,'No duplicate IDs');
const links=[...d.querySelectorAll('a[href^="#"]')].filter(x=>x.getAttribute('href').length>1);
for(const link of links)assert.ok(d.getElementById(link.getAttribute('href').slice(1)),`Missing destination ${link.getAttribute('href')}`);
assert.equal(await readFile('docs/history/version-27/native-app.js','utf8'),await readFile('reference/current-published/app.js','utf8'),'Native interaction code unchanged');
const result={baselineCommit:'f2573a7b152b91d1b6de5414a778155d87d07879',baselineVersion:27,changedSection:'contact',unaffectedBodyIdentical:true,comparison:'Parsed body equivalence excluding only #contact; formatting whitespace and comments ignored.',contact:{sharedHeadingAndIntroPreserved:true,literalEmailPreserved:true,copyEmailDestinationPreserved:true,formMarkupByteForByte:true,formFields:4,fieldLimits:[100,140,200,5000],draftAndCopyFallbackPreserved:true,noScriptEmailFallbackPreserved:true,decorativeArtNotInteractive:true},nativeBehaviorUnchanged:true,engageStillAbsent:true,fragmentLinksValid:links.length,duplicateIds:0};
await writeFile('docs/scoped-revision-check.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
dom.window.close(); old.window.close();
