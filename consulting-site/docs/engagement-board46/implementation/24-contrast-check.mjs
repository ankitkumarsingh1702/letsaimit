#!/usr/bin/env node
/**
 * Contributor 24: evaluate SAVED 22/23 harness measurements, never nominal tokens.
 * Usage: node 24-contrast-check.mjs saved-harness.json [--output contrast-report.json]
 * Exit 0: supplied computed surfaces pass (single mode remains partial coverage).
 * Exit 1: contrast failure, unresolved surface, incomplete coverage or harness error.
 * Exit 2: invalid arguments/input, unreadable input or unwritable explicit output.
 *
 * Input: {schemaVersion:1,running:false,mode:'required-20'|'single',cases:[...]}
 * Each case supplies the six requested/actual viewport/root/theme fields,
 * clientWidth, harness metadata and contrastPairs. Every text pair is required.
 * Pairs: {id,role,text,foreground,backgrounds:[{color,source,...}],unresolved:[],basis,...}
 * Background candidates must already include ancestor compositing performed by 23.
 * No background-color substitution, assumed page fill or CSS rendering is performed.
 *
 * Reference personally viewed: upload/image(20261213-214717).png; observed narrow
 * task rail, slim tile strip, shared lanes, fading bars, dotted guides and hatching.
 * Read BRIEF, IMPLEMENTATION-CONTRACT, reference SYNTHESIS, the supplied complete
 * guideline, portfolio-editorial-consistency skill, native engagement/content and
 * editorial/pages/heading CSS, plus contributor 10/12/13/19/22/23 sources.
 */
import { readFile, stat, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const THRESHOLD = 4.5;
const MAX_BYTES = 64 * 1024 * 1024;
const MAX_PAIRS = 64;
const MAX_BACKGROUNDS = 256;
const CHECKER_PATH = fileURLToPath(import.meta.url);
const USAGE = 'Usage: node 24-contrast-check.mjs <saved-harness.json> [--output <contrast-report.json>]';
const MATRIX = [16, 32].flatMap(requestedRootFont =>
  (requestedRootFont === 16 ? [320, 390, 560, 800, 1020, 1200, 1440] : [320, 390, 1440])
    .flatMap(requestedWidth => ['light', 'dark'].map(requestedTheme =>
      ({ requestedWidth, requestedRootFont, requestedTheme }))));
const REQUIRED_TEXT = [
  ['engage-title', 'section-heading', 'How I work'],
  ['engage-intro', 'intro', "Scope, length and fees are set per project once we've talked through the problem."],
  ['engage-cta', 'cta', 'Start a conversation'],
  ['engage-overview', 'overview', 'Four ways to engage.'],
  ['engage-row-1-title', 'item-title', 'Lead-to-Cash Diagnostic'],
  ['engage-row-1-description', 'description', 'A fixed-scope review of your flow from lead to cash. You get a ranked list of leaks and a 90-day roadmap.'],
  ['engage-row-2-title', 'item-title', 'Implementation Sprint'],
  ['engage-row-2-description', 'description', 'Hands-on CPQ, billing or integration delivery alongside your team or SI partner, from requirements through go-live.'],
  ['engage-row-3-title', 'item-title', 'Migration & M&A Support'],
  ['engage-row-3-description', 'description', 'Planning, data reconciliation and cut-over for system changes and acquisitions, with financial accuracy as the measure of success.'],
  ['engage-row-4-title', 'item-title', 'Fractional L2C Leader'],
  ['engage-row-4-description', 'description', 'Ongoing product and RevOps leadership for Quote-to-Cash: roadmap, vendors, and a sounding board for your CRO and CFO.']
];
const LIMITATIONS = [
  'This is a calculation from saved computed CSS surface and gradient-stop candidates, not screenshot pixel sampling or a complete WCAG conformance assessment.',
  'The legacy paper grain, raster texture, antialiasing, blends and other pixel effects are not sampled by this checker. Harness limitations are preserved separately below.',
  'Each supplied background candidate is evaluated independently. Gradient interpolation between stops and the spatial placement of stops are not rendered or inferred.',
  'Only the measured interaction states, document and time recorded by the harness are covered. A single case does not establish the required 20-case suite.'
];
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const positive = value => typeof value === 'number' && Number.isFinite(value) && value > 0;
const normalizedText = value => typeof value === 'string' ? value.replace(/\s+/gu, ' ').trim() : '';
const key = value => `${value.requestedWidth}|${value.requestedRootFont}|${value.requestedTheme}`;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const display = ratio => ratio === null ? null : ratio.toFixed(4);
const minimum = values => values.length ? Math.min(...values) : null;
const issue = (path, code, message, details) => ({ path, code, message, ...(details === undefined ? {} : { details }) });
const hasError = value => value !== undefined && value !== null && value !== false && value !== '' && !(Array.isArray(value) && value.length === 0);

// Strict, bounded parser for measured sRGB strings. Unsupported syntax stays unknown.
function number(token, divisor = 1) {
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?%?$/iu.test(token)) throw new Error(`Unsupported numeric component: ${token}`);
  const percent = token.endsWith('%');
  const result = Number(percent ? token.slice(0, -1) : token) / (percent ? 100 : divisor);
  if (!Number.isFinite(result) || result < 0 || result > 1) throw new Error(`Out-of-range sRGB/alpha component: ${token}; no gamut mapping is assumed.`);
  return result;
}

