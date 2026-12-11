# Hero CTA pair — quality review

Date: 2026-12-10

Lead: `/root/cta_pair_quality_lead`

## Final implementation outcome

All **15 actual quality specialists** have completed: 12 initial focused reviews and three final implementation reviews. Every child viewed the supplied reference first. The bounded CTA implementation is ready for publication; the final reviewers found no source, accessibility-implementation, scope, or export-integrity blocker.

The internal QA page has been removed from production output, and the React README now describes the CTA revision accurately. Root also updated the current export verification scope and moved prior collage visual evidence under `previousCollageVisualReview`. Actual publication version/commit, public screenshot review, and final archive inspection remain explicit root release gates because publication occurs after this review. These pending release steps are not implementation failures.

## Initial review outcome

All 12 initial specialist reviews are complete. Each specialist viewed the supplied reference before inspecting source. No blocking defect remains in the reviewed CTA implementation after the mobile enlarged-text padding correction. Two release preparation items were reported to root: exclude the internal review page from production output, and finalize the React export README and publication metadata.

This phase consists of read-only source review. Root supplied and saved the browser and build evidence summarized below. The specialists did not claim their own browser execution. Screenshot-based comparison of the rendered site remains pending in the saved root evidence; this report does not claim that comparison.

## Scope and reference

- Reference: `/workspace/scratch/6d3c6cdd8a31/upload/image(20261210-172753).png`
- Site checkout: `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout`
- React export: `/workspace/scratch/6d3c6cdd8a31/cta-react-export/dhiraj-portfolio-react`
- Requested behavior: exactly two hero CTAs, in one horizontal row on phone and desktop, replacing the former primary link, secondary text link, and location line.
- Visual interpretation: a raised label inside a pill track, with a separate arrow bay. “Sharp” means precise typography, edges, spacing, and material definition while retaining the supplied capsule silhouette.
- Preservation boundary: hero action markup and its CSS only. Other hero content, navigation, sections, footer, JavaScript, images, and fonts remain unchanged.

## Actual specialist tasks and outcomes

| Actual task name | Focus | Recorded outcome |
|---|---|---|
| `/root/cta_pair_quality_lead/q01_semantics` | Native link semantics and accessible names | Pass. Exactly two native anchors, expected visible names, no nested controls or extra tab stops. Arrow wrappers are hidden from assistive technology and SVGs are nonfocusable. |
| `/root/cta_pair_quality_lead/q02_keyboard` | Tab order, focus, and native activation | Source pass. Natural order is Let’s talk then Services. A 2px theme-aware focus outline with 4px offset is not clipped by ancestors. No script intercepts the hero links. Root later confirmed keyboard navigation. |
| `/root/cta_pair_quality_lead/q03_touch` | Hit areas, separation, hover, and press | Pass. The entire anchor, including arrow bay and padding, is clickable. Nested sizing resolves to 54px desktop and 48px phone minimum heights. Gaps are 12px and 8px. Hover lift is restricted to fine pointers. |
| `/root/cta_pair_quality_lead/q04_wrapping` | Normal-size row and label wrapping | Source pass. Explicit two-column grid retains one row with equal dimensions. Width calculations at 320, 360, 375, 390, 560, 561, 768, and 1440 CSS pixels found adequate normal-text space. Root subsequently confirmed the rendered row at eight widths. |
| `/root/cta_pair_quality_lead/q05_gridcontainment` | Grid/flex containment and cascade | Pass. `minmax(0,1fr)`, `min-width:0`, border-box sizing, and capped wrapper width prevent CTA-driven horizontal overflow. Inherited wrapping on the outer flex parent cannot split anchors because its only child is the grid. Decorative arrow reduction at constrained widths is intentional. |
| `/root/cta_pair_quality_lead/q06_largefont` | 200% text and intrinsic width | Current-source conditional pass resolved by root browser evidence. The corrected inline-padding clamp gives Services approximately 116.5px of content space against approximately 115px font advance in the narrow scrollbar case. Let’s talk can wrap internally while both anchors remain in one row. Root verified both labels fit at 320 and 390 after correction. |
| `/root/cta_pair_quality_lead/q07_darkpalette` | Dark text, arrows, focus, and material | Source pass. Approximate contrast is 7.48–7.80:1 for primary text, 10.77–12.29:1 for secondary text, 5.40–6.09:1 for arrows, and 8.17:1 for focus against the page. Secondary raised material should still be judged in a screenshot. |
| `/root/cta_pair_quality_lead/q08_forcedcolors` | System palette and fallback styling | Source pass. System colors override primary and dark label colors; outer and inner borders remain; focus uses Highlight. Gradients, texture, and shadows are removed. No forced-color-adjust opt-out. Optional authored hover/active resets could make the cascade more explicit but are not a blocker. |
| `/root/cta_pair_quality_lead/q09_reducedmotion` | Motion and interaction cascade | Source pass. Later CTA rules suppress inherited outer-button hover lift. Reduced-motion rules remove transitions and inner-label translation; global reduced motion also makes fragment scrolling immediate. No CTA script adds motion. |
| `/root/cta_pair_quality_lead/q10_destinationpreservation` | Original destinations and location context | Pass. Let’s talk preserves #contact and Services preserves #services, each targeting a unique existing section. Native navigation remains intact. Bengaluru remains in unchanged About and footer content. |
| `/root/cta_pair_quality_lead/q11_scopeparity` | Bounded implementation diff | Pass for tracked implementation. Only build.mjs, dist/index.html, and the hero CTA block in dist/style.css changed. Flagged untracked dist/cta-pair-review-internal.html for exclusion from delivery. |
| `/root/cta_pair_quality_lead/q12_reactsync` | React, reference, and stylesheet parity | Source/reference pass. Hero JSX matches both static CTAs and SVG semantics; stylesheet and reference snapshots are identical. Flagged outdated README scope/version/commit descriptions and pending-publication manifest metadata for finalization. |

