#!/usr/bin/env node
/**
 * Footer contributor 24: evaluate SAVED 22/23 browser evidence only.
 * Usage: node 24-contrast-check.mjs saved-report.json [--output result.json]
 * Exit 0: complete measured suite passes; 1: failed/unverifiable; 2: invalid input/I/O.
 * No browser, nominal palette substitution, input mutation or pixel sampling.
 */
import { readFile, stat, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
const USAGE = 'Usage: node 24-contrast-check.mjs <saved-report.json> [--output <result.json>]';
const MAX_BYTES = 64 * 1024 * 1024;
const THRESHOLD = 4.5;
const EPSILON = 1;
const TEXT = [
  ['footer-brand', 'brand', 'LetsAimIt', 1.5, [600]],
  ['footer-nav-home', 'navigation', 'Home', 1, [600]],
  ['footer-nav-services', 'navigation', 'Services', 1, [600]],
  ['footer-company', 'company', 'LetsAimIt Private Limited', .875, [400, 600]],
  ['footer-location', 'location', 'Bengaluru, India', .875, [400]],
  ['footer-email', 'action', 'Email', .875, [600]],
  ['footer-linkedin', 'action', 'LinkedIn', .875, [600]],
  ['footer-privacy', 'utility', 'Privacy', .875, [400, 600]],
  ['footer-top', 'utility', 'Back to top', .875, [400, 600]],
  ['footer-copyright', 'legal', '© 2026 Dhiraj Mishra', .875, [400]]
];
const LINKS = [
  ['LetsAimIt', 'https://letsaimit.com/', null], ['Home', '/', null],
  ['Services', '/services/', 'Services — See what I cover'],
  ['Email', 'mailto:dhirajkmishra184@gmail.com', 'Email Dhiraj Mishra'],
  ['LinkedIn', 'https://www.linkedin.com/in/dhiraj-mishra-20274717', 'Dhiraj Mishra on LinkedIn'],
  ['Back to top', '#top', 'Back to top']
];
const IMAGES = [
  ['/assets/letsaimit-favicon.svg', 22, null],
  ['/assets/brands/linkedin.svg', 18, 'brand-variant-light'],
  ['/assets/brands/linkedin-white.png', 18, 'brand-variant-dark']
];
const MATRIX = [
  ...[16, 32].flatMap(requestedRootFont =>
    (requestedRootFont === 16 ? [320, 390, 560, 800, 1020, 1200, 1440] : [320, 390, 1440])
      .flatMap(requestedWidth => ['light', 'dark'].map(requestedTheme =>
        ({ requestedRoute: '/services/', requestedWidth, requestedRootFont, requestedTheme })))),
  ...[320, 1440].flatMap(requestedWidth => ['light', 'dark'].map(requestedTheme =>
    ({ requestedRoute: '/', requestedWidth, requestedRootFont: 16, requestedTheme })))
];
const REQUIRED_CHECKS = [
  'footerPresent', 'stableFooterId', 'singleFooter', 'requiredStructure',
  'requestedRouteObserved', 'requestedWidthObserved', 'requestedRootFontObserved', 'requestedThemeObserved',
  'readyDocumentAndFonts', 'noDocumentHorizontalOverflow', 'footerInsideContentViewport',
  'footerCentered', 'stageCentered', 'sheetCentered', 'sheetContainedInStage',
  'exactRequiredText', 'noExtraReadableCopy', 'exactLinksAndAria', 'navigationNamed', 'privacyHookPreserved',
  'allRequiredTextAvailableInNormalFlow', 'allTextAccessible', 'allTextInsideSheet',
  'allTypeRolesRemPreserved', 'allTypeWeightsPreserved', 'allTypeFamiliesDeclared', 'noTextScaledDown',
  'noTextOverlap', 'noTextIconOverlap', 'allControlTargets44', 'allControlsInSheet',
  'sourceImagesPreserved', 'sourceImagesLoaded', 'sourceImagesSized', 'themeImageVisibility',
  'inlineIconsPreserved', 'watermarkDecorative', 'sheetAboveAtmosphere', 'noDividerTextOverlap', 'contrastInputsResolved'
];
const LIMITATIONS = [
  'These calculations use saved computed CSS colors and solid-surface layer evidence. They do not sample screenshot pixels, grain pixels, antialiasing, logo pixels or per-glyph font substitution.',
  'An earlier decorative image or blend is considered occluded only when a later measured opaque surface completely covers the text according to the measurement helper. Unsupported surviving surfaces fail closed.',
  'The raw saved report remains the evidence source identified by path, bytes and SHA-256. This checker cannot independently authenticate browser execution or a deployment from JSON alone.',
  'Focus fields describe only the recorded current state. Neither this checker nor the viewport harness performs keyboard traversal, Privacy interaction, print or forced-color browser testing.',
  'A passing result covers only the required 24 recorded route/width/root/theme cases and their observed states; it is not a full accessibility conformance claim.'
];
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const finite = value => typeof value === 'number' && Number.isFinite(value);
const positive = value => finite(value) && value > 0;
const list = value => Array.isArray(value) ? value : [];
const sorted = values => [...values].sort();
const equalList = (a, b) => Array.isArray(a) && JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
const key = value => [value.requestedRoute, value.requestedWidth, value.requestedRootFont, value.requestedTheme].join('|');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const ratioDisplay = value => value === null ? null : value.toFixed(4);
const minimum = values => values.length ? Math.min(...values) : null;
const emptyArray = value => Array.isArray(value) && value.length === 0;
const timestamp = value => nonempty(value) && Number.isFinite(Date.parse(value));
const errorPresent = value => value !== undefined && value !== null && value !== false && value !== '' && !emptyArray(value);
const rect = value => object(value) && ['left', 'top', 'right', 'bottom', 'width', 'height'].every(field => finite(value[field]))
  && value.width >= 0 && value.height >= 0 && Math.abs(value.right - value.left - value.width) < .02 && Math.abs(value.bottom - value.top - value.height) < .02;
const contains = (outer, inner) => rect(outer) && rect(inner) && inner.left >= outer.left - EPSILON && inner.right <= outer.right + EPSILON
  && inner.top >= outer.top - EPSILON && inner.bottom <= outer.bottom + EPSILON;
const center = value => (value.left + value.right) / 2;
const status = issues => issues.some(item => item.kind === 'invalid') ? 'invalid-input'
  : issues.some(item => item.kind === 'failure') ? 'failed'
  : issues.length ? 'unverifiable' : 'passed-computed-surfaces';
function collector(issues, prefix) {
  return (condition, field, message, kind = 'invalid', details) => {
    if (!condition) issues.push({ kind, path: prefix + field, message, ...(details === undefined ? {} : { details }) });
    return !!condition;
  };
}
function component(token, divisor) {
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?%?$/iu.test(token)) throw new Error('Unsupported color component: ' + token);
  const percent = token.endsWith('%'), result = Number(percent ? token.slice(0, -1) : token) / (percent ? 100 : divisor);
  if (!Number.isFinite(result) || result < 0 || result > 1) throw new Error('Color component is outside sRGB/alpha range: ' + token);
  return result;
}

