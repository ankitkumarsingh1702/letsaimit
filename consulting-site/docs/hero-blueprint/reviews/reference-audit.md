# Blueprint reference audit

Date: 2026-12-13

Coordinating agent: `/root/blueprint_reference_orchestrator`

## Scope and evidence

This track completed **24 distinct, newly spawned reference-reading reviewers** for the supplied blueprint poster. They were launched in **12 initial pairs**, with no more than two reviewer children active at once. The hierarchy and lettering-scale reviewers received one further comparison task after the third pair completed; those were follow-ups to the same agents, not additional reviewers. No reviewers from earlier turns are counted.

Every reviewer was assigned to inspect the actual local image through `view_image` and reported the inspected path:

`/workspace/scratch/ebccf2f20296/upload/image(20261213-120829).png`

The orchestrator also inspected the image directly and read the relevant existing hero source and the supplied guideline. Source references were:

- `/workspace/scratch/ebccf2f20296/dhiraj-portfolio/.sites-checkout/build.mjs`
- `/workspace/scratch/ebccf2f20296/dhiraj-portfolio/.sites-checkout/dist/hero-editorial.css`
- `/workspace/scratch/ebccf2f20296/upload/husshdesignguideline(4).txt`

The supplied published baseline was v32, SHA `a206c8dd6e0fcc932d0f0a6ab5cebfd8747e6caf`. Initial source inspection showed two equally sized, rounded headline bands, with a 44px desktop / 32px phone display role and a 16px introduction. This track provides reference and source review only. It performed no browser work, builds, source mutations, or deployments and makes no claim of rendered responsive or assistive-technology verification. The only artifact written by this track is this audit.

Only the hero headline and following introduction are in scope:

> From first lead to paid invoice.

> I’m Dhiraj. I help software companies connect pricing, sales quotes and billing.

The portrait, existing role label, CTA markup and styling, all other content, and every other section heading remain protected. The guideline contributes palette and typography principles only. Its Agent One identity, footer specification, and older selection-handle pattern do not override the current project.

## Synthesis and clear preference

Use a **centered overall assembly with one shared internal left edge**, with the headline arranged as:

1. Smaller: “From first lead”
2. Smaller: “to paid”
3. Dominant: “invoice.”

The hierarchy, lettering-scale, and copy-fidelity reviewers all explicitly preferred this arrangement after comparing it with a smaller “From first lead to” above a large “paid invoice.” The one-word conclusion more closely reproduces the reference’s single dominant “ONE” and gives a more stable basis for phone layouts. Preserve one live-text `h1`, the complete sentence, literal spaces between spans, and the final period. Sentence case is consistent with the existing portfolio copy; no wording change is required to achieve the reference hierarchy.

Place the full introduction below the headline at **16px**, with natural wrapping, comfortable line spacing, and the same internal alignment. Its relationship to the large word can borrow the reference’s attached lower supporting line, while retaining normal prose readability.

Borrow the reference’s **open orthogonal drafting geometry**, quiet paper grain, tight headline grouping, and generous surrounding space. Fine guides may extend beyond the text, but they must be decorative and positioned independently of the text’s layout width. Use only sparse unlabeled rules and short ticks. Do not introduce numeric dimensions, fake specifications, a skyline, the reference logo, additional claims, emojis, or Agent One identity. Avoid closed headline boxes, thick outlines, selection handles, and the current equal pill-band treatment.

Translate the palette into warm ivory and plum, with restrained rose and honey accents. Keep foreground letters crisp and solid; the grain and fine geometry should remain quieter than the words. In dark mode, use deep plum with warm ivory foregrounds and subdued rose guides. Introductory prose should remain free of distracting texture.

Constrain optical sizing to the hero and to the actual available width. Reviewers offered different numeric size ranges, but **none of those ranges was measured in a browser**. Their common recommendation is a clear size relationship, bounded growth, visible punctuation, and no clipping. Keep the remaining site’s typography unchanged. At 320px, existing 24px gutters leave 272px; at 390px they leave 342px. Verify the final font fit, text growth, and the transition around the existing 560px breakpoint during the implementation track.

## Exact roster

