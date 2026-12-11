# Work strip and company-grid quality review

## Scope and method

Quality lead: `/root/work_strip_quality_lead`.

Bounded revision: only `#main > div.work-strip > div` and the styles/behavior required by that inner track. Existing three stories and their result anchors must remain: Salesforce/Slack migration, $1.7B of invoice contracts; DocuSign partner orders, 3 days to under 1 hour; Pebl time-to-quote, 50% faster. Preserve the surrounding portfolio, blue paper treatment, and Plus Jakarta Sans.

Baseline: v11, commit `74bf58f108b71c690a941b91f6018afb63f7ec77`.

Reference inspected by lead: `/workspace/scratch/6d3c6cdd8a31/upload/image(20261210-175915).png`. It uses a horizontal run of tall, pale panels, compact copy at the top, and continuous device imagery across the panels below. This review does not treat the reference as evidence of actual client interfaces.

### User-authorized scope addition

The user also requested revision of `#main > div.reading.built-at`, using `/workspace/scratch/6d3c6cdd8a31/upload/image(20261210-181327).png`. Lead inspected this second reference. It uses a staggered rounded grid, a central icon, two portraits, and fading ghost tiles. The portfolio adaptation must preserve all nine approved company names, use Dhiraj's real photo, and introduce no medical roles or new endorsements. Root's implementation uses a compact 21-tile maximum desktop grid, a 2/3/2 phone arrangement, five real logos, and all nine names as live text below.

The same fifteen quality specialists cover both sections. Specialists 1–6 receive followups on the second reference; specialists 7–15 inspect both. These followups do not add new agents to the requested team count.

Each specialist is a separately spawned agent, inspects the reference, works read-only, does not delegate, and returns a compact report. The first twelve evaluate adaptation risks; the final three inspect the completed implementation, parity, and release evidence. Rendered claims require viewed captures or explicit browser evidence from root.

## Early lead synthesis

- Keep outcome labels and metric qualifiers in HTML rather than embedding them in artwork.
- Keep the three existing result destinations and accessible link names that include visible labels.
- At 320 px, size each panel below the viewport width and preserve gutters plus a next-panel cue. Current 300 px panels plus 48 px padding deserve replacement geometry.
- Device artwork must remain conceptual and decorative; a visible concept label is useful where device screens could imply client software.
- Retain native manual scrolling, first/last reachability, keyboard focus visibility, and reduced-motion handling.
- Scope new CSS to the track's unique class so shared work-media cards elsewhere remain untouched.

## Specialist roster and findings

### 1. 320 px viewport — `/root/work_strip_quality_lead/q01_width320`

Reference inspected; adaptation guidance only. A 248 px panel at 320 px, with 16 px gaps, leaves a 20 px neighbor cue on each side when centered. Exact first/last centering would need 36 px padding at that width; existing 24 px padding still permits reachability but cannot center both edge cards exactly. Recommended 16–20 px interior padding, natural label wrapping, unclipped focus indicators, and independent legibility of each panorama slice.

Lead adjudication: preserve the existing outer scroller; the specialist's generic inner-track containment suggestion must not replace the established scroll architecture. Root received the geometry/copy guidance.

### 2. 390 px viewport — `/root/work_strip_quality_lead/q02_width390`

Reference inspected; adaptation guidance only. The proposed formula yields a 300 px panel, leaving 45 px on each side of a centered panel in a full-width scroller (33 px adjacent cue with a 12 px gap, or 29 px with a 16 px gap). Verify actual container width, edge-card centering, and no position reset after manual interaction. Keep short metric units intact; use matching visual copy regions so the panorama aligns, while allowing text to grow. Scale and align one panorama consistently across all three windows. Optional controls need 44 px targets, if introduced.

Lead adjudication: use minimum copy space or independent art placement rather than a fixed text height that clips wrapping. Design lead reports a 12–14 px planned gap, which improves cues relative to the legacy 16 px mobile gap used in the first specialist's calculation.

