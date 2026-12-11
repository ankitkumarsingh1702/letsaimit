# 05 — PRICING note composition

## Verdict

Approve the upright direction. PRICING can lose its paper tilt while retaining the current editorial identity. Its coral face, raised `02` badge, lower-right notch, price-tag icon, texture, warm rim, soft shadow, and second-slot stagger already provide enough character. Do not add replacement decoration or compensate for the removed rotation with a new position or size.

This is a source and reference-image review, not verification of a new browser render. Sources inspected: the revision brief; the native app’s `revenue-notes.js` and `dist/revenue-notes.css`; the attached Hushh guide, sections 2.1–2.3; and `staggered-reference-revision/renders/revenue-desktop.png`.

## Composition to preserve

- Keep PRICING as the second item, between QUOTES and PARTNERS, with the exact existing copy.
- Preserve the `5rem` / 80px desktop top padding on even slots. The alternating high–low sequence, rather than tilt, is the main source of movement in the six-note composition.
- Retain the existing second-note upward connector toward PARTNERS, including its placement, size, stroke, and opacity. The connector provides continuity after the face becomes upright.
- Keep the `02` circle at its current top-left overlap. Its asymmetric placement is the entry point into this note; centering it would reduce the editorial character.
- Preserve the lower-right notch and the existing price-tag SVG. Their relationship is especially effective when the paper and face align vertically: the icon stays legible in the warm paper reveal.
- Retain the 5px face inset, current corner radii, texture, rim, and shadow. These keep the card reading as a layered paper note instead of a flat rectangular panel.
- Keep title and description positions and spacing unchanged. The existing 16px title and 14px description are the note roles; the section-title treatment should not flow into this card heading.

## Responsive geometry contract

The current CSS produces these PRICING slot offsets. Preserve the container queries and all their layout values exactly.

| Revenue container width | Columns | PRICING top offset | Existing spacing |
| --- | ---: | ---: | --- |
| Above `70.9375rem` | 6 | `5rem` / 80px | 20px column gap; 44px row gap |
| At or below `70.9375rem` | 3 | `2.5rem` / 40px | 28px column gap; 44px row gap |
| At or below `40.625rem` | 2 | `1.5rem` / 24px | 24px column gap; 40px row gap |
| At or below `30rem` | 1 | 0 | 38px gap |

The pixel equivalents assume the existing 16px root size. Preserve the section widths, grid padding, note minimum heights, and note padding at every breakpoint; rotation removal does not require any of them to change.

## Implementation boundary

Remove rotation from both `.revenue-note::before` and `.revenue-note::after`. The narrow-container rule currently applies a half-angle rotation, so it must also become upright. Zeroing the note rotation consistently or setting these paper-layer transforms to `none` is sufficient; do not remove unrelated transforms such as the section’s horizontal centering.

The currently observed pricing face is `#e97960`. The requested exact Hushh Poster Coral is `#ED805C` in light mode and `#F7A584` in dark mode. Use the shared `editorial-poster-coral` role consistently for the face and its matching badge. No compositional change is needed to accommodate that palette correction.

## Acceptance check

The finished note should have vertical paper edges and a level face while preserving its second-slot x-position and 80px desktop stagger. `02`, the notch, the price-tag icon, the original text, and all responsive positions should remain recognizable in the same places. The upright result should feel calmer because its geometry is aligned, with the existing color and paper details carrying the personality.

No production files were edited for this review.
