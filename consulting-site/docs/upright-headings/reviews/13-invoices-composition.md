# 13 — INVOICES composition and creative fidelity

## Verdict

**PASS — no composition blocker.** The fourth note keeps its baseline grid position, responsive stagger, dimensions, padding, badge, invoice drawing, notch, and connector anchors. Its paper layers are now upright.

Reviewed current `revenue-notes.js` and `dist/revenue-notes.css` against the same files in `baseline-v22`, with a search of built CSS for competing note rules. This was a read-only source review; no application files were edited and no browser was used. The root agent's supplied browser measurements independently report equal positions and dimensions, without overlaps, at 320, 390, 560, 768, 1024, 1280, and 1440px.

## Fourth-slot geometry

INVOICES remains entry four, between PARTNERS and MIGRATION, with identical copy, `invoice` icon selection, and `04` numbering. The note renderer is byte-for-byte unchanged.

| Revenue container width | Grid position | INVOICES top stagger | Grid gaps |
| --- | --- | --- | --- |
| Above `70.9375rem` | Row 1, column 4 of 6 | `5rem` | 20px columns / 44px rows |
| Above `40.625rem` through `70.9375rem` | Row 2, column 1 of 3 | `0` | 28px columns / 44px rows |
| Above `30rem` through `40.625rem` | Row 2, column 2 of 2 | `1.5rem` | 24px columns / 40px rows |
| At or below `30rem` | Row 4, single column | `0` | 38px |

All grid rules and note sizing rules are identical to the baseline: desktop `min-block-size: 17rem` and `padding: 1.8125rem 16px 49px`; three/two-column minimum `14rem` with 22px inline padding; single-column minimum `0` and `padding: 1.75rem 24px 47px`. Section width, grid padding, title/body spacing, and breakpoint thresholds are unchanged.

## Paper and details

- **Upright paper:** Both note pseudo-elements now use `transform: none`. The INVOICES `--note-turn: -1.2deg`, shared rotation, transform origin, and narrow-container half-angle rotation are removed. The section-centering translation remains intact. The 0/5px paper insets, 11/7px radii, grain, and shadow geometry remain unchanged.
- **04 badge:** The same `2.375rem` circle remains at `top: -1.0625rem; left: .4375rem`, with a `.25rem` rim and unchanged stacking and internal centering.
- **Invoice SVG:** Both path strings are identical: `M4 3h11v18l-2-1.5L11 21l-2-1.5L7 21l-3-1V3Z` and `M7 7h5M7 11h4M7 15h4M18 5h3v13h-3M18 10h3M18 14h3`. The 24×24 view box, 1.6 stroke, rounded joins/caps, 22px displayed SVG, and 44px icon box at `right: -1px; bottom: 1px` are preserved.
- **Notch:** `revenueNotchPath`, object-bounding-box clip units, and `clip-path: url(#revenue-paper-notch)` are unchanged. The drawing still occupies the original lower-right cutout.
- **Connector:** Zero-based index 3 retains the upward path `M8 57C21 32 42 18 76 13M65 8l11 5-7 9`. The 84×68px box stays at `top: 1px; left: calc(100% - 70px)` relative to the fourth slot, with the same 1.25 stroke and `.6` opacity. It remains hidden at the three-column breakpoint and below.

The revised violet/ink, rim, and accent tokens change paint rather than geometry. Shared heading/intro styling and focus treatment are separate review concerns. No corrective edit is needed for this composition pass.
