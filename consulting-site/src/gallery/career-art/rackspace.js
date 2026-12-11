export default function draw(h) {
  const { p } = h;

  // Managed infrastructure: one routed connection, then the physical devices.
  const connection = h.path('M168 168 H208 V160 H232');

  const trays = [120, 160, 200].map((y) => [
    h.rect(80, y, 72, 24, p.accent, 4, p.ink, 1.6),
    h.circle(88, y + 12, 4, p.light, p.ink, 1.6),
    h.rect(104, y + 8, 16, 8, p.light, 4, p.ink, 1.6),
    h.rect(128, y + 8, 16, 8, p.light, 4, p.ink, 1.6),
  ].join('')).join('');
  const rack = h.box(64, 104, 104, 144, trays, p.face);

  // The database has a closed, six-unit lower/right extrusion.
  const cylinder = [
    `<path d="M238 142 A32 8 0 0 1 302 142 V206 A32 8 0 0 1 238 206 Z" fill="${p.depth}" stroke="${p.ink}" stroke-width="2.4" filter="${h.shadow}"/>`,
    `<path d="M232 136 A32 8 0 0 1 296 136 V200 A32 8 0 0 1 232 200 Z" fill="${p.face}" stroke="${p.ink}" stroke-width="2.4"/>`,
    `<ellipse cx="264" cy="136" rx="32" ry="8" fill="${p.light}" stroke="${p.ink}" stroke-width="2.4"/>`,
    h.path('M232 160 A32 8 0 0 0 296 160', { width: 1.6 }),
    h.path('M232 184 A32 8 0 0 0 296 184', { width: 1.6 }),
  ].join('');

  return `<g stroke-linecap="round" stroke-linejoin="round">${connection}${rack}${cylinder}</g>`;
}
