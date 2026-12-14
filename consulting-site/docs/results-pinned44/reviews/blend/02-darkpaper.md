# Blend 02 — dark paper

Confirmed actual reads: viewed the reference PNG; read the supplied guideline, `results.js`, `dist/results-editorial.css`, dark tokens/inheritance in `dist/editorial.css`, and built services markup. No rendered screenshot or browser testing.

**Strongest improvement:** dark elevation inherits light-only lighting. `.result-company` uses `rgb(35 30 32 / .07/.10)` shadows against `#241F23`, plus a 50% ivory inset highlight. Adjacent editorial components already use adaptive `--editorial-shadow` and `--editorial-highlight` (dark: 28% deep plum and 13% ivory).

**Inference:** the existing shadow nearly disappears while the top rim remains disproportionately bright, weakening the reference’s lifted-paper effect and adjacent-section blend.

Exact recommended override:

```css
:root[data-theme="dark"] #proof .result-company {
  box-shadow: 0 3px 5px var(--editorial-shadow),
    0 12px 24px var(--editorial-shadow),
    inset 0 1px 0 var(--editorial-highlight);
}
```

The `#2E272D` reading sheets, colored frames, primary/muted inks, and transparent board already inherit the approved dark system. Preserve those, all copy, Dhiraj identity, and fixed type sizes. Browser QA should verify orchid frame/sheet separation and bright logo-well balance after the lighting adjustment.
