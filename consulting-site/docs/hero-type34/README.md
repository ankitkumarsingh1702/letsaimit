# Four-tier hero typography revision

Baseline: public Site v33, commit `a0ed6efc90d12ce77adafdf4c18819aede9e887d`. Current source: `build.mjs` and `dist/hero-editorial.css`. Full contract: `../design-guidelines/hero-type34.md`.

This revision matches the reference’s four-tier rhythm more closely, uses one oversized third-row word, adds constructed linework inside its strokes, and preserves the complete approved introduction. All source outside the selected copy block, including protected actions and other titles, is retained.

## Evidence

- `reference/architectural-poster.png`: actual latest user attachment; SHA256`526579c555cb39bfc3ed05ab68034bb77ee91914d150cadf90bd276a696b0bd1`.
- `baseline-v33/`: exact prior native Home, Services and title/hero styles.
- `browser-layout.json`: nine final rendered browser cases and bundled-font measurements.
- `initial-layout-before-refinement.json`: historical intermediate measurements; includes the enlarged-text split that was subsequently fixed. Do not treat it as the final result.
- `viewport-harness.html`: authored review controls, excluded from production output.
- `scoped-revision-check.json`: exact preservation outside the requested block, compared with v33.
- `preservation-report.json`: native/React DOM equivalence and 49 byte-identical assets/styles.
- `validation.json`: current checks and explicit limitations.
- `review-roster.json`, `reviews/`: actual new reviewers, findings and decisions; prior release agents are excluded.

The harness uses the real production HTML/CSS in a same-origin iframe. Actual widths are320/390/560/561/767/1280px;767 corresponds to the768px selection. It records font loading, computed styles, bounds and text-line ranges. Dark appearance, enlarged root text and JavaScript-disabled content are included. Geometry is not a screenshot or physical-device test.

The current native repository is the publishing source. The React export remains a separate complete equivalent implementation. Its release metadata is finalized only after the supported Sites workflow returns an actual saved version and successful public deployment.

## Published result

Site v34 published successfully from commit `5f1bc516a734ddcc256b7f0baf9d8e3948339d0d`. `public-check.json` records actual live routes, computed headline styles, open Services content and both CTA destinations. `live-desktop.jpg` is the accepted actual public Home screenshot. Root visually inspected it after the source reviewers finished. This supplements, and does not rewrite, their earlier source-only review boundaries.