function parseColor(raw) {
  if (!nonempty(raw) || raw.length > 2048) throw new Error('Expected a nonempty measured CSS color string of at most 2048 characters.');
  const color = raw.trim().toLowerCase();
  if (color === 'transparent') return [0, 0, 0, 0];
  if (color === 'black') return [0, 0, 0, 1];
  if (color === 'white') return [1, 1, 1, 1];
  if (/^#[0-9a-f]{3,4}$/u.test(color)) {
    const channels = [...color.slice(1)].map(value => parseInt(value + value, 16) / 255);
    return channels.length === 3 ? [...channels, 1] : channels;
  }
  if (/^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/u.test(color)) {
    const channels = color.slice(1).match(/../gu).map(value => parseInt(value, 16) / 255);
    return channels.length === 3 ? [...channels, 1] : channels;
  }
  const rgb = color.match(/^rgba?\((.*)\)$/u);
  const srgb = color.match(/^color\(srgb\s+(.*)\)$/u);
  if (!rgb && !srgb) throw new Error(`Unsupported measured color: ${raw}`);
  const body = (rgb || srgb)[1].trim();
  let channels, alpha;
  if (rgb && body.includes(',')) {
    if (body.includes('/')) throw new Error('Mixed comma/slash RGB syntax is unsupported.');
    const parts = body.split(',').map(value => value.trim());
    if (parts.length !== 3 && parts.length !== 4) throw new Error('Legacy RGB requires three channels and optional alpha.');
    channels = parts.slice(0, 3);
    alpha = parts[3];
  } else {
    const parts = body.split('/').map(value => value.trim());
    if (parts.length > 2) throw new Error('A measured color can contain only one alpha separator.');
    channels = parts[0].split(/\s+/u);
    alpha = parts[1];
  }
  if (channels.length !== 3) throw new Error('Expected exactly three measured sRGB channels.');
  return [...channels.map(value => number(value, srgb ? 1 : 255)), alpha === undefined ? 1 : number(alpha)];
}

const composite = (foreground, background) => foreground.slice(0, 3).map((value, index) =>
  value * foreground[3] + background[index] * (1 - foreground[3]));
function luminance(rgb) {
  const linear = rgb.slice(0, 3).map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}
const statusFor = (invalid, failures, unknown) => invalid.length ? 'invalid-input' : failures.length ? 'failed' : unknown.length ? 'unverifiable' : 'passed-computed-surfaces';

