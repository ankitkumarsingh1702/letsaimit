# Palette and small-text review

**Actual checks:** Read BRIEF.md, baseline/services.md, current category color assignments, and the portfolio consistency skill. Inspected the supplied image with `view_image`. Calculated opaque sRGB text/background contrast; no browser rendering was tested.

The reference uses a continuous warm-paper field, centered copy, and tight rectangular pastel highlights behind selected words. Dark text remains dominant. Its mint, lavender, and pink chart colors are secondary; retain the portfolio palette rather than introducing mint or chart decorations.

**Proposal:** Preserve the current category color families through these existing soft background pairs:

| Category | Light highlight | Dark highlight | Ink contrast, light / dark |
| --- | --- | --- | --- |
| Strategy | Honey `#FCE7C3` | Honey `#49382B` | 13.58:1 / 10.62:1 |
| Systems | Orchid `#EFE6F2` | Orchid `#35293D` | 13.51:1 / 13.02:1 |
| Transformation | Blush `#F4DCE2` | Blush `#503548` | 12.66:1 / 10.29:1 |

Use opaque ink `#231E20` / `#FFF8F5` for every paragraph, including highlighted words; paper `#FAF6F0` / `#241F23` gives 15.26:1 / 15.44:1. Highlight one short service phrase per paragraph with minimal horizontal padding, square corners, and cloned decoration at wrapped lines. Keep category labels at the same `0.75rem` size, using weight for distinction. Favor approximately 1.65 line-height and a constrained centered measure.

**Unresolved risk:** These calculations exclude texture compositing and font rasterization. Inspect actual 12px-equivalent copy in both themes, especially wrapped highlights; do not reduce it to 10px. Verify print and forced colors preserve plain readable text when backgrounds disappear.
