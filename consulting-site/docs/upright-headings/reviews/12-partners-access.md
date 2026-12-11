# 12 — Partners note: disclosure, focus, and responsive accessibility

**Verdict: PASS. No blocking regression found for note 03, “Partners order by email.”**

This is a read-only source and generated-markup review against `baseline-v22`. No browser was opened and no application file was edited. The root reviewer separately supplied live observations: seven viewport widths from 320px through 1440px retain exact note positions and bounds, the paper transforms resolve to `none`, no horizontal overflow occurs, and Enter collapses / Space reopens the focused disclosure. Those observations are attributed to the root review, not repeated here as firsthand tests.

## Evidence

- Current and baseline `revenue-notes.js` for disclosure construction, copy, and decorative SVGs.
- Current and baseline `dist/revenue-notes.css` for focus, target dimensions, responsive rules, and paper transforms.
- Current and baseline `dist/app.js` for disclosure state synchronization and keyboard handling.
- Current and baseline `dist/index.html` for the emitted Partners list item.
- Current `dist/editorial.css` and `dist/style.css` for palette resolution, page surface, inherited sizing, and focus rules.
- The requested scope in `upright-heading-revision/brief.md`.

The working application is `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout`; the baseline is `/workspace/scratch/6d3c6cdd8a31/upright-heading-revision/baseline-v22`.

## Native disclosure behavior

The emitted Partners `<li>` is byte-for-byte identical to the baseline. Its native `<details class="revenue-note" open>` retains a `<summary>` as its first child, followed by the description paragraph. The summary's `aria-controls="revenue-partners-description"` points to the existing paragraph ID. The original heading, description, order, and initial open state are preserved. No extra focus stop, custom role, `tabindex`, or mutually exclusive disclosure grouping is introduced.

`dist/app.js` is byte-identical to the baseline. Its shared details listener updates the summary's `aria-expanded` attribute when the native `toggle` event fires; it does not intercept Enter or Space for the revenue notes. The initial state remains available through native `<details open>` semantics before that optional attribute is first synchronized. Source inspection therefore supports preservation of keyboard operation and JavaScript-free disclosure behavior. The root's reported Enter/Space result provides the live activation evidence.

## Focus ring and palette

The summary remains the focusable element. The updated stylesheet removes its smaller local outline and paints a replacement around the containing paper whenever that paper contains focus:

```css
#leaks .revenue-summary:focus-visible { outline: none; }
#leaks .revenue-note:focus-within {
  z-index: 2;
  outline: 3px solid var(--revenue-focus);
  outline-offset: 5px;
  border-radius: 11px;
}
```

This ring is present while the native summary is focused in either disclosure state. Its outline does not consume layout space or move the note. `z-index: 2` raises the focused paper within the existing composition. The ring can also appear after pointer focus because the rule intentionally uses `:focus-within`, rather than limiting the replacement to keyboard focus.

`--revenue-focus` resolves to the existing Hushh editorial accent. The ring sits outside the paper, so the relevant adjacent comparison is with the page surface rather than the honey note face. Calculated from the actual flat token values:

| Appearance | Focus accent | Page paper | Contrast |
| --- | --- | --- | ---: |
| Light | `#66254F` | `#FAF6F0` | 10.04:1 |
| Dark | `#F2B6C5` | `#241F23` | 9.48:1 |

These are token calculations, not screenshot measurements. The decorative paper texture is not included in them. In forced-colors mode, the replacement ring explicitly uses system `Highlight`, while the retained card boundary uses `CanvasText`.

Partners keeps `#231E20` text on `var(--editorial-honey)`, which resolves to `#F7C66A` in both appearances. Its flat text contrast is 10.36:1. The rim, mail icon, thread, and focus use the shared editorial tokens rather than a separate revenue palette.

## Semantic icons and target precision

The visible text “Partners order by email” supplies the summary's meaningful label. The numbered badge and mail icon wrapper are `aria-hidden="true"`; the nested SVG and connector are also hidden from accessibility APIs and explicitly nonfocusable. Neither the mail artwork nor the connecting arrow is a separate announced control.

The interactive summary retains `min-height: 44px` at every breakpoint. At the one-column breakpoint it explicitly uses a centered flex layout. The mail icon wrapper is 44 × 44px with a 22 × 22px SVG, but remains decorative summary content rather than an independent target.

The numbered badge is **38 × 38px** at the default 16px root size (`2.375rem`, including the border under the page's `border-box` rule). It is decoration, not an independent button or a 44px hit-area claim. No badge resizing is warranted for this request because it would change the preserved geometry.

## Mobile bounds and preserved composition

All grid columns, gaps, responsive thresholds, card padding, and stagger offsets are unchanged in the CSS diff. Partners remains third in document order: column 3 in the six- and three-column layouts, row 2 / column 1 in the two-column layout, and row 3 in the one-column layout. Its own top stagger remains zero in each case. The shared list retains the original stagger of the other notes.

The grid uses `minmax(0, 1fr)`, each slot keeps `min-width: 0`, and the description retains `overflow-wrap: break-word`. Phone cards remain content-sized. At a 320px viewport and the default root size, the existing CSS yields a 272px revenue container, a 260px paper, and 212px of summary/content width. The 44px summary minimum and absolute decorative elements introduce no new fixed text width or clipping rule.

The focus outline extends 8px beyond the paper (5px offset plus 3px stroke). On the phone layout, the paper begins 30px from the viewport edge: 24px section clearance plus 6px list padding. The ring therefore retains 22px of edge clearance at 320px. No inspected ancestor rule clips this note or its focus ring. This source arithmetic agrees with the root's reported no-overflow result; this review does not claim an additional live font or zoom test.

The Partners `--note-turn: 1.15deg` assignment and the phone half-rotation override are gone. Both paper pseudo-elements now use `transform: none`; the retained section `translateX(-50%)` only centers the section. This removes the paper tilt without changing the note's logical bounds or its place in the staggered layout.

## Scope and handoff

All revenue presentation rules remain scoped to `#leaks`. The section-heading helper change in `revenue-notes.js` does not alter the Partners card heading or disclosure. The note's generated markup and the shared application behavior remain unchanged, and the focus adjustment is limited to the revenue papers.

No application fix is requested from this review. Preserve the current native summary, decorative semantics, 44px summary minimum, 38px badge, whole-paper focus ring, and existing responsive geometry.
