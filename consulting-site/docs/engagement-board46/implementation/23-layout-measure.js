/* Contributor 23: read-only evidence for the engagement viewport harness.
 * No DOM/style writes, scrolling, browser control, pixel sampling, or contrast verdicts.
 * Call after document.fonts.ready and layout settlement in the owning harness.
 */
const EXPECTED = {
  title: 'How I work',
  overview: 'Four ways to engage.',
  intro: "Scope, length and fees are set per project once we've talked through the problem.",
  cta: 'Start a conversation',
  href: '/#contact',
  rows: [
    ['Lead-to-Cash Diagnostic', 'A fixed-scope review of your flow from lead to cash. You get a ranked list of leaks and a 90-day roadmap.'],
    ['Implementation Sprint', 'Hands-on CPQ, billing or integration delivery alongside your team or SI partner, from requirements through go-live.'],
    ['Migration & M&A Support', 'Planning, data reconciliation and cut-over for system changes and acquisitions, with financial accuracy as the measure of success.'],
    ['Fractional L2C Leader', 'Ongoing product and RevOps leadership for Quote-to-Cash: roadmap, vendors, and a sounding board for your CRO and CFO.']
  ]
};
const EPSILON = 1;
const finite = value => Number.isFinite(Number(value)) ? Number(value) : null;
const px = value => { const n = parseFloat(value); return Number.isFinite(n) ? n : null; };
const round = value => Math.round(value * 1000) / 1000;
const unique = values => [...new Set(values)];
const rect = value => value ? Object.fromEntries(['x', 'y', 'left', 'top', 'right', 'bottom', 'width', 'height'].map(key => [key, round(value[key])])) : null;
const bounds = element => element ? rect(element.getBoundingClientRect()) : null;
const union = boxes => boxes.length ? rect({
  x: Math.min(...boxes.map(r => r.left)), y: Math.min(...boxes.map(r => r.top)),
  left: Math.min(...boxes.map(r => r.left)), top: Math.min(...boxes.map(r => r.top)),
  right: Math.max(...boxes.map(r => r.right)), bottom: Math.max(...boxes.map(r => r.bottom)),
  width: Math.max(...boxes.map(r => r.right)) - Math.min(...boxes.map(r => r.left)),
  height: Math.max(...boxes.map(r => r.bottom)) - Math.min(...boxes.map(r => r.top))
}) : null;
const contains = (outer, inner) => !!outer && !!inner && inner.left >= outer.left - EPSILON && inner.right <= outer.right + EPSILON && inner.top >= outer.top - EPSILON && inner.bottom <= outer.bottom + EPSILON;
const overlaps = (a, b) => !!a && !!b && Math.min(a.right, b.right) - Math.max(a.left, b.left) > .75 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > .75;
const describe = element => element.id ? '#' + element.id : element.localName + [...element.classList].map(name => '.' + name).join('') + (element.dataset.engagementTone ? '[data-engagement-tone="' + element.dataset.engagementTone + '"]' : '');

