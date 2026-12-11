export default function draw(h) {
  const { p } = h;

  // Pricing configuration feeds an automation router and subscription stack.
  // The lower circuit returns renewals to configuration; the upper portal is
  // the separate self-serve input. All solids use the shared six-unit depth.
  const routes = [
    h.path('M128 176H168 M232 176H272'),
    h.path('M144 168L152 176L144 184 M248 168L256 176L248 184'),
    h.path('M296 208V240H88V208'),
    h.path('M208 232L200 240L208 248'),
    h.path('M200 128V144'),
  ].join('');

  const configuration = h.box(56, 136, 72, 72, [
    h.path('M64 152H112 M64 168H112 M64 184H112', { width: 1.6 }),
    h.circle(80, 152, 4, p.light, p.ink, 1.6),
    h.circle(104, 168, 4, p.light, p.ink, 1.6),
    h.circle(88, 184, 4, p.light, p.ink, 1.6),
    h.path('M88 192V208', { width: 1.6 }),
  ].join(''), p.face);

  const router = h.box(168, 144, 64, 64, [
    h.path('M184 160H200V192H216 M216 160H200 M184 192H200', {
      color: p.light,
      width: 1.6,
    }),
    h.circle(184, 160, 4, p.light, p.light, 1.6),
    h.circle(216, 160, 4, p.light, p.light, 1.6),
    h.circle(184, 192, 4, p.light, p.light, 1.6),
    h.circle(216, 192, 4, p.light, p.light, 1.6),
    h.circle(200, 176, 4, p.accent, p.light, 1.6),
  ].join(''), p.accent);

  const subscription = h.box(272, 136, 64, 72, [
    // Full-width structural tiers have a shared service spine and outlets.
    h.path('M320 152V192 M296 192V208', { width: 1.6 }),
    h.rect(280, 144, 48, 8, p.face, 4, p.ink, 1.6),
    h.rect(280, 168, 48, 8, p.face, 4, p.ink, 1.6),
    h.rect(280, 192, 48, 8, p.face, 4, p.ink, 1.6),
    h.path('M288 144V152 M288 168V176 M288 192V200', { width: 1.6 }),
  ].join(''), p.light);

  const portal = h.box(176, 104, 48, 24, [
    h.rect(192, 112, 16, 16, p.accent, 4, p.ink, 1.6),
    h.path('M200 120V128', { color: p.light, width: 1.6 }),
  ].join(''), p.face);

  return [
    routes,
    configuration,
    router,
    subscription,
    portal,
    h.port(88, 208),
    h.port(296, 208),
  ].join('');
}
