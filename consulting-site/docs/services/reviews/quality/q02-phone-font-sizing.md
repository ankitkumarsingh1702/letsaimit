# Q02 — Phone typography and large text

**Source review only; no rendered/device verification.**

- Current sizes use rem and do not fix the root font size. At a 16px root, the section heading is 24px desktop / 22px through 560px; intro and category descriptions are 14px. The shared heading already uses balanced wrapping. Preserve these behaviors (`dist/style.css:2,15`; `dist/section-headings.css:2–19,33–41`).
- Concrete inconsistency: category titles and expanded service h3 inherit 1.125rem (18px), weight 500; expanded list items inherit body 1rem (16px), line-height 1.7. The approved roles are 16px/600 titles and 14px body. Phone rules change summary padding, not these sizes (`dist/style.css:2,25–27,37–43,64–65`; `build.mjs:58`).
- Scope semantic tokens to `#services`: title `1rem`, copy/control `.875rem`; explicitly apply them to category titles, h3, descriptions, lists, and disclosure labels. Use approximately 1.55 body line-height. Avoid changing shared global tokens or the Work Experience heading.
- Existing summaries have auto height and a 96px phone minimum; no Services text transform, clipping, or nowrap was found. Keep natural vertical growth.
- Potential enlarged-text risk: summary text is a flex child without `min-width:0`; long unbroken names can retain their minimum width. Source geometry leaves approximately 246px for text at 320px viewport (280px rail minus 18px gap and 16px icon). Add scoped `min-width:0` and `overflow-wrap:anywhere` as a fallback; do not shrink type.

Verify 320/360/390px widths, expanded states, browser default-font enlargement and 200% text zoom before claiming overflow-free rendering.