### 3. Desktop — `/root/work_strip_quality_lead/q03_desktop`

Reference inspected; adaptation guidance only. Priorities: deliberate desktop overflow if the design calls for it, one shared panorama coordinate system, readable copy above the main device mass, scoped metric labels, reserved image dimensions, and no cropping of focus indicators. Verify at 960 px and narrower desktop widths.

Lead adjudication: the specialist's suggested 340–360 px by 560–620 px cards are optional and superseded by the chosen 280–300 px direction. Its reference to a centered DocuSign card was incorrect: baseline order is DocuSign, Salesforce/Slack, Pebl, with Salesforce/Slack centered. Preserve root's approved order and existing centering semantics. All fitting desktop panels are acceptable if they are clear; do not force overflow solely to imitate a cue.

### 4. Text roles — `/root/work_strip_quality_lead/q04_text_roles`

Reference adaptation guidance: use the same client/project/outcome order in all cards; distinguish approximately 14 px labels, 22 px headings, and 24 px metrics through weight and spacing. At 248 px width, usable copy width is about 200–208 px after padding. Avoid hard line breaks until checked with Plus Jakarta Sans. Keep `$1.7B` attached to invoice contracts migrated, and preserve `50% faster` rather than converting it to a different reduction claim. Avoid repetitive promotional lines.

Lead adjudication: destinations are existing result fragments, so do not rename links as case studies. Equal heading space may use a minimum height, but must not cap wrapped text. A visible concept caption remains useful, although decorative artwork itself does not require an additional link.

### 5. Contrast — `/root/work_strip_quality_lead/q05_contrast`

Reference inspected; final colors/render not yet verified. Calculated examples: `#202020` on white 16.29:1; `#696969` on white 5.49:1. Dark-theme `#f3f3f1` and `#b3b3b0` on white fall to 1.11:1 and 2.10:1. Keep dark text on retained pastel panels, or explicitly restyle both background and text in dark mode. Verify actual final pairs, targeting 4.5:1 throughout. Reserve solid upper copy areas; do not rely on faint overlays. Focus must remain visible against adjacent colors and unclipped. Logo visibility needs individual checking.

Lead adjudication: a proposed 3 px focus ring is optional; the existing 2 px ring is acceptable if its rendered contrast and visibility pass. Root received the theme inheritance warning.

### 6. Content fidelity — `/root/work_strip_quality_lead/q06_content`

Reference inspected; adaptation guidance only. DocuSign metric is an **average partner order cycle**, so avoid implying every order finishes within an hour. Salesforce/Slack `$1.7B` means invoice contracts migrated onto Salesforce Billing, not revenue generated, savings, or payments processed; any further metric must retain its eligible-contract, accuracy, or data-quality qualifier. Pebl `50% faster` remains time-to-quote, with no conversion to a 50% time reduction. If supplementary adoption/CSAT facts are used, preserve audience and timeframe; the compact strip does not need them. Do not carry over app features, awards, or claims from the reference. All meaningful content stays in HTML and links retain the three existing fragments.

Lead adjudication: specialist suggested case-study link wording, but existing fragment destinations are results. Use accurate result labels instead. This does not require new destination pages or content.

## First-batch synthesis

Six distinct specialists completed. No blocker to the proposed three-card direction. Root received the material gates: 248 px width at 320 and 300 px at 390 are workable with 12–14 px gaps; preserve wrapped copy and neighbor cues; fixed dark card text avoids dark-theme inheritance failure; metric scope and exact result anchors remain authoritative. Desktop panel-size suggestions and added case-study wording were rejected as unnecessary deviations from the chosen scope.

At the first checkpoint, the design lead took the shared specialist slot for its next six reviews; quality specialists 7–12 followed when root reactivated this lead.

### 7. Image truthfulness — `/root/work_strip_quality_lead/q07_image_truth`

