#!/usr/bin/env node
// Read-only source audit. Only the requested JSON evidence file is written.
// Usage: node 19-sync-check.mjs [--native-root PATH] [--react-root PATH] [--output PATH]
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const workspace = resolve(scriptDirectory, '../..');
const options = {
  '--native-root': resolve(workspace, 'dhiraj-portfolio/.sites-checkout'),
  '--react-root': resolve(workspace, 'react-work/dhiraj-portfolio-react'),
  '--output': resolve(scriptDirectory, '19-parity.json'),
};
const args = process.argv.slice(2);
for (let index = 0; index < args.length; index += 2) {
  if (!(args[index] in options) || !args[index + 1] || args[index + 1].startsWith('--')) {
    console.error('Usage: node 19-sync-check.mjs [--native-root PATH] [--react-root PATH] [--output PATH]');
    process.exit(2);
  }
  options[args[index]] = resolve(args[index + 1]);
}

const startedAt = new Date().toISOString();
const nativeRoot = options['--native-root'];
const reactRoot = options['--react-root'];
const nativeFile = (path) => ({ copy: 'native', path: resolve(nativeRoot, path) });
const reactFile = (copy, path) => ({ copy, path: resolve(reactRoot, path) });
const definitions = [
  {
    asset: 'contact.js',
    copies: [nativeFile('contact.js'), reactFile('src/gallery', 'src/gallery/contact.js'), reactFile('reference', 'reference/contact.js')],
  },
  {
    asset: 'contact-editorial.css',
    manifestAsset: 'contact-editorial.css',
    copies: [nativeFile('dist/contact-editorial.css'), reactFile('public', 'public/contact-editorial.css'), reactFile('dist', 'dist/contact-editorial.css'), reactFile('reference/current-published', 'reference/current-published/contact-editorial.css')],
  },
  ...['contact-form.js', 'contact-submit.js'].map((asset) => ({
    asset,
    manifestAsset: asset,
    copies: [nativeFile(`dist/${asset}`), reactFile('src/behavior', `src/behavior/${asset}`), reactFile('public', `public/${asset}`), reactFile('dist', `dist/${asset}`), reactFile('reference/current-published', `reference/current-published/${asset}`)],
  })),
  {
    asset: 'app.js',
    copies: [nativeFile('dist/app.js'), reactFile('reference/current-published', 'reference/current-published/app.js')],
  },
];

const hash = (buffer) => createHash('sha256').update(buffer).digest('hex');
const snapshots = new Map();
await Promise.all(definitions.flatMap(({ copies }) => copies).map(async ({ path }) => {
  try {
    const buffer = await readFile(path);
    snapshots.set(path, { buffer, bytes: buffer.length, sha256: hash(buffer) });
  } catch (error) {
    snapshots.set(path, { error: { code: error.code ?? 'READ_ERROR', message: error.message } });
  }
}));

function firstDifferentByte(left, right) {
  const sharedLength = Math.min(left.length, right.length);
  for (let index = 0; index < sharedLength; index++) {
    if (left[index] !== right[index]) return index;
  }
  return left.length === right.length ? null : sharedLength;
}

const groups = definitions.map(({ asset, copies }) => {
  const baseline = snapshots.get(copies[0].path);
  const comparisons = copies.slice(1).map((copy) => {
    const candidate = snapshots.get(copy.path);
    const readable = !baseline.error && !candidate.error;
    return {
      baseline: copies[0].path,
      candidate: copy.path,
      match: readable && baseline.buffer.equals(candidate.buffer),
      ...(readable ? { firstDifferentByte: firstDifferentByte(baseline.buffer, candidate.buffer) } : { reason: 'One or both files could not be read.' }),
    };
  });
  return {
    asset,
    passed: comparisons.every(({ match }) => match),
    copies: copies.map((copy) => {
      const { buffer, ...metadata } = snapshots.get(copy.path);
      return { ...copy, ...metadata };
    }),
    comparisons,
  };
});

