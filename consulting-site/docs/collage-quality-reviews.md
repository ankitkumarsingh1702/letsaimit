# About scroll collage — quality review

Status: all 18 quality specialists completed. Combined with the design branch's 12 specialists and two coordinating leads, the review team comprises 32 actual agents: two leads and 30 specialists. Root coordinated implementation and publication separately.

## Scope and evidence

Review only the About photograph composition. Preserve the approved header, hero, CTA, advisory work strip, About paragraphs, existing captions, source link, and every other section. The implementation uses six original coaching photographs in an ordinary-flow field with native-scroll compact, spread, and settled states. Its complete settled layout is the CSS fallback.

The reference evidence is the still image `superlocal-reference-top.png` and retrieved primary source `superlocal-source/3omqlz6-8o838.js`. Live reference playback was not visually verified. The source supports a scroll-derived spatial field with multiple phases; this portfolio is a restrained adaptation, not a verified reproduction of exact choreography.

This lead and its specialists use read-only source inspection and supplied images. Root owns browser interaction, source changes, build, and publication. Browser findings below are explicitly attributed to root, not presented as independently executed specialist tests.

## Findings and disposition

| Finding | Disposition |
| --- | --- |
| Decorative pseudo-elements with negative horizontal inset could extend beyond 320/360px viewports. | Fixed by root: horizontal inset is now zero. Current source-derived bounds remain within the field. |
| Combining two original figure captions into one grouped caption lost the per-image relationship. | Fixed by root: unique caption IDs and matching `aria-describedby` on the two original photographs. |
| New four photographs need explicit filename-to-original-source URL mappings and conversion records. | Root added all six mappings, source context, retrieval date, and unchanged-WebP statement in `docs/collage-design.md`. Release review checks asset consistency. |
| Generated `dist/index.html` temporarily lagged the caption fix during active editing. | Resolved. Later type/static and React parity reviews confirm current generated markup contains the caption associations. |
| Previous React verification metadata still described header/CTA scope, five tests, and version 9. | Root notified; final release records need the current scope, six-test outcome, and correct source/version context. |
| Settled circles are more separated than those in the reference still. | Nonblocking design consideration. Review actual rendered composition before changing geometry. |

## Completed reference, content, and layout reviews

Each row records an actual separately spawned specialist under `/root/collage_quality_lead/`.

| # | Agent task | Lens | Result |
| --- | --- | --- | --- |
| 1 | `reference_geometry` | Circular hierarchy, overlap, silhouette | Coherent adaptation, no blocker. Settled state is quieter and more separated; confirm it still reads as one photographic composition. |
| 2 | `reference_motion_evidence` | Reference source and motion claims | Source supports a scroll-driven field. Compact → spread → hold is defensible; do not claim verified exact reference playback. |
| 3 | `material_continuity` | Paper, wash, grain, edges | Continuous surface, no white print backing or opaque panel. Mask black controls transparency. Dark-theme grain tint is minor. |
| 4 | `palette_dark_appearance` | Palette, dark mode, text contrast | Existing tokens and natural photo colors preserved. Caption contrast against plain paper is 5.35:1 light / 7.47:1 dark. |
| 5 | `photo_crop_content` | Crops and recognizable relationships | No definite crop blocker. Conversation/clipboard, strategy gesture, and evening coach positions are sensible. Smallest phone photographs convey context rather than individual faces. |
| 6 | `semantic_grouping` | Figure, caption, alternatives, focus order | Meaningful alts and no new photo tab stops. Found caption-association issue; root fixed it. |
| 7 | `photo_provenance` | Original source traceability and portrait | Approved JPEG hash unchanged; generated portrait unused. Existing two photos documented. New four mappings were initially pending and later closed by review 18. |
| 8 | `scope_copy_preservation` | Change boundary and factual claims | Outside the About photo block, source and generated markup match baseline. `content.js` unchanged; no new identity, advisory-image, booking, or calendar claim. |
| 9 | `phone_narrow_geometry` | 320/360px containment | 10,001 progress samples keep every circle in bounds; no blocker after pseudo-element fix. |
| 10 | `phone_tablet_transition` | 390–801px and breakpoint transitions | 1,001 progress samples at each target width stay contained. 560/561 and 639/640 transitions merit live resize QA. |
| 11 | `desktop_design_fit` | Desktop rail, hierarchy, spacing | 760px field fits 960px paper with 100px edges; actual photos occupy about 631px. Ordinary flow, no spacer/pinning. |
| 12 | `type_static_integration` | Typography and static integration | Existing metadata typography preserved. Settled CSS layout is fully available without JavaScript; caption wrapping and ordinary flow pass source review. |

## Geometry evidence

Values below are source-derived and allow for subpixel rounding. They are not browser screenshot measurements.

| Viewport | Field width × height | Arrangement |
| --- | --- | --- |
| 320px | 304 × 353.5px | Tall phone |
| 360px | 344 × 400px | Tall phone |
| 390px | 366 × 426px | Tall phone |
| 430px | 406 × 472px | Tall phone |
| 560px | 536 × 623px | Tall phone |
| 561px | 481 × 339px | Wide tablet |
| 768px | 648 × 456px | Wide tablet |
| 800px | 648 × 456px | Wide tablet |
| 801px | 705 × 496px | Desktop |
| Widest desktop | 760 × 535px | Desktop |

At 320px, the field starts 8px inside each viewport edge. Full-motion photo bounds are about 23.2–295.3px horizontally. At 360px, they are about 25.2–333.1px. Intermediate states do not exceed the settled envelope. The lowest photo ends approximately 25.5–26.7px before captions at those widths.

At 320px the settled circle diameters are approximately 131px conversation, 88px strategy/families, 85px evening, 82px team, and 73px training. The principal crop should preserve the coach/player relationship. The strategy gesture and training activity need the closest visual inspection.

