# Review 11 — Partners color and material

**PASS — no blocking issue in this scope.** Read-only source review of note 03, “Partners order by email”; no site or browser changes.

## Evidence

- **Exact honey and foreground:** Current `dist/revenue-notes.css` line 61 binds `--note-fill` to `var(--editorial-honey)` and fixes `--note-ink` to `#231e20`. Current `dist/editorial.css` lines 19 and 65 define honey as `#f7c66a` in light and dark themes, matching supplied guideline §2.1 (lines 35 and 42) and §2.2 (line 63). A fixed dark foreground is appropriate because this honey token stays bright in both themes; inheriting dark-theme editorial ink would make the text pale.
- **Complete text inheritance:** Note color uses `--note-ink` (line 70); summary, heading and description inherit it (107, 121, 159). The number badge explicitly uses the same fill/ink pair (135–136). No remaining Partners dark override replaces the approved pair. Compared with baseline v22, the light honey is unchanged, while the former dark `#40351f` fill is replaced by the guideline’s invariant honey.
- **Paper material retained:** The grain SVG declaration is byte-identical to baseline (current line 99): fractal noise, frequency `.82`, two octaves, seed `8`, black alpha coefficient `.035`, path opacity `.7`. The 5px inset, 7px radius and notch clip remain (95–98). Outer border/radius and light/dark/badge shadow declarations are unchanged (89–92, 141, 187–189). The rim now correctly follows `--editorial-card`: `#FFFAF4` light and `#2E272D` dark, replacing the baseline’s bespoke rim colors without removing the rim.
- **Contrast including grain:** Calculated with sRGB relative luminance: `#231E20` on `#F7C66A` is **10.3601:1** in both themes. Conservatively treating every grain pixel as maximum black alpha gives `.035 × .7 = .0245`; the darkest possible fill becomes RGB `(240.9485, 193.149, 103.403)`, yielding **9.8409:1**. Both exceed the guideline’s 4.5:1 minimum and 7:1 editorial AAA target (line 16). The numeric badge uses untextured honey. The page’s separate grain has negative stacking order behind the opaque note surfaces.

## Verification boundary

This pass covers Partners palette linkage, paper surface, rim/shadow preservation, and source-derived text contrast. It does not claim a live browser screenshot or geometry verification. `editorial.css` is byte-identical to baseline v22. Reviewed current `revenue-notes.css` SHA-256: `d8262bd56db7666360ae3e11c8372b4ee9c883286512cdd7e94379514641c2d9`.
