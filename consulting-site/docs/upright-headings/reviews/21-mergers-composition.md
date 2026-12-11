# Review 21 — Merger note composition

**PASS — no blocker.** Read-only comparison of current `revenue-notes.js` and `dist/revenue-notes.css` against `baseline-v22`.

- The merger issue remains the sixth and final array entry, with identical title, description, `systems` icon selection, and note markup. Index formatting still produces `06`; the unchanged connector guard returns an empty string for the last item.
- All 95 inspected geometry, ordering, positioning, padding, grid, and clip declarations match the baseline. Responsive thresholds and source order are unchanged:

| Container width | Columns | Merger position | Merger top stagger |
| --- | --- | --- | --- |
| Above 70.9375rem | 6 | Row 1, column 6 | 5rem |
| Above 40.625rem through 70.9375rem | 3 | Row 2, column 3 | 0 |
| Above 30rem through 40.625rem | 2 | Row 3, column 2 | 1.5rem |
| Through 30rem | 1 | Row 6, column 1 | 0 |

- Card minimum heights remain 17rem, then 14rem, then content-sized at the narrowest breakpoint. Default padding remains `1.8125rem 16px 49px`, intermediate inline padding `22px`, and narrow padding `1.75rem 24px 47px`.
- Both paper layers share unconditional `transform: none`. The rotation variables and narrow-screen rotation override are removed. No revenue rotation or competing revenue-layer transform appears elsewhere in the built CSS. Dark mode changes only the outer paper border/shadow treatment; forced colors intentionally hides the decorative layers.
- The outer layer still uses inset `0` and radius `11px`; the inner layer uses inset `5px`, radius `7px`, the identical notch path/clip reference, and unchanged texture. The `06` badge geometry and the 44px icon holder with 22px systems SVG are unchanged. Every systems SVG path and attribute is identical to baseline.

Palette, shared section-heading, and focus-treatment changes are present but do not alter the inspected merger composition. This source review is consistent with the root-reported matching geometry at seven widths from 320–1440px, dark mode, and enlarged text; no browser work was performed in this review.
