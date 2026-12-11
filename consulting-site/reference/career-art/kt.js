export default function draw(h) {
  const { ink, accent, face, light, depth } = h.p;

  function cylinder(cx, top, bottom, rx, divider) {
    const silhouette = (dx, dy) => {
      const left = cx - rx + dx;
      const right = cx + rx + dx;
      return `M${left} ${top + dy} A${rx} 8 0 0 1 ${right} ${top + dy} V${bottom + dy} A${rx} 8 0 0 1 ${left} ${bottom + dy} Z`;
    };
    return `
      <path d="${silhouette(6, 6)}" fill="${depth}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round" filter="${h.shadow}"/>
      <path d="${silhouette(0, 0)}" fill="${face}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
      <ellipse cx="${cx}" cy="${top}" rx="${rx}" ry="8" fill="${light}" stroke="${ink}" stroke-width="2.4"/>
      ${h.path(`M${cx - rx} ${divider} A${rx} 8 0 0 0 ${cx + rx} ${divider}`, { width: 1.6 })}
    `;
  }

  const switchRoutes = [
    h.path('M160 192 H184 M184 176 V208 M184 176 H224 M184 208 H224'),
    h.port(160, 192, accent),
    h.port(224, 176, accent),
    h.port(224, 208, accent),
    h.circle(184, 192, 4, light, ink, 1.6),
  ].join('');

  return `
    <g stroke-linecap="round" stroke-linejoin="round">
      ${h.path('M112 192 H144')}
      ${h.path('M240 176 H256 V144 H272')}
      ${h.path('M240 208 H272 V224')}
      ${cylinder(80, 168, 216, 32, 192)}
      ${cylinder(304, 120, 160, 32, 144)}
      ${cylinder(272, 232, 256, 24, 248)}
      ${h.box(144, 152, 96, 72, switchRoutes, face)}
      ${h.port(112, 192, accent)}
      ${h.port(144, 192, accent)}
      ${h.port(240, 176, accent)}
      ${h.port(272, 144, accent)}
      ${h.port(240, 208, accent)}
      ${h.port(272, 224, accent)}
    </g>
  `;
}
