# 17 — MIGRATION composition and creative precision

## Verdict

**PASS — no composition blocker.** “System changes lose data” remains the fifth note with its baseline layout and decorative geometry preserved. Both paper layers are upright at every breakpoint, including phones.

Read-only comparison of current `revenue-notes.js` and `dist/revenue-notes.css` against `baseline-v22`, plus a search for competing built CSS rules. No application edits or browser use. The root agent reports matching positions and dimensions, contained text, and no overlaps at seven viewport widths from 320–1440px.

## Fifth-slot layout

The complete `revenueIssues` array and note renderer are byte-identical to the baseline. MIGRATION remains between INVOICES and MERGERS; its approved title, description, `data` icon selection, and `05` badge are unchanged.

| Revenue container width | Fifth-note position | Top stagger | Grid gaps |
| --- | --- | --- | --- |
| Above `70.9375rem` | Row 1, column 5 of 6 | `0` | 20px columns / 44px rows |
| Above `40.625rem` through `70.9375rem` | Row 2, column 2 of 3 | `2.5rem` | 28px columns / 44px rows |
| Above `30rem` through `40.625rem` | Row 3, column 1 of 2 | `0` | 24px columns / 40px rows |
| At or below `30rem` | Row 5, single column | `0` | 38px |

Section width, grid padding, and breakpoint thresholds are unchanged. Note sizing remains `min-block-size: 17rem` with `padding: 1.8125rem 16px 49px`; three/two-column layouts retain the `14rem` minimum and 22px inline padding; single-column layout retains minimum `0` with `padding: 1.75rem 24px 47px`. Title/body spacing is preserved.

## Preserved details

- **Paper:** The shared `::before`/`::after` rule explicitly sets `transform: none`. The migration `--note-turn: -1deg`, shared rotation/origin, and phone half-angle override are removed. Insets remain 0/5px, radii 11/7px, with unchanged grain and shadow geometry. No competing current note selectors were found outside `revenue-notes.css`; the separate QA baseline retains its historical styles.
- **05 badge:** The `2.375rem` circle remains at `top: -1.0625rem; left: .4375rem`, with the same `.25rem` rim, stacking, and centering.
- **Data-transfer SVG:** All ellipse/path markup is byte-identical, including the database cylinder and rightward arrow. The 24×24 view box, 1.6 stroke, rounded joins/caps, 22px rendered SVG, and 44px icon box at `right: -1px; bottom: 1px` are unchanged.
- **Notch:** The full `revenueNotchPath`, object-bounding-box units, and `clip-path: url(#revenue-paper-notch)` match the baseline exactly.
- **Connector:** Index 4 retains `M8 10C21 34 43 48 76 53M65 58l11-5-7-9`. Its 84×68px box remains at `top: calc(100% + 7px); left: calc(100% - 70px)`, with 1.25 stroke and `.6` opacity. It remains hidden at the three-column breakpoint and below.

Color-token and focus changes do not alter this composition. Byte comparisons also confirm unchanged `content.js`, all three experience-gallery source files, both dedicated experience CSS files, and all 13 career-art files. No corrective edit is needed.