function evaluatePair(pair, path) {
  const invalid = [], failures = [], unknown = [], backgrounds = [];
  const out = { path, measured: pair, required: true };
  if (!object(pair)) {
    invalid.push(issue(path, 'pair-shape', 'A contrast pair must be an object.'));
  } else {
    for (const field of ['id', 'role', 'text', 'foreground', 'basis']) {
      if (!nonempty(pair[field])) invalid.push(issue(`${path}.${field}`, 'pair-field', 'A nonempty string is required.'));
    }
    if (!Array.isArray(pair.unresolved)) invalid.push(issue(`${path}.unresolved`, 'unresolved-shape', 'The harness must explicitly supply an unresolved array.'));
    else for (const entry of pair.unresolved) unknown.push(issue(`${path}.unresolved`, 'unresolved-surface', 'The harness reported an unresolved actual surface.', entry));
    let foreground;
    try { foreground = parseColor(pair.foreground); }
    catch (error) { unknown.push(issue(`${path}.foreground`, 'unsupported-foreground', error.message)); }
    out.foregroundSRGB = foreground || null;
    if (!Array.isArray(pair.backgrounds) || pair.backgrounds.length > MAX_BACKGROUNDS) {
      invalid.push(issue(`${path}.backgrounds`, 'backgrounds-shape', `Expected an array of at most ${MAX_BACKGROUNDS} measured candidates.`));
    } else {
      if (!pair.backgrounds.length) unknown.push(issue(`${path}.backgrounds`, 'missing-background', 'No measured background candidate is available.'));
      pair.backgrounds.forEach((background, index) => {
        const backgroundPath = `${path}.backgrounds[${index}]`;
        const result = { index, measured: background, status: 'unverifiable', ratio: null, ratioDisplay: null };
        if (!object(background) || !nonempty(background.color) || !nonempty(background.source)) {
          const reason = issue(backgroundPath, 'background-shape', 'Each candidate requires a measured color string and source description.');
          invalid.push(reason);
          result.reason = reason;
        } else {
          try {
            const bg = parseColor(background.color);
            result.backgroundSRGB = bg;
            if (bg[3] !== 1) throw new Error('Measured background is not opaque; ancestor compositing is incomplete. No fill is assumed.');
            if (!foreground) throw new Error('Foreground could not be parsed; ratio cannot be computed.');
            const renderedForeground = composite(foreground, bg);
            const foregroundLuminance = luminance(renderedForeground);
            const backgroundLuminance = luminance(bg);
            const ratio = (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) / (Math.min(foregroundLuminance, backgroundLuminance) + 0.05);
            Object.assign(result, { foregroundCompositeSRGB: renderedForeground, foregroundLuminance, backgroundLuminance,
              ratio, ratioDisplay: display(ratio), status: ratio >= THRESHOLD ? 'passed' : 'failed' });
            // Compare the full floating-point ratio. Rounded text is display only.
            if (ratio < THRESHOLD) failures.push(issue(backgroundPath, 'contrast-below-threshold', `Required text is below ${THRESHOLD}:1.`, { ratio, ratioDisplay: display(ratio) }));
          } catch (error) {
            const reason = issue(backgroundPath, 'unverifiable-background', error.message);
            unknown.push(reason);
            result.reason = reason;
          }
        }
        backgrounds.push(result);
      });
    }
  }
  const min = minimum(backgrounds.filter(value => value.ratio !== null).map(value => value.ratio));
  return { ...out, status: statusFor(invalid, failures, unknown), minimumComputedRatio: min,
    minimumComputedRatioDisplay: display(min), backgrounds, inputErrors: invalid, failures, unverifiable: unknown };
}

function errorFields(value, path) {
  if (!object(value)) return [];
  return ['error', 'errors', 'restorationError'].filter(field => hasError(value[field])).map(field =>
    issue(`${path}.${field}`, 'harness-error', 'The saved harness reports an error.', value[field]));
}

