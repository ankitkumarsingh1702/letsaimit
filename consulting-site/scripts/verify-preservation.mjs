import { parse } from 'parse5';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const manifest = JSON.parse(await readFile('reference/preservation-manifest.json', 'utf8'));
const original = parse(await readFile('reference/current-published/index.html', 'utf8'));
const converted = parse(await readFile('dist/index.html', 'utf8'));
const find = (node, name) => node.nodeName === name ? node : (node.childNodes || []).map(n => find(n, name)).find(Boolean);
function canonical(node) {
  if (node.nodeName === '#comment') return null;
  if (node.nodeName === '#text') {
    const value = node.value.replace(/\s+/g, ' ');
    return value.trim() ? { text: value } : null;
  }
  return {
    tag: node.nodeName,
    attrs: Object.fromEntries((node.attrs || []).map(a => [a.name, a.value]).sort(([a], [b]) => a.localeCompare(b))),
    children: (node.childNodes || []).map(canonical).filter(Boolean),
  };
}
const oldBody = canonical(find(original, 'body'));
const newBody = canonical(find(converted, 'body'));
function firstDifference(a, b, path = 'body') {
  if (Object.is(a, b)) return null;
  if (typeof a !== typeof b || a == null || b == null || typeof a !== 'object') {
    return { path, original: a, react: b };
  }
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const difference = firstDifference(a[key], b[key], `${path}.${key}`);
    if (difference) return difference;
  }
  return null;
}
const difference = firstDifference(oldBody, newBody);
if (difference) throw new Error(`React markup differs: ${JSON.stringify(difference)}`);

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
for (const item of manifest.assets) {
  assert.equal(hash(await readFile(`public/${item.path}`)), item.sha256, `Source asset changed: ${item.path}`);
  assert.equal(hash(await readFile(`dist/${item.path}`)), item.sha256, `Build asset changed: ${item.path}`);
}
const report = {
  sourceCommit: manifest.sourceCommit,
  bodyMarkupEquivalent: true,
  comparison: 'Same element order, attributes, classes, IDs and text. Only formatting whitespace and framework comments are ignored.',
  exactAssetsAndStylesheets: manifest.assets.length,
  cssByteForByte: true,
  assetsByteForByte: true,
  additionalLayoutWrappers: 0,
  prerenderedWithoutJavaScript: true,
  videoElements: manifest.videoElements,
};
await mkdir('docs', { recursive: true });
await writeFile('docs/preservation-report.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
