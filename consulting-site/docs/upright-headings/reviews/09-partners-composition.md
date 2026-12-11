# 09 — PARTNERS note composition

## Verdict

**Pass.** The current native source makes the PARTNERS paper upright while preserving its third-slot position, responsive stagger, badge, envelope, notch, and connector. No composition regression or corrective edit was found in this review.

This is a source comparison against Site22 (`e613839fefde535edd6b28765521af3e068790f5`), not a new browser-render check. Reviewed the revision brief, current `revenue-notes.js` and `dist/revenue-notes.css`, and their copies under `baseline-v22`. Also searched the current built stylesheets for competing revenue-note rules.

## Upright paper confirmed

The shared `.revenue-note::before, .revenue-note::after` rule now explicitly has `transform: none`. The original `--note-turn: 1.15deg` PARTNERS value and the narrow-container half-angle rotation have been removed. No remaining `--note-turn` or revenue-paper rotation was found in the inspected native source and built CSS.

The section's `translateX(-50%)` remains intact because it centers the entire revenue section. The note's layout box, 5px face inset, 11px outer radius, 7px face radius, texture, and shadow geometry are unchanged. The paper edges now align vertically; the expected change to the formerly rotated silhouette does not move the note's grid box.

## Third-slot and stagger contract

PARTNERS remains the third `revenueIssues` entry, after PRICING and before INVOICES. It still renders the original title, description, `mail` icon, and `03` badge through the unchanged note renderer. All grid, gap, padding, minimum-height, and responsive stagger declarations match the baseline.

| Revenue container width | Grid | PARTNERS location | PARTNERS slot top padding | Grid gaps |
| --- | --- | --- | --- | --- |
| Above `70.9375rem` | 6 columns | Row 1, column 3 | `0` | 20px columns / 44px rows |
| Above `40.625rem`, at or below `70.9375rem` | 3 columns | Row 1, column 3 | `0` | 28px columns / 44px rows |
| Above `30rem`, at or below `40.625rem` | 2 columns | Row 2, column 1 | `0` | 24px columns / 40px rows |
| At or below `30rem` | 1 column | Row 3, column 1 | `0` | 38px |

The surrounding pattern is also preserved: even slots receive `5rem` desktop padding; the three-column middle slots receive `2.5rem`; two-column even slots receive `1.5rem`; one-column slots receive no stagger. PARTNERS continues to occupy the upper position at every responsive arrangement. Section widths, grid padding, note padding, and the `17rem` / `14rem` / content-driven minimum heights are unchanged.

## Creative details preserved

- **03 badge:** Its source numbering and position are unchanged: `top: -1.0625rem`, `left: .4375rem`, a `2.375rem` circle, and a `.25rem` rim. It retains the same asymmetric overlap at the paper's top-left edge.
- **Envelope:** The original mail SVG rectangle and fold paths are identical to the baseline. Its 22px SVG remains centered in the same 44px lower-right icon area at `right: -1px; bottom: 1px`. The accent-token update changes paint only.
- **Notch:** `revenueNotchPath` and `clip-path: url(#revenue-paper-notch)` are unchanged. The cutout continues to expose the warm rim around the envelope. No replacement shape or additional decoration was introduced.
- **Connector:** Third-note index `2` still selects the original downward connector path, `M8 10C21 34 43 48 76 53M65 58l11-5-7-9`. Its 84×68px box, `top: calc(100% + 7px)`, `left: calc(100% - 70px)`, 1.25 stroke width, and `.6` opacity match the baseline. It remains hidden at the same three-column breakpoint and below.
- **Paper identity:** The honey face and matching badge now use `--editorial-honey`; the warm rim, subtle grain, notch, soft shadow, overlapping number, and envelope retain the existing visual character without introducing compensating offsets or tilt.

## Findings

No real composition issue was identified. Keep these geometry values as implemented. The shared section-heading and intro changes are outside the note's internal layout, and the note title/body roles remain unchanged at 16px/14px.

No production files were edited and no browser was used for this review.
