# q11 — Services heading centering

**Evidence:** current native source and built CSS/HTML; React heading mirror inspected. No browser measurements or screenshots. **Result: no source-proven centering or hierarchy defect.**

- `services.js:80–87` and `dist/index.html:141` emit one header containing one h2, “Pricing, quotes & billing,” without a redundant intro paragraph. `section-headings.js:7` applies the shared highlight only to “billing.”
- `dist/style.css:7` caps the h2 at 560px and centers it with automatic inline margins. `dist/section-headings.css:3–12` centers and balances the text. The Services container uses symmetric margins, an 880px width capped at its parent minus 80px, then 24px phone margins (20px at ≤360px). Nothing offsets the heading horizontally.
- Shared type remains inherited Plus Jakarta Sans, 24px desktop / 22px at ≤560px, weight 500, line-height 1.35 (`dist/style.css:1–4,15`). Services does not override those h2 tokens. Item h3/h4 titles use 16px/600; supporting and control copy use 14px.
- The highlight frame and corner handles extend 4px beyond the inline-block; matching 4px inline margins reserve horizontal room (`dist/section-headings.css:13–31`). No header clipping rule is present. The 38px desktop / 28px phone header margin also accommodates the lower frame.

**Remaining geometric uncertainty:** the unbreakable “billing” highlight may move between lines on narrow screens; actual line breaks and optical spacing require rendered font measurements. Balanced wrapping is declared, but source alone cannot establish the resulting break. Preserve the shared h2 rules; no heading change is justified by this review.
