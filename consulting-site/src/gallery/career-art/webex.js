export default function draw(h) {
  const p = h.p;

  // The three service taps and the two catalog-aware test branches.
  const routes = [
    h.path('M88 168V200M192 168V200M296 168V200', { color: p.light }),
    h.path('M120 200V224M264 200V224', { color: p.light }),
    h.rect(56, 192, 272, 16, p.light, 4, p.ink, 2.4),
    h.path('M64 200H320', { color: p.accent }),
    h.path('M80 196L88 200L80 204M200 196L208 200L200 204M288 196L296 200L288 204', {
      color: p.accent,
      width: 1.6
    })
  ].join('');

  // A sealed package, a paired accounting ledger, and an invoice cell grid.
  const order = [
    `<path d="M72 128L88 120L104 128V144L88 152L72 144Z" fill="${p.face}" stroke="${p.ink}" stroke-width="2.4" stroke-linejoin="round"/>`,
    h.path('M72 128L88 136L104 128M88 136V152M80 124L96 132', { width: 1.6 })
  ].join('');

  const ledger = [
    h.rect(176, 120, 32, 32, p.light, 4, p.ink, 2.4),
    h.path('M192 120V152M176 136H208', { width: 1.6 }),
    h.path('M180 128H188M184 124V132M196 144H204', { width: 1.6 })
  ].join('');

  const invoice = [
    h.rect(280, 120, 32, 32, p.face, 4, p.ink, 2.4),
    `<path d="M284 120H308Q312 120 312 124V128H280V124Q280 120 284 120Z" fill="${p.accent}"/>`,
    h.path('M280 128H312M280 140H312M296 128V152', { width: 1.6 })
  ].join('');

  const services = [
    h.box(48, 104, 80, 64, order, p.light),
    h.box(152, 104, 80, 64, ledger, p.face),
    h.box(256, 104, 80, 64, invoice, p.light)
  ].join('');

  const tags = [
    h.rect(64, 232, 32, 24, p.face, 4, p.ink, 1.6),
    h.rect(104, 232, 32, 24, p.light, 4, p.ink, 1.6),
    h.rect(144, 232, 32, 24, p.accent, 4, p.ink, 1.6),
    `<path d="M68 236H84L92 244L84 252H68Z" fill="${p.light}" stroke="${p.ink}" stroke-width="1.6" stroke-linejoin="round"/>`,
    `<path d="M108 236H124L132 244L124 252H108Z" fill="${p.face}" stroke="${p.ink}" stroke-width="1.6" stroke-linejoin="round"/>`,
    `<path d="M148 236H164L172 244L164 252H148Z" fill="${p.light}" stroke="${p.ink}" stroke-width="1.6" stroke-linejoin="round"/>`,
    h.circle(74, 244, 2, p.face, p.ink, 1.6),
    h.circle(114, 244, 2, p.light, p.ink, 1.6),
    h.circle(154, 244, 2, p.accent, p.ink, 1.6)
  ].join('');

  const catalog = h.box(56, 224, 128, 40, tags, p.light);
  const validation = h.box(
    232, 224, 64, 40,
    h.path('M248 244L256 252L280 232', { color: p.light }),
    p.accent
  );

  const ports = [
    h.port(88, 176, p.light),
    h.port(192, 176, p.light),
    h.port(296, 176, p.light),
    h.port(120, 200, p.accent),
    h.port(264, 200, p.accent)
  ].join('');

  return routes + services + catalog + validation + ports;
}
