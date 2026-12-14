# Typography reference audit: four-tier hero

Date: 13 December 2026

Orchestrator: `/root/type34_reference_orchestrator`

## Scope, evidence and actual count

This track completed **24 distinct new image-reading reviewers**, using no more than two reviewer children concurrently. They were assigned in numbered pairs, with available review slots replenished as tasks completed. Reviewer 18 received a corrective follow-up in the same agent; that follow-up is not a 25th reviewer. No reviewer from the v33 or earlier work is counted.

Every reviewer actually inspected this new supplied image with `view_image` and confirmed that inspection:

`/workspace/scratch/ebccf2f20296/upload/image(20261213-130255).png`

The orchestrator also viewed the image and read the initial native `build.mjs` hero markup and `dist/hero-editorial.css`. The starting source was public Site v33, commit `a0ed6efc90d12ce77adafdf4c18819aede9e887d`. Its headline had three rows: “From first lead,” “to paid,” then a large “invoice.” The final reference instead has four typographic rows: “IT ALL,” “STARTS WITH,” enormous “ONE,” and “CLEAR VISION.”

Only the selected copy block inside `#main > section.hero.reading > div.hero-poster > div` is in scope. Preserve the exact sentence “From first lead to paid invoice.” and the complete introduction: “I’m Dhiraj. I help software companies connect pricing, sales quotes and billing.” The original portrait, advisor label, CTA markup and styling, all other section titles, Services content and all remaining behavior stay protected.

This is an **image/reference audit**, with an initial source read by the orchestrator. These 24 reviewers performed no browser work, implementation edits, builds, tests or deployment. Geometry estimates below are visual estimates from the supplied 736 × 920 image, not browser measurements or a pixel-perfect comparison. Parent-reported font and browser measurements are explicitly separated below.

## Fidelity hold after the user’s latest steering

After the 24-reader pass, the user again stressed that the hero must copy the reference, with only the portfolio colors retained. The orchestrator inspected the reattached image at `/workspace/scratch/ebccf2f20296/upload/image(20261213-131538).png`. It depicts the same architectural poster. This is stronger fidelity steering for the active task, not a restart of the reviewer count.

**The four-tier candidate is a structural improvement, but it is not yet a close or ditto reproduction.** Two substantial differences remain:

1. **The reference’s second, focal and final rows are nearly equal in width.** The parent’s natural PJS candidate predicts roughly 282 / 353 / 205px respectively. Its INVOICE. signoff is about 58% of the focal width, while CLEAR VISION in the reference is approximately 102%. Accepting this difference for natural glyphs does not make it visually minor. The current typography is a reference-inspired adaptation under the approved font/copy constraints.
2. **The reference has constructed detail inside the giant strokes.** Reading the current candidate source shows a uniform 17 × 13px pair of repeating line gradients. That remains graph-paper fill. The reference instead contains uneven, clipped architectural fragments: partial rectangles, offset parallel segments, varied densities and sparse fine cross marks. A restrained rectilinear SVG/pattern clipped inside the opaque PAID silhouette would be a substantive correction, provided counters and letter edges stay clear. A faint grid alone does not reproduce that feature.

### Additional raster measurements

The orchestrator ran a non-editing pixel analysis of the reattached image. Bright foreground pixels were selected where R, G and B were greater than 215 and B−R was less than 23, inside each manually bounded text region. This suppresses most blue guides. These are threshold-dependent raster estimates, not vector type measurements or an identification of the reference font.

| Tier | Foreground bounds, inclusive | Width × visible cap height |
| --- | --- | --- |
| IT ALL | x154–325, y240–275 | 172 × 36px |
| STARTS WITH | x150–543, y310–346 | 394 × 37px |
| ONE | x155–554, y373–533 | 400 × 161px |
| CLEAR VISION | x152–558, y565–600 | 407 × 36px |

The resulting empty vertical gaps are **34 / 26 / 31px**. Relative to the supporting caps, the cadence is approximately **0.94 / 0.70 / 0.86**. The focal cap height is **4.35–4.47×** the supporting caps, and row-width ratios relative to ONE are **0.43 / 0.985 / 1 / 1.018**. These measurements refine the earlier visual estimates below. The candidate’s four-times font size is close in hierarchy but does not exactly reproduce the approximately 4.4-times visible cap ratio. Actual cap metrics must be compared in the rendered font before changing the role ratio.

### What can and cannot be matched under the current constraints

