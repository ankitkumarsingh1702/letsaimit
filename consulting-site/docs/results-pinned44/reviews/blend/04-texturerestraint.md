# Blend 04 — Texture restraint

Viewed supplied PNG; read supplied guideline, `results.js`, built `results-editorial.css`, theme/inheritance in `editorial.css` and `style.css`, plus built Services HTML. Source review only; no rendered QA.

The reference’s grid and dashed route stay subordinate to opaque notes. Current implementation supports that: isolated board, background `z-index:-1`, `pointer-events:none`, `aria-hidden`, nonfocusable SVG, opaque themed sheets. Pins are hidden from assistive technology; forced colors/print remove decoration. No texture animation exists.

**Highest improvement:** hide connector SVG throughout the single-column layout (`max-width:767px`), instead of only ≤560px. At 561–767px, all six cards still stack while `preserveAspectRatio="none"` stretches two decorative paths across the full board; suppressing them avoids unnecessary visual traffic.

Use existing `--editorial-grid` for its exact light/dark values and a gentle radial mask: the current vertical mask fades only the top/bottom. Keep grid spacing at 28px, opaque sheets, and restrained pin shadows; add no texture layers.

Preserve all copy, Dhiraj identity, Plus Jakarta Sans, unchanged Results title (24/22px), 24/16/14px card scale, absolute logos, approved palette, and 48px desktop stagger.