export function parseMeasuredColor(raw) {
  if (!nonempty(raw) || raw.length > 2048) throw new Error('A bounded measured CSS color string is required.');
  const color = raw.trim().toLowerCase();
  if (color === 'transparent') return [0, 0, 0, 0];
  if (color === 'black') return [0, 0, 0, 1];
  if (color === 'white') return [1, 1, 1, 1];
  if (/^#[\da-f]{3,4}$/u.test(color)) {
    const values = [...color.slice(1)].map(c => parseInt(c + c, 16) / 255);
    return values.length === 3 ? [...values, 1] : values;
  }
  if (/^#[\da-f]{6}(?:[\da-f]{2})?$/u.test(color)) {
    const values = color.slice(1).match(/../gu).map(c => parseInt(c, 16) / 255);
    return values.length === 3 ? [...values, 1] : values;
  }
  const rgb = color.match(/^rgba?\((.*)\)$/u), srgb = color.match(/^color\(srgb\s+(.*)\)$/u);
  if (!rgb && !srgb) throw new Error('Unsupported measured color: ' + raw);
  const body = (rgb || srgb)[1].trim();
  let channels, alpha;
  if (rgb && body.includes(',')) {
    if (body.includes('/')) throw new Error('Mixed comma/slash RGB syntax is unsupported.');
    const values = body.split(',').map(value => value.trim());
    if (values.length !== 3 && values.length !== 4) throw new Error('Legacy RGB needs three channels and optional alpha.');
    channels = values.slice(0, 3); alpha = values[3];
  } else {
    const values = body.split('/').map(value => value.trim());
    if (values.length > 2) throw new Error('Multiple alpha separators are unsupported.');
    channels = values[0].split(/\s+/u); alpha = values[1];
  }
  if (channels.length !== 3) throw new Error('Three measured sRGB channels are required.');
  return [...channels.map(value => component(value, srgb ? 1 : 255)), alpha === undefined ? 1 : component(alpha, 1)];
}
function composite(front, back) {
  const alpha = front[3] + back[3] * (1 - front[3]);
  return alpha ? front.slice(0, 3).map((c, i) => (c * front[3] + back[i] * back[3] * (1 - front[3])) / alpha).concat(alpha) : [0, 0, 0, 0];
}
function luminance(color) {
  const linear = color.slice(0, 3).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
  return .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2];
}
export function measuredContrast(foreground, background) {
  const fg = parseMeasuredColor(foreground), bg = parseMeasuredColor(background);
  if (bg[3] !== 1) throw new Error('The measured background must already be opaque; no canvas fill is assumed.');
  const rendered = composite(fg, bg), a = luminance(rendered), b = luminance(bg);
  return { ratio: (Math.max(a, b) + .05) / (Math.min(a, b) + .05), foregroundSRGB: fg, backgroundSRGB: bg, foregroundCompositeSRGB: rendered };
}
function parseURL(value) {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url : null; } catch { return null; }
}

