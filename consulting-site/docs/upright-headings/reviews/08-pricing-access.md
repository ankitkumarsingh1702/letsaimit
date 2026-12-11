# 08 — Pricing note responsive and accessibility review

**Verdict: PASS for the requested source changes. No blocking pricing-note regression found.**

This review compares the current native implementation with `baseline-v22` (Site22, `e613839fefde535edd6b28765521af3e068790f5`). It is a source and generated-markup review, with CSS arithmetic at representative widths. No browser was used and no application source was edited. Keyboard activation, actual line wrapping, and painted focus appearance are not claimed as live-browser tests.

## Evidence inspected

- `/workspace/scratch/6d3c6cdd8a31/upright-heading-revision/brief.md`
- Current and baseline `dist/revenue-notes.css`
- Current and baseline `revenue-notes.js` and generated `dist/index.html`
- Current and baseline `dist/app.js`
- Current `dist/style.css`, `dist/editorial.css`, and `dist/section-headings.css` for inherited sizing, tokens, and focus rules
- The supplied Hushh guide, sections 2.1–2.3

## Position, order, and stagger

The pricing note remains the second item, between Quotes and Partners. The generated order remains `quotes → pricing → partners → invoices → migration → mergers`. Neither the list generator nor the pricing markup changes. No `order`, grid placement, or note translation is introduced.

The complete CSS diff contains no changes to note grid columns, gaps, padding, minimum sizes, breakpoint conditions, or stagger offsets. Only the allowed paper rotation, colors, focus treatment, and the separately requested intro typography role change.

| Container width, at a 16px root | Columns | Pricing position | Pricing top stagger | Gaps | Card sizing |
| --- | ---: | --- | ---: | --- | --- |
| Above 1135px | 6 | Row 1, column 2 | 80px (`5rem`) | 20px horizontal, 44px vertical | Minimum 272px high; 16px side padding |
| Above 650px through 1135px | 3 | Row 1, column 2 | 40px (`2.5rem`) | 28px horizontal, 44px vertical | Minimum 224px high; 22px side padding |
| Above 480px through 650px | 2 | Row 1, column 2 | 24px (`1.5rem`) | 24px horizontal, 40px vertical | Minimum 224px high; 22px side padding |
| 480px and below | 1 | Row 2, column 1 | 0 | 38px vertical | Content height; 28px top, 24px sides, 47px bottom |

These are **container** queries, not viewport queries. With the existing section-width rules, one-column layout continues through a 528px viewport at the default 16px root size. The retained width-rule transition at 560/561px reduces the section from 512px to 481px; it is unchanged from the baseline and both sizes remain in two-column layout.

### Concrete phone sizing

The page applies `box-sizing: border-box` to elements. At the default root size, the retained dimensions are:

| Viewport | Revenue container | Pricing paper width | Summary/content width | Columns |
| ---: | ---: | ---: | ---: | ---: |
| 320px | 272px | 260px | 212px | 1 |
| 375px | 327px | 315px | 267px | 1 |
| 390px | 342px | 330px | 282px | 1 |
| 480px | 432px | 420px | 372px | 1 |
| 528px | 480px | 468px | 420px | 1 |
| 529px | 481px | 220.5px | 176.5px | 2 |
| 560px | 512px | 236px | 192px | 2 |

The phone paper remains content-sized and the description retains `overflow-wrap: break-word`; the change adds no fixed text height or clipping rule. Actual font shaping and line breaks remain a browser-check responsibility.

## Upright paper

Both `.revenue-note::before` and `.revenue-note::after` now use `transform: none`. All `--note-turn` assignments are removed, including the inherited even-item turn that previously affected Pricing. The phone-only half-rotation override is also removed. No other revenue stylesheet introduces a rotation. The section's existing `translateX(-50%)` only centers the section; it does not tilt the note.

This preserves the original logical paper position and dimensions while removing the rotated artwork's visual overhang, as requested.

## Disclosure and keyboard accessibility

The baseline and current generated markup both contain six `<details class="revenue-note" open>` elements. The parsed pricing element attributes are identical between versions. Pricing keeps:

- Its native `<summary>` as the first details child.
- `aria-controls="revenue-pricing-description"` and the matching description ID.
- The original title and description text, including the title ID.
- No `name` grouping that would force mutually exclusive disclosure states.
- Decorative numbering and icon spans marked `aria-hidden="true"`; the SVG is also nonfocusable.

`dist/app.js` is byte-identical to baseline. It listens for native disclosure `toggle` events to update `aria-expanded`, and does not intercept Enter or Space for these notes. Native summary keyboard activation is therefore preserved by the source change. This review does not substitute for pressing those keys in a browser.

### 44px target precision

The interactive summary retains **`min-height: 44px` at all widths**, and explicitly uses a vertically centered flex layout in the one-column mode. It spans the available content width shown above.

The corner icon wrapper is **44 × 44px**, containing a 22 × 22px SVG. It is decorative content within the summary rather than a separate focusable control.

The numbered badge is **38 × 38px**, not 44px: `2.375rem` with a `.25rem` border included by `border-box` sizing. Its top offset is −17px and its left offset is 7px. It is `aria-hidden` and has no independent button/link behavior. The 44px interaction claim should refer to the summary, not to this badge. Increasing the badge would alter the preserved geometry and is not needed for the requested change.

## Focus visibility and colors

The summary's smaller local outline is replaced by the requested whole-paper indicator:

```css
#leaks .revenue-note:focus-within {
  z-index: 2;
  outline: 3px solid var(--revenue-focus);
  outline-offset: 5px;
  border-radius: 11px;
}
```

`--revenue-focus` resolves to `var(--editorial-accent)`, giving `#66254F` in light appearance and `#F2B6C5` in dark appearance. The outline does not alter box layout. The native summary remains the focus target; its parent paper shows the ring while it contains focus, including in the closed state. In forced-colors mode the ring resolves to system `Highlight`; the existing paper border and text resolve to `CanvasText`.

The ring extends 8px beyond the paper edge. Desktop list padding is 8px; phone list padding is 6px, so the phone ring extends 2px outside the list content boundary while retaining 22px of viewport clearance at the 320px case. No relevant ancestor rule found in the inspected styles clips the note or its outline. The raised badge still projects above the paper, preserving its prior placement; the outline belongs to the paper rectangle.

Pricing's fill is `var(--editorial-poster-coral)`: `#ED805C` in light appearance and `#F7A584` in dark appearance, matching the supplied poster palette. Its retained `#231E20` ink matches the guide's editorial ink value. The rim now follows `var(--editorial-card)`.

Calculated flat-color contrast ratios, before the subtle paper texture, are 6.14:1 for pricing text on its light fill and 8.35:1 on its dark fill. The focus accent against the outer page paper is 10.04:1 in light appearance and 9.48:1 in dark appearance. These are calculations from the actual token hex values, not screenshot measurements.

## Handoff

No source fix is requested from this review. Preserve the current geometry and native disclosure markup. A live pass should confirm the resulting painted outline and native Enter/Space behavior; this review establishes that the source changes preserve those contracts and distinguishes the 44px summary from the 38px decorative badge.
