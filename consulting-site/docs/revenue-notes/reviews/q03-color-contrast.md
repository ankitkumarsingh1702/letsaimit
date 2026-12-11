# Q03 — Revenue note color, texture and scope review

Scope: `#leaks` only. Read the actual `dist/revenue-notes.css`, `revenue-notes.js`, and the M01/M02 material reviews. No implementation or Work Experience files were changed.

## Contrast evidence

Computed relative luminance from the actual sRGB hex values. The texture matrix outputs black, with a maximum alpha of `0.035 × 0.7 = 0.0245`. The worst-grain calculation conservatively composites 2.45% black over every background pixel. Text itself is not filtered or textured.

| Note | Light text / face | Solid ratio | Worst grain ratio | Dark solid / worst ratio |
| --- | --- | ---: | ---: | ---: |
| Quotes | `#FFF8F5` / `#C14B5B` | 4.519 | 4.519 | 12.332 |
| Pricing | `#231E20` / `#E97960` | 5.766 | 5.500 | 12.264 |
| Partners | `#231E20` / `#F7C66A` | 10.360 | 9.841 | 11.447 |
| Invoices | `#231E20` / `#BA789D` | 4.899 | 4.682 | 12.758 |
| Migration | `#231E20` / `#FCE7C3` | 13.581 | 12.883 | 11.804 |
| Merger | `#231E20` / `#F7A584` | 8.349 | 7.941 | 10.287 |

All note body, title and number colors remain at least 4.5:1. Black grain increases contrast for the white quote text and all dark-mode text; the conservative worst case for these is the untextured face. Intro text is 7.365:1 on the light canvas and 10.140:1 on the dark canvas.

## One concrete correction

The light quote note uses the global revenue focus color `#66254F` on `#C14B5B`: **2.278:1**. Its 3px outline is drawn around the summary over the colored note. Use a local light focus override on that note, such as `--revenue-focus: #FFF8F5` (4.519:1), or an equivalent two-tone indicator. The other five light focus colors exceed 3:1; all six dark focus colors exceed 6:1. Preserve focus visibility when applying the correction.

## Texture and scope

- Grain is below live text in `::after`, never over the glyph layer. No `filter` or `text-shadow` is applied to copy.
- Rotation is limited to paper pseudo-elements. Text remains upright.
- Shadows belong to the backing rim and remain local, with no enclosing shadow panel.
- Every style selector is rooted in `#leaks`, including light/dark overrides, media rules, container rules, reduced-motion and forced-color rules. The `:root[data-theme="dark"] #leaks` selectors select the target section; they do not assign new global tokens.
- The shared typography, page palette, Work Experience selectors and asset sources are untouched by this stylesheet.

Status: text/material/scope pass. **Focus indicator correction required for the light quote note.** This review is source and numeric evidence; it does not claim a browser pixel inspection.