Pass from actual asset/source inspection. Specialist viewed both references, generated panorama, and existing Dhiraj portrait. Panorama has abstract screens and no readable product UI or baked-in company logos; HTML retains claims and identity, with an "Illustrative screens" caption and conceptual region label. Built-at source has 19 desktop tiles (3/4/5/4/3), within the 21-tile limit, and seven visible phone tiles retaining five logos and the real portrait. All nine approved names remain live HTML. No medical labels, invented people, or endorsement claims were introduced. Browser crop/continuity remains a later gate.

### 8. Keyboard controls — `/root/work_strip_quality_lead/q08_keyboard`

Both references viewed; source inspection found no navigation blocker. Outer scroller is intentionally focusable; the three anchors keep ordinary Tab/Enter behavior and correct order. No positive tab indices, nested controls, or key interception create a trap. New card outline spacing fits the 14 px gaps. Built-at stays noninteractive and adds no tab stops. Browser followups: exterior focus edges of the full-width outer scroller may lie off-screen on phones; the inherited second centering call at window load may reset early user interaction. These preexisting behaviors require observed evidence before expanding the edit scope.

### 9. Swipe and scroll — `/root/work_strip_quality_lead/q09_swipe_scroll`

Both references viewed; source confirms native horizontal overflow/snapping, `touch-action: manipulation`, no touch/pointer/wheel interception, and decorative scene `pointer-events: none`. Dynamic mobile padding permits first/last centering. Desktop endpoints clamp with 28 px padding but full cards remain reachable. Bounded grid/image sizing confines overflow. Built-at needs no interaction. Concrete browser gates: document width equals viewport, horizontal and vertical gestures coexist, result taps work, endpoints remain reachable, and breakpoint/rotation changes retain a sensible position. The specialist independently identified the inherited window-load recenter risk.

### 10. Motion — `/root/work_strip_quality_lead/q10_motion`

Both references viewed; motion source pass. New panel and hover rules explicitly disable the legacy transform; only border/shadow transition. Existing reduced-motion `!important` overrides cover the later styles. Company grid is static, and both sections reserve image geometry with no reveal/loader animation. Browser gates remain cold load, font swap, reduced-motion anchor behavior, resize/rotation, and the already-recorded inherited double-centering behavior.

### 11. Accessibility semantics — `/root/work_strip_quality_lead/q11_semantics`

Both references viewed. **Concrete issue sent to root:** existing anchor `aria-label` overrides omit each new visible heading ("Partner orders in less time", "Billing on one platform", "Sales quotes in less time"). Remove the three overrides or include those complete headings so visible labels remain in accessible names. Existing result destinations, `h2` hierarchy, decorative panorama alt/hidden handling, and readable illustrative caption otherwise pass. Built-at's decorative grid is correctly hidden; nine company names remain live text, with no duplicate announcements or new interaction. Heading/list semantics for built-at are optional enhancements, not release gates.

### 12. Boundary and scope — `/root/work_strip_quality_lead/q12_boundary`

Both references viewed; source boundary **passes** against v11. HTML before the work strip and after built-at is byte-identical, preserving the header, hero, collage, services, results, contact and scripts. Original CSS remains an exact prefix; appended selectors stay within `.work-strip > .work-track` or `.built-at`, which each occur once. No JavaScript changes appear. All three existing targets and metrics plus all nine approved company names remain. **Release cleanup sent to root:** remove/exclude untracked `dist/work-sections-review-internal.html`, a temporary review page, from deployable output. No browser/layout claim is made by this source review.

## Built-at followups for specialists 1–6

The original six identities are being reactivated, without spawning replacements, to inspect the second reference and the added scope.

