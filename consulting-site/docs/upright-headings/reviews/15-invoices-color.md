# Review 15 — Invoices color and material

**PASS — no blocking issue in this scope.** Read-only source review of note 04, Invoices; no application or browser changes.

## Evidence

- **Exact poster violet and ink:** `dist/revenue-notes.css` line 62 uses `var(--editorial-poster-violet)` with `#FFFAF8` ink; its dark override at line 186 sets ink to `#231E20`. `dist/editorial.css` lines 31 and 77 define the exact guide §2.2 violet pair: **light `#80629F`, dark `#BAA0D3`**. The summary, heading and description inherit the note ink (70, 107, 121, 159); the number badge explicitly receives the same fill/ink (135–136). No bespoke Invoices fill remains. This replaces baseline v22’s light `#BA789D` and dark `#35294A`.
- **Material and rim:** Grain is byte-identical to baseline: black fractal noise, frequency `.82`, two octaves, seed `8`, alpha coefficient `.035`, path opacity `.7` (99). The 5px inset, 7px radius and notch clip remain (95–98). The rim follows the exact editorial card surface: **`#FFFAF4` light / `#2E272D` dark** (6, 89–91; guide §2.1). The 1px mixed light border, 11px outer radius, dark translucent border, and all light/dark/badge shadow declarations are retained from baseline (89–92, 141, 187–189). Their soft separation is decorative; the violet fill itself remains distinct against the page, at 4.68:1 light and 6.99:1 dark before grain.
- **Focus fits the page tokens:** `--revenue-focus` aliases the editorial accent (8); the enclosing note receives a **3px outline with 5px offset** on `:focus-within` (169–173), matching the guide’s accent/width requirement. Focus is `#66254F` on `#FAF6F0` in light (**10.04:1**) and `#F2B6C5` on `#241F23` in dark (**9.48:1**). It is evaluated against the surrounding page, where the offset places it. Forced colors switches the outline to `Highlight` (222).

## Grain contrast calculation

Relative luminance calculation uses sRGB and the conservative maximum black overlay alpha `.035 × .7 = .0245`.

| Theme | Ink / base fill | Base contrast | Maximum-grain contrast | Worst case |
| --- | --- | ---: | ---: | ---: |
| Light | `#FFFAF8` / `#80629F` | 4.8689:1 | 5.0672:1 | **4.8689:1** |
| Dark | `#231E20` / `#BAA0D3` | 7.0865:1 | 6.7493:1 | **6.7493:1** |

Both exceed the guide §1 minimum of **4.5:1**. Black grain improves light-theme contrast but reduces dark-theme contrast; the textured dark pair is therefore **not guaranteed to reach the 7:1 AAA target**. This is an advisory, not a minimum-contrast blocker. The untextured number badge uses the base ratio. The separate page grain is behind the opaque note surfaces (`dist/style.css`, `.paper:after`), so it does not add another overlay to note text backgrounds.

## Verification boundary

Source-derived palette, material preservation, and contrast review only; no live rendered-state claim. `editorial.css` is byte-identical to baseline v22. Reviewed `revenue-notes.css` SHA-256: `d8262bd56db7666360ae3e11c8372b4ee9c883286512cdd7e94379514641c2d9`.
