> Historical version33 evidence. Current revision: `../hero-type34/`.

# Architectural hero revision

This folder records the latest user-requested change to the headline and complete introduction within the Home hero. Baseline: public Site v32, `a206c8dd6e0fcc932d0f0a6ab5cebfd8747e6caf`. The original portrait, advisor label, CTA markup and all CTA styling are protected. All eight section titles and all other body content remain unchanged.

## Evidence

- `baseline-v32/`: exact native Home, Services and hero/title styles before this revision.
- `reference/architectural-poster.png`: user-supplied blueprint reference, originally `image(20261213-120829).png`.
- `reference/supplied-editorial-guideline.txt`: user-supplied guideline; only relevant palette/type principles are applied to this separate consulting identity.
- `browser-layout.json`: nine actual rendered layout reports downloaded from the authored browser harness.
- `viewport-harness.html`: preserved review harness, excluded from production output.
- `validation.json`: checks, measured cases and explicit limits.
- `review-roster.json` and `reviews/`: exact new agent roster and source/reference audits for this revision.
- `../design-guidelines/hero-blueprint.md`: current design contract.

The browser harness loads the real production HTML/CSS in a same-origin iframe and measures computed styles, element bounds and text-line ranges. Selected widths 320/390/560/561/768/1280px resulted in actual widths 320/390/560/561/767/1280px. The cases include light and dark appearance, enlarged root text and JavaScript-disabled Home. The font loaded in every case and no horizontal overflow was measured. These are rendered geometry/text checks, not screenshots or physical-device tests.

The new local screenshot attempt timed out. No accepted screenshot, pixel-perfect visual sign-off or Safari test is claimed. Forced-colors, print and reduced-motion handling were inspected in source only. Review agents inspected the reference and source; root browser results are kept separate from their findings.

The matching React export contains exact current native output, equivalent live markup and all original assets. Its final release metadata records the actual Site version, full source commit, deployment result and live browser checks. This repository record is prepared before its own commit/publication, so it does not invent its eventual commit hash.