The four-tier order, sole third-row focal emphasis, uppercase presentation, three equal support cap heights, shared left ink edge, compact gap cadence, centered whole assembly, sparse open construction guides and uneven clipped stroke texture can be matched closely with the approved typeface and copy. The 16px introduction is an integration requirement; the reference has no paragraph from which to derive an exact paragraph arrangement.

Exact row-width equality, equal support cap heights, the approved different sentence and natural Plus Jakarta Sans glyphs cannot all be satisfied simultaneously. FIRST LEAD TO and INVOICE. have substantially different natural advances at the same size. PAID also has a different width-to-cap-height silhouette from ONE. Increasing signoff size breaks equal supporting cap heights; excessive tracking or horizontal scaling changes the letterform treatment. The root must make this tradeoff deliberately, and must not report close visual fidelity while these large differences remain. The earlier reviewer recommendation to accept natural widths is a constraint decision, not evidence of a ditto match.

The remainder of this report preserves the actual 24 reviewers’ findings and the parent’s earlier two-role hypothesis. It should not be read as final visual acceptance. The root is tightening the candidate before publishing and owns the final rendered comparison.

## Decisive synthesis

Use the exact approved words in four headline tiers:

1. **FROM** — short opening.
2. **FIRST LEAD TO** — longer setup.
3. **PAID** — the only oversized focal word.
4. **INVOICE.** — a substantial supporting headline signoff.

Keep one live h1 with the original sentence case, spaces and final period in its DOM text; CSS uppercase supplies the displayed treatment. The complete 16px introduction follows the finished headline, rather than standing in for its fourth row.

This is materially closer to the reference because it restores the four-row cadence, places the dominant word in the third row, and supplies a distinct closing row beneath it. Increasing v33’s final INVOICE row or adding more grid texture would not repair that structural mismatch.

Center the complete assembly, while left-aligning every tier and the introduction to a shared internal edge. Preserve natural Plus Jakarta Sans letterforms. Do not use unequal glyph scaling, extreme tracking, or artificial fitting to make different words occupy identical widths.

## Reference proportions

The following are approximate visible-ink bounds, principally estimated by reviewer 02 and cross-checked qualitatively by other readers:

| Reference tier | Approximate visible bounds | Approximate width / cap height |
| --- | --- | --- |
| IT ALL | x150–327, y240–277; 177 × 37px | 4.8 |
| STARTS WITH | x147–545, y309–347; 398 × 38px | 10.5 |
| ONE | x153–551, y373–533; 398 × 160px | 2.5 |
| CLEAR VISION | x149–560, y565–602; 411 × 37px | 11.1 |

The useful relationships are:

- Three similar supporting cap heights around one focal cap height approximately **4.2–4.3 times larger**.
- One short opening, roughly **44%** of the broad text measure; the second, focal and fourth reference rows occupy roughly **100%, 100% and 104%**.
- A lettering group approximately **413 × 362px**, with the focal word supplying about 44% of its visible height.
- Visible glyph-to-glyph gaps approximately **32–33px, 25–27px and 30–32px**, or about **0.85, 0.7 and 0.85** of a supporting capital height. CSS line-height and gap values cannot be equated directly with these visible ink gaps.
- A shared optical left edge around x147–154. The main left construction guide is farther out, approximately x135. The guide is a registration datum, not a border touching the letters.
- An overall headline midpoint around x355, only about 1–2% of the image width left of geometric center. This does not justify a large horizontal offset in the portfolio.

## Responsive type hypothesis before the latest fidelity hold

The parent’s direction before the latest fidelity hold uses two display roles:

| Role | Phone endpoint | Desktop endpoint | Weight |
| --- | --- | --- | --- |
| FROM, FIRST LEAD TO and INVOICE. | 24px | 40px | 700 |
| PAID only | 96px | 160px | 800 |
| Complete prose introduction | 16px | 16px | 400 |

PAID is exactly four times the supporting font size in the normal-size schema. Support and focal sizing should interpolate together, without a breakpoint-specific hierarchy jump. Keep line boxes and spacing responsive and content-driven; enlarged-text handling remains a separate implementation and browser-validation responsibility.

The parent initially considered a **32→48px signoff**. Reviewers 11–14 evaluated that alternative; they noted it made the signoff more prominent than the reference. After those reviews, the parent refined INVOICE. to the same **24→40px** size as the two opening tiers. Reviewers 15–24 were given this final two-role schema. The earlier larger-signoff suggestions are not the final specification.

The parent separately reported actual bundled-font canvas measurements at 100px: PJS weight700 advances of approximately 301.8px for FROM, 705.1px for FIRST LEAD TO and 460.1px for INVOICE; PJS weight800 PAID advance approximately 234.7px and visible cap height approximately 75px. Its proposed focal tracking is −.035em; modest signoff tracking is .06em. These are parent-supplied measurements and choices, not independently executed by this audit.