function splitTopLevel(value, separator = ',') {
  const parts = []; let depth = 0, quote = '', start = 0, escaped = false;
  for (let i = 0; i < value.length; i++) {
    const c = value[i];
    if (escaped) { escaped = false; continue; }
    if (c === '\\') { escaped = true; continue; }
    if (quote) { if (c === quote) quote = ''; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (c === '(') depth++;
    else if (c === ')') depth--;
    else if (c === separator && depth === 0) { parts.push(value.slice(start, i).trim()); start = i + 1; }
  }
  parts.push(value.slice(start).trim()); return parts;
}

/* Encoded sRGB compositing, with floating point channels retained until output.
 * Unsupported color spaces are unresolved evidence, never guessed conversions. */
function parseColor(value) {
  const s = String(value || '').trim().toLowerCase();
  if (s === 'transparent') return [0, 0, 0, 0];
  if (s === 'black') return [0, 0, 0, 1];
  if (s === 'white') return [1, 1, 1, 1];
  if (/^#[\da-f]{3,8}$/.test(s)) {
    let h = s.slice(1); if (h.length === 3 || h.length === 4) h = [...h].map(c => c + c).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).concat(h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1);
  }
  const rgb = s.match(/^rgba?\((.*)\)$/), srgb = s.match(/^color\(srgb\s+(.*)\)$/);
  if (!rgb && !srgb) return null;
  const pieces = (rgb || srgb)[1].replace(/,/g, ' ').replace(/\//g, ' / ').trim().split(/\s+/);
  const slash = pieces.indexOf('/'); let channels, alpha;
  if (slash >= 0) { channels = pieces.slice(0, slash); alpha = pieces.slice(slash + 1); }
  else { channels = pieces.slice(0, 3); alpha = pieces.slice(3); }
  if (channels.length !== 3 || alpha.length > 1) return null;
  const channel = (token, scale) => /^[-+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?%?$/i.test(token) ? parseFloat(token) / (token.endsWith('%') ? 100 : scale) : NaN;
  const result = channels.map(token => channel(token, rgb ? 255 : 1)).concat(alpha.length ? channel(alpha[0], 1) : 1);
  return result.every(n => Number.isFinite(n) && n >= 0 && n <= 1) ? result : null;
}
function composite(front, back) {
  const a = front[3] + back[3] * (1 - front[3]);
  return a === 0 ? [0, 0, 0, 0] : [0, 1, 2].map(i => (front[i] * front[3] + back[i] * back[3] * (1 - front[3])) / a).concat(a);
}
const colorString = color => 'rgb(' + color.slice(0, 3).map(c => (c * 255).toFixed(6)).join(' ') + (color[3] < 1 ? ' / ' + color[3].toFixed(8) : '') + ')';
function leadingColor(stop) {
  const functionStart = stop.match(/^(rgba?|color|color-mix|oklab|oklch|lab|lch|hsl|hsla)\(/i);
  if (functionStart) {
    let depth = 0;
    for (let i = 0; i < stop.length; i++) { if (stop[i] === '(') depth++; if (stop[i] === ')' && --depth === 0) return stop.slice(0, i + 1); }
  }
  return stop.match(/^(#[\da-f]+|transparent|black|white|currentcolor)\b/i)?.[0] || null;
}
function gradientStops(image) {
  const match = image.match(/^((?:repeating-)?(?:linear|radial|conic)-gradient)\((.*)\)$/i);
  if (!match) return { kind: 'unsupported-image', stops: [], unresolved: ['Unsupported computed background image.'] };
  const stops = [], unresolved = [];
  const parts = splitTopLevel(match[2]);
  parts.forEach((part, index) => {
    const token = leadingColor(part);
    if (token) {
      const color = parseColor(token);
      stops.push({ raw: part, color: token, rgba: color });
      if (!color) unresolved.push('Unsupported computed gradient stop color: ' + token);
    } else if (index > 0 && !/^[\d.+%-]+(?:px|em|rem|deg|turn)?$/.test(part)) unresolved.push('Unresolved gradient stop: ' + part);
  });
  if (!stops.length) unresolved.push('No resolved gradient colors.');
  const space = match[2].match(/\bin\s+([\w-]+)/i)?.[1] || 'browser default';
  if (space !== 'browser default' && space !== 'srgb') unresolved.push('Unsupported explicit gradient interpolation space: ' + space);
  return { kind: match[1], interpolation: space, stops, unresolved };
}
function summarizedImage(value) {
  return splitTopLevel(value).map(layer => /^url\(/i.test(layer) ? '[image URL; ' + (/data:/i.test(layer) ? 'embedded data' : 'external resource') + '; ' + layer.length + ' characters]' : layer).join(', ');
}

/**
 * Return one schemaVersion:1 case. All coordinates are CSS pixels relative to
 * the iframe viewport; normal document scrolling does not make content hidden.
 * options: {requestedWidth, requestedRootFont, requestedTheme}; requests are
 * labels only and are never substituted for observed window/computed values.
 */
export function measureEngagementLayout(doc = document, options = {}) {
  if (!doc?.defaultView) throw new TypeError('A rendered same-origin document is required.');
  const win = doc.defaultView, root = doc.documentElement, section = doc.querySelector('#engage');
  const styleCache = new WeakMap();
  const style = (element, pseudo = '') => {
    let cache = styleCache.get(element); if (!cache) { cache = new Map(); styleCache.set(element, cache); }
    if (!cache.has(pseudo)) cache.set(pseudo, win.getComputedStyle(element, pseudo || null));
    return cache.get(pseudo);
  };
  const rootStyle = style(root), rootFont = px(rootStyle.fontSize);
  const report = {
    schemaVersion: 1, measuredAt: new Date().toISOString(),
    requestedWidth: options.requestedWidth == null ? null : finite(options.requestedWidth),
    actualWidth: win.innerWidth, clientWidth: root.clientWidth,
    requestedRootFont: options.requestedRootFont == null ? null : px(options.requestedRootFont),
    actualRootFont: rootFont, rootFont,
    requestedTheme: options.requestedTheme == null ? null : String(options.requestedTheme),
    theme: root.getAttribute('data-theme'),
    actual: {
      windowInnerWidth: win.innerWidth, windowInnerHeight: win.innerHeight,
      documentClientWidth: root.clientWidth, documentClientHeight: root.clientHeight,
      documentScrollWidth: root.scrollWidth, documentScrollHeight: root.scrollHeight,
      bodyScrollWidth: doc.body?.scrollWidth ?? null,
      scrollX: win.scrollX, scrollY: win.scrollY, devicePixelRatio: win.devicePixelRatio,
      visualViewportWidth: win.visualViewport?.width ?? null,
      visualViewportScale: win.visualViewport?.scale ?? null,
      rootFontSize: rootStyle.fontSize, rootFontPx: rootFont,
      dataTheme: root.getAttribute('data-theme'), colorScheme: rootStyle.colorScheme,
      prefersDark: win.matchMedia('(prefers-color-scheme: dark)').matches,
      forcedColors: win.matchMedia('(forced-colors: active)').matches,
      reducedMotion: win.matchMedia('(prefers-reduced-motion: reduce)').matches,
      readyState: doc.readyState, fontsStatus: doc.fonts?.status ?? null,
      fontLoaded: doc.fonts ? doc.fonts.check('14px "Plus Jakarta Sans"') : null,
      fontFaces: doc.fonts ? [...doc.fonts].filter(face => /Plus Jakarta Sans/i.test(face.family)).map(face => ({ family: face.family, weight: face.weight, status: face.status })) : [],
      url: doc.location.href
    },
    overflow: Math.max(0, root.scrollWidth - root.clientWidth),
    section: bounds(section), board: null, title: null, brief: null, intro: null, cta: null, toolbar: null,
    copy: null, rows: [], text: [], checks: {}, issues: [], contrastPairs: [],
    limitations: [
      'Computed CSS surface/gradient-stop contrast is not screenshot pixel sampling; antialiasing and image texture pixels are not measured.',
      'Computed font-family and FontFaceSet status are recorded; this is not a per-glyph font-substitution inspection.',
      'Pseudo-element rectangles are derived from their computed absolute-position dimensions and transforms; they are labeled separately from element DOMRects.'
    ]
  };
  if (!section) { report.checks.sectionPresent = false; report.issues.push('sectionPresent'); return report; }

  function typography(element, expectedRem = null, expectedWeight = null) {
    const cs = style(element), fontPx = px(cs.fontSize);
    return {
      fontSize: cs.fontSize, fontPx, fontRem: rootFont ? round(fontPx / rootFont) : null,
      fontFamily: cs.fontFamily, fontWeight: cs.fontWeight, lineHeight: cs.lineHeight,
      letterSpacing: cs.letterSpacing, textAlign: cs.textAlign, whiteSpace: cs.whiteSpace,
      textWrap: cs.textWrap || cs.getPropertyValue('text-wrap'), overflowWrap: cs.overflowWrap,
      wordBreak: cs.wordBreak, hyphens: cs.hyphens, textTransform: cs.textTransform,
      expectedRem, expectedWeight,
      roleSizePreserved: expectedRem == null ? null : Math.abs(fontPx - rootFont * expectedRem) < .06,
      roleWeightPreserved: expectedWeight == null ? null : Number(cs.fontWeight) === expectedWeight,
      plusJakartaDeclared: /Plus Jakarta Sans/i.test(cs.fontFamily)
    };
  }
  function textGeometry(element) {
    const source = element.textContent || '', walker = doc.createTreeWalker(element, win.NodeFilter.SHOW_TEXT);
    const glyphs = [], hiddenRuns = []; let node, offset = 0, missing = '';
    while ((node = walker.nextNode())) {
      const parentStyle = style(node.parentElement), hidden = parentStyle.visibility !== 'visible' || parentStyle.display === 'none';
      if (hidden && /\S/.test(node.textContent)) hiddenRuns.push({ text: node.textContent, parent: describe(node.parentElement), display: parentStyle.display, visibility: parentStyle.visibility });
      let local = 0;
      for (const character of node.textContent) {
        const range = doc.createRange(); range.setStart(node, local); range.setEnd(node, local + character.length);
        const boxes = [...range.getClientRects()].filter(r => r.width > .01 && r.height > .01).map(rect);
        if (boxes.length) glyphs.push({ character, start: offset + local, end: offset + local + character.length, rect: union(boxes) });
        else if (/[^\s\u00ad\u200b\u200c\u200d\ufeff]/u.test(character)) missing += character;
        local += character.length;
      }
      offset += node.textContent.length;
    }
    const groups = [];
    for (const glyph of glyphs) {
      let line = groups.find(group => Math.abs(group.top - glyph.rect.top) <= Math.max(1, Math.min(group.height, glyph.rect.height) * .2));
      if (!line) { line = { top: glyph.rect.top, height: glyph.rect.height, glyphs: [] }; groups.push(line); }
      line.glyphs.push(glyph);
    }
    groups.sort((a, b) => a.top - b.top);
    const lines = groups.map((group, index) => {
      group.glyphs.sort((a, b) => a.start - b.start).forEach(glyph => { glyph.line = index; });
      const text = group.glyphs.map(g => g.character).join('').replace(/\s+/g, ' ').trim();
      return { index, text, words: text ? text.split(/\s+/) : [], ending: text.match(/\S+$/)?.[0] || '', startsWithWordFragment: false, endsWithWordFragment: false, rect: union(group.glyphs.map(g => g.rect)) };
    });
    const wordSplits = [];
    for (const match of source.matchAll(/\S+/g)) {
      const wordGlyphs = glyphs.filter(g => g.start >= match.index && g.end <= match.index + match[0].length);
      const lineIndices = unique(wordGlyphs.map(g => g.line));
      if (lineIndices.length < 2) continue;
      const fragments = lineIndices.map(line => ({ line, text: wordGlyphs.filter(g => g.line === line).map(g => g.character).join('') }));
      const emergency = fragments.slice(0, -1).some(fragment => !/[-\u00ad\u2010]$/.test(fragment.text));
      fragments.forEach((fragment, i) => { if (i > 0) lines[fragment.line].startsWithWordFragment = true; if (i < fragments.length - 1) lines[fragment.line].endsWithWordFragment = true; });
      wordSplits.push({ word: match[0], start: match.index, emergency, fragments });
    }
    return { lines, lineStrings: lines.map(line => line.text), lineEndings: lines.map(line => line.ending), lineCount: lines.length, wordSplits, emergencyWordSplits: wordSplits.filter(split => split.emergency), glyphBounds: union(glyphs.map(g => g.rect)), missingNonWhitespace: missing, hiddenRuns };
  }
  function visibility(element, geometry) {
    const reasons = [], clipping = [], transforms = [], ariaHiddenAncestors = [], outOfFlow = [];
    for (let current = element; current; current = current.parentElement) {
      const cs = style(current), name = describe(current);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse' || Number(cs.opacity) === 0 || cs.contentVisibility === 'hidden') reasons.push(name + ' is hidden by computed style');
      if (current.hidden) reasons.push(name + ' has hidden attribute');
      if (current.getAttribute('aria-hidden') === 'true') ariaHiddenAncestors.push(name);
      if (current.localName === 'details' && !current.open && !current.querySelector(':scope > summary')?.contains(element)) reasons.push(name + ' is a closed disclosure');
      if (cs.position === 'absolute' || cs.position === 'fixed') outOfFlow.push(name);
      if (cs.clipPath && cs.clipPath !== 'none') reasons.push(name + ' has unmeasured clip-path: ' + cs.clipPath);
      if (cs.clip && cs.clip !== 'auto') reasons.push(name + ' has legacy clip: ' + cs.clip);
      if (cs.webkitLineClamp && cs.webkitLineClamp !== 'none' && cs.webkitLineClamp !== '0') reasons.push(name + ' has line clamp: ' + cs.webkitLineClamp);
      if (cs.transform !== 'none') {
        const values = cs.transform.match(/^matrix\(([^)]+)\)$/)?.[1].split(',').map(Number);
        const sx = values ? Math.hypot(values[0], values[1]) : null, sy = values ? Math.hypot(values[2], values[3]) : null;
        transforms.push({ source: name, value: cs.transform, scaleX: sx, scaleY: sy });
      }
      /* Root/body vertical scrolling is normal access to below-fold content. */
      if (current === root || current === doc.body) continue;
      const box = bounds(current), borderLeft = px(cs.borderLeftWidth) || 0, borderTop = px(cs.borderTopWidth) || 0;
      const clipBox = { left: box.left + borderLeft, top: box.top + borderTop, right: box.left + borderLeft + current.clientWidth, bottom: box.top + borderTop + current.clientHeight };
      const clipX = /^(hidden|clip|auto|scroll)$/.test(cs.overflowX), clipY = /^(hidden|clip|auto|scroll)$/.test(cs.overflowY);
      for (const line of geometry.lines) {
        const clippedX = clipX && (line.rect.left < clipBox.left - EPSILON || line.rect.right > clipBox.right + EPSILON);
        const clippedY = clipY && (line.rect.top < clipBox.top - EPSILON || line.rect.bottom > clipBox.bottom + EPSILON);
        if (clippedX || clippedY) clipping.push({ ancestor: name, line: line.index, clippedX, clippedY, overflowX: cs.overflowX, overflowY: cs.overflowY, clipBox });
      }
    }
    if (geometry.missingNonWhitespace) reasons.push('Non-whitespace characters have no rendered range box.');
    if (geometry.hiddenRuns.length) reasons.push('A descendant text run is visually hidden.');
    if (!geometry.lines.length) reasons.push('No rendered text lines.');
    const box = bounds(element), cs = style(element);
    const scrollOverflowX = element.clientWidth > 0 && element.scrollWidth > element.clientWidth + EPSILON;
    const scrollOverflowY = element.clientHeight > 0 && element.scrollHeight > element.clientHeight + EPSILON;
    return {
      availableInFlow: reasons.length === 0 && clipping.length === 0 && outOfFlow.length === 0,
      reasons: unique(reasons), clipping, hiddenRuns: geometry.hiddenRuns, ariaHiddenAncestors,
      inNormalFlow: outOfFlow.length === 0, outOfFlowAncestors: outOfFlow,
      display: cs.display, visibility: cs.visibility, opacity: cs.opacity,
      overflowX: cs.overflowX, overflowY: cs.overflowY, textOverflow: cs.textOverflow,
      scrollWidth: element.scrollWidth, clientWidth: element.clientWidth,
      scrollHeight: element.scrollHeight, clientHeight: element.clientHeight,
      scrollOverflowX, scrollOverflowY,
      textInsideOwnBox: geometry.lines.every(line => contains(box, line.rect)),
      textInsideSection: geometry.lines.every(line => contains(report.section, line.rect)),
      intersectsCurrentViewport: overlaps(box, { left: 0, top: 0, right: win.innerWidth, bottom: win.innerHeight }),
      transforms, textNotScaledDown: transforms.every(t => t.scaleX != null && t.scaleX >= .999 && t.scaleY >= .999)
    };
  }
  function measureText(element, id, role, expectedRem, expectedWeight) {
    if (!element) return null;
    const geometry = textGeometry(element);
    const measurement = {
      id, role, selector: describe(element), text: element.textContent || '',
      renderedText: typeof element.innerText === 'string' ? element.innerText : null,
      rect: bounds(element), typography: typography(element, expectedRem, expectedWeight),
      ...geometry, visibility: visibility(element, geometry)
    };
    report.text.push(measurement); return measurement;
  }
  function length(value, reference) {
    if (value === '0') return 0;
    if (/^-?[\d.]+px$/.test(value)) return px(value);
    if (/^-?[\d.]+%$/.test(value)) return px(value) * reference / 100;
    return null;
  }
  function pseudoGeometry(host, cs) {
    const h = bounds(host), hs = style(host), bl = px(hs.borderLeftWidth) || 0, bt = px(hs.borderTopWidth) || 0;
    const cw = h.width - bl - (px(hs.borderRightWidth) || 0), ch = h.height - bt - (px(hs.borderBottomWidth) || 0);
    if (cs.position !== 'absolute') return { rect: null, basis: 'Unsupported pseudo positioning: ' + cs.position };
    const l = length(cs.left, cw), r = length(cs.right, cw), t = length(cs.top, ch), b = length(cs.bottom, ch);
    const extraX = (px(cs.paddingLeft) || 0) + (px(cs.paddingRight) || 0) + (px(cs.borderLeftWidth) || 0) + (px(cs.borderRightWidth) || 0);
    const extraY = (px(cs.paddingTop) || 0) + (px(cs.paddingBottom) || 0) + (px(cs.borderTopWidth) || 0) + (px(cs.borderBottomWidth) || 0);
    let width = length(cs.width, cw), height = length(cs.height, ch);
    if (width != null && cs.boxSizing !== 'border-box') width += extraX;
    if (height != null && cs.boxSizing !== 'border-box') height += extraY;
    if (width == null && l != null && r != null) width = cw - l - r;
    if (height == null && t != null && b != null) height = ch - t - b;
    if (width == null || height == null || (l == null && r == null) || (t == null && b == null)) return { rect: null, basis: 'Computed pseudo dimensions could not be resolved.' };
    const x = h.left + bl + (l ?? cw - r - width), y = h.top + bt + (t ?? ch - b - height);
    let points = [[0, 0], [width, 0], [width, height], [0, height]];
    if (cs.transform !== 'none') {
      const matrix = cs.transform.match(/^matrix\(([^)]+)\)$/)?.[1].split(',').map(Number);
      const origin = cs.transformOrigin.split(/\s+/), ox = length(origin[0], width), oy = length(origin[1], height);
      if (!matrix || ox == null || oy == null) return { rect: null, basis: 'Unsupported pseudo transform.' };
      points = points.map(([a, c]) => [matrix[0] * (a - ox) + matrix[2] * (c - oy) + matrix[4] + ox, matrix[1] * (a - ox) + matrix[3] * (c - oy) + matrix[5] + oy]);
    }
    const left = x + Math.min(...points.map(p => p[0])), right = x + Math.max(...points.map(p => p[0]));
    const top = y + Math.min(...points.map(p => p[1])), bottom = y + Math.max(...points.map(p => p[1]));
    return { rect: rect({ x: left, y: top, left, right, top, bottom, width: right - left, height: bottom - top }), basis: 'Derived from computed absolute inset/size and 2D transform, relative to host padding box.' };
  }

  function contrastPair(element, id, role) {
    const chain = []; for (let current = element; current; current = current.parentElement) chain.unshift(current);
    let candidates = [{ rgba: [0, 0, 0, 0], source: 'Unresolved browser canvas' }], surfaceUnresolved = [];
    const effectUnresolved = [], layers = [], excludedDecorations = [], pairLimitations = [];
    function apply(colors, source, partial = false) {
      if (!colors.length) return;
      if (!partial && colors.every(entry => entry.rgba[3] === 1)) {
        surfaceUnresolved = [];
        excludedDecorations.filter(item => item.kind === 'legacy-paper-grain').forEach(item => { item.occludedBy = source; });
      }
      const next = partial ? [...candidates] : [];
      for (const back of candidates) for (const front of colors) next.push({ rgba: composite(front.rgba, back.rgba), source: front.source + (front.rgba[3] === 1 ? '' : ' over ' + back.source) });
      const byColor = new Map();
      for (const entry of next) { const key = entry.rgba.map(c => c.toFixed(8)).join(','); if (!byColor.has(key)) byColor.set(key, entry); }
      candidates = [...byColor.values()];
      if (candidates.length > 64) { candidates = candidates.slice(0, 64); surfaceUnresolved.push('More than 64 composited surface candidates; result bounded and incomplete.'); }
    }
    function addSurface(host, pseudo = '', partial = false) {
      const cs = style(host, pseudo), source = describe(host) + pseudo;
      if (pseudo && (cs.content === 'none' || cs.content === 'normal' || cs.display === 'none' || Number(cs.opacity) === 0)) return;
      const bg = parseColor(cs.backgroundColor), hasImage = cs.backgroundImage && cs.backgroundImage !== 'none';
      const geometry = pseudo ? pseudoGeometry(host, cs) : { rect: bounds(host), basis: 'Element getBoundingClientRect().' };
      if (pseudo && !hasImage && bg && bg[3] === 0) return;
      const layer = {
        source, pseudo: pseudo || null, backgroundColor: cs.backgroundColor,
        backgroundImage: summarizedImage(cs.backgroundImage || 'none'),
        backgroundBlendMode: cs.backgroundBlendMode, backgroundSize: cs.backgroundSize,
        backgroundPosition: cs.backgroundPosition, backgroundRepeat: cs.backgroundRepeat,
        backgroundOrigin: cs.backgroundOrigin, backgroundClip: cs.backgroundClip,
        opacity: cs.opacity, mixBlendMode: cs.mixBlendMode, filter: cs.filter,
        zIndex: cs.zIndex, geometry, treatment: 'computed CSS reading surface'
      };
      layers.push(layer);
      if (pseudo && host.matches('.paper') && /url\(/i.test(cs.backgroundImage)) {
        layer.treatment = 'Excluded legacy raster grain; no image pixels sampled.';
        excludedDecorations.push({ kind: 'legacy-paper-grain', source, opacity: cs.opacity, mixBlendMode: cs.mixBlendMode, filter: cs.filter, image: summarizedImage(cs.backgroundImage), occludedBy: null });
        pairLimitations.push('Legacy paper grain is excluded from CSS-surface contrast; no pixel-perfect contrast claim.'); return;
      }
      if (pseudo && host.matches('.engagement-ribbon') && pseudo === '::after') {
        const paragraph = host.querySelector('p'), paragraphRect = bounds(paragraph);
        layer.paragraphRect = paragraphRect;
        if (geometry.rect && paragraphRect && !overlaps(geometry.rect, paragraphRect)) {
          layer.treatment = 'Excluded trailing hatch: computed pseudo rectangle does not intersect paragraph rectangle.';
          excludedDecorations.push({ kind: 'trailing-hatch', source, rect: geometry.rect, paragraphRect, clearOfParagraph: true, geometryBasis: geometry.basis }); return;
        }
        effectUnresolved.push(source + ' trailing hatch cannot be proven clear of paragraph; overlay foreground effect is unresolved.');
      }
      if (pseudo && geometry.rect && !overlaps(geometry.rect, bounds(element))) { layer.treatment = 'Excluded pseudo outside target text element.'; return; }
      if (pseudo && !geometry.rect) effectUnresolved.push(source + ': pseudo reading-surface geometry unresolved.');
      const localSurfaceUnresolved = [];
      if (cs.backgroundBlendMode && cs.backgroundBlendMode.split(',').some(mode => mode.trim() !== 'normal')) localSurfaceUnresolved.push(source + ': unsupported background-blend-mode ' + cs.backgroundBlendMode);
      if (cs.mixBlendMode && cs.mixBlendMode !== 'normal') effectUnresolved.push(source + ': unsupported mix-blend-mode ' + cs.mixBlendMode);
      if (cs.filter && cs.filter !== 'none') effectUnresolved.push(source + ': unsupported filter ' + cs.filter);
      if (cs.backdropFilter && cs.backdropFilter !== 'none') effectUnresolved.push(source + ': unsupported backdrop-filter ' + cs.backdropFilter);
      if (!pseudo && Number(cs.opacity) !== 1) effectUnresolved.push(source + ': group opacity ' + cs.opacity + ' changes foreground compositing.');
      if (cs.backgroundClip?.split(',').some(clip => clip.trim() === 'text')) localSurfaceUnresolved.push(source + ': background-clip:text is unsupported.');
      const opacity = pseudo ? Number(cs.opacity) : 1;
      const prior = partial ? [...candidates] : null;
      if (!bg) localSurfaceUnresolved.push(source + ': unsupported computed background color ' + cs.backgroundColor);
      else if (bg[3] > 0) apply([{ rgba: bg.slice(0, 3).concat(bg[3] * opacity), source: source + ' background-color ' + cs.backgroundColor }], source, partial);
      const images = hasImage ? splitTopLevel(cs.backgroundImage) : [];
      const parsed = [];
      for (let i = images.length - 1; i >= 0; i--) {
        const gradient = gradientStops(images[i]);
        parsed.unshift({ imageIndex: i, image: summarizedImage(images[i]), kind: gradient.kind, interpolation: gradient.interpolation || null, stops: gradient.stops.map(stop => ({ raw: stop.raw, color: stop.color, normalized: stop.rgba ? colorString(stop.rgba) : null })) });
        localSurfaceUnresolved.push(...gradient.unresolved.map(reason => source + ': ' + reason));
        const colors = gradient.stops.filter(stop => stop.rgba).map(stop => ({ rgba: stop.rgba.slice(0, 3).concat(stop.rgba[3] * opacity), source: source + ' image ' + i + ' stop ' + stop.raw }));
        apply(colors, source, partial);
      }
      if (prior) candidates = [...new Map([...prior, ...candidates].map(item => [item.rgba.map(c => c.toFixed(8)).join(','), item])).values()];
      /* An opaque known stop cannot erase an unknown stop on its own layer. */
      surfaceUnresolved.push(...localSurfaceUnresolved);
      if (parsed.length) layer.gradients = parsed;
    }
    for (const ancestor of chain) {
      addSurface(ancestor);
      /* Current native underlays: title band, dotted lane guides, and paper grain. */
      if (ancestor.matches('.editorial-title-band')) addSurface(ancestor, '::before', true);
      if (ancestor.matches('.engagement-options')) addSurface(ancestor, '::before');
      if (ancestor.matches('.paper')) addSurface(ancestor, '::after', true);
    }
    const ribbon = element.closest('.engagement-ribbon'); if (ribbon) addSurface(ribbon, '::after', true);
    const foreground = style(element).color;
    if (!parseColor(foreground)) effectUnresolved.push('Unsupported computed foreground color: ' + foreground);
    if (candidates.some(candidate => candidate.rgba[3] < .999999)) surfaceUnresolved.push('Final background is not opaque; browser canvas color is unresolved.');
    return {
      id, role, text: element.textContent || '', foreground,
      backgrounds: candidates.map(candidate => ({ color: colorString(candidate.rgba), source: candidate.source })),
      unresolved: unique([...surfaceUnresolved, ...effectUnresolved]),
      basis: 'Computed CSS ancestor surfaces and resolved gradient-stop colors, alpha-composited in encoded sRGB. Gradient stops are conservative candidate backgrounds across the full reading surface; no screenshot pixels or interpolated gradient pixels are sampled. Partial title-band coverage includes both band and underlying surface.',
      layers, excludedDecorations, limitations: unique(pairLimitations)
    };
  }

  const board = section.querySelector('.engagement-board'), brief = section.querySelector('.engagement-brief');
  const intro = section.querySelector('.engagement-intro'), cta = section.querySelector('.engagement-cta');
  const title = section.querySelector('#engage-title'), overview = section.querySelector('.engagement-overview');
  const toolbar = section.querySelector('.engagement-toolbar'), workspace = section.querySelector('.engagement-workspace');
  report.board = bounds(board); report.brief = bounds(brief); report.toolbar = bounds(toolbar);
  report.title = measureText(title, 'engage-title', 'section-heading', win.innerWidth <= 560 ? 1.375 : 1.5, 600);
  if (report.title) report.title.outerHTML = title.outerHTML;
  report.intro = measureText(intro, 'engage-intro', 'intro', .875, 400);
  const emphasis = intro?.querySelector('strong');
  if (emphasis) measureText(emphasis, 'engage-intro-emphasis', 'intro-emphasis', .875, 600);
  report.cta = measureText(cta, 'engage-cta', 'cta', .875, 600);
  const overviewMeasurement = measureText(overview, 'engage-overview', 'overview', .875, 600);
  const elements = [...section.querySelectorAll('.engagement-option')];
  report.rows = elements.map((element, index) => {
    const label = element.querySelector('h3'), ribbon = element.querySelector('.engagement-ribbon'), paragraph = ribbon?.querySelector('p');
    const rowRect = bounds(element), labelRect = bounds(label), ribbonRect = bounds(ribbon), paragraphRect = bounds(paragraph), cs = style(element);
    const labelMeasurement = measureText(label, 'engage-row-' + (index + 1) + '-title', 'item-title', 1, 600);
    const descriptionMeasurement = measureText(paragraph, 'engage-row-' + (index + 1) + '-description', 'description', .875, 400);
    const result = {
      index, tone: element.getAttribute('data-engagement-tone'), ariaLabelledby: element.getAttribute('aria-labelledby'),
      rect: rowRect, labelRect, ribbonRect, paragraphRect,
      gridTemplateColumns: cs.gridTemplateColumns, gap: cs.gap,
      ribbonMargins: ribbon ? { inlineStart: style(ribbon).marginInlineStart, inlineEnd: style(ribbon).marginInlineEnd } : null,
      title: labelMeasurement, description: descriptionMeasurement,
      titleAboveRibbon: !!labelRect && !!ribbonRect && labelRect.bottom <= ribbonRect.top + EPSILON,
      titleBesideRibbon: !!labelRect && !!ribbonRect && labelRect.right <= ribbonRect.left + EPSILON,
      labelRibbonOverlap: overlaps(labelRect, ribbonRect),
      labelParagraphOverlap: overlaps(labelRect, paragraphRect),
      paragraphInsideRibbon: contains(ribbonRect, paragraphRect),
      rowInsideSection: contains(report.section, rowRect),
      rowInsideBoard: contains(report.board, rowRect),
      scrollOverflowX: element.scrollWidth > element.clientWidth + EPSILON,
      paragraphCount: ribbon?.querySelectorAll('p').length ?? 0,
      labelledCorrectly: !!label && element.getAttribute('aria-labelledby') === label.id,
      fullExactCopy: !!EXPECTED.rows[index] && label?.textContent === EXPECTED.rows[index][0] && paragraph?.textContent === EXPECTED.rows[index][1]
    };
    return result;
  });
  const rowOverlaps = [];
  for (let i = 0; i < report.rows.length; i++) for (let j = i + 1; j < report.rows.length; j++) if (overlaps(report.rows[i].rect, report.rows[j].rect)) rowOverlaps.push([i, j]);
  report.rowOverlaps = rowOverlaps;
  report.copy = {
    sectionTextContent: section.textContent, sectionRenderedText: section.innerText,
    title: title?.textContent ?? null, overview: overview?.textContent ?? null,
    intro: intro?.textContent ?? null, cta: cta?.textContent ?? null,
    ctaHref: cta?.getAttribute('href') ?? null, ctaResolvedHref: cta?.href ?? null,
    rows: report.rows.map(row => ({ title: row.title?.text ?? null, description: row.description?.text ?? null })),
    expected: EXPECTED,
    exact: title?.textContent === EXPECTED.title && overview?.textContent === EXPECTED.overview && intro?.textContent === EXPECTED.intro && cta?.textContent === EXPECTED.cta && cta?.getAttribute('href') === EXPECTED.href && report.rows.length === 4 && report.rows.every(row => row.fullExactCopy)
  };
  if (report.cta) Object.assign(report.cta, {
    href: cta.getAttribute('href'), targetAtLeast44: report.cta.rect.width >= 44 - .05 && report.cta.rect.height >= 44 - .05,
    insideBrief: contains(report.brief, report.cta.rect), insideBoard: contains(report.board, report.cta.rect),
    textInsideTarget: report.cta.lines.every(line => contains(report.cta.rect, line.rect)),
    outline: { style: style(cta).outlineStyle, width: style(cta).outlineWidth, color: style(cta).outlineColor, offset: style(cta).outlineOffset, currentlyFocusVisible: cta.matches(':focus-visible') }
  });
  if (report.intro) Object.assign(report.intro, { insideBrief: contains(report.brief, report.intro.rect), insideBoard: contains(report.board, report.intro.rect) });
  const sectionStyle = style(section), innerContainerWidth = section.clientWidth - (px(sectionStyle.paddingLeft) || 0) - (px(sectionStyle.paddingRight) || 0);
  report.layout = {
    containerName: sectionStyle.containerName, containerType: sectionStyle.containerType,
    actualContainerWidth: innerContainerWidth, narrowContainer: innerContainerWidth < 44 * rootFont,
    phoneViewport: win.innerWidth <= 560, workspace: bounds(workspace), overview: overviewMeasurement,
    boardColumns: board ? style(board).gridTemplateColumns : null,
    sectionCenterDeltaFromViewport: round((report.section.left + report.section.right) / 2 - win.innerWidth / 2),
    sectionCenterDeltaFromContentViewport: round((report.section.left + report.section.right) / 2 - root.clientWidth / 2),
    boardCenterDeltaFromSection: report.board ? round((report.board.left + report.board.right - report.section.left - report.section.right) / 2) : null,
    headingBoxCenterDeltaFromSection: report.title ? round((report.title.rect.left + report.title.rect.right - report.section.left - report.section.right) / 2) : null,
    headingTextCenterDeltaFromSection: report.title?.glyphBounds ? round((report.title.glyphBounds.left + report.title.glyphBounds.right - report.section.left - report.section.right) / 2) : null,
    hiddenOrDisclosureElements: [...section.querySelectorAll('[hidden],[aria-hidden="true"],details,summary')].map(element => ({ selector: describe(element), text: element.textContent, hidden: element.hidden, ariaHidden: element.getAttribute('aria-hidden'), open: element.localName === 'details' ? element.open : null }))
  };
  const contrastTargets = [
    [title?.querySelector('.editorial-title-band') || title, 'engage-title', 'section-heading'],
    [intro, 'engage-intro', 'intro'], [emphasis, 'engage-intro-emphasis', 'intro-emphasis'],
    [overview, 'engage-overview', 'overview'], [cta, 'engage-cta', 'cta']
  ];
  elements.forEach((element, index) => {
    contrastTargets.push([element.querySelector('h3'), 'engage-row-' + (index + 1) + '-title', 'item-title']);
    contrastTargets.push([element.querySelector('.engagement-ribbon > p'), 'engage-row-' + (index + 1) + '-description', 'description']);
  });
  report.contrastPairs = contrastTargets.filter(([element]) => element).map(([element, id, role]) => contrastPair(element, id, role));
  if (report.contrastPairs.some(pair => pair.excludedDecorations.some(item => item.kind === 'legacy-paper-grain'))) report.limitations.push('The actual legacy .paper::after raster grain is recorded in pair provenance and excluded from computed CSS contrast. Opaque descendant surfaces can occlude it; exposed heading paper still requires pixel/visual review.');
  report.checks = {
    sectionPresent: true, fourRows: report.rows.length === 4, exactCopy: report.copy.exact,
    requestedWidthObserved: report.requestedWidth == null || Math.abs(report.requestedWidth - report.actualWidth) <= EPSILON,
    requestedRootFontObserved: report.requestedRootFont == null || Math.abs(report.requestedRootFont - report.actualRootFont) < .06,
    requestedThemeObserved: report.requestedTheme == null || report.requestedTheme === report.theme,
    noDocumentHorizontalOverflow: report.overflow <= EPSILON,
    sectionInsideViewport: report.section.left >= -EPSILON && report.section.right <= win.innerWidth + EPSILON,
    sectionCentered: Math.abs(report.layout.sectionCenterDeltaFromContentViewport) <= EPSILON,
    boardCentered: report.layout.boardCenterDeltaFromSection != null && Math.abs(report.layout.boardCenterDeltaFromSection) <= EPSILON,
    headingCentered: report.layout.headingBoxCenterDeltaFromSection != null && Math.abs(report.layout.headingBoxCenterDeltaFromSection) <= EPSILON,
    headingTextCentered: report.layout.headingTextCenterDeltaFromSection != null && Math.abs(report.layout.headingTextCenterDeltaFromSection) <= 2,
    allRequiredTextAvailableInNormalFlow: report.text.length >= 12 && report.text.every(item => item.visibility.availableInFlow),
    allTextInsideSection: report.text.every(item => item.visibility.textInsideSection),
    allTextAccessible: report.text.every(item => item.visibility.ariaHiddenAncestors.length === 0),
    allTypeRolesRemPreserved: report.text.every(item => item.typography.roleSizePreserved),
    allTypeWeightsPreserved: report.text.every(item => item.typography.roleWeightPreserved),
    allTypeFamiliesDeclared: report.text.every(item => item.typography.plusJakartaDeclared),
    noTextScaledDown: report.text.every(item => item.visibility.textNotScaledDown),
    noRowOverlap: rowOverlaps.length === 0,
    noLabelRibbonOverlap: report.rows.every(row => !row.labelRibbonOverlap && !row.labelParagraphOverlap),
    allParagraphsInsideRibbons: report.rows.every(row => row.paragraphInsideRibbon),
    allRowsInsideBoard: report.rows.every(row => row.rowInsideBoard && !row.scrollOverflowX),
    allDescriptionsSingleParagraph: report.rows.every(row => row.paragraphCount === 1),
    allRowsLabelled: report.rows.every(row => row.labelledCorrectly),
    phoneTitlesAboveRibbons: !report.layout.phoneViewport || report.rows.every(row => row.titleAboveRibbon),
    narrowContainerTitlesAboveRibbons: !report.layout.narrowContainer || report.rows.every(row => row.titleAboveRibbon),
    introContained: !!report.intro?.insideBrief && !!report.intro?.insideBoard,
    ctaContained: !!report.cta?.insideBrief && !!report.cta?.insideBoard && !!report.cta?.textInsideTarget,
    ctaTargetAtLeast44: !!report.cta?.targetAtLeast44,
    contrastInputsResolved: report.contrastPairs.length >= 12 && report.contrastPairs.every(pair => pair.unresolved.length === 0)
  };
  report.issues = Object.entries(report.checks).filter(([, value]) => value === false).map(([key]) => key);
  return report;
}
