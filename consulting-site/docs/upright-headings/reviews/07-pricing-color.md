# Review 07 — Pricing note color and material

**Scope:** `data-tone="pricing"`, source inspection only. Reviewed the revision brief, supplied Hushh guideline §§1–2, `dist/editorial.css`, `dist/revenue-notes.css`, and the pricing markup in `dist/index.html`.

## Concrete issues

None. The pricing note uses the supplied editorial palette and its heading, body, and number retain sufficient contrast in both themes, including the maximum possible local grain darkening. No implementation change is recommended.

## Evidence

| Role | Light | Dark | Result |
| --- | --- | --- | --- |
| Face, `--editorial-poster-coral` | `#ED805C` | `#F7A584` | Exact match to guideline §2.2 and `dist/editorial.css` lines 30 and 76 |
| Text and number, `--note-ink` | `#231E20` | `#231E20` | Canonical dark editorial ink; deliberately remains dark on both bright coral faces |
| Rim, `--editorial-card` | `#FFFAF4` | `#2E272D` | Exact match to guideline §2.1 and `dist/editorial.css` lines 9 and 55 |
| Focus and decorative icon, `--editorial-accent` | `#66254F` | `#F2B6C5` | Exact canonical accent values |

The pricing face and ink are assigned in `dist/revenue-notes.css` line 60. The note heading and description inherit that ink; the number explicitly uses the same pair. The paper face is inset 5px over the canonical card rim. The local SVG texture, inset, notch, rounded corners, and shallow shadows remain present. Both paper pseudo-elements have `transform: none`.

## Contrast calculation

WCAG relative luminance was calculated from the unrounded sRGB channels. The local grain sets RGB to black and multiplies noise alpha by `0.035`, then applies path opacity `0.7` (`dist/revenue-notes.css` line 99). Its theoretical maximum opacity is therefore **0.0245**, so the conservative darkest face is `face × 0.9755`. Actual noise need not attain this upper bound.

| Theme | Flat face / text | Darkest possible grain / text | Guideline threshold |
| --- | ---: | ---: | --- |
| Light | **6.14:1** | **5.85:1** | Passes 4.5:1 AA |
| Dark | **8.35:1** | **7.94:1** | Passes 7:1 AAA |

The darkest face colors round to `#E77D5A` in light mode and `#F1A181` in dark mode. Ratios above use fractional channels rather than these rounded hex values. The number badge has no local grain and uses the flat-face ratios. The decorative accent against the rim is 10.42:1 light and 8.50:1 dark.

The global `.paper::after` texture is at `z-index: -1` in `dist/style.css` line 5, behind the isolated note and its opaque face; it is not an additional layer over this text/face calculation.

No browser inspection or implementation edits were performed.
