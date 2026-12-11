# G17 — Light/dark contrast and palette

**PASS, source and recorded-state audit.** The transparent card bodies inherit the specified paper surfaces: `#FAF6F0` / `#241F23`. Calculated WCAG sRGB contrast for 14px muted copy is **7.36:1 light / 10.14:1 dark**; primary ink is **15.26:1 / 15.44:1**. CTA label pairs range **4.84–12.39:1 light** and **7.13–8.42:1 dark**, exceeding normal-text AA. The light rose label correctly substitutes ink for its insufficient accent/tint pair. The 3px focus colors contrast **10.04:1 / 9.48:1** against paper.

The required dark-media `brightness(.88) saturate(.9)` filter is preserved and does not dim body text or CTAs. Forced-colors rules provide system colors. Recorded browser checks cover dark layouts at 320, 390 and 1440px with loaded logos and contained 14/16px text. Ratios use base CSS colors; this audit does not measure texture pixels or visually observe focus rings.
