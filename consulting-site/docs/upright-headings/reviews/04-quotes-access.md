# Review 04/24 — QUOTES responsive behavior and focus

## Verdict

The revised plan is sound for the QUOTES note: keep the native disclosure, retain all layout rules and typography, remove only paper rotations, and put a 3px theme-accent outline outside the entire paper when it contains focus. No remaining source-level blocker was found after the root agent confirmed removal of the quote-specific focus-color override. Browser verification remains necessary; this review did not operate a browser or change application code.

The latest agreed selector is `.revenue-note:focus-within`, with the summary's own outline suppressed. This supersedes the earlier proposed `:has(summary:focus-visible)` selector. It also means pointer focus can show the full-paper outline, which is a permissible consequence of the broader selector.

## Sources inspected

- `/workspace/scratch/6d3c6cdd8a31/upright-heading-revision/brief.md`
- `/workspace/scratch/6d3c6cdd8a31/upload/husshdesignguideline(1).txt`, especially sections 2.1–2.3 and the 3px brand-accent focus requirement.
- `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/dist/revenue-notes.css`
- `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/revenue-notes.js` — the content module is at the checkout root, outside `dist`.
- `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/dist/index.html`
- `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/dist/app.js`
- Relevant page, theme, and focus rules in `dist/style.css` and `dist/editorial.css`.

## Confirmed baseline behavior

QUOTES is the first list item and uses `<details class="revenue-note" open>` with a native `<summary>`. Its title remains “Quotes take too long”; its body remains “Sales teams wait for approvals, and buyers wait for quotes.” The summary controls `revenue-quotes-description`. The numbered badge, icon, and connector are decorative and hidden from the accessibility tree.

There is no note-specific keyboard handler. `dist/app.js` listens for the native `toggle` event and synchronizes the summary's `aria-expanded` value. The static `open` attribute provides the initial expanded state, including without JavaScript. All six notes are independent; there is no shared disclosure `name` that forces an accordion.

The first item receives none of the even-item or middle-column top offsets. QUOTES therefore remains the upper-left note in every multi-column layout and the first note in the single-column layout.

## Concrete acceptance checklist

### Layout and typography

- [ ] The outer and inner paper pseudo-elements both have no rotation in every layout. Remove or neutralize the small-screen rotation override as well as the base rotation.
- [ ] Keep `#leaks`'s `translateX(-50%)`; it centers the section and is unrelated to paper tilt.
- [ ] QUOTES remains first in DOM order and in its current grid position. Do not change `grid-template-columns`, gaps, slot padding, note padding, or note minimum heights.
- [ ] The note title remains 1rem / 600 / 1.35, and body remains .875rem / 400 / 1.55. The generic guide's larger heading scale must not reach these card elements.
- [ ] The 01 badge, notch, icon, and small texture remain in their existing positions and sizes. Both open and collapsed states must fit without text clipping or a horizontal scrollbar.

| Container width at the default 16px root size | Existing grid and stagger to preserve | QUOTES geometry |
| --- | --- | --- |
| Above 1135px | Six columns; even notes offset 5rem; 20px column gap; 44px row gap | No top offset; 17rem minimum block size; 16px horizontal padding |
| Above 650px through 1135px | Three columns; each middle-column note offset 2.5rem; 28px column gap; 44px row gap | No top offset; 14rem minimum block size; 22px horizontal padding |
| Above 480px through 650px | Two columns; even notes offset 1.5rem; 24px column gap; 40px row gap | No top offset; 14rem minimum block size; 22px horizontal padding |
| 480px and below | One column; no stagger; 38px gap; 6px grid horizontal padding | Content-driven height; 24px horizontal padding; 44px summary minimum height; 7px description top margin |

These are container thresholds, not viewport thresholds. Suitable viewport spot checks are 1280, 1216/1215, 768, 731/730, 560, 529/528, 390, and 320px. The mobile section-width rule changes at 560px, so retain that boundary as a separate check. Test at least one narrow width with zoom or enlarged text; the source uses flexible tracks and wrapping, but rendered clipping was not tested here.

### Focus, keyboard, and disclosure state

- [ ] Tab reaches the QUOTES summary once. The badge, decorative SVG, paper layers, and details container must not gain extra tab stops.
- [ ] Focus produces a continuous, visible 3px outline around the paper using `var(--editorial-accent)`: `#66254F` in light mode and `#F2B6C5` in dark mode.
- [ ] The quote-only `--revenue-focus: #fff8f5` override is removed or unused. An inherited custom property on the quote slot would otherwise defeat section-level focus-token changes.
- [ ] The outline has positive offset so it is drawn on the page canvas, outside the colored face. It must not be clipped by an ancestor, covered by a neighboring card, or lost near the protruding 01 badge.
- [ ] Suppressing the summary outline leaves the complete paper outline visible. Preserve the focused note's `z-index: 2` behavior.
- [ ] Enter closes the open note, Enter reopens it, Space closes it, and Space reopens it. Focus stays on the same summary and the paper outline follows the current paper height.
- [ ] Toggling QUOTES does not close another note. All six are initially open on a fresh page load.
- [ ] Shift+Tab reverses through the natural focus order, and the outline disappears when focus leaves the note.
- [ ] Repeat keyboard checks with JavaScript disabled. The title and description remain real text; native disclosure behavior remains usable.
- [ ] In forced-colors mode, the paper artwork can disappear as already specified, while the text, system-color boundary, and keyboard focus outline remain visible. Do not add `forced-color-adjust: none`.
- [ ] Reduced-motion mode retains its existing animation and transition suppression.

### Exact colors and contrast

| Pair | Calculated solid-color contrast | Acceptance implication |
| --- | --- | --- |
| `#FFFAF8` ink on `#C14B5B` light face | 4.583:1 | Meets the requested 4.5:1 text target, with limited margin |
| `#231E20` ink on `#F7A584` dark face | 8.349:1 | Exceeds the requested text target |
| `#66254F` focus on `#FAF6F0` light page | 10.041:1 | Strong outside-paper focus contrast |
| `#F2B6C5` focus on `#241F23` dark page | 9.475:1 | Strong outside-paper focus contrast |

Ratios were calculated from the supplied hex colors using sRGB relative luminance, not sampled from a rendered screenshot. Keep full-opacity title/body ink and the specified base colors. Do not make the light ink darker, lower its opacity, or add a light overlay to the coral face without recalculating contrast. Preserve the existing subtle texture rather than intensifying it. The numbered badge inherits the same face and ink and should receive the same theme values.

## Remaining issues and limits

1. **Resolved in the agreed plan:** the baseline quote slot overrides its focus color to near-white. The root agent has confirmed this override will be removed and the new outline will use `var(--editorial-accent)` directly.
2. **Required rendering check:** a full-paper outline is substantially larger than the old summary outline. Check its separation from the 01 badge, nearby notes, and viewport edges in both open and collapsed states. The inspected section and paper rules do not themselves introduce overflow clipping.
3. **Required regression check:** clearing only the base pseudo-element transform would leave the existing single-column rotation rule active. Both rotation declarations must be handled.
4. **Scope:** this is source review and a test checklist, not a claim that responsive rendering, keyboard interaction, or assistive-technology behavior has already passed live testing.
