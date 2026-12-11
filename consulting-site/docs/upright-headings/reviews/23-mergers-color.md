# Review 23 — Note 06: Merger palette, texture and contrast

**PASS — no blocker in this scope.** Read-only source review; no application edits or browser use. Dark-mode AAA qualification is noted below.

## Palette and material evidence

- **Exact poster plum:** `dist/revenue-notes.css:64` maps `[data-tone="mergers"]` to `var(--editorial-poster-plum)` and fixes the foreground at **#FFFAF8**. `dist/editorial.css:28` and `:74` resolve that fill to **#66254F light / #8F376B dark**, exactly matching the supplied guide §2.2. No later merger-specific override exists. This replaces baseline v22's light #F7A584 and dark #503548 with the required poster colors.
- **Ink reaches the text and badge:** The note sets `color: var(--note-ink)` (`revenue-notes.css:70`); summary, heading and description inherit it (`:107`, `:121`, `:159`). The 06 badge explicitly takes the same fill and ink (`:135`, `:136`). The decorative icon uses the editorial accent (`:152`), preserving the guide's plum/blush accent family.
- **Editorial rim:** `--revenue-rim` now aliases `--editorial-card` (`:6`), resolving to **#FFFAF4 light / #2E272D dark** (`editorial.css:9`, `:55`; guide §2.1). Its geometry is preserved: 1px mixed-color outer border, 11px radius, 5px inset face, 7px inner radius, notched clip, and .25rem badge rim. The dark border remains `rgb(234 201 215 / .26)`.
- **Shallow relief preserved:** Compared with baseline v22, the light shadow remains `0 2px 3px rgb(78 37 57 / .08), 1px 6px 10px rgb(78 37 57 / .11)`; dark remains `0 1px 1px rgb(234 201 215 / .08), 1px 5px 9px rgb(23 13 21 / .16)`; badge remains `0 1px 3px rgb(78 37 57 / .1)` (`:92`, `:189`, `:141`). The intended upright `transform: none` retains this material treatment.

## Texture-adjusted contrast

| Theme | Foreground / face | Flat contrast | Maximum black-grain contrast | Conservative minimum |
| --- | --- | ---: | ---: | ---: |
| Light | #FFFAF8 / #66254F | 10.4411:1 | 10.6913:1 | **10.4411:1** |
| Dark | #FFFAF8 / #8F376B | 6.9299:1 | 7.1692:1 | **6.9299:1** |

Calculated using sRGB relative luminance. The SVG grain URI is byte-identical to baseline (`revenue-notes.css:99`): black fractal noise, frequency .82, two octaves, seed 8, alpha coefficient .035, path opacity .7. Its maximum effective black alpha is `.035 × .7 = .0245`. It darkens the face and increases contrast with the warm white text; therefore the untextured fill is the conservative minimum. The separate page grain is behind the opaque note face (`style.css:5`) and does not compound this overlay. The badge has no grain and uses the flat ratios.

Both themes exceed the guide §1 minimum **4.5:1**. Light exceeds **7:1**. Dark's **6.9299:1** flat/badge ratio is below 7:1, so dark AAA must not be claimed or rounded up; this is an advisory against the target, not a minimum-contrast blocker. Exact requested brand colors are preserved.

## Verification boundary

Source-derived review of current/baseline CSS and the supplied guide, supplemented by stylesheet order, merger markup, and global-grain inspection. No live rendering claim. `editorial.css` is byte-identical to baseline v22. Reviewed `revenue-notes.css` SHA-256: `d8262bd56db7666360ae3e11c8372b4ee9c883286512cdd7e94379514641c2d9`.
