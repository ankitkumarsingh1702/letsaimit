# 13 — Phone placement

## Reference observations

Viewed `mia-portfolio-reference.png` and `document-reference.png`. The portfolio's phone column preserves the desktop reading sequence while stacking primary content; its compact navigation and repeated alignment establish one continuous page. The document reference groups explanatory content inside a legible central surface. Its pale green and white surfaces are reference colors, not replacements for this site's approved warm paper and plum palette.

## Source findings

`services.md` specifies 22px phone section headings, 16px category/capability headings and 14px copy. Current `services-editorial.css` already stacks all three capabilities before decorative artwork at a Services-container width of 44rem or less. Artwork stays at most 300px wide; flexible tracks and `min-width: 0` protect text width. Diagram internals also recompose at narrow container sizes rather than reducing text.

## Page-split recommendations

- Keep **Home** and **Services** visible as page links with a clear current-page state; preserve a meaningful Contact destination across routes.
- Apply the same 22/16/14px roles on both pages, including any semantic Services h1. Let text wrap naturally.
- Preserve the existing phone order: explanation, every capability and its bullets, then supporting artwork. Results and engagement details should likewise read continuously without an expansion gate.
- Do not introduce a horizontal card rail or fixed-width page intro. Retain the compact gutters and verify navigation, diagrams and long labels at narrow and enlarged-text widths.

## Review boundary

Reference-image and source review only; no browser or physical-device test performed.