function evaluatePair(pair, expected, surfaces, sheetFill, path) {
  const issues = [], check = collector(issues, path), candidates = [];
  if (!check(object(pair), '', 'A measured text pair is required.')) return { status: status(issues), issues, minimumComputedRatio: null };
  const [id, role, text] = expected;
  check(pair.id === id && pair.role === role && pair.text === text, '', 'Pair ID, role and complete text must match the required group.');
  check(nonempty(pair.basis), '.basis', 'Measured surface basis is required.');
  check(emptyArray(pair.unresolved), '.unresolved', 'The helper reported an unresolved or missing surface list.', 'unverifiable', pair.unresolved);
  check(Array.isArray(pair.occludedUnresolvedLayers), '.occludedUnresolvedLayers', 'Occluded uncertainty must remain explicit.');
  const layers = list(pair.layers);
  check(layers.length > 0 && layers.length <= 128, '.layers', 'Bounded shared raw-surface references are required.');
  check(layers.some(layer => layer.surfaceId === sheetFill && layer.textCoverage === true), '.layers', 'Actual opaque sheet fill must completely cover this text.', 'unverifiable');
  let recomposed = [0, 0, 0, 0], backgroundSource = 'Unresolved browser canvas', pending = [], persistent = [];
  const occluded = [];
  for (const [index, layer] of layers.entries()) {
    const field = '.layers[' + index + ']', surface = object(layer) ? surfaces.get(layer.surfaceId) : null;
    if (!check(object(surface) && surface.present === true, field, 'Layer must reference a present measured raw surface.')) continue;
    if (layer.textCoverage !== true) { pending.push(surface.id + ': incomplete or unresolved text coverage'); continue; }
    const opacity = Number(surface.opacity);
    if (!check(nonempty(surface.opacity) && Number.isFinite(opacity) && opacity >= 0 && opacity <= 1, field, 'A measured opacity in [0,1] is required.')) continue;
    if (!surface.pseudo && opacity !== 1) persistent.push(surface.id + ': group opacity affects text');
    const effects = [];
    for (const name of ['mixBlendMode', 'filter', 'backdropFilter']) {
      const normal = name === 'mixBlendMode' ? 'normal' : 'none';
      if (!nonempty(surface[name])) pending.push(surface.id + ': missing ' + name);
      else if (surface[name] !== normal) effects.push(surface.id + ': unresolved ' + name);
    }
    if (!surface.pseudo) persistent.push(...effects);
    try {
      const color = parseMeasuredColor(surface.backgroundColor);
      color[3] *= surface.pseudo ? opacity : 1;
      if (color[3] > 0) {
        if (color[3] === 1) { occluded.push(...pending); pending = []; }
        recomposed = composite(color, recomposed);
        backgroundSource = surface.source + ' background-color ' + surface.backgroundColor + (color[3] < 1 ? ' over ' + backgroundSource : '');
      }
    } catch (error) { pending.push(surface.id + ': ' + error.message); }
    if (!nonempty(surface.backgroundImage) || surface.backgroundImage !== 'none') pending.push(surface.id + ': unmeasured background-image pixels');
    if (!nonempty(surface.backgroundBlendMode) || surface.backgroundBlendMode.split(',').some(mode => mode.trim() !== 'normal')) pending.push(surface.id + ': unresolved background blending');
    if (surface.pseudo) pending.push(...effects);
  }
  check(recomposed[3] === 1 && !pending.length && !persistent.length, '.layers', 'Raw recorded surfaces do not resolve to an opaque reading surface.', 'unverifiable', { pending, persistent, alpha: recomposed[3] });
  if (check(Array.isArray(pair.backgrounds) && pair.backgrounds.length > 0 && pair.backgrounds.length <= 16, '.backgrounds', 'One or more bounded recorded background candidates are required.')) {
    pair.backgrounds.forEach((background, index) => {
      const field = '.backgrounds[' + index + ']';
      if (!check(object(background) && nonempty(background.color) && nonempty(background.source), field, 'Candidate requires recorded color and source.')) return;
      try {
        const bg = parseMeasuredColor(background.color);
        check(bg.every((c, i) => Math.abs(c - recomposed[i]) <= 1e-7), field + '.color', 'Candidate differs from recomposition of actual recorded raw CSS layers; no nominal replacement is allowed.', 'unverifiable');
        check(background.source === backgroundSource, field + '.source', 'Candidate source differs from the recorded layer provenance.', 'unverifiable');
        const result = measuredContrast(pair.foreground, background.color);
        const pass = result.ratio >= THRESHOLD;
        check(pass, field, 'Essential text is below 4.5:1 using the unrounded ratio.', 'failure', { ratio: result.ratio });
        candidates.push({ measured: background, ...result, ratioDisplay: ratioDisplay(result.ratio), passed: pass });
      } catch (error) { check(false, field, error.message, 'unverifiable'); }
    });
  }
  const min = minimum(candidates.map(candidate => candidate.ratio));
  return { id, role, text, status: status(issues), measured: pair, candidates, recomposedBackgroundSRGB: recomposed,
    recomposedBackgroundSource: backgroundSource, earlierOccludedLayerWarnings: occluded,
    minimumComputedRatio: min, minimumComputedRatioDisplay: ratioDisplay(min), issues };
}