const manifestPath = resolve(reactRoot, 'reference/preservation-manifest.json');
let manifest;
let manifestMetadata;
try {
  const buffer = await readFile(manifestPath);
  manifestMetadata = { path: manifestPath, bytes: buffer.length, sha256: hash(buffer) };
  manifest = JSON.parse(buffer.toString('utf8'));
  if (!Array.isArray(manifest.assets)) throw new Error('Manifest assets must be an array.');
} catch (error) {
  manifestMetadata = { path: manifestPath, error: { code: error.code ?? 'MANIFEST_ERROR', message: error.message } };
}

const manifestChecks = definitions.filter(({ manifestAsset }) => manifestAsset).map(({ manifestAsset, copies }) => {
  const entries = Array.isArray(manifest?.assets) ? manifest.assets.filter((entry) => entry?.path === manifestAsset) : [];
  const entry = entries.length === 1 ? entries[0] : null;
  const errors = [];
  if (manifestMetadata.error) errors.push(manifestMetadata.error.message);
  if (entries.length !== 1) errors.push(`Expected exactly one manifest entry; found ${entries.length}.`);
  if (entry && (!Number.isSafeInteger(entry.bytes) || entry.bytes < 0)) errors.push('Manifest bytes must be a nonnegative safe integer.');
  if (entry && (typeof entry.sha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(entry.sha256))) errors.push('Manifest sha256 must be a 64-character hexadecimal digest.');
  const comparisons = copies.map((copy) => {
    const actual = snapshots.get(copy.path);
    const readableAndValid = errors.length === 0 && !actual.error;
    const bytesMatch = readableAndValid && actual.bytes === entry.bytes;
    const sha256Match = readableAndValid && actual.sha256 === entry.sha256.toLowerCase();
    return {
      ...copy,
      bytesMatch,
      sha256Match,
      passed: bytesMatch && sha256Match,
      ...(actual.error ? { error: actual.error } : { actualBytes: actual.bytes, actualSha256: actual.sha256 }),
    };
  });
  return {
    asset: manifestAsset,
    passed: errors.length === 0 && comparisons.every(({ passed }) => passed),
    expected: entry ? { bytes: entry.bytes, sha256: entry.sha256 } : null,
    errors,
    comparisons,
  };
});

const passed = groups.every((group) => group.passed) && manifestChecks.every((check) => check.passed);
const report = {
  audit: 'contact49 implementation19 shared asset parity',
  status: passed ? 'passed' : 'failed',
  startedAt,
  completedAt: new Date().toISOString(),
  roots: { native: nativeRoot, react: reactRoot },
  comparison: 'Exact Buffer.equals comparisons without text normalization; SHA-256 and byte-length checks against reference/preservation-manifest.json for the three shared contact assets.',
  limitation: 'Local file snapshot only; does not assess contact behavior, broader preservation, browser rendering, or published deployment state.',
  summary: {
    groups: groups.length,
    groupsPassed: groups.filter((group) => group.passed).length,
    copies: definitions.reduce((sum, { copies }) => sum + copies.length, 0),
    exactByteComparisons: groups.reduce((sum, group) => sum + group.comparisons.length, 0),
    exactByteComparisonsPassed: groups.reduce((sum, group) => sum + group.comparisons.filter(({ match }) => match).length, 0),
    unreadableFiles: [...snapshots.values()].filter(({ error }) => error).length,
    manifestAssets: manifestChecks.length,
    manifestAssetsPassed: manifestChecks.filter((check) => check.passed).length,
    manifestCopyComparisons: manifestChecks.reduce((sum, check) => sum + check.comparisons.length, 0),
    manifestCopyComparisonsPassed: manifestChecks.reduce((sum, check) => sum + check.comparisons.filter(({ passed }) => passed).length, 0),
  },
  groups,
  manifest: { ...manifestMetadata, checks: manifestChecks },
};
await mkdir(dirname(options['--output']), { recursive: true });
await writeFile(options['--output'], `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ status: report.status, ...report.summary, failedGroups: groups.filter((group) => !group.passed).map(({ asset }) => asset), failedManifestAssets: manifestChecks.filter((check) => !check.passed).map(({ asset }) => asset), evidence: options['--output'] }, null, 2));
process.exitCode = passed ? 0 : 1;
