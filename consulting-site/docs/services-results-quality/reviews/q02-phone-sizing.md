Observed: `dist/style.css` loads Plus Jakarta Sans and sets phone `--heading:1.375rem`; `dist/section-headings.css` applies it to h2. `dist/services-editorial.css` (`.category-title`, `.service-scope h4`) and `dist/results-editorial.css` (`.result-company-heading h3`, `.result-metrics dt`) use 1rem; supporting text uses .875rem. Sources contain three Services rows, five Results rows, and eight metrics outside disclosures. Container rules stack `.service-preview`, `.service-scope`, and `.result-metrics`; summaries reflow at narrow widths. Zero-minimum grid tracks prevent forced column widths. `services.js` diagram labels are HTML; SVGs contain icons only.

Action: No source defect found.

Limit: Source-only review; actual phone rendering, font loading, clipping, and enlarged-text behavior remain unverified.