function evaluateCase(value, index) {
  const issues = [], check = collector(issues, 'cases[' + index + ']'), pairResults = [];
  if (!check(object(value), '', 'A saved case object is required.')) return { index, identity: null, status: status(issues), issues, pairs: [], minimumComputedRatio: null };
  const identity = Object.fromEntries(['requestedRoute', 'actualRoute', 'requestedWidth', 'actualWidth', 'clientWidth', 'requestedRootFont', 'actualRootFont', 'requestedTheme', 'theme'].map(field => [field, value[field] ?? null]));
  check(value.schemaVersion === 1 && value.measurement === 'footer-dom-v1', '', 'Expected contributor23 footer-dom-v1 evidence.');
  for (const field of ['requestedWidth', 'actualWidth', 'clientWidth', 'requestedRootFont', 'actualRootFont']) check(positive(value[field]), '.' + field, 'A positive finite observed/requested number is required.');
  check(value.actualWidth === value.requestedWidth, '.actualWidth', 'Requested and actual viewport widths must match exactly.', 'failure');
  check(value.actualRootFont === value.requestedRootFont, '.actualRootFont', 'Requested and actual root sizes must match exactly.', 'failure');
  check(value.actualRoute === value.requestedRoute && ['/', '/services/'].includes(value.actualRoute), '.actualRoute', 'Requested and actual route must match an approved route.', 'failure');
  check(value.theme === value.requestedTheme && ['light', 'dark'].includes(value.theme), '.theme', 'Requested and actual appearance must match.', 'failure');
  check(value.clientWidth <= value.actualWidth, '.clientWidth', 'Document client width cannot exceed the iframe viewport.', 'failure');
  check(timestamp(value.measuredAt), '.measuredAt', 'A real measurement timestamp is required.');
  for (const field of ['error', 'errors', 'restorationError']) check(!errorPresent(value[field]), '.' + field, 'Saved measurement contains an error.', 'unverifiable', value[field]);
  const actual = object(value.actual) ? value.actual : {}, sourceURL = parseURL(actual.url), harness = object(value.harness) ? value.harness : {};
  const config = object(harness.configuration) ? harness.configuration : {}, viewport = object(config.viewportMeasurement) ? config.viewportMeasurement : {};
  check(object(value.actual) && sourceURL !== null, '.actual', 'Actual browser metadata and an HTTP(S) source URL are required.');
  check(sourceURL?.pathname === value.actualRoute && actual.route === value.actualRoute, '.actual.url', 'Observed source URL/route must agree.', 'failure');
  check(actual.windowInnerWidth === value.actualWidth && actual.documentClientWidth === value.clientWidth && actual.rootFontPx === value.actualRootFont && parseFloat(actual.rootFontSize) === value.actualRootFont && actual.dataTheme === value.theme,
    '.actual', 'Top-level observations disagree with recorded browser metadata.', 'failure');
  check(positive(actual.devicePixelRatio), '.actual.devicePixelRatio', 'Observed DPR is required; it is never assumed.');
  check(actual.readyState === 'complete' && actual.fontsStatus === 'loaded' && actual.fontLoaded === true, '.actual', 'Document and fonts must have finished loading.', 'unverifiable');
  check(Array.isArray(actual.fontFaces) && actual.fontFaces.length > 0 && actual.fontFaces.every(face => object(face) && /Plus Jakarta Sans/iu.test(face.family) && face.status === 'loaded'),
    '.actual.fontFaces', 'Loaded local Plus Jakarta Sans face evidence is required.', 'unverifiable');
  check(actual.forcedColors === false, '.actual.forcedColors', 'The required light/dark matrix must not be a forced-colors session.', 'unverifiable');
  check(harness.measurementCompleted === true && timestamp(harness.startedAt) && timestamp(harness.finishedAt), '.harness', 'A completed harness capture with timestamps is required.', 'unverifiable');
  check(config.source === actual.url && config.fontStatus === 'loaded', '.harness.configuration', 'Harness source and font state must match the actual document.', 'failure');
  check(viewport.requestedCSSWidth === value.requestedWidth && viewport.actualInnerWidth === value.actualWidth && viewport.devicePixelRatio === actual.devicePixelRatio,
    '.harness.configuration.viewportMeasurement', 'Harness and measured viewport/DPR evidence must agree exactly.', 'failure');
  check(harness.keyboardTraversalPerformed === false && value.layout?.focusEvidence?.traversalPerformed === false, '.harness.keyboardTraversalPerformed', 'This harness must not claim unperformed keyboard traversal.');
  for (const field of ['error', 'errors', 'restorationError']) check(!errorPresent(harness[field]), '.harness.' + field, 'Harness capture contains an error.', 'unverifiable', harness[field]);
  if (check(object(value.checks), '.checks', 'All required measured geometry/content checks are required.')) {
    for (const name of REQUIRED_CHECKS) check(value.checks[name] === true, '.checks.' + name, 'Required measured check is missing or false.', 'failure');
    for (const [name, passed] of Object.entries(value.checks)) check(passed === true, '.checks.' + name, 'Reported check must be boolean true.', typeof passed === 'boolean' ? 'failure' : 'invalid');
  }
  check(emptyArray(value.issues), '.issues', 'Measurement issues must be explicitly empty.', 'unverifiable', value.issues);
  check(finite(value.overflow) && value.overflow <= EPSILON && finite(actual.documentScrollWidth) && actual.documentScrollWidth <= value.clientWidth + EPSILON && finite(actual.bodyScrollWidth) && actual.bodyScrollWidth <= value.clientWidth + EPSILON,
    '.overflow', 'Actual document/body widths show horizontal overflow or missing evidence.', 'failure');
  for (const name of ['footer', 'stage', 'sheet']) check(rect(value[name]) && positive(value[name]?.width) && positive(value[name]?.height), '.' + name, 'A positive actual DOM rectangle is required.');
  if (rect(value.footer) && rect(value.stage) && rect(value.sheet)) {
    check(value.footer.left >= -EPSILON && value.footer.right <= value.clientWidth + EPSILON && Math.abs(center(value.footer) - value.clientWidth / 2) <= EPSILON,
      '.footer', 'Footer is outside or not centered in the document content viewport.', 'failure');
    check(Math.abs(center(value.stage) - center(value.footer)) <= EPSILON && Math.abs(center(value.sheet) - center(value.stage)) <= EPSILON && contains(value.stage, value.sheet),
      '.sheet', 'Stage/sheet alignment or containment failed.', 'failure');
  }
  check(value.layout?.containerName === 'footer' && value.layout?.containerType === 'inline-size' && list(value.layout?.columns).length === 4, '.layout', 'Expected footer container and four source column groups.');
  check(emptyArray(value.textOverlaps) && emptyArray(value.textIconOverlaps), '.textOverlaps', 'Text/text or text/icon overlaps were observed.', 'failure');

  const source = object(value.source) ? value.source : {};
  check(source.footerId === 'footer' && source.footerTag === 'footer' && equalList(source.footerClasses, ['site-footer', 'reading']) && source.navAriaLabel === 'Footer navigation',
    '.source', 'The shared footer identity/navigation changed.', 'failure');
  check(equalList(source.readableTextNodes, TEXT.map(item => item[2])), '.source.readableTextNodes', 'Readable footer copy must match exactly, once per group.', 'failure');
  const links = list(source.links);
  check(links.length === LINKS.length && LINKS.every(([text, href, aria]) => links.filter(link => link.text === text && link.href === href && link.ariaLabel === aria && link.target === null && link.rel === null).length === 1),
    '.source.links', 'Original six destinations and accessible names must be preserved exactly.', 'failure');
  check(source.privacy?.tag === 'button' && source.privacy.type === 'button' && source.privacy.className === 'privacy-button' && source.privacy.text === 'Privacy' && source.privacy.dialogPresent === true,
    '.source.privacy', 'Privacy button/hook or existing dialog is missing.', 'failure');
  const runs = list(value.text), pairs = list(value.contrastPairs);
  check(runs.length === TEXT.length && new Set(runs.map(run => run.id)).size === TEXT.length, '.text', 'Exactly ten unique measured text groups are required.');
  check(pairs.length === TEXT.length && new Set(pairs.map(pair => pair.id)).size === TEXT.length, '.contrastPairs', 'Exactly ten unique corresponding contrast pairs are required.');
  for (const [id, role, text, rem, weights] of TEXT) {
    const run = runs.find(item => item.id === id), field = '.text[' + id + ']';
    if (!check(object(run) && run.role === role && run.text === text && run.occurrences === 1 && run.exactText === true, field, 'Required complete text group is absent or changed.', 'failure')) continue;
    const type = run.typography || {}, visibility = run.visibility || {};
    check(finite(type.fontPx) && Math.abs(type.fontPx - value.actualRootFont * rem) < .06 && Math.abs(type.fontRem - rem) < .001 && weights.includes(Number(type.fontWeight)) && /Plus Jakarta Sans/iu.test(type.fontFamily),
      field + '.typography', 'Actual font family, weight or rem role differs from the 24/16/14 contract.', 'failure');
    const lineHeight = parseFloat(type.lineHeight);
    check(Number.isFinite(lineHeight) && lineHeight / type.fontPx >= 1.44 && lineHeight / type.fontPx <= 1.61, field + '.typography.lineHeight', 'Measured line height is outside the intended readable range.', 'failure');
    for (const flag of ['availableInFlow', 'textNotScaledDown', 'textInsideOwnBox', 'textInsideFooter', 'textInsideSheet']) check(visibility[flag] === true, field + '.visibility.' + flag, 'Required text availability/flow check failed.', 'failure');
    for (const flag of ['hidden', 'ariaHiddenAncestors', 'outOfFlow', 'unmeasuredClips', 'clipping']) check(emptyArray(visibility[flag]), field + '.visibility.' + flag, 'Actual text is hidden, out of flow or clipped.', 'failure');
    check(run.missingNonWhitespace === '' && emptyArray(run.hiddenRuns) && Array.isArray(run.lines) && run.lines.length > 0 && run.lines.length === run.lineCount
      && run.lines.every(line => object(line) && nonempty(line.text) && contains(value.sheet, line.rect)), field + '.lines', 'Complete measured text lines must remain inside the sheet.', 'failure');
  }
  const controls = list(value.controls);
  check(controls.length === 7 && controls.every(control => rect(control.rect) && control.rect.width >= 43.95 && control.rect.height >= 43.95 && contains(value.sheet, control.rect) && control.disabled === false && control.tabIndex >= 0),
    '.controls', 'All seven controls require actual 44px targets, normal availability and sheet containment.', 'failure');
  for (const [index, control] of controls.entries()) {
    check(object(control.focus) && typeof control.focus.focusVisible === 'boolean' && typeof control.focus.focused === 'boolean', '.controls[' + index + '].focus', 'Current focus state must be explicit.');
    if (control.focus?.focusVisible) check(control.focus.observedRingAtLeast3 === true && parseFloat(control.focus.outlineWidth) >= 3 && emptyArray(control.focus.clippedBy),
      '.controls[' + index + '].focus', 'An actually observed focus ring is insufficient or clipped.', 'failure');
  }
  const assets = list(value.assets);
  check(assets.length === IMAGES.length, '.assets', 'All three original image sources are required.');
  for (const [path, size, themeClass] of IMAGES) {
    const matches = assets.filter(asset => asset.source === path), asset = matches[0], field = '.assets[' + path + ']';
    if (!check(matches.length === 1 && object(asset), field, 'Original asset source must occur once.', 'failure')) continue;
    const visible = !themeClass || themeClass === (value.theme === 'dark' ? 'brand-variant-dark' : 'brand-variant-light');
    check(asset.alt === '' && Number(asset.widthAttribute) === size && Number(asset.heightAttribute) === size && (!themeClass || list(asset.classes).includes(themeClass)),
      field, 'Original asset attributes changed.', 'failure');
    check(asset.complete === true && positive(asset.naturalWidth) && positive(asset.naturalHeight), field, 'Actual source image failed to load.', 'failure');
    check(asset.visible === visible && (!visible || rect(asset.rect) && Math.abs(asset.rect.width - size) < .1 && Math.abs(asset.rect.height - size) < .1), field, 'Theme visibility or actual icon size changed.', 'failure');
  }
  check(list(value.inlineIcons).length === 2 && value.inlineIcons.every(icon => icon.ariaHidden === 'true' && icon.viewBox === '0 0 24 24' && nonempty(icon.markup)),
    '.inlineIcons', 'Both original labelled-link SVG icons must remain present.', 'failure');
  const watermark = value.decorations?.watermark;
  check(watermark?.text === 'LetsAimIt' && nonempty(watermark?.ariaHiddenAncestor) && watermark.interactiveDescendants === 0 && watermark.tabIndex < 0 && watermark.pointerEvents === 'none' && watermark.atmospherePointerEvents === 'none',
    '.decorations.watermark', 'Atmospheric lettering must remain hidden from accessibility and noninteractive.', 'failure');
  const rawSurfaces = list(value.surfaces), surfaces = new Map();
  check(rawSurfaces.length > 0 && rawSurfaces.length <= 256, '.surfaces', 'Bounded shared raw computed surface evidence is required.');
  for (const surface of rawSurfaces) {
    if (!check(object(surface) && nonempty(surface.id) && nonempty(surface.source) && !surfaces.has(surface.id), '.surfaces', 'Raw surface IDs/sources must be present and unique.')) continue;
    surfaces.set(surface.id, surface);
  }
  const fill = surfaces.get(value.decorations?.sheetFill);
  check(fill?.pseudo === '::after' && fill.present === true && rect(fill.rect), '.decorations.sheetFill', 'A measured real sheet pseudo surface is required.', 'unverifiable');
  for (const expected of TEXT) {
    const pair = pairs.find(item => item.id === expected[0]);
    const result = evaluatePair(pair, expected, surfaces, value.decorations?.sheetFill, 'cases[' + index + '].contrastPairs[' + expected[0] + ']');
    pairResults.push(result); issues.push(...result.issues);
  }
  const min = minimum(pairResults.map(pair => pair.minimumComputedRatio).filter(finite));
  return { index, identity, status: status(issues), actual: value.actual ?? null, measuredAt: value.measuredAt ?? null,
    sourceURL: actual.url ?? null, sourceOrigin: sourceURL?.origin ?? null, source: value.source ?? null,
    reportedChecks: value.checks ?? null, reportedIssues: value.issues ?? null, focusEvidence: value.layout?.focusEvidence ?? null,
    measuredLimitations: value.limitations ?? null, rawSurfaceCount: rawSurfaces.length,
    rawEvidenceJSONPath: 'cases[' + index + ']', pairs: pairResults,
    minimumComputedRatio: min, minimumComputedRatioDisplay: ratioDisplay(min), issues };
}

