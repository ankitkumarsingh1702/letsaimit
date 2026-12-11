export default function draw(h) {
  const { ink, accent, face, light } = h.p;

  const endpoint = (x) => h.box(
    x, 104, 80, 48,
    [
      h.path(`M${x + 24} 140 V160 M${x + 56} 140 V160`),
      h.circle(x + 24, 136, 4, face, ink, 2.4),
      h.circle(x + 56, 136, 4, face, ink, 2.4),
    ].join(''),
    light,
  );

  const contractGate = [
    h.rect(168, 184, 24, 48, accent, 4, ink, 2.4),
    h.path('M168 192 H192 M168 224 H192', { color: light }),
    h.port(168, 192, light),
    h.port(192, 192, light),
    h.port(168, 224, light),
    h.port(192, 224, light),
  ].join('');

  return `
    <g stroke-linecap="round" stroke-linejoin="round">
      ${h.path('M80 160 V176 M112 160 V176 M240 160 V176 M272 160 V176')}
      ${h.box(56, 176, 240, 64, '', face)}
      ${endpoint(56)}
      ${endpoint(216)}
      ${h.path('M80 192 H168 M192 192 H272 M272 224 H192 M168 224 H80')}
      ${contractGate}
      ${h.path('M244 188 L248 192 L244 196 M108 220 L104 224 L108 228')}
    </g>
  `;
}