| Initial pair | Canonical reviewer name | Focus |
| --- | --- | --- |
| 1 | `/root/blueprint_reference_orchestrator/review_01_composition` | Composition |
| 1 | `/root/blueprint_reference_orchestrator/review_02_hierarchy` | Hierarchy |
| 2 | `/root/blueprint_reference_orchestrator/review_03_lettering_scale` | Lettering scale |
| 2 | `/root/blueprint_reference_orchestrator/review_04_drafting_geometry` | Drafting line geometry |
| 3 | `/root/blueprint_reference_orchestrator/review_05_dimension_marks` | Dimension marks |
| 3 | `/root/blueprint_reference_orchestrator/review_06_texture` | Texture |
| 4 | `/root/blueprint_reference_orchestrator/review_07_foreground_ink` | Foreground ink |
| 4 | `/root/blueprint_reference_orchestrator/review_08_palette_translation` | Palette translation |
| 5 | `/root/blueprint_reference_orchestrator/review_09_dark_mode` | Dark mode |
| 5 | `/root/blueprint_reference_orchestrator/review_10_phone_320` | 320px phone |
| 6 | `/root/blueprint_reference_orchestrator/review_11_phone_390` | 390px phone |
| 6 | `/root/blueprint_reference_orchestrator/review_12_tablet` | Tablet |
| 7 | `/root/blueprint_reference_orchestrator/review_13_desktop` | Desktop |
| 7 | `/root/blueprint_reference_orchestrator/review_14_optical_centering` | Optical centering |
| 8 | `/root/blueprint_reference_orchestrator/review_15_reading_order` | Reading order |
| 8 | `/root/blueprint_reference_orchestrator/review_16_live_text_accessibility` | Live-text accessibility |
| 9 | `/root/blueprint_reference_orchestrator/review_17_copy_fidelity` | Copy fidelity |
| 9 | `/root/blueprint_reference_orchestrator/review_18_intro_integration` | Intro integration |
| 10 | `/root/blueprint_reference_orchestrator/review_19_whitespace` | Whitespace |
| 10 | `/root/blueprint_reference_orchestrator/review_20_consulting_relevance` | Consulting relevance |
| 11 | `/root/blueprint_reference_orchestrator/review_21_outline_restraint` | Outline restraint |
| 11 | `/root/blueprint_reference_orchestrator/review_22_no_cta_scope` | No-CTA-change scope |
| 12 | `/root/blueprint_reference_orchestrator/review_23_reference_fidelity` | Reference fidelity |
| 12 | `/root/blueprint_reference_orchestrator/review_24_final_synthesis` | Final synthesis |

## Findings by reviewer

### 01 — Composition

The reference concentrates attention in one compact typographic assembly: two smaller introductory lines lead into the oversized “ONE,” followed by a supporting line. Shared edges and closely placed construction rules make these lines read as one composition. Generous surrounding space keeps the block dominant. The reviewer recommended replacing equal rounded headline bands with one unified, internally left-aligned composition and retaining the introduction immediately below at a readable 16px. The initial recommendation used a large “paid invoice.”; the later explicit comparison by hierarchy, scale, and copy reviewers refined this to one dominant “invoice.” Preserve the portrait and CTA.

### 02 — Hierarchy

The poster’s hierarchy comes from one dominant word several times taller than the surrounding uppercase lines, while shared left alignment keeps the composition coherent. The initial suggestion was a compact “From first lead to” above a larger “paid invoice.” After the parent supplied both alternatives, the reviewer clearly preferred the three-tier option with a single dominant “invoice.” This reproduces the reference’s one unbroken display word and fits phones more reliably. Center the complete composition, preserve its internal left alignment, and retain natural spaces between the headline’s live-text spans. Initial size ranges were proposals, not measurements.

### 03 — Lettering scale

The reference makes “ONE” dramatically taller than the surrounding uppercase lines; aligned edges and fine construction rules keep the scale contrast controlled. The first report called for a bounded increase over the existing 44px desktop / 32px phone values rather than an uncontrolled enlargement. On explicit comparison, the reviewer preferred small “From first lead” and “to paid” above a larger “invoice.” because one dominant word more faithfully expresses the reference and provides a stronger basis for 320px and 390px layouts. Keep the full introduction at 16px and literal sentence spaces in the DOM. Final sizing needs rendered font-fit evidence.

