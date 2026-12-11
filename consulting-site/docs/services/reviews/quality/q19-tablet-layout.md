# q19 — tablet layout (source-only)

Reviewed current `services.js`, `dist/services-editorial.css`, `dist/style.css`, `section-headings.js`, loaded heading/palette CSS, and `dist/index.html`. No browser observations.

Assuming the default 16px root, the 47rem container cutoff is 752px. With the actual `.paper` widths, 768px viewport produces a 656px Services container and 800px produces 688px: one centered 380px content column with 300px artwork. Above 800px, the paper gutter changes, so three columns begin only above 896px viewport. At 897px, each column is approximately 229.7px; at 1024px, 272px. No intermediate two-column state exists.

**Concrete review concerns:**

- Near the three-column transition, migration-sheet content is approximately 179.7px wide after artwork and sheet padding. Its two label tracks are approximately 75.8px each. `Subscriptions` has no break opportunity or artwork-specific wrapping rule; source geometry flags possible connector/neighbor intrusion. This needs rendered font measurement, not an assumed overflow finding.
- Equal artwork `min-height:264px` does not enforce equal height. Systems’ normal-flow rail (42px), link (28px), sheet (approximately 154px), and vertical padding (54px) total approximately 278px. Other compositions fit the 264px minimum. Category/control baselines may therefore differ by approximately 14px; no shared grid row aligns them.
- Expanded tablet scopes remain within the active column (approximately 230–272px in three-column mode), producing narrow reading measures; single-column tablets retain 380px. Native named details allow one open category.

Type roles remain 14/16px, h2 inherits 24px desktop/22px phone and 500 weight. HTML preserves 9 scope titles and 27 bullets. Distinct warm compositions have no enclosing article panel.