- Specialist 1 (320 px): viewed the second reference and current source. At 320 px, 20 px reading margins yield a 280 px square grid; approximately 88 px tiles and 46 px logos fit source geometry. All nine names remain 14 px wrapping HTML with each multiword identity intact. Zero-minimum grid tracks support containment. Real portrait crop is intentionally centered at 50%/32%; final face framing and logo recognition need rendered evidence. No source overflow cause found.
- Specialist 2 (390 px): viewed the second reference and current source. A 342 px reading area contains the capped 320 px square, giving approximately 101 px tiles; logos cap at 50 px. Whole-name flex wrapping preserves all identities. The retained bottom-left ghost supplies the 2/3/2 rhythm; it should remain visually intentional. Heading/grid/names spacing is coherent. Face framing and recognition await a render.
- Specialist 3 (desktop): viewed the second reference and current source. The 520 px square leaves 40 px per side within the 600 px rail, with approximately 94 px tiles and 12 px gaps. Full-tile portrait and 50 px logos provide a clear center. Ghost opacity .24/.10 supports the reference's fade; final visual softness needs inspection. No structural overflow found.
- Specialist 4 (text roles): viewed the second reference and current source. All nine names remain live HTML; individual names stay intact while rows wrap. Decorative portrait/logos do not replace text identification. No medical labels or new endorsements appear. Existing muted 14 px "Built and shipped at" could optionally gain modest weight/heading semantics; retain approved relationship wording rather than relabeling companies as clients, employers, partners, or endorsers.
- Specialist 5 (contrast): viewed the second reference and current source. Calculated ink/muted contrast on page paper: 15.87:1/5.35:1 light, 14.13:1/7.47:1 dark, passing 4.5:1 for the 14 px names. Only empty ghosts fade; logos/portrait/names retain opacity. Pale plates and `object-fit: contain` protect logos; face crop still needs a render. Forced-colors styles hide ghosts and apply system-color borders; actual logo visibility remains a browser check.
- Specialist 6 (content): viewed the second reference and inspected source. No content blocker. "Built and shipped at" and all nine names remain; mobile CSS omits no names. The lattice reuses the existing Dhiraj hero portrait and existing company logos. No reference doctors, medical roles, center medical symbol, fabricated portraits, endorsements, or added relationship claims carry over. Empty image alternatives are appropriate because artwork is decorative and the names remain readable text.

## Second-scope checkpoint

At the second checkpoint, twelve distinct specialists had completed their initial review, and specialists 1–6 had also completed followups on the second reference under their original identities. Thus all twelve initial analysts had actually reviewed both references. One concrete source issue (work-panel label-in-name) and one release cleanup item (temporary HTML harness) were sent to root. Final specialists 13–15 subsequently reviewed completed browser and parity evidence for both sections.

## Final implementation reviews

Root supplied `docs/work-sections-browser-checks.json` and `docs/work-sections-scope-check.json` in the native repository. Browser measurements cover nine requested widths from 320–1440, dark-mode checks at 390/1440, 200% text at 320/390, and 320 px endpoints. CUA screenshot capture timed out, so these final quality reviews rely on source plus measured rendered geometry and do not claim pixel inspection. The preexisting title/CTA overflow at 200% text is outside the two authorized scopes; both revised sections remain contained in the measured evidence.

Root removed the three work-card `aria-label` overrides. Visible HTML now determines the link names in native and React source.

### 13. Final implementation and accessibility — `/root/work_strip_quality_lead/q13_final_a11y`

Both references viewed. **Pass for scoped source and recorded geometry; no scoped blocker.** Three native anchors retain correct destinations and now derive names from visible HTML, resolving the label-in-name issue. Decorative scenes/lattice are hidden appropriately while meaningful text remains. All nine normal widths, both dark checks, and both 200% text checks report fitting copy, aligned panorama, artwork below copy, contained tiles and all nine names, loaded fonts/images, and reachable 320 px endpoints. Source contains focus and reduced-motion rules. Actual Tab traversal, focus-ring clipping, AT output and pixel appearance are not established by the numeric artifact. The artifact records document overflow at 200% text but does not itself identify its source; root reports it as preexisting title/CTA overflow outside scope.