## Necessary adaptation and remaining fidelity difference

The reference’s broad lower three lines cannot all retain their exact relative widths with different words and the required Plus Jakarta Sans face. PAID has different letters and counters from ONE; INVOICE. is shorter than CLEAR VISION. With equal supporting sizes, the final signoff is naturally much narrower than PAID.

Keep that natural variation. Prioritize the four-role cadence, single focal word, consistent supporting cap heights, weight relationship and shared left edge. Do not enlarge the signoff again or distort glyphs merely to make a rectangular right edge. The final reviewer identifies this different block silhouette as the remaining reference-fidelity limitation; the direction is stronger, but it is not an identical font/word silhouette or pixel-perfect reproduction.

## Texture, color and whitespace

Use the existing warm ivory, ink, plum and rose palette. The reference’s blue canvas, logo and skyline are not part of this copy-block change. The large letters should remain an opaque, heavy silhouette with clean counters. Faint clipped orthogonal fragments can recall the architectural drawing: short rules, partial rectangles and offset verticals, with quiet variation in density. Keep the setup, signoff and body copy solid.

External drafting lines should remain lower contrast and much thinner than the letters. Vary their extensions and emphasize PAID’s cap/baseline rather than surrounding every row with a repeated box. A few open intersections can supply the construction character; avoid measurement numbers, extra labels, heavy outlines, shadows, glow or decorative additions unrelated to the typography correction. The strongest improvement comes from the type composition itself.

The poster’s broad outer negative space is not a model for website hero padding. Keep the four tiers locally cohesive, judge gaps by visible cap edges, and avoid an oversized pocket around PAID. Do not impose a fixed hero height or conceal content. The reference has no comparable prose paragraph, so introduction spacing and wrapping must be decided from the portfolio’s actual reading layout. Keep its complete wording at 16px, below the h1, on the shared left edge.

## Exact roster

| No. | Canonical reviewer | Focus |
| --- | --- | --- |
| 01 | `/root/type34_reference_orchestrator/image01_four_tier_composition` | Four-tier composition and exact-copy mapping |
| 02 | `/root/type34_reference_orchestrator/image02_capheight_width` | Visible capital-height and width ratios |
| 03 | `/root/type34_reference_orchestrator/image03_weight_tracking` | Weight, tracking and letter density |
| 04 | `/root/type34_reference_orchestrator/image04_uppercase_optics` | Uppercase geometry and optical alignment |
| 05 | `/root/type34_reference_orchestrator/image05_vertical_rhythm` | Visible gaps and line-box rhythm |
| 06 | `/root/type34_reference_orchestrator/image06_line_width_ratios` | Relative row widths and natural adaptation |
| 07 | `/root/type34_reference_orchestrator/image07_shared_left_edge` | Shared ink edge and registration datum |
| 08 | `/root/type34_reference_orchestrator/image08_visual_center` | Whole-block gravity and centering |
| 09 | `/root/type34_reference_orchestrator/image09_signoff_role` | Fourth headline tier versus body paragraph |
| 10 | `/root/type34_reference_orchestrator/image10_sentence_flow` | Reading order and sentence cadence |
| 11 | `/root/type34_reference_orchestrator/image11_phone320_composition` | 320px adaptation priorities |
| 12 | `/root/type34_reference_orchestrator/image12_phone390_composition` | 390px adaptation priorities |
| 13 | `/root/type34_reference_orchestrator/image13_tablet_transition` | Responsive hierarchy continuity |
| 14 | `/root/type34_reference_orchestrator/image14_desktop_block` | Desktop mass and cadence |
| 15 | `/root/type34_reference_orchestrator/image15_glyph_texture` | Interior architectural detail and clean glyphs |
| 16 | `/root/type34_reference_orchestrator/image16_drafting_registration` | Open guides and extension geometry |
| 17 | `/root/type34_reference_orchestrator/image17_light_palette_type` | Light-palette foreground hierarchy |
| 18 | `/root/type34_reference_orchestrator/image18_dark_palette_type` | Dark-palette hierarchy; corrected follow-up |
| 19 | `/root/type34_reference_orchestrator/image19_intro_integration` | Full prose introduction below the headline |
| 20 | `/root/type34_reference_orchestrator/image20_whitespace_density` | Local density versus outer poster canvas |
| 21 | `/root/type34_reference_orchestrator/image21_natural_letterforms` | Natural glyphs and unavoidable differences |
| 22 | `/root/type34_reference_orchestrator/image22_v33_mismatch` | Material v33 typography mismatch |
| 23 | `/root/type34_reference_orchestrator/image23_print_taste` | Restrained print taste and priorities |
| 24 | `/root/type34_reference_orchestrator/image24_final_synthesis` | Final independent direction and fidelity risk |

