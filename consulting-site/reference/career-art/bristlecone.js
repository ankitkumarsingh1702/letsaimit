export default function draw(h) {
  const p = h.p;
  const header = (x, y, width) =>
    `<path d="M${x + 8} ${y} H${x + width - 8} A8 8 0 0 1 ${x + width} ${y + 8} V${y + 24} H${x} V${y + 8} A8 8 0 0 1 ${x + 8} ${y} Z" fill="${p.end}"/>`;

  const mainGrid =
    header(48, 112, 136) +
    `<path d="M136 160 H184 V184 H136 Z" fill="${p.light}"/>` +
    h.path('M48 136 H184 M48 160 H184 M48 184 H184 M48 208 H184 M88 112 V232 M136 112 V232', { width: 1.6 }) +
    h.rect(48, 112, 136, 120, 'none', 8);

  const relatedGrid =
    header(216, 112, 112) +
    h.path('M216 136 H328 M216 160 H328 M248 112 V184 M288 112 V184', { width: 1.6 }) +
    h.rect(216, 112, 112, 72, 'none', 8);

  const adapter =
    h.rect(232, 216, 56, 32, p.depth, 4) +
    h.path('M240 224 V240 M256 224 V240 M272 224 V240', { color: p.light, width: 1.6 });

  return '<g>' +
    h.path('M184 160 H200 V144 H216 M272 184 V208 M184 208 H208 V232 H224') +
    h.box(48, 112, 136, 120, mainGrid, p.start) +
    h.box(216, 112, 112, 72, relatedGrid, p.start) +
    h.box(224, 208, 72, 48, adapter, p.end) +
    h.circle(184, 160, 4, p.accent, p.ink, 1.6) +
    h.circle(216, 144, 4, p.accent, p.ink, 1.6) +
    h.circle(184, 208, 4, p.accent, p.ink, 1.6) +
    '</g>';
}
