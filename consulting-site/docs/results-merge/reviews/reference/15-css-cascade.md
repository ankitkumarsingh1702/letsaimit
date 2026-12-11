# 15 — CSS cascade consistency

**Observed:** Shared h3 is 18px; .case-metrics dt inherits 24/22px. .outcome header h3 forbids wrapping. Personio’s h2 receives section-only styling. Connections shows light linked sheets.

**Proposed:** Load Results CSS last, scoped to #proof. Preserve shared h2; set company h3/metric values to 1rem/600 and remaining copy/summary to .875rem. Restore white-space:normal and min-width:0. Keep the section transparent, inherited Plus Jakarta Sans and exact editorial tokens. Preserve data-theme dark mapping; suppress decorative halos in forced-colors and retain system focus colors. Keep six visible result IDs, personio article and personio-title h3.

**Sources:** Directly viewed connections-reference.png; implementation-plan.md; supplied-hushh-guideline.txt §§2/3/6; actual build.mjs/content.js; dist/style.css typography/outcome rules; dist/editorial.css tokens/forced-colors; dist/section-headings.css.

