export default function draw(h) {
  const { p } = h;
  const slider = (y, selectedX) => [
    h.path(`M64 ${y}H160`, { width: 1.6 }),
    h.path(`M72 ${y - 4}V${y + 4}M96 ${y - 4}V${y + 4}M120 ${y - 4}V${y + 4}M144 ${y - 4}V${y + 4}`, { width: 1.6 }),
    h.circle(selectedX, y, 8, p.accent),
    h.path(`M${selectedX} ${y - 4}V${y + 4}`, { color: p.light, width: 1.6 }),
  ].join('');

  const configuration = [
    slider(144, 88),
    slider(176, 136),
    slider(208, 112),
  ].join('');

  const acceptance = [
    h.circle(272, 160, 24, p.light, p.accent),
    h.path('M256 160L264 168L288 144', { color: p.accent }),
    h.path('M240 192V200H288', { width: 1.6 }),
    `<path d="M296 200L300 188L312 176L320 184L308 196Z" fill="${p.light}" stroke="${p.ink}" stroke-width="2.4" stroke-linejoin="round"/>`,
    h.path('M304 184L312 192M296 200L300 188L308 196', { width: 1.6 }),
  ].join('');

  return [
    // The route rises from the self-serve basket into the quote-transfer rail.
    h.path('M144 248H200V176'),
    h.path('M176 168H224M176 176H224'),
    h.path('M216 160L224 168L216 176'),

    // Major anchors sit on the eight-unit grid; all solid depth is six units.
    h.box(48, 120, 128, 104, configuration, p.light),
    h.box(224, 120, 96, 88, acceptance, p.face),
    h.box(184, 160, 24, 24, '', p.face),

    // An open basket and separate wheels identify the self-serve commerce path.
    `<path d="M104 240H152L144 256H112Z" fill="${p.face}" stroke="${p.ink}" stroke-width="2.4" stroke-linejoin="round"/>`,
    h.path('M96 240H104'),
    h.circle(120, 264, 4, p.accent),
    h.circle(144, 264, 4, p.accent),
  ].join('');
}