## Findings by reviewer

### 01 — Four-tier composition

Preferred FROM / FIRST LEAD TO / PAID / INVOICE. as the closest exact-copy mapping. The opening, long setup, giant third word and substantial signoff form one headline. Estimated supporting/focal height relationship about 1:1:4:1. The prose introduction cannot replace the fourth headline tier. Preserve natural widths rather than stretching the shorter signoff.

### 02 — Cap height and width

Estimated the image bounds tabulated above. A compact four-letter PAID can carry more focal height within the available width than seven-letter INVOICE. Uppercase is important to comparing capital heights; lowercase paid introduces an ascender/descender and a dot. Exact reference widths and equal supporting heights cannot both be forced with the changed words.

### 03 — Weight and tracking

The reference’s supporting rows are confidently bold, not light. Recommended PJS 700 supporting rows, 800 focal, modest supporting tracking and focal tracking around −.035em as a starting point. Avoid nonuniform scale transforms that distort counters and strokes. Suggested support caps about 23–26% of the focal cap height.

### 04 — Uppercase optics

Preferred uppercase PAID to lowercase paid or the long INVOICE focal word. Its straight stems, narrow I and common cap boundaries form a stronger rectangular silhouette. Align visible stems, allow natural curve/apex overshoot, and avoid extreme tracking or scaling to equalize right edges. Preserve original sentence text and punctuation beneath CSS uppercase.

### 05 — Vertical rhythm

Estimated ink gaps of 32–33,25–27 and30–32px. The focal row’s larger font metrics mean identical CSS gaps do not necessarily yield consistent visible gaps. Adjust row leading and spacing without clipping or a whole-stack vertical transform. Intro spacing is an adaptation rather than a reference measurement; the coordinator retains it after the completed headline.

### 06 — Width hierarchy

Estimated row-width ratios of .44:1:1:1.04. Prioritize a short opening, broad setup and dominant focal word. The shorter INVOICE signoff should retain its natural span; a 55–75% relative width was considered a reasonable starting allowance. Do not force it across the full measure through stretching or extreme tracking.

### 07 — Shared left edge

Observed only a small spread in visible left edges, roughly x147–154. The construction guide at about x135 remains outside the ink. F/F/P/I initial stems should need at most small measured side-bearing corrections. All four tiers and the introduction should share an optical anchor; no independent row centering.

### 08 — Whole-block center

Estimated the headline midpoint around x355 in a 736px image, close to canvas center. Center the unit to its widest rendered tier, then retain internal left alignment. Any optical correction should be small and justified by an actual render. The intro must not redefine headline centering.

### 09 — Signoff role

CLEAR VISION closes the giant ONE as a substantial headline tier. INVOICE. needs that same role beneath PAID. A 16px paragraph would not provide the missing headline structure; the complete body introduction follows after the h1.

### 10 — Sentence flow

Confirmed the mapping reads as a continuous unchanged promise, with FIRST LEAD TO kept together and PAID receiving emphasis before INVOICE completes the thought. No additional word, label or claim is required. The intro follows the completed four-tier headline.

### 11 — 320px adaptation

Supported centered assembly/shared left edge and the proposed 24/96px support/focal relationship. At the earlier 32px signoff proposal, noted that the signoff would be stronger than the reference, though a plausible adaptation. Recommended sparse guides and separation between headline and prose. Did not claim actual phone fit.

### 12 — 390px adaptation

Confirmed the four-tier sequence and shared edge. Noted that the reference’s supporting and closing lines have similar capital heights; the earlier larger signoff introduced an extra scale. This observation supports the later equal-support-size refinement. No rendered 390px measurement was performed.

### 13 — Tablet continuity

Recommended retaining the four-tier composition at normal sizes and interpolating support/focal sizes together. Reviewed the earlier 32→48px signoff alternative; that part is superseded by the final equal24→40px supporting size. Prioritize smooth hierarchy, proportional gaps and natural letterforms. Enlarged-text handling remains the root’s implementation check.

### 14 — Desktop mass

