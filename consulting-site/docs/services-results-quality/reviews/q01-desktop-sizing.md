Observed: `dist/style.css` `body` supplies Plus Jakarta Sans. `dist/section-headings.css` `#main > section.section > .section-heading > h2` uses 1.5rem: 24px at the default 16px root. `dist/services-editorial.css` `#services .category-title`/`#services .service-scope h4` and `dist/results-editorial.css` `#proof .result-company-heading h3`/`#proof .result-metrics dt` use 1rem (16px). Supporting text, summaries and `#services .service-art` use .875rem (14px), including inherited diagram text. Scoped selectors defeat competing shared declarations. `results.js` emits five company rows/eight metrics before disclosures.

Action: No desktop sizing defect found.

Limit: Source-only review; supplied `browser-checks.json` is prior Services evidence, not my browser validation. No rendering performed.
