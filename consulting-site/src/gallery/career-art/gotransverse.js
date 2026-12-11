export default function draw(h) {
  const { p } = h;

  // Three independent usage pulses merge at the rating inlet.
  const usage = [
    h.path('M48 136H64V128H72V136H120Q128 136 128 144V160Q128 168 136 168H144'),
    h.path('M48 168H80V160H88V168H144'),
    h.path('M48 200H96V192H104V200H120Q128 200 128 192V176Q128 168 136 168H144'),
    h.path('M240 168H264'),
    h.path('M248 160L256 168L248 176'),
  ].join('');

  // Three broad rule sectors share one hub. The four ticks are registration
  // marks; they carry no scale, quantities, or implied measurements.
  const rotor = [
    `<path d="M192 168V136A32 32 0 0 1 224 168Z" fill="${p.light}"/>`,
    `<path d="M192 168H224A32 32 0 0 1 160 168Z" fill="${p.accent}"/>`,
    `<path d="M192 168H160A32 32 0 0 1 192 136Z" fill="${p.depth}"/>`,
    h.circle(192, 168, 32, 'none'),
    h.path('M192 136V168H224M160 168H192', { width: 1.6 }),
    h.path('M192 128V136M224 168H232M192 200V208M152 168H160', { width: 1.6 }),
    h.circle(192, 168, 8, p.light),
    h.rect(176, 216, 32, 8, p.light, 4, p.ink, 1.6),
    h.path('M184 216V224M200 216V224', { width: 1.6 }),
  ].join('');

  const rating = h.box(144, 112, 96, 128, rotor, p.face);

  // One six-unit lower/right extrusion supports the compact account grid.
  // Its complete depth ends at y214, safely above the lower-right notch.
  const ledger = [
    `<path d="M268 120H332Q336 120 336 124L342 130V210Q342 214 338 214H274Q270 214 270 210L264 204V124Q264 120 268 120Z" fill="${p.depth}" stroke="${p.ink}" stroke-width="2.4" stroke-linejoin="round" filter="${h.shadow}"/>`,
    h.rect(264, 120, 72, 88, p.light, 4),
    h.path('M288 120V208M312 120V208M264 144H336M264 176H336', { width: 1.6 }),
    `<path d="M272 152H280V160H272ZM320 184H328V192H320Z" fill="${p.accent}"/>`,
  ].join('');

  return [usage, rating, ledger].join('');
}
