# Q06 — Focus, target sizes and enlarged text

## Scope and evidence

Reviewed only `#leaks` in `revenue-notes.js`, `dist/revenue-notes.css`, relevant inherited rules and `browser-checks.json`. No source files or Work Experience content were edited. Browser results below were recorded by the parent agent; this review did not repeat browser automation.

## Result

Pass for the reviewed target sizes, focus colors and badge scaling. The previous quote-note focus contrast issue is resolved by the local `--revenue-focus: #fff8f5` token.

### Keyboard and target geometry

- Each native summary has a minimum 44px height, including the one-column layout. The complete heading area is the toggle; the 22px icon is inside a 44 × 44px area and is not a separate focus target.
- The parent verified Enter collapses a note, Space reopens it, the accessibility expanded state updates, and keyboard focus remains on the summary.
- The 3px focus outline has a 7px offset. The card’s inline padding keeps that outline within the colored paper surface. Focused notes raise their stacking order.
- Decorative arrow and paper layers do not receive pointer events or add tab stops.

### Focus contrast after the fix

Calculated relative-luminance ratios for focus outline against the note face:

| Note | Light | Dark |
| --- | ---: | ---: |
| Quotes | 4.519:1 | 12.332:1 |
| Pricing | 3.793:1 | 7.527:1 |
| Partners | 6.816:1 | 7.025:1 |
| Invoices | 3.223:1 | 7.830:1 |
| Migration | 8.936:1 | 7.245:1 |
| Merger | 5.493:1 | 6.313:1 |

All exceed 3:1 before grain. Grain is a faint black overlay; the lowest dark-ink light-mode margin (invoice) remains above 3:1 under the maximum 2.45% black overlay. White quote focus stays high contrast in dark mode because the quote slot’s local token intentionally wins over the inherited dark token.

### Badge scaling and text balance

- Global border-box sizing is active. The badge’s 2.375rem exterior is 38px at a 16px root and 76px at a 32px root. Its .25rem rim scales from 4px to 8px. The number scales from 14px to 28px without being squeezed into a fixed 38px badge.
- At a 32px root, the badge’s bottom edge is 42px below the note top; note text starts at 56px on the phone or 58px on wider layouts. This leaves 14–16px clearance in the source geometry.
- Titles and explanations use balanced wrapping. Parent browser checks report no one-word final lines across the ten normal-size widths, 320–1440px.
- At 200% root size and 320px, wrapping is permitted to preserve readable enlarged type. The recorded target text remains contained and does not collide with icons. Whole-document overflow is an outstanding parent investigation, not evidence of a badge or target-size failure.

## Release recommendation

Retain the current local focus fix and rem-based badge dimensions. No further interaction or sizing change is justified by the reviewed evidence. Close the separate 320px / 200% whole-document overflow investigation before making a whole-page reflow claim.