function evaluateCase(value, index) {
  const path = `cases[${index}]`, invalid = [], unknown = [], failures = [], pairs = [];
  if (!object(value)) return { index, status: 'invalid-input', identity: null, pairs,
    inputErrors: [issue(path, 'case-shape', 'A case must be an object.')], failures, unverifiable: unknown, minimumComputedRatio: null };
  const fields = ['requestedWidth', 'actualWidth', 'clientWidth', 'requestedRootFont', 'actualRootFont', 'requestedTheme', 'theme'];
  const identity = Object.fromEntries(fields.map(field => [field, value[field] ?? null]));
  for (const field of fields.slice(0, 5)) {
    if (!positive(value[field])) invalid.push(issue(`${path}.${field}`, 'case-number', 'A positive finite measured/requested number is required.'));
  }
  for (const field of ['requestedTheme', 'theme']) {
    if (!['light', 'dark'].includes(value[field])) invalid.push(issue(`${path}.${field}`, 'case-theme', 'Expected light or dark.'));
  }
  if (positive(value.requestedWidth) && positive(value.actualWidth) && value.requestedWidth !== value.actualWidth)
    unknown.push(issue(path, 'viewport-mismatch', 'Actual viewport width differs from the requested width.', identity));
  if (positive(value.requestedRootFont) && positive(value.actualRootFont) && Math.abs(value.requestedRootFont - value.actualRootFont) > 0.01)
    unknown.push(issue(path, 'root-font-mismatch', 'Actual root font differs from the requested root font by more than 0.01 CSS px.', identity));
  if (value.theme !== value.requestedTheme) unknown.push(issue(path, 'theme-mismatch', 'Actual theme differs from the requested theme.', identity));
  if (positive(value.clientWidth) && positive(value.actualWidth) && value.clientWidth > value.actualWidth)
    unknown.push(issue(path, 'client-width-mismatch', 'Client width exceeds the reported viewport width.', identity));
  unknown.push(...errorFields(value, path), ...errorFields(value.harness, `${path}.harness`));
  if (!object(value.harness) || value.harness.measurementCompleted !== true)
    unknown.push(issue(`${path}.harness.measurementCompleted`, 'measurement-incomplete', 'A completed real harness measurement is required.'));
  if (value.harness?.configuration?.fontStatus && value.harness.configuration.fontStatus !== 'loaded')
    unknown.push(issue(`${path}.harness.configuration.fontStatus`, 'fonts-unsettled', 'The harness did not report settled fonts.'));
  if ('checks' in value) {
    if (!object(value.checks)) invalid.push(issue(`${path}.checks`, 'checks-shape', 'Harness checks must be an object of booleans.'));
    else for (const [name, passed] of Object.entries(value.checks)) {
      if (typeof passed !== 'boolean') invalid.push(issue(`${path}.checks.${name}`, 'check-shape', 'Each reported harness check must be boolean.'));
      else if (!passed) failures.push(issue(`${path}.checks.${name}`, 'harness-check-failed', 'This existing harness check failed; it is not a contrast-ratio failure.'));
    }
  }
  if ('issues' in value) {
    if (!Array.isArray(value.issues) || value.issues.some(entry => typeof entry !== 'string'))
      invalid.push(issue(`${path}.issues`, 'issues-shape', 'Harness issues must be an array of strings.'));
    else if (value.issues.length) unknown.push(issue(`${path}.issues`, 'harness-reported-issues', 'The harness reported unresolved measurement or layout issues.', value.issues));
  }
  if (!Array.isArray(value.contrastPairs) || value.contrastPairs.length > MAX_PAIRS) {
    invalid.push(issue(`${path}.contrastPairs`, 'pairs-shape', `Expected an array of at most ${MAX_PAIRS} text pairs.`));
  } else {
    const ids = new Set();
    value.contrastPairs.forEach((pair, pairIndex) => {
      if (object(pair) && nonempty(pair.id)) {
        if (ids.has(pair.id)) invalid.push(issue(`${path}.contrastPairs[${pairIndex}].id`, 'duplicate-pair-id', 'Pair IDs must be unique within a case.', pair.id));
        ids.add(pair.id);
      }
      const result = evaluatePair(pair, `${path}.contrastPairs[${pairIndex}]`);
      pairs.push(result);
      invalid.push(...result.inputErrors); failures.push(...result.failures); unknown.push(...result.unverifiable);
    });
  }
  const textCoverage = REQUIRED_TEXT.map(([id, role, text]) => {
    const matched = pairs.some(pair => pair.measured?.id === id && pair.measured.role === role && normalizedText(pair.measured.text) === text);
    if (!matched) unknown.push(issue(`${path}.contrastPairs`, 'required-text-missing', 'A required ID, role and complete text group has no matching measured pair.', { id, role, text }));
    return { id, role, text, matched };
  });
  // The current native intro contains <strong>. When 23 measures that text run,
  // it must also have a contrast pair; every other additional measured run follows
  // the same rule. Removing a pair cannot make the remaining inventory pass.
  if (Array.isArray(value.text)) for (const run of value.text) {
    if (!object(run) || !nonempty(run.id) || !nonempty(run.role) || !nonempty(run.text)) {
      invalid.push(issue(`${path}.text`, 'text-run-shape', 'Measured text runs require id, role and text.'));
      continue;
    }
    if (!pairs.some(pair => pair.measured?.id === run.id && pair.measured.role === run.role && normalizedText(pair.measured.text) === normalizedText(run.text)))
      unknown.push(issue(`${path}.contrastPairs`, 'measured-run-missing', 'A measured text run has no matching contrast pair.', { id: run.id, role: run.role, text: run.text }));
  }
  const emphasis = pairs.find(pair => pair.measured?.id === 'engage-intro-emphasis');
  if (emphasis && (emphasis.measured.role !== 'intro-emphasis' || normalizedText(emphasis.measured.text) !== 'Scope, length and fees'))
    unknown.push(issue(`${path}.contrastPairs`, 'emphasis-mismatch', 'The optional intro-emphasis pair does not match the native role and text.'));
  const min = minimum(pairs.map(pair => pair.minimumComputedRatio).filter(ratio => ratio !== null));
  return { index, identity, status: statusFor(invalid, failures, unknown), harness: value.harness ?? null,
    source: value.source ?? value.actual?.url ?? value.harness?.configuration?.source ?? null,
    measuredAt: value.measuredAt ?? null, reportedChecks: value.checks ?? null, reportedIssues: value.issues ?? null,
    measuredLimitations: value.limitations ?? null, textCoverage, pairs,
    minimumComputedRatio: min, minimumComputedRatioDisplay: display(min), inputErrors: invalid, failures, unverifiable: unknown };
}

