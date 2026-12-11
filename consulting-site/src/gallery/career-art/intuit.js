export default function draw(h) {
  const { p } = h;
  const rows = [120, 152, 184];
  const routes = [
    ...rows.map(y => h.path(`M72 ${y}H184M216 ${y}H328`, { color: p.light })),
    h.path('M120 224H152V240H232M120 256H152V240', { color: p.light }),
  ];

  const mechanisms = [
    h.path('M72 104V200M64 104H80M64 200H80M328 104V200M320 104H336M320 200H336'),
    h.box(184, 104, 32, 104, '', p.face),
    h.circle(112, 120, 8, p.light),
    h.circle(288, 120, 8, p.light),
    `<path d="M112 144L120 152L112 160L104 152Z" fill="${p.face}" stroke="${p.ink}" stroke-width="2.4" stroke-linejoin="round"/>`,
    `<path d="M288 144L296 152L288 160L280 152Z" fill="${p.face}" stroke="${p.ink}" stroke-width="2.4" stroke-linejoin="round"/>`,
    h.rect(104, 176, 16, 16, p.accent, 4),
    h.rect(280, 176, 16, 16, p.accent, 4),
    h.box(104, 216, 16, 16, '', p.face),
    h.box(104, 248, 16, 16, '', p.face),
    h.box(232, 224, 32, 32, '', p.light),
    h.circle(176, 240, 4, p.accent),
  ];

  const glyphs = [
    ...rows.map(y => h.path(`M152 ${y - 8}L160 ${y}L152 ${y + 8}M248 ${y - 8}L240 ${y}L248 ${y + 8}`, { color: p.light })),
    h.path('M192 136H208M192 168H208', { width: 1.6 }),
    ...rows.map(y => h.path(`M192 ${y}L198 ${y + 6}L208 ${y - 6}`)),
    h.circle(112, 224, 4, p.depth, p.ink, 1.6),
    h.port(112, 256, p.depth),
    h.path('M216 232L224 240L216 248', { color: p.light }),
    h.circle(240, 240, 4, p.depth, p.ink, 1.6),
    h.port(256, 240, p.depth),
  ];

  return `<g>${routes.join('')}${mechanisms.join('')}${glyphs.join('')}</g>`;
}