export function evaluateFooterReport(envelope) {
  const issues = [], check = collector(issues, ''), cases = [];
  const shape = check(object(envelope), '$', 'A saved JSON report envelope is required.');
  if (shape) {
    check(envelope.schemaVersion === 1, 'schemaVersion', 'Expected schemaVersion 1.');
    check(envelope.mode === 'required-24', 'mode', 'Only the complete required-24 suite can pass; a single case is incomplete.', 'unverifiable');
    check(envelope.running === false, 'running', 'The harness must have finished.', 'unverifiable');
    check(timestamp(envelope.startedAt) && timestamp(envelope.finishedAt), 'timestamps', 'Finished suite timestamps are required.');
    for (const field of ['error', 'errors', 'restorationError']) check(!errorPresent(envelope[field]), field, 'The saved harness reported an error.', 'unverifiable', envelope[field]);
    check(envelope.harnessErrorCount === 0, 'harnessErrorCount', 'The complete suite must report zero capture errors.', 'unverifiable');
    if (check(Array.isArray(envelope.cases) && envelope.cases.length <= 24, 'cases', 'Expected at most 24 bounded saved case records.')) {
      envelope.cases.forEach((value, index) => { const result = evaluateCase(value, index); cases.push(result); issues.push(...result.issues); });
    }
    check(envelope.progress?.completed === cases.length && envelope.progress?.total === 24 && envelope.progress?.current === null,
      'progress', 'Progress must describe the completed required suite.', 'unverifiable');
  }
  const seen = new Map();
  for (const entry of cases) if (entry.identity) seen.set(key(entry.identity), (seen.get(key(entry.identity)) || 0) + 1);
  const expectedKeys = new Set(MATRIX.map(key)), missing = MATRIX.filter(entry => !seen.has(key(entry)));
  const duplicates = [...seen].filter(([, count]) => count > 1).map(([caseKey, count]) => ({ caseKey, count }));
  const unexpected = [...seen.keys()].filter(caseKey => !expectedKeys.has(caseKey));
  const matrixComplete = cases.length === 24 && !missing.length && !duplicates.length && !unexpected.length;
  check(matrixComplete, 'cases', 'Every required route/width/root/theme combination must occur exactly once.', 'unverifiable', { missing, duplicates, unexpected });
  const origins = [...new Set(cases.map(entry => entry.sourceOrigin).filter(Boolean))];
  check(origins.length === 1, 'sources', 'All cases must come from one observed portfolio origin.', 'unverifiable', origins);
  const currentStatus = status(issues), passed = currentStatus === 'passed-computed-surfaces';
  const min = minimum(cases.map(entry => entry.minimumComputedRatio).filter(finite));
  return {
    schemaVersion: 1, generatedAt: new Date().toISOString(), checker: 'footer-saved-surface-contrast', threshold: THRESHOLD,
    method: 'WCAG sRGB relative luminance at 0.04045; actual shared solid CSS layer recomposition; foreground source-over alpha; unrounded 4.5 threshold. No nominal token substitution.',
    status: currentStatus, passedMeasuredSurfaces: passed, requiredSuiteVerified: matrixComplete && passed,
    fullAccessibilityConformanceClaim: false, keyboardTraversalClaim: false, pixelSamplingClaim: false,
    coverage: { scope: 'Required 24-case footer suite: 20 Services and 4 Home', expected: MATRIX, observedCaseCount: cases.length, matrixComplete, missing, duplicates, unexpected, observedOrigins: origins },
    minimumComputedRatio: min, minimumComputedRatioDisplay: ratioDisplay(min),
    counts: { cases: cases.length, pairs: cases.reduce((sum, entry) => sum + entry.pairs.length, 0),
      inputErrors: issues.filter(item => item.kind === 'invalid').length, failures: issues.filter(item => item.kind === 'failure').length, unverifiable: issues.filter(item => item.kind === 'unverifiable').length },
    inputErrors: issues.filter(item => item.kind === 'invalid'), failures: issues.filter(item => item.kind === 'failure'), unverifiable: issues.filter(item => item.kind === 'unverifiable'),
    measuredEnvelopeMetadata: shape ? Object.fromEntries(Object.entries(envelope).filter(([field]) => field !== 'cases')) : null,
    limitations: LIMITATIONS, cases, exitCode: issues.some(item => item.kind === 'invalid') ? 2 : issues.length ? 1 : 0
  };
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
    process.stdout.write(USAGE + '\nReads saved browser evidence only. Exit 0 requires the complete 24-case suite; exit 1 means failed/unverifiable; exit 2 means invalid input/I/O.\n'); return;
  }
  let source = null, checkerSource = null, outputPath = null, result;
  try {
    if (!args.length || args[0].startsWith('-') || ![1, 3].includes(args.length) || (args.length === 3 && (args[1] !== '--output' || !args[2] || args[2].startsWith('-')))) throw new Error(USAGE);
    const inputPath = resolve(args[0]); outputPath = args.length === 3 ? resolve(args[2]) : null;
    const inputStat = await stat(inputPath), checkerStat = await stat(SELF);
    if (!inputStat.isFile() || inputStat.size > MAX_BYTES) throw new Error('Input must be a regular saved JSON file no larger than 64 MiB.');
    if (outputPath) {
      if (outputPath === inputPath || outputPath === SELF) throw new Error('Output must not overwrite the raw saved report or checker.');
      const outputStat = await stat(outputPath).catch(error => { if (error.code === 'ENOENT') return null; throw error; });
      if (outputStat && [inputStat, checkerStat].some(item => item.dev === outputStat.dev && item.ino === outputStat.ino)) throw new Error('Output resolves to the raw report or checker; use a separate path.');
    }
    const bytes = await readFile(inputPath);
    if (bytes.length > MAX_BYTES) throw new Error('Input exceeded the size bound during reading.');
    source = { path: inputPath, sha256: hash(bytes), byteLength: bytes.length, retainedUnmodified: true };
    checkerSource = { path: SELF, sha256: hash(await readFile(SELF)) };
    result = evaluateFooterReport(JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/u, '')));
  } catch (error) {
    result = { schemaVersion: 1, generatedAt: new Date().toISOString(), status: 'invalid-input', exitCode: 2,
      inputErrors: [{ path: '$', message: error.message }], passedMeasuredSurfaces: false, requiredSuiteVerified: false,
      fullAccessibilityConformanceClaim: false, keyboardTraversalClaim: false, pixelSamplingClaim: false, limitations: LIMITATIONS };
  }
  result.source = source; result.checkerSource = checkerSource;
  if (outputPath && source) {
    try { await writeFile(outputPath, JSON.stringify(result, null, 2) + '\n', 'utf8'); }
    catch (error) { result.status = 'output-error'; result.exitCode = 2; result.outputError = { path: outputPath, message: error.message }; }
  }
  process.stdout.write(JSON.stringify(result, null, 2) + '\n'); process.exitCode = result.exitCode;
}
if (process.argv[1] && resolve(process.argv[1]) === SELF) await main();
