# Footer grid correction: preservation and verification review

Reviewer: `/root/footer48_preservation_review`. Source reviewed: native checkout at `/workspace/scratch/ebccf2f20296/dhiraj-portfolio/.sites-checkout` and restored v47 React export at `/workspace/scratch/ebccf2f20296/react-work/dhiraj-portfolio-react`. Scope is the user's approved footer design with a grid-only correction. No production files, tests, browser state or deployment were changed by this reviewer.

## Concrete responsive risks

The v47 footer has its own viewport breakout: `left: 50%`, `width: min(1152px, calc(100vw - 40px))`, and `translateX(-50%)`. This overrides the inherited `.reading` rail. Its inner sheet then uses a second independent width: 92%, 88%, or 84%, capped at 960px. A centered footer therefore does not establish common left/right page alignment.

The four desktop columns are `1fr 1.35fr 1fr 1fr`; the company column is intentionally wider. Those tracks, and the three divider/cross decorations, start only at a **54rem footer-container width**. If the correction adopts an 820px or 760px reading rail while leaving that threshold untouched, normal desktop becomes a two-column footer. Adjust the column threshold, divider threshold and sheet breakpoint together if narrowing the root. Do not shrink the 24/16/14 text roles to compensate.

The current 16rem two-column threshold is relative to the root font. At a doubled 32px root it becomes 512px, allowing the small viewport to fall back to one column. Preserve that text-sensitive reflow. Fixed pixel thresholds would discard this useful behavior. If new equal-width desktop columns are introduced, recheck `LetsAimIt Private Limited`, LinkedIn and Back to top at the first four-column width; they are the most likely labels to produce a poor wrap.

The footer-wide 4px focus outline plus 2px offset extends 6px beyond controls. Current 24px gaps and gutter marks allow that space. Do not reduce gaps below the verified clearance without checking actual focus. Content remains unclipped because only the decorative sheet pseudo-elements use `clip-path`; preserve that arrangement.

## What the existing checks cover

`npm run build` builds and prerenders both routes, but does not execute preservation verification itself. `npm run verify` compares complete native/React bodies and every manifest asset/style hash, ignoring only formatting whitespace and framework comments. Refresh the current native reference and the changed CSS hash before running it; do not alter the pinned historical baselines to make a check pass.

`node scripts/verify-scoped-revision.mjs --native-root <native checkout>` can be reused. It pins the v46 baseline, confirms that the full pre-footer CSS prefix and all bodies outside the footer remain unchanged, and validates the shared renderer, exact footer content, existing destinations, assets, Privacy markup/runtime and production inventory. It is not a v47-to-v48 visual-style diff. Separately inspect the actual Git diff against `c99654acd559ed6241764b2a84a9b661759f37bf` to ensure changes concern only geometry. The existing 15 behavioral tests need not be expanded for a CSS-only correction.

**Key gap in v47 verification:** `23-layout-measure.js` records footer/sheet center deltas, columns and containment, but never compares the footer's edges to an existing page rail. Its previous successful cases can coexist with this reported grid mismatch. Add explicit measured edge deltas to the selected existing reference rail. A new generic test suite is unnecessary; a small recorded DOM measurement of those edges is the relevant evidence.

## Bounded browser verification recommended

Use Home at 320, 390, 768 and 1440 CSS px in light/dark (eight cases). Check the same shared footer on Services at 320 and 1440 in both themes (four cases), because surrounding route rails differ. Check Home at 320 and 1440 with a 32px root in both themes (four cases). This is sixteen distinct cases; record the actual count executed. A single extra measurement immediately below/above any newly changed column threshold is warranted only if those cases leave its first four-column layout untested.

For each case, record the chosen rail's left/right bounds, footer stage/sheet/content bounds, edge deltas, track widths/gaps, actual font sizes, horizontal overflow and wrap/overlap status. Measure alignment against the chosen rail rather than assuming the viewport center is sufficient. Visually inspect one desktop and one phone arrangement; inspect dark mode if the narrower surface changes the balance visibly. Retain the existing figure/texture, genuine logos, and all copy.

After final source checks, one live shared-footer smoke check and the native successful publication receipt are sufficient. No physical-device, Safari, full accessibility or screenshot-pixel claim follows from these source checks or controlled browser dimensions.

## Disposition

