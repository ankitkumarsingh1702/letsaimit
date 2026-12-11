# Review 03 / 24 — QUOTES color and material

## Verdict

**Approve the proposed token palette with the ink and focus conditions below.** The guide’s deep coral makes the QUOTES note distinct in light mode and becomes its specified peach coral in dark mode. Keep the existing cream rim, small black grain, clipped lower corner, numbered disk, and shadows; use the supplied editorial tokens for their colors. Removing the paper’s rotation must not change the note’s grid slot or stagger.

This is a source and numerical color review. No app source was edited and no browser was used.

## Source evidence

- Revision scope: `/workspace/scratch/6d3c6cdd8a31/upright-heading-revision/brief.md`.
- Supplied guide: `/workspace/scratch/6d3c6cdd8a31/upload/husshdesignguideline(1).txt`, §1 contrast discipline; §2.1 surface, ink, accent, and button tokens; §2.2 Poster Deep Coral; §2.4 focus requirement.
- Implementation: `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/dist/editorial.css`, token declarations and `.paper::after`.
- Note material: `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/dist/revenue-notes.css`, `--note-fill`, `--note-ink`, `--revenue-rim`, `.revenue-note::before`, `.revenue-note::after`, `.revenue-index`, and focus selectors.
- Markup: `dist/index.html`, `[data-tone="quotes"]` and `#revenue-paper-notch`. The note is an open details disclosure, and its icon and number are decorative.

## Recommended mapping

| Role | Existing editorial token | Light | Dark |
| --- | --- | --- | --- |
| Colored note face and numbered disk | `--editorial-poster-deep-coral` | `#C14B5B` | `#F7A584` |
| Note heading, body, and number ink | `--editorial-primary-ink` | `#FFFAF8` | `#231E20` |
| Outer paper rim and number-disk border | `--editorial-card` | `#FFFAF4` | `#2E272D` |
| Decorative notch icon | `--editorial-accent` | `#66254F` | `#F2B6C5` |
| Focus ring outside the whole paper | `--editorial-accent` | `#66254F` | `#F2B6C5` |

The primary-ink token already switches to exactly the two required foreground colors. A generic `--editorial-ink` reference would switch in the opposite direction and would be wrong for this face. Keep titles at 16px / 600 and body at 14px / 400 as the brief requires; both need the normal-text contrast target.

## Contrast results

Ratios below were calculated from the exact supplied sRGB values using relative luminance and `(lighter + 0.05) / (darker + 0.05)`. They are calculations, not ratios copied from the guide’s summary table.

| Pair | Contrast | Assessment |
| --- | ---: | --- |
| Recommended light ink `#FFFAF8` on `#C14B5B` | 4.583:1 | Passes the guide’s 4.5:1 text target |
| Current light ink `#FFF8F5` on `#C14B5B` | 4.519:1 | Passes, with a narrow margin |
| Pure white `#FFFFFF` on `#C14B5B` | 4.746:1 | Passes, but the existing warm primary ink is appropriate |
| Required dark ink `#231E20` on `#F7A584` | 8.349:1 | Exceeds 7:1 |
| Incorrect retained white `#FFF8F5` on `#F7A584` | 1.874:1 | Fails; the dark ink switch is essential |
| Light notch icon `#66254F` on cream rim `#FFFAF4` | 10.416:1 | Strong visibility |
| Dark notch icon `#F2B6C5` on dark rim `#2E272D` | 8.498:1 | Strong visibility |
| Light accent directly on the coral face | 2.278:1 | Insufficient for a 3:1 focus boundary |
| Dark accent directly on the coral face | 1.150:1 | Insufficient for a 3:1 focus boundary |
| Light accent on the page `#FAF6F0` | 10.041:1 | Strong outside focus ring |
| Dark accent on the page `#241F23` | 9.475:1 | Strong outside focus ring |

Do not reduce the text opacity, mute the paragraph separately, or introduce a lighter wash over the light coral face. The light pair has limited margin even with the recommended warm white.

## Grain and material findings

The note grain forces its RGB channels to black. Its SVG alpha multiplier is `.035` and the path opacity is `.7`, so its maximum effective black alpha is bounded by `.0245` (2.45%). The actual fractal-noise pixels need not reach that bound.

- In light mode, this grain darkens the coral face and increases white-text contrast. The minimum remains the untextured 4.583:1; the maximum-black bound is 4.777:1.
- In dark mode, it darkens the peach face and reduces dark-text contrast slightly. The conservative maximum-black bound is **7.941:1**, still above 7:1.
- The numbered disk has no local grain and therefore retains its base contrast.
- The page grain belongs to `.paper::after` at `z-index: -1`, while each note establishes an isolated stacking context with an opaque rim and face. It does not add a second texture over the note’s text or face.
- Even at conservative extremes of the separate page grain, the outside focus ring remains strong: at least **9.462:1** in light mode and **8.904:1** in dark mode, before accounting for the actual less-extreme noise pattern.

The rim/page contrast is intentionally subtle (approximately 1.04:1 light and 1.12:1 dark), but the face/rim contrast and existing edge shadow communicate the paper shape. Preserve the 5px inset, corner radii, clipping path, and shadow geometry. These are material details that do not require altering the grid or padding.

## Implementation conditions to check

1. Bind the QUOTES fill to `var(--editorial-poster-deep-coral)` and its ink to `var(--editorial-primary-ink)` in a way that is not defeated by the existing dark-mode slot override (`#452935` / `#FFF8F5`). Remove or replace that override for this note.
2. Bind the rim to `var(--editorial-card)` in both themes. The current hard-coded `#FFF9F3` / `#44343F` should not override the requested canonical rim.
3. Remove the QUOTES-only white `--revenue-focus` override. Use the guide’s **3px solid `var(--editorial-accent)`** outside the whole paper, with an offset that separates it from the coral face. Keyboard focus on the summary should trigger that paper outline; suppress the old inner summary outline only once the replacement exists.
4. Keep the focus ring outside clipping and behind no grain. If styling through `:has(> .revenue-summary:focus-visible)`, retain the forced-colors override with `Highlight` so the custom selector does not reintroduce branded colors in that mode.
5. Keep the icon within its existing exposed rim/notch area, where accent contrast is high. The same accent on the face is weak, particularly in dark mode.
6. Set paper rotation to zero in both the base and narrow-container rule. Leave note positions, even-slot offsets, dimensions, minimum heights, type sizes, and copy untouched.

**Result:** the proposed palette is suitable for QUOTES with warm white in light mode, dark ink in dark mode, canonical card-colored rim, and the focus ring outside the paper.