Same-identity followup inspected `docs/work-sections-interactions.json`: actual Tab traversal reached all three anchors with full card containment and solid computed outlines; all result destinations were visited; native ArrowRight at requested 320 px moved scrollLeft from 271.25 to 533.75. This resolves the interaction evidence gaps. Pixel focus appearance/contrast/clipping and AT announcement remain unverified. Concatenated raw text in the JSON is not an accessibility-tree name or speech transcript.

### 14. Final source parity — `/root/work_strip_quality_lead/q14_final_parity`

Both references viewed. **Independent read-only parity pass; no source blocker.** Native and React built body DOMs match after whitespace/comment normalization. DOM outside the two authorized roots matches v11. Original CSS is an exact prefix, and native CSS matches React public, built and reference copies byte for byte. All 24 original assets remain unchanged; all 25 current runtime assets match React public and built copies. Native `app.js` and `collage.js` remain baseline-identical. Three result targets/metrics, nine company names, and native text-derived link names all pass. The specialist reviewed all 13 measured browser cases and endpoint evidence; it did not rerun builds/tests or claim pixel inspection.

### 15. Final release readiness — `/root/work_strip_quality_lead/q15_final_release`

Both references viewed. **Technically ready; no implementation blocker.** The 82,446-byte illustrative WebP and stylesheet match native/React public/production copies, and parity records confirm matching body markup plus 26 exact assets/stylesheets. Root reports the final build/parity rerun and all six existing tests passed after the accessible-name fix. Current interaction evidence confirms the native navigation checks. Temporary QA HTML is absent from both production directories.

**Required release-documentation cleanup sent to root:** React `README.md` and `docs/verification.json` still describe the prior CTA release and its screenshot approval. Refresh or explicitly supersede them with this revision's scope/browser/interaction evidence and final publication identifiers before packaging. Otherwise the older screenshot claim could be mistaken for approval of these two revised sections.

Pixel fidelity/public screenshots, physical-device/Safari behavior, and AT output remain unverified. Numeric geometry is not pixel inspection. The two 200% text cases record document overflow while revised copy/names fit. These limits are reported, not hidden.

## Completed roster

Exactly fifteen distinct quality specialists were spawned. Every specialist inspected both supplied references, directly or through a same-identity followup; no specialist spawned descendants or edited source.

| No. | Actual specialist identity | Focus |
| --- | --- | --- |
| 1 | `/root/work_strip_quality_lead/q01_width320` | 320 px |
| 2 | `/root/work_strip_quality_lead/q02_width390` | 390 px |
| 3 | `/root/work_strip_quality_lead/q03_desktop` | Desktop |
| 4 | `/root/work_strip_quality_lead/q04_text_roles` | Text roles |
| 5 | `/root/work_strip_quality_lead/q05_contrast` | Contrast |
| 6 | `/root/work_strip_quality_lead/q06_content` | Content fidelity |
| 7 | `/root/work_strip_quality_lead/q07_image_truth` | Image truthfulness |
| 8 | `/root/work_strip_quality_lead/q08_keyboard` | Keyboard controls |
| 9 | `/root/work_strip_quality_lead/q09_swipe_scroll` | Swipe and scroll |
| 10 | `/root/work_strip_quality_lead/q10_motion` | Motion |
| 11 | `/root/work_strip_quality_lead/q11_semantics` | Accessibility semantics |
| 12 | `/root/work_strip_quality_lead/q12_boundary` | Boundary and scope |
| 13 | `/root/work_strip_quality_lead/q13_final_a11y` | Final implementation/accessibility |
| 14 | `/root/work_strip_quality_lead/q14_final_parity` | Final source parity |
| 15 | `/root/work_strip_quality_lead/q15_final_release` | Release readiness |

## Release status

Quality reviews complete. No scoped implementation blocker remains. The accessible-name issue and temporary QA-page cleanup are resolved. Release-facing documentation still requires the refresh identified above before packaging; root has been notified. The code is ready for the authorized native publication and subsequent design screenshot review. No pixel inspection, public screenshot approval, AT certification, or physical-device compatibility claim is made by this quality review.