### 04 — Drafting line geometry

Thin, pale horizontal and vertical construction lines align with lettering edges and gaps between text rows. Several rules extend beyond intersections, creating an incomplete drafting framework rather than closed boxes. Short perpendicular ticks, tiny intersection marks, and paired inward arrowheads establish the measurement character; right-side vertical rules extend above and below the lettering. The recommendation was a restrained, absolutely positioned decorative SVG containing only orthogonal geometry. Use muted plum or rose strokes and omit measurement labels. Mark it `aria-hidden="true"`, give it no pointer interaction, and keep the existing content outside the treatment intact.

### 05 — Dimension marks

The image brackets its headline with fine white construction lines, perpendicular ticks, arrowheads, and feet-and-inches labels. Extended lines cross at text boundaries, making the composition feel drafted. Translate that framing into sparse, low-contrast plum or rose hairlines on warm ivory, with restrained honey accents. Short endpoint ticks can align with the headline’s outer edges, but numbers or labels implying real specifications should not be copied or invented. Keep these marks decorative, noninteractive, and hidden from assistive technology. Reduce their number and extent on phones so the exact headline and introduction remain the visual priority.

### 06 — Texture

The blue canvas has uneven paper grain, faint scuffs, and soft speckling. Inside “ONE,” pale architectural linework provides a second, structured texture; thick white letterforms retain clear outer edges. Smaller lettering is solid. Borrow the paper quality through a restrained decorative grain layer over warm ivory, while retaining selectable HTML headline text with a solid plum fill. At small display sizes, interior linework can compete with readability. Keep the full introduction untextured and preserve CTA, portrait, and remaining content. Texture should support the printed-paper impression without rasterizing the actual wording or compromising glyph contours.

### 07 — Foreground ink

Bright white, heavy lettering dominates the saturated blue field. “ONE” contains faint gray architectural detail but keeps crisp contours, while drafting lines have lower contrast than the words. Translate that hierarchy into solid plum live text on warm ivory. “invoice.” should carry the strongest visual weight; the two smaller setup lines should stay clearly readable. Reserve muted rose or honey for sparse guides behind the assembly and away from glyph edges. Avoid interior texture that degrades the letterforms. Keep the introduction at 16px in a solid readable foreground and leave the portrait, role label, and CTA styling intact.

### 08 — Palette translation

One dominant background, bright oversized lettering, and quieter fine strokes establish the source hierarchy. The transferable feature is the dramatic scale contrast around “ONE.” The reviewer proposed warm ivory `#FAF6F0`, primary ink `#231E20`, and plum `#66254F` for the dominant word, with rose `#F2B6C5` and honey `#F7C66A` used sparingly. Dark surfaces can pair `#241F23` with `#FFF8F5`. Center the hero assembly while left-aligning its contents, using local Plus Jakarta Sans. Preserve the exact introduction, portrait, role label, CTA markup, and all remaining content. These color proposals use the supplied palette rather than introducing the reference’s blue.

### 09 — Dark mode

The reference’s grain, fine light construction lines, and large textured word establish its character. Translate the hierarchy onto deep plum `#241F23` with solid warm ivory `#FFF8F5` lettering, restrained rose rules, and selective honey accents. The reviewer suggested very low grain opacity and subdued rule opacity, concentrated outside the introduction and CTA; these are design suggestions, not measured contrast results. Keep the centered assembly internally left aligned and make “invoice.” the dominant type role. Preserve the full 16px introduction, portrait, role label, CTA markup, and other content. Exclude skyline, measurement labels, logos, and new claims.

### 10 — 320px phone

The poster’s two compact setup lines above a single emphatic word provide a useful structure for a narrow screen. At 320px, existing 24px gutters leave 272px for the assembly. Keep “From first lead” and “to paid” on separate lines, with “invoice.” dominant and its period fully visible. Determine the final size using the loaded local font. Avoid fixed heights, clipping, and negative horizontal offsets. Allow the exact 16px introduction to wrap naturally at normal sentence spaces. Preserve portrait, role label, and CTA. This reviewer explicitly supplied reference guidance only, without a rendered phone verification claim.

