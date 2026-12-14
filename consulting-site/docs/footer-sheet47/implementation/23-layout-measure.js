/* Footer measurement contributor 23. Read-only: no focus, scrolling, DOM/style
 * writes, browser control or pixel sampling. Call after load/fonts/two frames.
 * Request: {requestedRoute, requestedWidth, requestedRootFont, requestedTheme}.
 * Pair identities and the required 24-case matrix are in COORDINATION.md.
 */
const TEXT = [
  ['footer-brand', 'brand', '.footer-brand-name', 'LetsAimIt', 1.5, [600]],
  ['footer-nav-home', 'navigation', '.footer-nav a[href="/"]', 'Home', 1, [600]],
  ['footer-nav-services', 'navigation', '.footer-nav a[href="/services/"]', 'Services', 1, [600]],
  ['footer-company', 'company', '.footer-company-name', 'LetsAimIt Private Limited', .875, [400, 600]],
  ['footer-location', 'location', '.footer-location', 'Bengaluru, India', .875, [400]],
  ['footer-email', 'action', '.footer-action-link[aria-label="Email Dhiraj Mishra"] .footer-action-label', 'Email', .875, [600]],
  ['footer-linkedin', 'action', '.footer-action-link[aria-label="Dhiraj Mishra on LinkedIn"] .footer-action-label', 'LinkedIn', .875, [600]],
  ['footer-privacy', 'utility', '.privacy-button', 'Privacy', .875, [400, 600]],
  ['footer-top', 'utility', '.footer-back-to-top > span', 'Back to top', .875, [400, 600]],
  ['footer-copyright', 'legal', '.footer-copyright', '© 2026 Dhiraj Mishra', .875, [400]]
];
const LINKS = [
  ['LetsAimIt', 'https://letsaimit.com/', null], ['Home', '/', null],
  ['Services', '/services/', 'Services — See what I cover'],
  ['Email', 'mailto:dhirajkmishra184@gmail.com', 'Email Dhiraj Mishra'],
  ['LinkedIn', 'https://www.linkedin.com/in/dhiraj-mishra-20274717', 'Dhiraj Mishra on LinkedIn'],
  ['Back to top', '#top', 'Back to top']
];
const IMAGES = [
  ['/assets/letsaimit-favicon.svg', 22, 22, null],
  ['/assets/brands/linkedin.svg', 18, 18, 'brand-variant-light'],
  ['/assets/brands/linkedin-white.png', 18, 18, 'brand-variant-dark']
];
const EPSILON = 1;
const number = value => Number.isFinite(Number(value)) ? Number(value) : null;
const px = value => { const result = parseFloat(value); return Number.isFinite(result) ? result : null; };
const round = value => Math.round(value * 1000) / 1000;
const unique = values => [...new Set(values)];
const normalText = value => String(value || '').replace(/\s+/gu, ' ').trim();
const box = value => value ? Object.fromEntries(['x', 'y', 'left', 'top', 'right', 'bottom', 'width', 'height'].map(key => [key, round(value[key])])) : null;
const bounds = element => element ? box(element.getBoundingClientRect()) : null;
const rectangle = (left, top, right, bottom) => box({x: left, y: top, left, top, right, bottom, width: right - left, height: bottom - top});
const union = boxes => boxes.length ? rectangle(Math.min(...boxes.map(r => r.left)), Math.min(...boxes.map(r => r.top)), Math.max(...boxes.map(r => r.right)), Math.max(...boxes.map(r => r.bottom))) : null;
const contains = (outer, inner, tolerance = EPSILON) => !!outer && !!inner && inner.left >= outer.left - tolerance && inner.right <= outer.right + tolerance && inner.top >= outer.top - tolerance && inner.bottom <= outer.bottom + tolerance;
const overlaps = (a, b) => !!a && !!b && Math.min(a.right, b.right) - Math.max(a.left, b.left) > .75 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > .75;
const describe = element => element.id ? '#' + element.id : element.localName + [...element.classList].map(c => '.' + c).join('') + (element.hasAttribute('href') ? '[href=' + JSON.stringify(element.getAttribute('href')) + ']' : '');
const shortImage = value => String(value || 'none').replace(/url\((?:[^()"']|"[^"]*"|'[^']*')*\)/gu, match => '[image URL, ' + match.length + ' characters; pixels not sampled]');

// Strict sRGB parsing. Unsupported computed color syntax stays unresolved.
function parseColor(value) {
  const text = String(value || '').trim().toLowerCase();
  if (text === 'transparent') return [0, 0, 0, 0];
  if (/^#[\da-f]{3,8}$/u.test(text)) {
    let hex = text.slice(1); if (hex.length === 3 || hex.length === 4) hex = [...hex].map(c => c + c).join('');
    if (hex.length !== 6 && hex.length !== 8) return null;
    return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).concat(hex.length === 8 ? parseInt(hex.slice(6), 16) / 255 : 1);
  }
  const rgb = text.match(/^rgba?\((.*)\)$/u), srgb = text.match(/^color\(srgb\s+(.*)\)$/u);
  if (!rgb && !srgb) return null;
  const pieces = (rgb || srgb)[1].replace(/,/gu, ' ').replace(/\//gu, ' / ').trim().split(/\s+/u);
  const slash = pieces.indexOf('/');
  const channels = slash >= 0 ? pieces.slice(0, slash) : pieces.slice(0, 3);
  const alpha = slash >= 0 ? pieces.slice(slash + 1) : pieces.slice(3);
  if (channels.length !== 3 || alpha.length > 1) return null;
  const component = (token, divisor) => /^[-+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?%?$/iu.test(token) ? parseFloat(token) / (token.endsWith('%') ? 100 : divisor) : NaN;
  const result = channels.map(token => component(token, rgb ? 255 : 1)).concat(alpha.length ? component(alpha[0], 1) : 1);
  return result.every(c => Number.isFinite(c) && c >= 0 && c <= 1) ? result : null;
}
function composite(front, back) {
  const alpha = front[3] + back[3] * (1 - front[3]);
  return alpha ? [0, 1, 2].map(i => (front[i] * front[3] + back[i] * back[3] * (1 - front[3])) / alpha).concat(alpha) : [0, 0, 0, 0];
}
const colorString = color => 'rgb(' + color.slice(0, 3).map(c => (c * 255).toFixed(6)).join(' ') + (color[3] < 1 ? ' / ' + color[3].toFixed(8) : '') + ')';
function length(value, reference) {
  if (value === '0') return 0;
  if (/^-?[\d.]+px$/u.test(value)) return px(value);
  if (/^-?[\d.]+%$/u.test(value)) return px(value) * reference / 100;
  return null;
}
function polygon(value, rect) {
  if (!value || value === 'none') return null;
  const match = value.match(/^polygon\((.*)\)$/u); if (!match) return undefined;
  const points = match[1].split(',').map(pair => pair.trim().split(/\s+/u));
  const result = points.map(parts => parts.length === 2 ? [length(parts[0], rect.width), length(parts[1], rect.height)] : [null, null]);
  return result.length >= 3 && result.every(point => point.every(n => n !== null)) ? result.map(([x, y]) => [rect.left + x, rect.top + y]) : undefined;
}
function pointInPolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, ay] = points[j], [bx, by] = points[i];
    const cross = (x - ax) * (by - ay) - (y - ay) * (bx - ax);
    if (Math.abs(cross) < .01 && x >= Math.min(ax, bx) - .01 && x <= Math.max(ax, bx) + .01 && y >= Math.min(ay, by) - .01 && y <= Math.max(ay, by) + .01) return true;
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

export function measureFooterLayout(doc = document, request = {}) {
  if (!doc?.defaultView || typeof doc.createRange !== 'function') throw new TypeError('A rendered same-origin document is required.');
  const win = doc.defaultView, root = doc.documentElement, footer = doc.querySelector('#top > footer.site-footer');
  const sampleRange = doc.createRange();
  if (typeof sampleRange.getClientRects !== 'function') throw new TypeError('Rendered Range geometry is unavailable; no layout measurement was performed.');
  const styles = new WeakMap();
  const style = (element, pseudo = '') => {
    let cached = styles.get(element); if (!cached) { cached = new Map(); styles.set(element, cached); }
    if (!cached.has(pseudo)) cached.set(pseudo, win.getComputedStyle(element, pseudo || null));
    return cached.get(pseudo);
  };
  const rootStyle = style(root), rootFont = px(rootStyle.fontSize);
  const report = {
    schemaVersion: 1, measurement: 'footer-dom-v1', measuredAt: new Date().toISOString(),
    requestedRoute: request.requestedRoute == null ? null : String(request.requestedRoute), actualRoute: doc.location.pathname,
    requestedWidth: request.requestedWidth == null ? null : number(request.requestedWidth), actualWidth: win.innerWidth, clientWidth: root.clientWidth,
    requestedRootFont: request.requestedRootFont == null ? null : number(request.requestedRootFont), actualRootFont: rootFont, rootFont,
    requestedTheme: request.requestedTheme == null ? null : String(request.requestedTheme), theme: root.getAttribute('data-theme'),
    actual: {
      url: doc.location.href, route: doc.location.pathname, windowInnerWidth: win.innerWidth, windowInnerHeight: win.innerHeight,
      documentClientWidth: root.clientWidth, documentClientHeight: root.clientHeight,
      documentScrollWidth: root.scrollWidth, documentScrollHeight: root.scrollHeight, bodyScrollWidth: doc.body?.scrollWidth ?? null,
      scrollX: win.scrollX, scrollY: win.scrollY, devicePixelRatio: win.devicePixelRatio,
      visualViewportWidth: win.visualViewport?.width ?? null, visualViewportScale: win.visualViewport?.scale ?? null,
      rootFontSize: rootStyle.fontSize, rootFontPx: rootFont, dataTheme: root.getAttribute('data-theme'), colorScheme: rootStyle.colorScheme,
      prefersDark: win.matchMedia('(prefers-color-scheme: dark)').matches, forcedColors: win.matchMedia('(forced-colors: active)').matches,
      reducedMotion: win.matchMedia('(prefers-reduced-motion: reduce)').matches, readyState: doc.readyState,
      fontsStatus: doc.fonts?.status ?? null, fontLoaded: doc.fonts ? doc.fonts.check('14px "Plus Jakarta Sans"') : null,
      fontFaces: doc.fonts ? [...doc.fonts].filter(face => /Plus Jakarta Sans/iu.test(face.family)).map(face => ({family: face.family, weight: face.weight, status: face.status})) : [],
      stylesheets: [...doc.styleSheets].map(sheet => sheet.href || '[inline stylesheet]')
    },
    overflow: Math.max(0, root.scrollWidth - root.clientWidth), footer: bounds(footer), stage: null, sheet: null,
    source: null, layout: null, text: [], controls: [], assets: [], inlineIcons: [], surfaces: [], decorations: null,
    textOverlaps: [], textIconOverlaps: [], contrastPairs: [], checks: {}, issues: [],
    limitations: [
      'Computed CSS surfaces are measured; screenshot pixels, grain pixels, antialiasing and per-glyph font substitution are not sampled.',
      'The helper does not move focus or perform keyboard traversal. Each control reports its actual current focus/outline state; an unfocused control is not a focus-ring test.',
      'Pseudo rectangles are derived from computed absolute inset/size. The measured sheet notch polygon is checked against each text line before its fill is accepted.',
      'Requested values are labels only. Observed dimensions, theme, route, root size, DPR and font state are read from the rendered document.'
    ]
  };
  if (!footer) { report.checks.footerPresent = false; report.issues.push('footerPresent'); return report; }
  const stage = footer.querySelector('.footer-stage'), sheet = footer.querySelector('.footer-sheet'), columns = footer.querySelector('.footer-columns');
  report.stage = bounds(stage); report.sheet = bounds(sheet);

  function textGeometry(element) {
    const walker = doc.createTreeWalker(element, win.NodeFilter.SHOW_TEXT), glyphs = [], hiddenRuns = [];
    let node, offset = 0, missing = '';
    while ((node = walker.nextNode())) {
      const parentStyle = style(node.parentElement);
      if ((parentStyle.display === 'none' || parentStyle.visibility !== 'visible') && /\S/u.test(node.textContent)) hiddenRuns.push({text: node.textContent, parent: describe(node.parentElement)});
      let local = 0;
      for (const character of node.textContent) {
        const range = doc.createRange(); range.setStart(node, local); range.setEnd(node, local + character.length);
        const rectangles = [...range.getClientRects()].filter(r => r.width > .01 && r.height > .01).map(box);
        if (rectangles.length) glyphs.push({character, start: offset + local, end: offset + local + character.length, rect: union(rectangles)});
        else if (/[^\s\u00ad\u200b\u200c\u200d\ufeff]/u.test(character)) missing += character;
        local += character.length;
      }
      offset += node.textContent.length;
    }
    const groups = [];
    for (const glyph of glyphs) {
      let group = groups.find(line => Math.abs(line.top - glyph.rect.top) <= Math.max(1, Math.min(line.height, glyph.rect.height) * .2));
      if (!group) { group = {top: glyph.rect.top, height: glyph.rect.height, glyphs: []}; groups.push(group); }
      group.glyphs.push(glyph);
    }
    groups.sort((a, b) => a.top - b.top);
    const lines = groups.map((group, index) => {
      group.glyphs.sort((a, b) => a.start - b.start).forEach(glyph => { glyph.line = index; });
      return {index, text: normalText(group.glyphs.map(g => g.character).join('')), rect: union(group.glyphs.map(g => g.rect))};
    });
    const wordSplits = [];
    for (const match of element.textContent.matchAll(/\S+/gu)) {
      const letters = glyphs.filter(g => g.start >= match.index && g.end <= match.index + match[0].length), lineIndices = unique(letters.map(g => g.line));
      if (lineIndices.length > 1) wordSplits.push({word: match[0], fragments: lineIndices.map(line => ({line, text: letters.filter(g => g.line === line).map(g => g.character).join('')}))});
    }
    return {lines, lineCount: lines.length, wordSplits, glyphBounds: union(glyphs.map(g => g.rect)), missingNonWhitespace: missing, hiddenRuns};
  }
  function clippingFor(rectangles, element) {
    const clipped = [];
    for (let current = element; current && current !== root && current !== doc.body; current = current.parentElement) {
      const cs = style(current), r = bounds(current);
      const clip = rectangle(r.left + (px(cs.borderLeftWidth) || 0), r.top + (px(cs.borderTopWidth) || 0), r.left + (px(cs.borderLeftWidth) || 0) + current.clientWidth, r.top + (px(cs.borderTopWidth) || 0) + current.clientHeight);
      const clipX = /^(hidden|clip|auto|scroll)$/u.test(cs.overflowX), clipY = /^(hidden|clip|auto|scroll)$/u.test(cs.overflowY);
      if (rectangles.some(r => (clipX && (r.left < clip.left - EPSILON || r.right > clip.right + EPSILON)) || (clipY && (r.top < clip.top - EPSILON || r.bottom > clip.bottom + EPSILON)))) clipped.push({source: describe(current), overflowX: cs.overflowX, overflowY: cs.overflowY, clip});
    }
    return clipped;
  }
  function visibility(element, geometry) {
    const hidden = [], ariaHiddenAncestors = [], outOfFlow = [], transforms = [], unmeasuredClips = [];
    for (let current = element; current; current = current.parentElement) {
      const cs = style(current), source = describe(current);
      if (current.hidden || cs.display === 'none' || /^(hidden|collapse)$/u.test(cs.visibility) || Number(cs.opacity) === 0 || cs.contentVisibility === 'hidden') hidden.push(source);
      if (current.getAttribute('aria-hidden') === 'true') ariaHiddenAncestors.push(source);
      if (/^(absolute|fixed)$/u.test(cs.position)) outOfFlow.push(source);
      if ((cs.clipPath && cs.clipPath !== 'none') || (cs.clip && cs.clip !== 'auto') || (cs.webkitLineClamp && !['none', '0'].includes(cs.webkitLineClamp))) unmeasuredClips.push(source);
      if (cs.transform && cs.transform !== 'none') {
        const matrix = cs.transform.match(/^matrix\(([^)]+)\)$/u)?.[1].split(',').map(Number);
        transforms.push({source, value: cs.transform, scaleX: matrix ? Math.hypot(matrix[0], matrix[1]) : null, scaleY: matrix ? Math.hypot(matrix[2], matrix[3]) : null});
      }
    }
    const clipping = clippingFor(geometry.lines.map(line => line.rect), element);
    return {
      availableInFlow: !hidden.length && !outOfFlow.length && !unmeasuredClips.length && !clipping.length && !geometry.hiddenRuns.length && !geometry.missingNonWhitespace && geometry.lines.length > 0,
      hidden, ariaHiddenAncestors, outOfFlow, unmeasuredClips, clipping, transforms,
      textNotScaledDown: transforms.every(t => t.scaleX !== null && t.scaleY !== null && t.scaleX >= .999 && t.scaleY >= .999),
      textInsideOwnBox: geometry.lines.every(line => contains(bounds(element), line.rect)),
      textInsideFooter: geometry.lines.every(line => contains(report.footer, line.rect)),
      textInsideSheet: geometry.lines.every(line => contains(report.sheet, line.rect)),
      scrollWidth: element.scrollWidth, clientWidth: element.clientWidth, scrollHeight: element.scrollHeight, clientHeight: element.clientHeight
    };
  }
  const targets = TEXT.map(([id, role, selector, expectedText, rem, weights]) => {
    const matches = footer.querySelectorAll(selector), element = matches[0] || null;
    if (!element) return {id, role, selector, expectedText, element: null, measurement: null};
    const cs = style(element), geometry = textGeometry(element), fontPx = px(cs.fontSize);
    const measurement = {
      id, role, selector, occurrences: matches.length, text: element.textContent, renderedText: element.innerText ?? null, expectedText,
      exactText: element.textContent === expectedText, rect: bounds(element), ...geometry,
      typography: {fontSize: cs.fontSize, fontPx, fontRem: rootFont ? round(fontPx / rootFont) : null, expectedRem: rem,
        fontFamily: cs.fontFamily, fontWeight: cs.fontWeight, allowedWeights: weights, lineHeight: cs.lineHeight,
        letterSpacing: cs.letterSpacing, whiteSpace: cs.whiteSpace, overflowWrap: cs.overflowWrap, wordBreak: cs.wordBreak,
        roleSizePreserved: rootFont !== null && fontPx !== null && Math.abs(fontPx - rootFont * rem) < .06,
        roleWeightPreserved: weights.includes(Number(cs.fontWeight)), plusJakartaDeclared: /Plus Jakarta Sans/iu.test(cs.fontFamily)},
      visibility: visibility(element, geometry)
    };
    report.text.push(measurement); return {id, role, selector, expectedText, element, measurement};
  });

  function pseudoGeometry(host, cs) {
    const h = bounds(host), hs = style(host), leftBorder = px(hs.borderLeftWidth) || 0, topBorder = px(hs.borderTopWidth) || 0;
    const width = h.width - leftBorder - (px(hs.borderRightWidth) || 0), height = h.height - topBorder - (px(hs.borderBottomWidth) || 0);
    if (cs.position !== 'absolute' || (cs.transform && cs.transform !== 'none')) return null;
    const left = length(cs.left, width), right = length(cs.right, width), top = length(cs.top, height), bottom = length(cs.bottom, height);
    let w = length(cs.width, width), hgt = length(cs.height, height);
    if (w !== null && cs.boxSizing !== 'border-box') w += (px(cs.paddingLeft) || 0) + (px(cs.paddingRight) || 0) + (px(cs.borderLeftWidth) || 0) + (px(cs.borderRightWidth) || 0);
    if (hgt !== null && cs.boxSizing !== 'border-box') hgt += (px(cs.paddingTop) || 0) + (px(cs.paddingBottom) || 0) + (px(cs.borderTopWidth) || 0) + (px(cs.borderBottomWidth) || 0);
    if (w === null && left !== null && right !== null) w = width - left - right;
    if (hgt === null && top !== null && bottom !== null) hgt = height - top - bottom;
    if (w === null || hgt === null || (left === null && right === null) || (top === null && bottom === null)) return null;
    const x = h.left + leftBorder + (left ?? width - right - w), y = h.top + topBorder + (top ?? height - bottom - hgt);
    return rectangle(x, y, x + w, y + hgt);
  }
  const surfaceCache = new WeakMap();
  function surface(host, pseudo = '') {
    let cached = surfaceCache.get(host); if (!cached) { cached = new Map(); surfaceCache.set(host, cached); }
    if (cached.has(pseudo)) return cached.get(pseudo);
    const cs = style(host, pseudo), rect = pseudo ? pseudoGeometry(host, cs) : bounds(host);
    const result = {
      id: 'surface-' + (report.surfaces.length + 1), source: describe(host) + pseudo, pseudo: pseudo || null,
      present: !pseudo || !['none', 'normal'].includes(cs.content) && cs.display !== 'none' && cs.visibility === 'visible' && Number(cs.opacity) !== 0,
      backgroundColor: cs.backgroundColor, backgroundImage: shortImage(cs.backgroundImage), opacity: cs.opacity,
      backgroundBlendMode: cs.backgroundBlendMode, mixBlendMode: cs.mixBlendMode, filter: cs.filter, backdropFilter: cs.backdropFilter || 'none',
      position: cs.position, zIndex: cs.zIndex, clipPath: cs.clipPath || 'none', rect,
      geometryBasis: pseudo ? 'Derived from computed absolute inset/size; transforms unsupported.' : 'Element getBoundingClientRect().'
    };
    cached.set(pseudo, result); report.surfaces.push(result); return result;
  }
  function covered(surface, lines) {
    if (!surface.rect || !lines.length || !lines.every(line => contains(surface.rect, line.rect, .05))) return false;
    const points = polygon(surface.clipPath, surface.rect);
    if (points === undefined) return null;
    if (points === null) return true;
    return lines.every(({rect: r}) => [[r.left, r.top], [r.right, r.top], [r.right, r.bottom], [r.left, r.bottom], [(r.left + r.right) / 2, r.top], [(r.left + r.right) / 2, r.bottom]].every(([x, y]) => pointInPolygon(x, y, points)));
  }

  const atmosphere = footer.querySelector('.footer-atmosphere'), watermark = footer.querySelector('.footer-watermark');
  const rules = [];
  for (const column of footer.querySelectorAll('.footer-column')) for (const pseudo of ['::before', '::after']) {
    const item = surface(column, pseudo);
    if (item.present) rules.push({surfaceId: item.id, source: item.source, rect: item.rect, intersectsText: report.text.filter(text => text.lines.some(line => overlaps(line.rect, item.rect))).map(text => text.id)});
  }
  report.decorations = {
    watermark: watermark ? {text: watermark.textContent, rect: bounds(watermark), ariaHiddenAncestor: watermark.closest('[aria-hidden="true"]') ? describe(watermark.closest('[aria-hidden="true"]')) : null,
      interactiveDescendants: watermark.querySelectorAll('a,button,input,select,textarea,[tabindex],[contenteditable="true"]').length,
      tabIndex: watermark.tabIndex, pointerEvents: style(watermark).pointerEvents, fontSize: style(watermark).fontSize, zIndex: atmosphere ? style(atmosphere).zIndex : null,
      atmospherePointerEvents: atmosphere ? style(atmosphere).pointerEvents : null, atmosphereOverflow: atmosphere ? [style(atmosphere).overflowX, style(atmosphere).overflowY] : null} : null,
    sheetFill: sheet ? surface(sheet, '::after').id : null, sheetBorder: sheet ? surface(sheet, '::before').id : null,
    stageTexture: stage ? surface(stage, '::before').id : null, rules,
    textureLimitation: 'Watermark, grain and divider pixels are not sampled. Their actual CSS layers and geometry are recorded; opaque sheet coverage is independently checked.'
  };
  function contrastPair(target) {
    const chain = []; for (let current = target.element; current; current = current.parentElement) chain.unshift(current);
    let background = [0, 0, 0, 0], backgroundSource = 'Unresolved browser canvas', surfaceUnresolved = [];
    const effects = [], layers = [], occluded = [];
    function apply(host, pseudo = '') {
      const item = surface(host, pseudo), cs = style(host, pseudo); if (!item.present) return;
      const color = parseColor(item.backgroundColor), imagePresent = cs.backgroundImage && cs.backgroundImage !== 'none';
      if (pseudo && color?.[3] === 0 && !imagePresent) return;
      const coverage = pseudo ? covered(item, target.measurement.lines) : true;
      layers.push({surfaceId: item.id, textCoverage: coverage});
      if (!pseudo && Number(cs.opacity) !== 1) effects.push(item.source + ' group opacity alters foreground compositing.');
      const localEffects = [];
      if (cs.mixBlendMode && cs.mixBlendMode !== 'normal') localEffects.push(item.source + ' unsupported mix-blend-mode.');
      if (cs.filter && cs.filter !== 'none') localEffects.push(item.source + ' unsupported filter.');
      if (cs.backdropFilter && cs.backdropFilter !== 'none') localEffects.push(item.source + ' unsupported backdrop-filter.');
      if (!pseudo) effects.push(...localEffects);
      if (coverage !== true) { surfaceUnresolved.push(item.source + ': the computed pseudo fill does not prove complete text coverage.'); return; }
      if (!color) surfaceUnresolved.push(item.source + ': unsupported computed background color.');
      else if (color[3] > 0) {
        const front = color.slice(0, 3).concat(color[3] * (pseudo ? Number(cs.opacity) : 1));
        if (front[3] === 1) { occluded.push(...surfaceUnresolved); surfaceUnresolved = []; }
        background = composite(front, background);
        backgroundSource = item.source + ' background-color ' + item.backgroundColor + (front[3] < 1 ? ' over ' + backgroundSource : '');
      }
      if (imagePresent) surfaceUnresolved.push(item.source + ': background image pixels/gradients are unresolved at this layer.');
      if (cs.backgroundBlendMode && cs.backgroundBlendMode.split(',').some(mode => mode.trim() !== 'normal')) surfaceUnresolved.push(item.source + ': unsupported background blending.');
      if (pseudo) surfaceUnresolved.push(...localEffects);
    }
    for (const ancestor of chain) {
      apply(ancestor);
      if (ancestor.matches('.paper')) apply(ancestor, '::after');
      if (ancestor === stage) apply(ancestor, '::before');
      if (ancestor === sheet) { apply(ancestor, '::before'); apply(ancestor, '::after'); }
    }
    const foreground = style(target.element).color;
    if (!parseColor(foreground)) effects.push('Unsupported computed foreground color.');
    if (background[3] < .999999) surfaceUnresolved.push('Final reading surface is not opaque; browser canvas remains unresolved.');
    if (rules.some(rule => rule.intersectsText.includes(target.id))) effects.push('A column decoration rectangle intersects this text; pixels require review.');
    return {
      id: target.id, role: target.role, text: target.element.textContent, foreground,
      backgrounds: [{color: colorString(background), source: backgroundSource}],
      unresolved: unique([...surfaceUnresolved, ...effects]), layers, occludedUnresolvedLayers: unique(occluded),
      basis: 'Actual computed solid CSS colors alpha-composited in encoded sRGB. The sheet pseudo uses measured inset/clip coverage. Unknown earlier surfaces are cleared only by a fully covering opaque later fill; no nominal palette or screenshot pixel substitution.'
    };
  }
  report.contrastPairs = targets.filter(target => target.element).map(contrastPair);

  const links = [...footer.querySelectorAll('a[href]')].map(element => ({text: normalText(element.textContent), href: element.getAttribute('href'), resolvedHref: element.href, ariaLabel: element.getAttribute('aria-label'), target: element.getAttribute('target'), rel: element.getAttribute('rel')}));
  const privacy = footer.querySelector('button.privacy-button');
  const actualTextNodes = [];
  const walker = doc.createTreeWalker(footer, win.NodeFilter.SHOW_TEXT); let textNode;
  while ((textNode = walker.nextNode())) if (!textNode.parentElement.closest('[aria-hidden="true"]') && normalText(textNode.textContent)) actualTextNodes.push(normalText(textNode.textContent));
  report.source = {
    footerId: footer.id, footerTag: footer.localName, footerClasses: [...footer.classList], navAriaLabel: footer.querySelector('.footer-nav')?.getAttribute('aria-label') ?? null,
    links, readableTextNodes: actualTextNodes, expectedTextNodes: TEXT.map(item => item[3]),
    privacy: privacy ? {tag: privacy.localName, type: privacy.getAttribute('type'), className: privacy.className, text: privacy.textContent, dialogPresent: !!doc.querySelector('#privacy-dialog'), dialogOpen: !!doc.querySelector('#privacy-dialog')?.open} : null
  };
  report.assets = [...footer.querySelectorAll('img')].map(element => {
    const cs = style(element), expected = IMAGES.find(item => item[0] === element.getAttribute('src')), rect = bounds(element);
    const visible = cs.display !== 'none' && cs.visibility === 'visible' && Number(cs.opacity) > 0 && rect.width > 0 && rect.height > 0;
    return {source: element.getAttribute('src'), currentSrc: element.currentSrc, alt: element.getAttribute('alt'), classes: [...element.classList],
      widthAttribute: element.getAttribute('width'), heightAttribute: element.getAttribute('height'), complete: element.complete, naturalWidth: element.naturalWidth, naturalHeight: element.naturalHeight,
      rect, visible, display: cs.display, visibility: cs.visibility, objectFit: cs.objectFit, filter: cs.filter,
      expectedVisible: expected ? !expected[3] || expected[3] === (report.theme === 'dark' ? 'brand-variant-dark' : 'brand-variant-light') : null,
      exactSourceAttributes: !!expected && element.getAttribute('alt') === '' && Number(element.getAttribute('width')) === expected[1] && Number(element.getAttribute('height')) === expected[2] && (!expected[3] || element.classList.contains(expected[3])),
      renderedSizePreserved: !visible || !!expected && Math.abs(rect.width - expected[1]) < .1 && Math.abs(rect.height - expected[2]) < .1};
  });
  report.inlineIcons = [...footer.querySelectorAll('svg')].map(element => ({source: describe(element), owner: element.closest('a,button') ? describe(element.closest('a,button')) : null, ariaHidden: element.getAttribute('aria-hidden'), viewBox: element.getAttribute('viewBox'), rect: bounds(element), markup: element.innerHTML}));
  report.controls = [...footer.querySelectorAll('a[href],button')].map((element, index) => {
    const rect = bounds(element), cs = style(element), focused = doc.activeElement === element, focusVisible = element.matches(':focus-visible');
    const outlineExtent = (px(cs.outlineWidth) || 0) + Math.max(0, px(cs.outlineOffset) || 0);
    const outlineRect = focusVisible ? rectangle(rect.left - outlineExtent, rect.top - outlineExtent, rect.right + outlineExtent, rect.bottom + outlineExtent) : null;
    return {index, source: describe(element), tag: element.localName, text: normalText(element.textContent), href: element.getAttribute('href'), ariaLabel: element.getAttribute('aria-label'),
      rect, tabIndex: element.tabIndex, disabled: !!element.disabled, targetAtLeast44: rect.width >= 43.95 && rect.height >= 43.95, insideSheet: contains(report.sheet, rect),
      focus: {state: focusVisible ? 'observed-focus-visible' : focused ? 'observed-focused-without-visible-ring' : 'not-focused', focused, focusVisible,
        outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth, outlineColor: cs.outlineColor, outlineOffset: cs.outlineOffset,
        outlineRect, clippedBy: outlineRect ? clippingFor([outlineRect], element.parentElement) : [],
        observedRingAtLeast3: focusVisible ? cs.outlineStyle !== 'none' && (px(cs.outlineWidth) || 0) >= 3 : null}};
  });
  for (let i = 0; i < report.text.length; i++) for (let j = i + 1; j < report.text.length; j++) {
    if (report.text[i].lines.some(a => report.text[j].lines.some(b => overlaps(a.rect, b.rect)))) report.textOverlaps.push([report.text[i].id, report.text[j].id]);
  }
  const visualIcons = report.assets.filter(asset => asset.visible).map(asset => ({source: asset.source, rect: asset.rect})).concat(report.inlineIcons);
  for (const text of report.text) for (const icon of visualIcons) if (text.lines.some(line => overlaps(line.rect, icon.rect))) report.textIconOverlaps.push({textId: text.id, icon: icon.source});
  const center = rect => rect ? (rect.left + rect.right) / 2 : null, footerStyle = style(footer);
  report.layout = {
    containerName: footerStyle.containerName, containerType: footerStyle.containerType,
    actualContainerWidth: footer.clientWidth - (px(footerStyle.paddingLeft) || 0) - (px(footerStyle.paddingRight) || 0),
    footerCenterDeltaFromContentViewport: round(center(report.footer) - root.clientWidth / 2),
    footerCenterDeltaFromWindow: round(center(report.footer) - win.innerWidth / 2),
    stageCenterDeltaFromFooter: report.stage ? round(center(report.stage) - center(report.footer)) : null,
    sheetCenterDeltaFromStage: report.sheet && report.stage ? round(center(report.sheet) - center(report.stage)) : null,
    gridTemplateColumns: columns ? style(columns).gridTemplateColumns : null, gridGap: columns ? style(columns).gap : null,
    columns: [...footer.querySelectorAll('.footer-columns > .footer-column')].map(element => ({source: describe(element), rect: bounds(element), scrollWidth: element.scrollWidth, clientWidth: element.clientWidth, display: style(element).display})),
    focusEvidence: {focusVisibleCount: report.controls.filter(control => control.focus.focusVisible).length, focusedCount: report.controls.filter(control => control.focus.focused).length, traversalPerformed: false}
  };
  const expectedText = TEXT.map(item => item[3]).sort(), actualCopy = [...actualTextNodes].sort();
  const watermarkInfo = report.decorations.watermark;
  report.checks = {
    footerPresent: true, stableFooterId: footer.id === 'footer', singleFooter: doc.querySelectorAll('#top > footer.site-footer').length === 1,
    requiredStructure: !!stage && !!sheet && !!columns && report.layout.columns.length === 4,
    requestedRouteObserved: report.requestedRoute !== null && report.requestedRoute === report.actualRoute,
    requestedWidthObserved: report.requestedWidth !== null && report.requestedWidth === report.actualWidth,
    requestedRootFontObserved: report.requestedRootFont !== null && report.requestedRootFont === report.actualRootFont,
    requestedThemeObserved: report.requestedTheme !== null && report.requestedTheme === report.theme,
    readyDocumentAndFonts: doc.readyState === 'complete' && report.actual.fontsStatus === 'loaded' && report.actual.fontLoaded === true && report.actual.fontFaces.length > 0 && report.actual.fontFaces.every(face => face.status === 'loaded'),
    noDocumentHorizontalOverflow: report.overflow <= EPSILON && (report.actual.bodyScrollWidth ?? 0) <= root.clientWidth + EPSILON,
    footerInsideContentViewport: report.footer.left >= -EPSILON && report.footer.right <= root.clientWidth + EPSILON,
    footerCentered: Math.abs(report.layout.footerCenterDeltaFromContentViewport) <= EPSILON,
    stageCentered: report.layout.stageCenterDeltaFromFooter !== null && Math.abs(report.layout.stageCenterDeltaFromFooter) <= EPSILON,
    sheetCentered: report.layout.sheetCenterDeltaFromStage !== null && Math.abs(report.layout.sheetCenterDeltaFromStage) <= EPSILON,
    sheetContainedInStage: contains(report.stage, report.sheet),
    exactRequiredText: report.text.length === TEXT.length && report.text.every(item => item.occurrences === 1 && item.exactText),
    noExtraReadableCopy: JSON.stringify(actualCopy) === JSON.stringify(expectedText),
    exactLinksAndAria: links.length === LINKS.length && LINKS.every(([label, href, aria]) => links.some(link => link.text === label && link.href === href && link.ariaLabel === aria)),
    navigationNamed: report.source.navAriaLabel === 'Footer navigation',
    privacyHookPreserved: footer.querySelectorAll('button').length === 1 && !!privacy && privacy.getAttribute('type') === 'button' && privacy.textContent === 'Privacy' && report.source.privacy.dialogPresent,
    allRequiredTextAvailableInNormalFlow: report.text.length === TEXT.length && report.text.every(item => item.visibility.availableInFlow),
    allTextAccessible: report.text.every(item => !item.visibility.ariaHiddenAncestors.length),
    allTextInsideSheet: report.text.every(item => item.visibility.textInsideSheet && item.visibility.textInsideFooter && item.visibility.textInsideOwnBox),
    allTypeRolesRemPreserved: report.text.every(item => item.typography.roleSizePreserved),
    allTypeWeightsPreserved: report.text.every(item => item.typography.roleWeightPreserved),
    allTypeFamiliesDeclared: report.text.every(item => item.typography.plusJakartaDeclared),
    noTextScaledDown: report.text.every(item => item.visibility.textNotScaledDown),
    noTextOverlap: !report.textOverlaps.length, noTextIconOverlap: !report.textIconOverlaps.length,
    allControlTargets44: report.controls.length === 7 && report.controls.every(control => control.targetAtLeast44),
    allControlsInSheet: report.controls.every(control => control.insideSheet && !control.disabled && control.tabIndex >= 0),
    sourceImagesPreserved: report.assets.length === IMAGES.length && report.assets.every(asset => asset.exactSourceAttributes),
    sourceImagesLoaded: report.assets.every(asset => asset.complete && asset.naturalWidth > 0 && asset.naturalHeight > 0),
    sourceImagesSized: report.assets.every(asset => asset.renderedSizePreserved),
    themeImageVisibility: report.assets.every(asset => asset.visible === asset.expectedVisible),
    inlineIconsPreserved: report.inlineIcons.length === 2 && report.inlineIcons.every(icon => icon.ariaHidden === 'true' && icon.viewBox === '0 0 24 24'),
    watermarkDecorative: !!watermarkInfo && watermarkInfo.text === 'LetsAimIt' && !!watermarkInfo.ariaHiddenAncestor && !watermarkInfo.interactiveDescendants && watermarkInfo.tabIndex < 0 && watermarkInfo.pointerEvents === 'none' && watermarkInfo.atmospherePointerEvents === 'none',
    sheetAboveAtmosphere: !!sheet && !!atmosphere && Number(style(sheet).zIndex) > Number(style(atmosphere).zIndex),
    noDividerTextOverlap: rules.every(rule => !!rule.rect && !rule.intersectsText.length),
    contrastInputsResolved: report.contrastPairs.length === TEXT.length && report.contrastPairs.every(pair => !pair.unresolved.length)
  };
  report.issues = Object.entries(report.checks).filter(([, value]) => value === false).map(([key]) => key);
  return report;
}
