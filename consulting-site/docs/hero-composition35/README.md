# Full hero composition revision

Baseline: public Site v34, source `5f1bc516a734ddcc256b7f0baf9d8e3948339d0d`. The current scope is the entire Home hero, including the portrait, headline, introduction, action pair and supplied photographic base. All other page content remains protected.

Current design contract: `../design-guidelines/hero-composition35.md`.

## Evidence

- `reference/`: both actual user images, retained for provenance.
- `baseline-v34/`: exact prior native source, HTML, stylesheet and React preservation metadata.
- `browser-layout.json`: final12 viewport cases; geometry and paint-only source hashes are distinguished.
- `initial-layout-before-refinement.json`, `enlarged-before-rail-fix.json`, `layout-before-desktop-spacing.json`: historical intermediate findings; do not treat these as final passes.
- `desktop-refinement.json`: actual remeasurement after26px desktop spacing refinement.
- `reference-audit.md`, `type-audit.md`, `texture-audit.md`:40 actual completed reviewers, coordinated by3 orchestrators; each viewed both supplied references.
- `reviews/` and corresponding roster JSON files: individual evidence and canonical reviewer names.
- `texture-contrast-model.json`: conservative compositing model after the final grid-opacity refinement.
- `preservation-report.json`, `scoped-revision-check.json`, `native-snapshot-check.json`: exact native/React and v34 scope comparisons.
- `validation.json`: performed checks, closed findings and explicit limits.
- `viewport-harness.html`: authored browser controls retained as review source, excluded from production.

Local screenshot capture timed out. Source/geometry reviewers do not claim optical approval. The final8 reviewers under a fourth orchestrator review actual public screenshots after supported publication. Their final records and release metadata are included in the complete React export. Public visual evidence must be read separately from these pre-publication records.

The provided image remains byte-identical to the attachment. The crop and fades are CSS presentation, with no generated replacement image. Native publishing remains the static build.mjs project; its authored dist files are preserved.

## Completed public release and review

The whole hero is published as **public Site v35**, commit `e6ad91d6f5174e3b8840c37d4110069020423617`. The original public audience is preserved. See `release.json` for the successful deployment record.

`public-live-verification.json` records actual Home light/dark observations, a successful click through to Services with nine names/27 visible bullets/zero disclosures, and the Let’s talk anchor reaching Get in touch. The original light theme was restored. `public-screenshots.json` records dimensions and hashes for both included live captures.

The final eight reviewers and fourth orchestrator completed their screenshot passes. **Total for this request: 48 reviewers plus four orchestrators =52 new agents**, excluding ROOT and prior v34 work. See `final-audit.md`, `final-roster.json` and the combined `review-roster.json`. Source-phase records above retain their original evidence limits; the final audit supplies the later optical observations.

No blocking visual defect was found in the actual desktop captures. Responsive evidence remains the twelve authored-iframe Chrome cases, not phone screenshots or physical-device/Safari coverage. The final source export preserves all55 native production files exactly and50 shared assets/styles; no production code changed after publication.