### 11 — 390px phone

Two compact setup lines, a dominant word, and fine drafting rules aligned to shared edges define the source hierarchy. At 390px, existing 24px gutters leave 342px for a centered assembly. Use a common internal left edge for all three headline tiers. The reviewer suggested possible setup and display size ranges, conditional on actual font fit; those ranges were not measured. Preserve the exact introduction at 16px and literal spaces between spans. Reduce decoration to a few short, quiet rules. Omit numeric dimensions and skyline imagery. Keep CTA, portrait, role label, and remaining content unchanged.

### 12 — Tablet

The source relies on one oversized word, smaller supporting lines on a shared left edge, and restrained drafting rules. Keep the assembly centered within the existing hero and poster caps, and scale the dominant word smoothly rather than expanding the whole layout. The source-level review identified a breakpoint risk: the existing CSS switches from 80px total horizontal allowance above 560px to 48px at or below 560px, creating a width discontinuity. The implementation should inspect that transition. Keep the introduction at 16px and preserve portrait, role label, CTA styling, natural sentence spaces, and all other content.

### 13 — Desktop

The reference’s compact centered composition has a common internal left edge, two smaller setup lines, and a dominant word. Fine construction guides reinforce that alignment. The reviewer recommended retaining the existing 600px hero cap and 33rem poster cap, keeping the setup lines smaller, and giving “invoice.” a much larger but width-constrained role. Proposed pixel values are unverified sizing hypotheses. Keep the headline tiers close and allow a clear, modest gap before the exact 16px introduction. Retain Plus Jakarta Sans, the warm palette, CTA markup and styling, portrait, role label, and surrounding content. Exclude copied measurement labels, skyline, and logo.

### 14 — Optical centering

The poster balances a compact text mass around a consistent left edge. “IT ALL” remains left aligned above wider lines, while the large “ONE” defines the visual center. Drafting rules extend unevenly without shifting the text alignment. Center one typography wrapper within the hero, sized from the main headline’s width, and align all three headline tiers to its internal left edge. Put guides into a separate absolute decorative layer so their overflow never affects layout width. Assess balance using the visible lettering. Any small optical adjustment should affect the entire assembly rather than individual lines.

### 15 — Reading order

The giant “ONE” attracts attention first, then the aligned stack restores the complete source sentence. This provides a strong visual anchor with an unmistakable reading sequence. The portfolio should likewise retain “From first lead,” then “to paid,” then the dominant live “invoice.” Keep the first two lines close, sufficiently contrasted, and immediately above the dominant word so the visual emphasis does not obscure grammar. Place the unchanged introduction below as one coherent 16px paragraph. Preserve CTA markup, portrait, role label, and later content. The display hierarchy should never rearrange the sentence’s DOM or visual word order.

### 16 — Live-text accessibility

The source’s smaller stacked lines and dominant word can be expressed with one live-text `h1` containing spans for “From first lead,” “to paid,” and “invoice.” Keep literal spaces and punctuation in DOM order. Center the assembly and align the contents left. Retain the introduction at 16px and preserve CTA, portrait, and role label. Give decorative SVG `aria-hidden="true"` and `focusable="false"`. Suppress decoration in forced-colors mode while retaining readable system-colored text. Preserve text selection and allow wrapping and height growth at zoom without clipping. This is source/reference guidance, not an assistive-technology test result.

### 17 — Copy fidelity

The reviewer explicitly preferred the single-word hierarchy: the source centers a complete assembly with smaller opening lines and one dominant “ONE” sharing a left edge. “invoice.” should occupy that role. Preserve the literal sentence “From first lead to paid invoice.”, real spaces between spans, and its final period. Keep “I’m Dhiraj. I help software companies connect pricing, sales quotes and billing.” exactly at the 16px body role. Preserve CTA markup and styling, portrait, role label, remaining copy, local Plus Jakarta Sans, and the existing palette. Exclude skyline, fabricated dimensions, logo, emoji, Agent One identity, and new claims.

### 18 — Intro integration

