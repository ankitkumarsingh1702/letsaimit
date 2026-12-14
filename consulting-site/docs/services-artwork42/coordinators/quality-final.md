# Services 42 — final evidence and QA review

## Disposition

**Source integrity passes the checks below. Visual acceptance and native/React parity remain pending.** This is a source audit, not a browser or screenshot sign-off. No production files were edited during this review.

Reviewed the native candidate, baseline, current brief, art direction, twelve specialist reports, and three historical reference reports. The latest brief takes precedence over earlier proposals for narrower prose, taller leader rows, or 14px captions. Captions correctly remain 12px; body copy remains 14px desktop/12px phone.

## Checks performed

| Check | Evidence/result |
| --- | --- |
| Approved content | Current `content.js` is byte-identical to the saved v41 baseline. |
| Home page preservation | Current `dist/index.html` is byte-identical to baseline. |
| Services page scope | Replacing each service-artwork SVG with a placeholder makes current and baseline services HTML byte-identical. Both contain nine artwork SVGs. |
| Rendering structure | `serviceStory`, `servicesContents`, and `servicesSection` source remains identical to baseline. Category headings remain above compositions; all prose stays in normal flow. |
| New module | Import succeeds; Strategy, Systems, and Transformation each contain three nonempty illustration strings. No text, images, scripts, foreign objects, gradients, or filters occur inside them. |
| CSS scope | Changed rules are restricted to the services page and section. Existing category and reading type declarations remain unchanged. The wider stage and 96% prose follow the current brief. |
| Decorative semantics | Artwork and duplicate captions remain inside `aria-hidden` wrappers. SVGs remain nonfocusable. Meaning survives in the unchanged visible prose. Forced-colors and print rules still suppress decoration. |

## Responsive calculations — not observed browser measurements

Assuming the inspected default stylesheet cascade and viewport widths below:

| Viewport | Stage | Prose | Artwork width × height |
| --- | ---: | ---: | ---: |
| 320px | 288px | 288px | 126.72 × 52.80px |
| 390px | 358px | 358px | 157.52 × 65.63px |
| 560px | 528px | 528px | 200 × 83.33px |
| 561px | 521px | 500.16px | 130.25 × 54.27px |
| 768px | 728px | 698.88px | 182 × 75.83px |
| 1440px | 1200px | 1152px | 200 × 83.33px |

Two phone annotations consume at most 88% of the stage plus a 16px minimum gap. This does not imply intrinsic flex overflow at the requested phone sizes. Wrapping and `min-width: 0` reduce text overflow risk, but calculations do not replace layout inspection.

## Remaining risks and precise completion checks

1. **Breakpoint discontinuity:** artwork shrinks sharply between 560px and 561px. Check those adjacent widths for abrupt visual imbalance and caption wrapping. This is a source-derived risk, not an observed collision.
2. **Annotation attachment:** retained leader coordinates are proportional to stage width, whereas artwork caps at 200px. At a 1200px stage, the left leader starts at x=240px, 40px beyond its note edge. Treat these as decorative elbows; do not claim they terminate beside matching highlights.
3. **Artwork separation:** Partner uses three layered links without alternating weave masks. Dark mode maps plum to pink; touching pink/coral areas may merge perceptually. Inspect the actual images at 125px and 200px. Neither source presence nor computed fill values proves recognizable objects.
4. **Page acceptance:** inspect all three complete compositions at phone and desktop sizes, including dark mode and 200% text. Confirm no clipping, collisions, unwanted scroll, or damaged category hierarchy. The reported DOM atlas checks establish theme-color resolution only. Screenshot timeouts provide no visual evidence.
5. **Parity and packaging:** compare native and React artwork strings/CSS after synchronization; run their supported builds. Remove untracked `dist/__art42.html` from publication output. Verify the final source archive includes the shared illustration module and matches the published candidate.

Earlier zero-overflow coverage belongs to its tested candidate. Do not carry its result forward as proof for this revision without rerunning affected checks.
