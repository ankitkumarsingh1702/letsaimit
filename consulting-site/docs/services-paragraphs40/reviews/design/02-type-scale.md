# Type scale and paragraph measure

**Checks performed.** Read `BRIEF.md`, baseline `services.md`, `services.js`, and the Services stylesheet. Opened the supplied reference image with `view_image`. Its recognizable typographic features are a centered, limited-width text composition, dark text on warm paper, and a few flat pastel highlights. Its oversized serif quotation is not appropriate for this existing page scale.

**Recommendation.** Keep the main title at the established 24px desktop / 22px phone. Set all nine paragraphs to `font-size: .75rem`, `font-weight: 400`, `line-height: 1.75` (21px at the default root size), and `letter-spacing: 0`. Use bundled Plus Jakarta Sans and opaque primary ink. Center paragraphs within the existing 760px rail with `inline-size: min(100%, 62ch, 30rem)` and `margin-inline: auto`; retain inherited phone gutters. This creates a readable measure while preserving the reference’s centered composition. Allow natural wrapping without manual line breaks.

Keep category headings semantic, but give them the same `.75rem` size and `1.75` line height, with weight 600 and normal capitalization. Use only 8px beneath each category label. Remove the old underline treatment; selective short phrase highlights can supply color without enlarging labels. Paragraphs should have 16px separation, with 28px between categories.

**Unresolved risk.** No browser rendering was performed. Check real paragraph wrapping at 320px and 200% text enlargement; do not reduce the type to 10px to repair wrapping.
