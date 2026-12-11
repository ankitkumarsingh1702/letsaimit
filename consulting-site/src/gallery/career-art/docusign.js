export default function draw(h) {
  const p = h.p;

  // Storefront fronts sit on successive eight-unit steps; every body has
  // the shared six-unit extrusion. The open doorway meets the front sill.
  const storefront = (x, y) => {
    const awning = `
      <path d="M ${x + 8} ${y} H ${x + 40} Q ${x + 48} ${y} ${x + 48} ${y + 8} H ${x} Q ${x} ${y} ${x + 8} ${y} Z" fill="${p.accent}"/>
      <path d="M ${x + 16} ${y} H ${x + 32} V ${y + 8} H ${x + 16} Z" fill="${p.face}"/>
      ${h.path(`M ${x} ${y + 8} H ${x + 48}`, { width: 1.6 })}
      ${h.path(`M ${x + 16} ${y} V ${y + 8} M ${x + 32} ${y} V ${y + 8}`, { width: 1.6 })}
      <path d="M ${x + 16} ${y + 48} V ${y + 28} Q ${x + 16} ${y + 24} ${x + 20} ${y + 24} H ${x + 28} Q ${x + 32} ${y + 24} ${x + 32} ${y + 28} V ${y + 48}" fill="${p.depth}" stroke="${p.ink}" stroke-width="1.6" stroke-linejoin="round"/>
      ${h.rect(x, y, 48, 48, 'none', 8)}
    `;
    return h.box(x, y, 48, 48, awning, p.light);
  };

  const matrix = `
    <path d="M 200 128 H 256 Q 264 128 264 136 V 160 H 192 V 136 Q 192 128 200 128 Z" fill="${p.face}"/>
    <path d="M 192 160 H 216 V 184 H 192 Z M 216 184 H 240 V 208 H 216 Z M 240 208 H 264 V 224 Q 264 232 256 232 H 240 Z" fill="${p.accent}"/>
    ${h.path('M 192 160 H 264 M 192 184 H 264 M 192 208 H 264 M 216 160 V 232 M 240 160 V 232', { width: 1.6 })}
    ${h.rect(192, 128, 72, 104, 'none', 8)}
  `;

  // Circular acceptance token: a true six-unit diagonal extrusion with
  // tangent joins. Its farthest stroked edge remains inside x=350.
  const acceptance = `
    <path d="M 328.970563 159.029437 L 334.970563 165.029437 A 24 24 0 0 1 301.029437 198.970563 L 295.029437 192.970563 A 24 24 0 0 0 328.970563 159.029437 Z" fill="${p.depth}" stroke="${p.ink}" stroke-width="2.4" stroke-linejoin="round" filter="${h.shadow}"/>
    ${h.circle(312, 176, 24, p.light)}
  `;

  return `
    <g>
      ${h.path('M 160 128 H 176 M 128 184 H 192 M 96 240 H 176 M 176 128 V 240 M 264 176 H 288')}
      ${storefront(112, 104)}
      ${storefront(80, 160)}
      ${storefront(48, 216)}
      ${h.box(192, 128, 72, 104, matrix, p.light)}
      ${acceptance}
      ${h.port(176, 128, p.face)}
      ${h.port(176, 184, p.accent)}
      ${h.port(176, 240, p.face)}
      ${h.circle(216, 136, 4, p.light, p.ink, 1.6)}
      ${h.circle(232, 152, 4, p.light, p.ink, 1.6)}
      ${h.path('M 216 152 L 232 136')}
      ${h.path('M 296 176 L 304 184 L 320 160')}
    </g>
  `;
}