function evaluate(envelope) {
  const invalid = [], unknown = [], failures = [], cases = [];
  const report = { schemaVersion: 1, generatedAt: new Date().toISOString(), checker: 'engage-saved-surface-contrast', threshold: THRESHOLD,
    method: 'WCAG sRGB relative luminance (0.04045 breakpoint); source-over foreground alpha compositing against each opaque measured background; unrounded threshold comparison.',
    limitations: LIMITATIONS, fullAccessibilityConformanceClaim: false };
  if (!object(envelope)) invalid.push(issue('$', 'envelope-shape', 'Expected a JSON object envelope.'));
  else {
    if (envelope.schemaVersion !== 1) invalid.push(issue('schemaVersion', 'schema-version', 'Expected schemaVersion 1.'));
    if (envelope.running !== false) unknown.push(issue('running', 'harness-still-running', 'Only a finished harness envelope with running:false can be verified.'));
    if (!['required-20', 'single'].includes(envelope.mode)) invalid.push(issue('mode', 'mode', 'Expected required-20 or single.'));
    unknown.push(...errorFields(envelope, '$'));
    if ('harnessErrorCount' in envelope && (!Number.isInteger(envelope.harnessErrorCount) || envelope.harnessErrorCount !== 0))
      unknown.push(issue('harnessErrorCount', 'harness-error-count', 'Expected zero harness errors.', envelope.harnessErrorCount));
    if (!Array.isArray(envelope.cases) || envelope.cases.length > 20) invalid.push(issue('cases', 'cases-shape', 'Expected at most 20 saved case records.'));
    else {
      envelope.cases.forEach((value, index) => {
        const result = evaluateCase(value, index);
        cases.push(result);
        invalid.push(...result.inputErrors); failures.push(...result.failures); unknown.push(...result.unverifiable);
      });
      if (envelope.mode === 'single' && cases.length !== 1) unknown.push(issue('cases', 'single-case-count', 'Single mode requires exactly one case.'));
      if (object(envelope.progress) && (envelope.progress.completed !== cases.length || envelope.progress.total !== cases.length || envelope.progress.current !== null))
        unknown.push(issue('progress', 'unfinished-progress', 'Saved progress does not describe a completed set of recorded cases.', envelope.progress));
    }
  }
  const mode = envelope?.mode ?? null;
  const seen = new Map();
  for (const entry of cases) if (entry.identity) seen.set(key(entry.identity), (seen.get(key(entry.identity)) || 0) + 1);
  const expectedKeys = new Set(MATRIX.map(key));
  const missing = MATRIX.filter(entry => !seen.has(key(entry)));
  const duplicates = [...seen].filter(([, count]) => count > 1).map(([caseKey, count]) => ({ caseKey, count }));
  const unexpected = [...seen.keys()].filter(caseKey => !expectedKeys.has(caseKey));
  if (mode === 'required-20' && (cases.length !== 20 || missing.length || duplicates.length || unexpected.length))
    unknown.push(issue('cases', 'matrix-incomplete', 'Required mode must contain every expected viewport/root/theme combination exactly once.', { missing, duplicates, unexpected }));
  const matrixComplete = mode === 'required-20' && cases.length === 20 && !missing.length && !duplicates.length && !unexpected.length;
  const status = statusFor(invalid, failures, unknown);
  const min = minimum(cases.map(entry => entry.minimumComputedRatio).filter(ratio => ratio !== null));
  return { ...report, mode,
    status: status === 'passed-computed-surfaces' && mode === 'single' ? 'partial-computed-surfaces-pass' : status,
    passedMeasuredSurfaces: status === 'passed-computed-surfaces',
    requiredSuiteVerified: matrixComplete && status === 'passed-computed-surfaces',
    coverage: { scope: mode === 'single' ? 'one saved case; partial suite coverage' : 'required 20-case computed-surface suite',
      expected: MATRIX, observedCaseCount: cases.length, matrixComplete, missing, duplicates, unexpected },
    measuredEnvelopeMetadata: object(envelope) ? Object.fromEntries(Object.entries(envelope).filter(([field]) => field !== 'cases')) : null,
    minimumComputedRatio: min, minimumComputedRatioDisplay: display(min),
    counts: { cases: cases.length, pairs: cases.reduce((sum, entry) => sum + entry.pairs.length, 0),
      inputErrors: invalid.length, failures: failures.length, unverifiable: unknown.length },
    inputErrors: invalid, failures, unverifiable: unknown, cases,
    exitCode: invalid.length ? 2 : failures.length || unknown.length ? 1 : 0 };
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
    process.stdout.write(`${USAGE}\nReads saved schemaVersion 1 harness JSON only.\nExit codes: 0 computed surfaces pass, 1 failure/unverifiable, 2 invalid input/I/O.\nSingle mode is always reported as partial coverage.\n`);
    return;
  }
  let source = null, checkerSource = null, outputPath = null, result;
  try {
    if (!args.length || args[0].startsWith('-') || ![1, 3].includes(args.length) || (args.length === 3 && (args[1] !== '--output' || !args[2] || args[2].startsWith('-')))) throw new Error(USAGE);
    const inputPath = resolve(args[0]);
    outputPath = args.length === 3 ? resolve(args[2]) : null;
    const inputStat = await stat(inputPath);
    if (!inputStat.isFile() || inputStat.size > MAX_BYTES) throw new Error(`Input must be a saved regular JSON file no larger than ${MAX_BYTES} bytes.`);
    if (outputPath) {
      if (outputPath === inputPath || outputPath === CHECKER_PATH) throw new Error('Output must not overwrite the saved input or checker.');
      const outputStat = await stat(outputPath).catch(error => { if (error.code === 'ENOENT') return null; throw error; });
      const checkerStat = await stat(CHECKER_PATH);
      if (outputStat && ((outputStat.dev === inputStat.dev && outputStat.ino === inputStat.ino) || (outputStat.dev === checkerStat.dev && outputStat.ino === checkerStat.ino))) throw new Error('Output resolves to the saved input or checker; choose a separate output path.');
    }
    const bytes = await readFile(inputPath);
    if (bytes.length > MAX_BYTES) throw new Error('Input exceeded the size limit while reading.');
    source = { path: inputPath, sha256: hash(bytes), byteLength: bytes.length };
    const checkerBytes = await readFile(CHECKER_PATH);
    checkerSource = { path: CHECKER_PATH, sha256: hash(checkerBytes) };
    result = evaluate(JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/u, '')));
  } catch (error) {
    result = { schemaVersion: 1, generatedAt: new Date().toISOString(), status: 'invalid-input', exitCode: 2,
      inputErrors: [issue('$', 'input-or-cli-error', error.message)], limitations: LIMITATIONS,
      passedMeasuredSurfaces: false, requiredSuiteVerified: false, fullAccessibilityConformanceClaim: false };
  }
  result.source = source;
  result.checkerSource = checkerSource;
  if (outputPath && result.source) {
    try { await writeFile(outputPath, `${JSON.stringify(result, null, 2)}\n`, 'utf8'); }
    catch (error) {
      result.status = 'output-error'; result.exitCode = 2;
      result.outputError = { path: outputPath, message: error.message };
    }
  }
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  process.exitCode = result.exitCode;
}

await main();