Twelve actual child tasks completed. No additional child tasks were launched in this initial phase. All source remained read-only for this lead and its specialists.

## Implemented behavior reviewed

The hero now contains `Let’s talk` linking to `#contact`, followed by `Services` linking to `#services`. Both anchors enclose a raised label and decorative arrow. The location note is removed from the action group. The wrapper uses `grid-template-columns: repeat(2, minmax(0, 1fr))` at all breakpoints, retaining two equal columns rather than switching to a mobile stack.

The whole anchor is the touch target. Desktop dimensions derive from a 44px inner label, 4px outer padding on each side, and two border pixels for a 54px minimum height. Phone dimensions derive from 40px, 3px padding on each side, and two border pixels for a 48px minimum. The icon does not create a separate control.

The arrow bay can reduce to zero as text grows. Phone label inline padding is `clamp(0px, calc(50% - 3em), 4px)`, maintaining ordinary 4px padding while releasing width for enlarged labels. The label and anchor heights are minimums, permitting internal text wrapping while retaining equal grid-row heights.

## Resolved enlarged-text finding

Root's browser reserves approximately 19px for the vertical scrollbar, so a requested 320px window has a 301px client width. The normal CTA width measured approximately 126.62px. At 200% root text, the original 4px inline label padding left too little painted text space for Services. Root changed mobile padding to the clamp above.

The large-font specialist verified the new width budget against the bundled font's weight-500 metrics. Root then verified both labels fit at 320px and 390px. At 320px, Let’s talk occupies two internal lines, Services stays on one line, and both complete CTA tracks remain in the same row. The decorative arrow bay collapses as intended.

The narrow enlarged-text case retains roughly 1.5px of source-calculated spare width for Services. Beyond the checked text scale or below the checked layout widths, the unbreakable Services label and `overflow:hidden` could become limiting. This is a bounded residual consideration, not a failure of the verified 200% case.

## Root-provided rendered and build evidence

I read the saved evidence at `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/docs/cta-pair-verification.json` and `/workspace/scratch/6d3c6cdd8a31/cta-pair-scope-check.json`.

