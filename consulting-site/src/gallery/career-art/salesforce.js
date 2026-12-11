export default function draw(h) {
  const p = h.p;
  const rows = [128, 160, 192];
  const sourceRows = [160, 184, 208];
  const solid = (d, fill, width = 2.4) => `<path d="${d}" fill="${fill}" stroke="${p.ink}" stroke-width="${width}" stroke-linejoin="round"/>`;

  // Contract records move through individual validation gates into billing fields.
  const routes = [
    h.path('M128 160H152V128H248'),
    h.path('M128 184H160V160H248'),
    h.path('M128 208H168V192H248'),
    // Correction return begins at the destination's lower docking edge.
    h.path('M288 214V256H112V232'),
  ].join('');

  const sourceDetail = [
    h.rect(64, 128, 24, 16, 'none', 8, p.ink, 1.6),
    h.rect(80, 128, 24, 16, 'none', 8, p.ink, 1.6),
    h.path('M56 152H120M56 176H120M56 200H120', { width: 1.6 }),
    ...sourceRows.flatMap(y => [
      h.port(72, y, p.accent),
      h.port(96, y, p.light),
    ]),
  ].join('');

  const billingDetail = [
    h.path('M248 144H328M248 176H328M288 112V208', { width: 1.6 }),
    ...rows.flatMap(y => [
      h.port(268, y, p.accent),
      h.port(308, y, p.face),
    ]),
  ].join('');

  const ledgers = [
    h.box(48, 112, 80, 112, sourceDetail, p.face),
    h.box(248, 112, 80, 96, billingDetail, p.light),
  ].join('');

  const gates = rows.map(y => {
    const front = `M200 ${y - 12}L212 ${y}L200 ${y + 12}L188 ${y}Z`;
    const depth = `M206 ${y - 6}L218 ${y + 6}L206 ${y + 18}L194 ${y + 6}Z`;
    return `<g filter="${h.shadow}">${solid(depth, p.depth)}${solid(front, p.light)}</g>`
      + h.path(`M194 ${y}L198 ${y + 4}L206 ${y - 4}`);
  }).join('');

  const docks = [
    ...sourceRows.map(y => h.port(128, y)),
    ...rows.map(y => h.path(`M240 ${y - 4}L248 ${y}L240 ${y + 4}`)),
    h.port(112, 230),
    h.port(288, 214),
    h.path('M108 240L112 232L116 240'),
  ].join('');

  return `<g>${routes}${ledgers}${gates}${docks}</g>`;
}
