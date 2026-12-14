# Phone composition review

**Actual checks:** Read BRIEF.md, baseline/services.md, services.js, content.js and services-editorial.css; applied portfolio-editorial-consistency with the current brief’s overrides. Viewed the supplied reference image. Its large centered quotation, generous paper margins and flat pastel highlights suggest centered text with selective emphasis; the surrounding mini charts are unnecessary here.

**Proposed geometry:** Retain the existing 24px phone gutters. At 320px and 390px viewport widths, this yields calculated content widths of 272px and 342px respectively, assuming the section remains in the existing full-width parent. Inside the 760px section rail, use `width:100%; max-width:40rem; margin-inline:auto` for paragraph content. Give all nine paragraphs `font-size:.75rem; line-height:1.75; text-align:center; margin:0; min-width:0`, producing 12px copy with 21px leading at the default root size. Use 20px paragraph gaps, 32px between categories, and the existing 24px title-to-content gap. Category labels and service names stay at `.75rem`, differentiated by weight.

**Wrapping:** Keep “Product & Pricing Strategy” and other names inline, allowing ordinary spaces to break. Highlight only short phrases using inline spans, `.1em` horizontal padding and `box-decoration-break:clone` with its WebKit equivalent. Preserve normal whitespace and natural paragraph height.

**Unresolved risks:** Doubled container gutters, inherited minimum widths, nowrap highlights, retained 16px heading rules and fixed heights could break phone layouts. These are source-based proposals; no browser or device inspection was performed.