The 560→561px map change deliberately replaces the tall phone field with a wide arrangement and reduces field height by about 284px. JavaScript selects contraction using field width while CSS uses viewport width; the 639→640px transition changes contraction strength but does not change settled positions or cause out-of-bounds circles.

## Implementation reviews

Six further specialists were actually spawned under the same canonical prefix. They inspected current files, including root's fixes, and distinguished independently executed checks from root-reported browser evidence.

| # | Agent task | Lens | Result |
| --- | --- | --- | --- |
| 13 | `motion_lifecycle` | Scheduling, performance, teardown | Pass. At most one pending frame; geometry cached between resizes; no continuous loop; offscreen/settled updates short-circuit; cleanup removes listeners, observer, pending frame, and motion variables. |
| 14 | `reduced_motion_fallback` | Motion preference and fallback | Pass. Read-only simulated lifecycle harness verified reduced-at-load, opt-in, live reduction with queued frame, reset, idle reduced scroll, and preference-listener cleanup. Static and React module hashes match. |
| 15 | `react_parity_hydration` | Markup, CSS, media, hydration | Pass. Independent read-only canonical body comparison and hashes match static, reference snapshot, React source assets, and React build. Existing direct-body hydration and effect cleanup preserved. Release metadata needs refresh. |
| 16 | `keyboard_interaction_regression` | Existing controls and keyboard flow | Pass. Existing static interaction code is unchanged apart from collage import/init. Zero new controls/tab stops; no wheel/touch/key interception, focus movement, or scroll-position mutation. |
| 17 | `responsive_evidence_quality` | Evidence quality and responsive acceptance | Pass. Recorded rendered widths, real scroll changes, containment, fixture-based reduced motion, and desktop no-JavaScript fallback support functional acceptance. Pixel/Safari/physical-device coverage remains unclaimed. |
| 18 | `release_assets_provenance` | Asset and release closeout | Assets and provenance records pass. Four added files total 476,104 bytes and match static/React source/React build. Temporary QA page and stale release metadata remain root closeout tasks at inspection. |

The lifecycle reviewer inspected the new motion test, which meaningfully covers movement, reversal, settled stability, preference changes, finite resize results, queued-frame cancellation, listener removal, and remounting. Observer disconnection is supported by code inspection rather than a mocked-observer test. The existing five interaction/hydration tests remain present. Test-suite execution belongs to root.

## Browser evidence received from root

Root reports successful native desktop scrolling with progress values 0.188 → 0.609 → 0.946 and changing computed transform matrices. All six images loaded and the document had no horizontal overflow. At 390px, entry progress 0.081 differs from the final 1.0 state.

Responsive checks requested widths 320, 390, 430, 600, 768, and 1440px; actual inner widths were 320, 390, 430, 600, 767, and 1440px. The environment reserved a 19px scrollbar, so its field measurements differ from the theoretical full-width geometry above. Every checked image loaded and stayed inside both field and page. No document overflow appeared at ordinary text size. Field backgrounds were transparent; captions used Plus Jakarta Sans at 14px/400 and section headings used 22px phone / 24px desktop.

A live reduced-motion change injected by the local test fixture switched mode to `still`, removed progress, and cleared transform offsets. This did not change the user's operating-system setting. Without JavaScript, desktop retained the complete final CSS geometry. Dark appearance retained the same geometry.

At 390px with 200% root text size, the collage images and 28px captions remained inside the page. Whole-page overflow still exists in the previously approved hero; this focused revision preserves that hero. Do not describe the entire page as overflow-free at enlarged text size.

The detailed root record is `docs/collage-verification.json`. Screenshot capture timed out, so no screenshot-based pixel comparison, physical-device test, or Safari verification is claimed.

Desktop browser checks explicitly cover no-JavaScript and dark appearance. The corresponding phone behavior is supported by source inspection, not a separately recorded no-JavaScript or dark-phone browser run. Reviewers did not independently compare local photograph hashes with remote downloads; the exact original URLs and root's unchanged-source retrieval record are documented.

## Final acceptance and release closeout

No unresolved collage implementation blocker was found. The changes preserve the approved scope, copy, original portrait, controls, and reading order. Source-derived geometry and the recorded browser checks support responsive containment and native-scroll behavior. Reduced-motion and static fallbacks have complementary source, simulated lifecycle, and root browser evidence.

Two release tasks remained at the final specialist's inspection and were sent to root:

1. Remove the temporary `dist/collage-review-internal.html` from the deployable directory.
2. Refresh the previous React verification metadata after the six tests and final version/commit are known. Use accurate current scope and source context; the old header/CTA record and five-test count must not describe the new collage release.

The new provenance-documentation gap and generated-caption synchronization issue are closed. The remaining visual limitation is an unavailable rendered screenshot comparison. Do not convert source/geometry acceptance into a claim that exact reference playback, every circular crop in rendered screenshots, Safari, or physical devices were inspected.

Suggested supported release wording: “The About collage passed rendered layout and scroll-behavior checks across the tested phone, tablet, and desktop widths, with reduced-motion and static fallbacks verified through the documented methods.”

## Portrait and scope preservation

Approved portrait SHA-256 remains `476b6bb5adf86ac54f1a67319ba27e6905b0b8f4e2b5c3d9f26ee6f6c070ccf0`.

Scope specialist verified that removing only the old/new About photo block makes both `build.mjs` and generated markup equal to the approved baseline. The original CSS is an unchanged prefix. This is a scoped composition update; advisory results and their factual qualifiers are preserved.

## Root release closeout

The temporary responsive test page was removed from the deployable directory. The React verification file now records the collage scope and six passing tests. Saved version, source commit and deployment metadata are populated from native publication results during export closeout.