- Normal light-theme rendered widths: 320, 360, 390, 430, 560, 561, 768, and 1440px. Each records 14px, weight-500 text, a single line for both labels, same-row positioning, containment inside the hero, and no document horizontal overflow.
- Dark-theme rendered widths: 390 and 1440px. Same row, single-line labels, fitting text, and no document horizontal overflow.
- 200% text: 320 and 390px. Both CTA labels fit after the padding change, the row stays horizontal, and the decorative arrow bay collapses. The unchanged hero title has preexisting overflow at this text scale; the CTA pair itself remains contained.
- Interactions: native Tab order is Let’s talk then Services; keyboard activation reaches #contact; pointer activation reaches #services. Both destination IDs exist, no new tab stops appear beyond the anchors, and the decorative arrows are hidden from the accessibility tree.
- Scope comparison against baseline `8a5af1eec129b27592486fa07638decacd0d83a9`: markup and styles outside hero actions unchanged; JavaScript unchanged; no image or font files changed.
- React verification: build passed; body markup equivalent; stylesheet and 25 assets byte-identical; six existing automated tests passed with zero failures.
- Visual limitation: local screenshot capture timed out; published screenshot comparison was still pending in the evidence read for this report. No screenshot-based approval is claimed here.

## Export and release preparation findings

The React specialist directly confirmed that site `dist/style.css`, React `public/style.css`, and `reference/current-published/style.css` were byte-identical at review time: 45,059 bytes, SHA-256 `8b1901a7b2d41936896f8e9b178d2aa300c6e20485908ee08efcf61e5960ea10`. Site and reference `build.mjs` matched, site and reference `index.html` matched, and the preservation manifest carried the correct stylesheet hash.

Two actionable preparation notes were sent to root and addressed before the final implementation review:

1. The untracked `dist/cta-pair-review-internal.html` has been moved out of production output. Final reviewer q15 independently confirmed that native `dist/` contains only `index.html` as an HTML page, and that React production/reference folders contain no QA or review page.
2. The React README's scope now describes the hero CTA pair. Actual saved-site version/commit and manifest publication metadata remain an expected postpublication gate. Root also corrected `docs/verification.json` to describe the current CTA revision and retained prior collage visual evidence under `previousCollageVisualReview`.

Optional nonblocking observations: simultaneous forced colors and reduced motion leave little pressed-state feedback; the source forced-color hover/active cascade could use explicit system-color resets; the dark secondary capsule relies on border, highlight, and shadow rather than strong surface contrast to convey elevation. These do not require expanding the requested scope.

## Final implementation review phase

All three final implementation specialists have completed. No more than two children were active concurrently.

| Actual task name | Focus | Recorded outcome |
|---|---|---|
| `/root/cta_pair_quality_lead/q13_accessibilityimplementation` | Final accessibility implementation | Pass. Reconfirmed exactly two native links, proper decorative SVG semantics, whole-pill hit areas, focus treatment, explicit two-column row, adaptive enlarged-text padding, reduced motion, and forced colors. Root-provided browser evidence supports the layout/navigation checks; preference-mode behavior was source-reviewed. No concrete release blocker. |
| `/root/cta_pair_quality_lead/q14_exportintegrity` | Final export/source/reference integrity | Pass. All 25 manifest entries match both public and built output. CSS matches native, React source/build, and reference; all four current-published reference files plus build/content source match. Reference images match the supplied image. README scope is correct; build paths are portable. No internal QA runtime is bundled. Actual publication metadata and final ZIP filtering remain root gates. |
| `/root/cta_pair_quality_lead/q15_releasereadiness` | Production output, bounded diff, and release evidence | Ready for publication. Confirmed CTA-only tracked diff, absence of internal QA pages, correct prerendered React output and hashed bundle, and candid evidence boundaries. No implementation pixel comparison was performed. Final public captures, publication metadata propagation, report synchronization, and archive inspection remain root release gates. |

## Remaining release gates owned by root

1. Use the publication tool's actual saved version and commit to finalize README, provenance, manifest, and current verification metadata. Do not substitute an expected version or the baseline commit for returned publication details.
2. Inspect public phone and desktop captures and record the observed result, particularly the raised inner label and narrow arrow bay. Local screenshot capture timed out; neither this lead nor any quality child claims implementation pixel inspection.
3. Include the completed quality and design reviews, synchronize the final verification evidence into the React export, then create and inspect the ZIP. Exclude `node_modules/`, `.ssr/`, internal QA pages, and temporary working files. Root confirmed that these exclusions are planned.

These are completion steps for root's publication/package workflow. All 15 assigned quality specialist reviews are finished, and no source change was made by this lead or its children.
