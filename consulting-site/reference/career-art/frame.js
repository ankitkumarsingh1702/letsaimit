import {palettes, drawingTools} from './primitives.js';

// Tinted drafting surface and the same shallow lighting for every role.
export function frameArtwork(kind, id, draw) {
  const p = palettes[kind] || palettes.personio;
  const uid = `career-art-${String(id || kind).replace(/[^a-zA-Z0-9_-]/g, '') || 'illustration'}`;
  const h = drawingTools(p, uid);
  return `<svg class="career-gallery-art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" aria-hidden="true" focusable="false"><defs><linearGradient id="${uid}-surface" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${p.start}"/><stop offset="1" stop-color="${p.end}"/></linearGradient><radialGradient id="${uid}-light" cx=".2" cy=".12" r=".9"><stop stop-color="${p.light}" stop-opacity=".22"/><stop offset="1" stop-color="${p.light}" stop-opacity="0"/></radialGradient><pattern id="${uid}-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="${p.ink}" stroke-opacity=".06" stroke-width=".65"/></pattern><filter id="${uid}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="17" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><filter id="${uid}-contact" x="-8%" y="-8%" width="120%" height="124%" color-interpolation-filters="sRGB"><feDropShadow dx="1" dy="2" stdDeviation="1" flood-color="${p.ink}" flood-opacity=".12"/></filter></defs><rect width="400" height="320" fill="url(#${uid}-surface)"/><rect width="400" height="320" fill="url(#${uid}-light)"/><rect width="400" height="320" fill="url(#${uid}-grid)"/><rect width="400" height="320" opacity=".045" filter="url(#${uid}-grain)"/><g data-artwork="${kind}">${draw(h)}</g></svg>`;
}