No new test code or broad redesign is needed. The meaningful remaining risks are page-edge alignment, the 54rem desktop trigger after narrowing, long labels in newly equal tracks, and focus clearance. Existing parity/scope checks plus the specific geometry evidence above cover this bounded correction.

## Final source and recorded-browser review

**Technical source and measured-geometry gate: passed. No blocker identified in the reviewed evidence. This is not a screenshot or visual-design approval.**

I read the complete sixteen-case `grid-report.json`, the actual grid-measurement code in `grid-check.html`, `source-scope.json`, and `scoped-verification.json`. I independently inspected the current Git diff and compared the actual native production directory with the bundled current native reference. I did not operate a browser, rerun the suite, or claim that root's observations were my own browser actions.

### Actual source preservation

The production diff against v47 contains only `dist/pages.css`: sheet geometry, equal column tracks and Home rail overrides. The native README and new `docs/footer-grid48/` are documentation changes. Footer markup, text, destinations, assets, runtime JavaScript, colors and 24/16/14 type declarations remain unchanged in the inspected production diff.

All four current CSS copies—native `dist/pages.css`, React `public/pages.css`, React `dist/pages.css`, and `reference/current-published/pages.css`—have SHA-256 `b981b10d0d2df264638cc02099e772824bf9550827c61b1315e9f6347d03a465`. The preservation manifest records that same digest and 40,414 bytes. The native production inventory and reference inventory each contain exactly 61 files, with no extra or missing file and no differing bytes. Temporary QA pages/modules are absent from production.

The saved scoped audit passes against the immutable v46 baseline for outside-footer preservation and React parity. Its `nativeRoot` is null, so the saved audit alone claims only the bundled snapshot; my separate file inventory/hash comparison supplies actual-native linkage for this review. Its selector parser now permits the exact `[data-page="home"] #top > .site-footer` prefix while retaining the footer boundary. This is a legitimate route-specific scope extension, not a disabled preservation check.

### Actual responsive matrix and alignment evidence

The report is finished, has `harnessErrorCount: 0`, and contains **16 distinct cases with 704 true checks and no case issues**. Requested route, width, theme and root size match the observed values. The actual matrix is:

- Home at **320, 390, 800 and 1440px**, 16px root, light/dark: eight cases.
- Services at **320 and 1440px**, 16px root, light/dark: four cases.
- Home at **320 and 1440px**, 32px root, light/dark: four cases.

The executed tablet width is **800px**, not the initially proposed 768px. Report the executed value accurately. Widths are controlled iframe window widths; a 19px scrollbar reduces the content viewport in this browser. The report records both dimensions rather than equating them.

The new evidence correctly compares Home's outer footer to `#top`, Home's sheet to `#contact`, Services' footer to the existing wide `#engage`, and the brand/legal rows to the internal column rail. Across all sixteen cases:

- Outer left/right edge delta: **0px**.
- Home sheet/contact edge delta: at most **0.01953125px**.
- Internal brand/column/legal edge delta: **0px**.
- Equal-track width spread: at most **0.01953125px**, browser subpixel rounding.

At normal desktop, Home retains a 960px frame and an 820px sheet with four approximately 175.02px columns. Services retains its approved 1152px wide frame and 960px sheet, with four approximately 210.02px columns. The 54rem trigger therefore remains valid: the root, rather than the sheet, remains wide enough on desktop. At 320px with enlarged text, Home becomes one column; at 1440px with enlarged text, it becomes two. The earlier breakpoint risk is resolved by the actual geometry rather than by shrinking the font.

The recorded cases show no document horizontal overflow, text overlap, text/icon collision, clipped required text or divider/text collision. Loaded fonts, expected reading roles, authentic logo sources and existing link/ARIA values pass. The matrix's focus fields explicitly state no keyboard traversal; do not relabel those fields as a fresh focus test. The source leaves the focus outline and gaps intact.

### Remaining evidence limits

Root reports that preview screenshot capture timed out or returned blank. I have not inspected successful new footer screenshots and do not issue a visual screenshot approval for v48. The measured geometry resolves the reported rail/column mismatch, while the pixels of the surface composition remain unreviewed in this revision. These checks do not establish physical-phone or Safari testing, browser-zoom equivalence, full keyboard traversal, complete accessibility conformance, or successful publication. Publication must be reported from the separate native Sites result.

No additional test suite or production change was introduced by this reviewer.