“CLEAR VISION” appears directly beneath the source’s large “ONE,” sharing its left edge within the main assembly. Borrow that attachment and alignment for the introduction while keeping the full sentence as body prose. Place the exact introductory wording below “invoice.” at 16px in Plus Jakarta Sans, using readable solid ink, comfortable line spacing, and a bounded measure. Allow natural wrapping. Avoid headline-scale prose, colored pills, and decorative emphasis that fragments the sentence. Center the overall assembly while keeping its contents internally left aligned. Preserve the existing CTA markup and styling, portrait, role label, and other content.

### 19 — Whitespace

Closely stacked source lines share one left edge while substantially more open space surrounds the group. The dominant word remains integrated because adjacent lines sit close enough to read as one statement. Apply that spacing hierarchy to the hero: keep the two smaller setup lines close and place “invoice.” below with a small intervening gap. Use a bounded headline width instead of expanding the hero’s vertical footprint unnecessarily. Separate the full introduction with a deliberate larger gap, retaining 16px body copy and normal sentence spaces. Preserve existing CTA spacing, portrait, role label, and surrounding page content.

### 20 — Consulting relevance

Compact text around an oversized word, fine construction guides, and faint plan texture convey precision and hierarchy. The source skyline, measurement annotations, and Opulence logo establish its property identity and should be excluded. Support the existing pricing, quotes, and billing message through disciplined alignment and sparse guide rules alone. Keep the centered assembly on a shared internal left edge, with small “From first lead,” small “to paid,” and dominant “invoice.” Retain the exact 16px introduction, local font, warm palette, CTA markup and styling, portrait, role label, and other content. Do not invent consulting diagrams or new claims.

### 21 — Outline restraint

The source uses fine, pale drafting rules with open ends and lightly marked intersections, not thick enclosing boxes. “ONE” is solid white with faint interior detail rather than outlined display text. Dimension arrows are small, and there are no large square selection handles. Use only a few faint open guides around the shared left edge and baseline. Keep “invoice.” dominant, filled, and live. Avoid enclosing every line, tracing letter contours, adding selection handles, or copying measurements. Preserve exact wording, CTA, portrait, role label, and remaining content. This treatment should distinguish drafted typography from a selected design-editor object.

### 22 — No-CTA-change scope

Apply the source’s small setup lines and dominant word only to the authorized headline. Keep the complete block centered and its lines internally left aligned, using the existing font and palette. Retain the exact introduction at 16px. Every CTA’s markup, typography, colors, spacing, borders, and interaction states must remain intact. Confine drafting decoration to the headline and introduction area so it cannot visually or interactively spill onto the controls. Preserve the portrait, role label, all other headings, and remaining content. The new reference supplies a typographic treatment, not authorization to redesign the site’s controls.

### 23 — Reference fidelity

The weathered blueprint field, bold white stacked typography, and overwhelming “ONE” filled with architectural drawings establish the source. The defining transferable features are dramatic size contrast, tight vertical stacking, and one common left edge within a centered composition. The property logo, skyline, and semantic measurement labels belong to the excluded real-estate theme. Two small lead-in lines followed by live “invoice.” preserve the hierarchy, translated into the existing palette and typeface. The most important visual fidelity check is whether “invoice.” clearly dominates while the exact introduction remains subordinate and readable at its 16px body role.

### 24 — Final synthesis

The source’s disciplined hierarchy is its strongest transferable feature: a centered composition, consistent internal left edge, and one overwhelmingly dominant word. Open drafting lines unite the assembly, while grain adds atmosphere without weakening legibility. Prioritize small “From first lead” and “to paid,” then dominant live “invoice.” Keep the complete sentence in one `h1` with real spaces and the exact 16px introduction beneath. The remaining risk is decorative overload or oversized type compromising responsive fit. Use sparse unlabeled rules, solid ink, and quiet texture. Preserve CTA, portrait, role label, and surrounding content.

## Evidence limits and implementation handoff

All 24 reviewers completed the assigned new image-reading task. Their agreement establishes a coherent reference direction; it does not establish the final CSS’s rendered fit or accessibility behavior. The implementation track should use actual rendering to settle display sizes, confirm the final period and guide extents fit at narrow widths, and verify dark mode, text growth, forced colors, exact copy, and preservation of the protected content. This review track did not modify the site or deploy it.