Supported the move from a wide final focal word to a compact third-row PAID. Accepted the parent’s approximate 353px focal-width prediction as a design input, not an independently measured result. Its 48px signoff suggestion belonged to the considered alternative and is superseded by the final 40px maximum. Keep the fourth row attached and the paragraph separate.

### 15 — Interior texture

The reference preserves strong glyph silhouettes while faint orthogonal fragments sit inside their strokes. Recommended opaque focal fill, clean P/A/D counters, sparse partial rectangles and offset rules, quiet uneven density and reduced detail at smaller sizes. Explicitly supported the final equal-support-tier schema.

### 16 — Drafting registration

Use open cap/baseline registrations, varied horizontal extensions and sparse vertical guides outside ink edges. A few intersections are enough; do not mark every corner or connect a closed frame. Emphasize PAID’s boundaries without measurement labels. Explicitly supported the final two-role scale.

### 17 — Light palette

Keep warm ivory, strong ink and restrained plum detail. The reviewer offered ink-colored focal lettering as one palette option; the project’s established plum focal treatment remains the parent’s design choice. The transferable requirement is a solid decisive silhouette, faint internal detail and clean supporting text, without a new white panel or blue canvas.

### 18 — Dark palette, corrected

The first response contained an internal contradiction, stating the correct 4:1 scale and then suggesting that PAID and INVOICE should both be large. The orchestrator challenged this explicitly. The same reviewer corrected the recommendation: PAID alone is 96→160px; FROM, FIRST LEAD TO and INVOICE. all remain 24→40px. Its final recommendation uses ivory supporting text, rose PAID, plum charcoal surroundings, faint clipped detail and no glow/frame. This was a follow-up, not an extra reviewer.

### 19 — Intro integration

Observed that the reference has no prose paragraph, so paragraph width/spacing cannot be sourced from the poster. Preserve the complete introduction below INVOICE. at 16px regular, around 1.5 leading, aligned to the headline edge. Its suggested reading measure and wrapping are starting points for actual layout, not validated requirements.

### 20 — Whitespace density

Distinguished compact local headline grouping from the poster’s large outer canvas. The oversized word does not receive an oversized surrounding gap. Keep gaps modest, allow natural responsive height and avoid hidden content or fixed-height hero framing. Do not import the poster’s excess exterior whitespace into the page.

### 21 — Natural letterforms

Supported the final two-role size scheme without scaleX/scaleY or forced fitting. PAID/ONE differ in letter count, curved forms, counters and silhouette; the supporting phrases also have different natural spans. Accept those differences while preserving cadence, weight and alignment. This is not identical font identification or reproduction.

### 22 — V33 mismatch

Identified the material issue as three rows with a dominant final word versus the reference’s four rows with a dominant third word. Restoring a substantial lower signoff and equal supporting scale is the key correction. Grid decoration alone cannot solve it. Recommended no unrelated aesthetic additions.

### 23 — Print taste

Prioritized one overwhelmingly large word, three consistent supporting rows, heavy natural letterforms and close stacking. Color and texture should remain restrained so typography supplies the interest. Warned against decorative outlines, shadows, stretching and extra rulers/illustrations. Keep the 16px introduction as prose below the headline.

### 24 — Final synthesis

Recommended proceeding with the final four-tier direction. It is materially closer in cadence, hierarchy and alignment. The remaining fidelity risk is the different relative line widths: equal-size natural PJS supporting lines will not span the same widths as the reference. This is an unavoidable constraint of different copy/font and does not justify distortion or a larger signoff. No pixel-perfect or rendered-fit claim was made.

## Parent browser observations, separate from this review track

During coordination, the root reported actual normal-size browser checks at 320, 390, 560, 561, 767 and 1280px. It reported all four rows unbroken, center offset at most 0.02px, and the complete introduction in three balanced phone lines or two desktop lines. These are parent-reported observations, not independently performed by these reviewers.

The same message identified a concrete unresolved 200% root-text case at 320px: PAID split by letters and the final period after invoice wrapped. The parent was fixing that with container-aware font ceilings while retaining the normal two-role schema. This audit does not label that enlarged-text case passed. Final source, accessibility behavior, screenshots and browser acceptance belong to the root’s implementation/verification record.

## Final disposition

The reference-reading track recommends retaining the four-tier correction as a structural foundation, but places visual fidelity on hold after the latest user steering. The candidate must address the constructed stroke detail and explicitly assess its materially different supporting-row widths and cap ratio. No additional copy or unrelated visual element is justified. Preserve the exact approved sentence, the full 16px introduction and all protected surrounding components. Final acceptance must use the actual responsive implementation and the root’s verification evidence; this audit does not certify a ditto match.
