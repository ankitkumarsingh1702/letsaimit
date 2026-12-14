# Reference image audit — Dhiraj portfolio

## Scope and method

User confirmed the full hero components and all main section titles. Unrelated section content and layouts remain outside scope. The existing selection frame and corner handles are being replaced by a reference-led treatment.

Reference: `/workspace/scratch/ebccf2f20296/upload/image(20261213-112604).png` (736 × 920). Every reviewer listed below was instructed to inspect that actual image using `view_image`; findings came from their image review. No reviewer performed browser tests, edits, deployments, or web research.

Orchestrator: `/root/reference_orchestrator`. Exactly 24 distinct image-review agents completed, in 12 waves of at most two active children. The full name of each reviewer below is `/root/reference_orchestrator/` followed by its listed agent name.

## Image observations

The dominant motif is two equal-width, borderless rounded bands, approximately 77% of the canvas width and 12–13% of its height each. Their narrow gap binds two lines into one promise. Angled paper labels add secondary context around the edges. Large outer whitespace is appropriate to a poster, but should compress in the real website. The reference is not a specification for copying its font, Atin identity, pure-white canvas, blue palette, or playful pencil/cursor decoration.

## Review roster and findings

| # | Agent | Focus | Findings and implementation advice |
| --- | --- | --- | --- |
| 01 | `image01_composition` | Composition ratios | Bands share a stable centerline, roughly 77% width, with about 14–15px gap in the source image. Keep responsive text in document flow; reserve overlap/rotation for hero and simplify on phones. |
| 02 | `image02_bands` | Band geometry | Full semicircular ends, no borders/shadows; similar width and height. Use two level capsules with lavender/honey, restrained padding and a small gap; shared titles get only a compact accent. |
| 03 | `image03_type_rhythm` | Typography rhythm | Large x-height, strong headline weight, lighter secondary labels. Transfer scale/contrast rather than cartoon letterforms. Suggested hero weight 750–800. Its proposed section weight 700 is dissent against the current 500 schema and requires deliberate evaluation rather than automatic adoption. |
| 04 | `image04_hierarchy` | Spatial hierarchy | Bands form one promise; labels are secondary. Reference has no real CTA model. Follow the hero with a clear 16px offer sentence and actual primary/secondary actions; keep portrait secondary. |
| 05 | `image05_labels` | Offset paper labels | Rectangular cutouts use simple dark borders; overlap/rotation produce character. Use one role label, about −3°, warm paper and 1px border; avoid text/face collisions and reserve rotated bounds. |
| 06 | `image06_space` | Negative space | Tight internal grouping is transferable; large logo gap and lower empty area are poster-specific. Suggested 16–20px headline-to-intro, 12–16px intro-to-CTA, and compact transition to next content. |
| 07 | `image07_palette` | Palette translation | Confidence comes from solid dark ink over opaque soft bands. Use #BAA0D3 lavender and #F7C66A honey with #231E20 ink; keep the surface warm paper and avoid tinting every section. |
| 08 | `image08_dark` | Dark theme | Retain dark ink on the colored bands in both themes. Surrounding dark paper and pale body ink should stay continuous; use a dark-paper role label with a quiet pale border, not a large bright panel. |
| 09 | `image09_phone320` | 320px phone | Do not scale the poster as one image. Preserve whole phrases and reserved label/portrait space in natural flow. Suggested 28px H1 and 16px gutters are starting proposals, not measured browser results. |
| 10 | `image10_phone390` | 390px phone | Keep CTA visible and avoid importing the poster's logo gap. Suggested 34px H1 and 20px gutters need real validation. Portrait-after-CTA order is an optional layout suggestion, not consensus. |
| 11 | `image11_tablet` | Tablet | A centered single-column hero avoids intermediate-width dead space; cap its width rather than enlarging everything. Suggested 40–48px tablet H1 remains a proposal; main section sizes stay 24/22. |
| 12 | `image12_desktop` | Desktop | Compact desktop hero should expose next content near the fold. Suggested 40–44px headline is close to the current role. A proposed 58/42 portrait split differs from the stronger centered composition consensus and is not an implementation requirement. |
| 13 | `image13_center` | Optical center | Equal-band centerline provides stability; offset accessories balance by weight. Center each complete section-title text line, not only its highlighted fragment; decorative bounds must not shift layout or overflow. |
| 14 | `image14_semantics` | Reading order | The reference's scattered words require assembly. Keep one h1 with the complete phrase in source order and a separate advisor label. Preserve live readable text, meaningful heading levels and decorative accessibility handling. |
| 15 | `image15_grain` | Tactile material | Visible source is mostly smooth white with a fine grid, not fibrous paper. Warm grain is a deliberate portfolio adaptation. Keep it fine and unified; preserve crisp reading ink and the original portrait. |
| 16 | `image16_grid` | Grid treatment | Source cells are approximately 74 × 77px, with no emphasized axes. A faint large-cell, hero-only fading grid may support the design; avoid patterned wallpaper behind every title. |
| 17 | `image17_borders` | Edges and outlines | Capsules are borderless and shadowless; labels have continuous outlines without selection handles. Reserve the closed paper border for one hero role label. Repeated bordered section labels would recreate the rejected boxed rhythm. |
| 18 | `image18_contrast` | Ink contrast | Reported calculated ink contrast is 7.09:1 on lavender and 10.36:1 on honey; these are color calculations, not browser measurements. Opaque fills keep words readable. Its capsule-on-every-title suggestion is a minority alternative to the quieter shared motif. |
| 19 | `image19_restraint` | Consulting translation | Preserve the two-band relationship and one paper label, not the year, pencil, cursor or sparkles. Dhiraj's original portrait supplies the human presence. Shared headings remain quieter and unboxed. |
| 20 | `image20_accessibility` | Accessibility | Keep one semantic h1 and live words; let capsules grow/reflow for enlarged text. Avoid forced nowrap and clipping. Decorative shapes must be hidden from accessibility APIs, with forced-color and reduced-motion handling. |
| 21 | `image21_content` | Content fidelity | Preserve the full existing headline, advisor label, original intro and two CTAs. Reference year, tools promise and separate Let's label are substantive foreign copy and must not transfer. Keep the intro continuous, not scattered into cutouts. |
| 22 | `image22_differentiation` | Hero vs section hierarchy | Hero may combine full fills and the role label. All eight main section titles should use a narrow underlay or short stroke without enclosure, consistent placement and weight; avoid eight miniature hero posters. |
| 23 | `image23_identity` | Brand identity | Two bands suit the lead-to-invoice story. Cartoon lettering, extra labels, pencil and cursor do not fit advisory authority. Preserve Dhiraj's identity, portrait, Plus Jakarta Sans, original destinations and supplied claims. |
| 24 | `image24_synthesis` | Overall restraint | Transfer the equal-width stacked bands, narrow gap and one offset paper label. Likely overdesign failure is repeating hero capsules, tilted labels and doodles on every section and flattening the hierarchy. |

## Consolidated consensus

Keep the original hero phrase, original portrait, bundled Plus Jakarta Sans and portfolio identity. Use a lavender/honey two-band promise on the continuous warm paper canvas; one modest independent-advisor paper label gives the assembled quality. Keep the offer sentence and actions visible below. Use a quieter common motif for section titles, preserving the existing type sizes and avoiding repeated miniature posters.

1. **Reference fidelity:** retain the relationship of two nearly equal, level, borderless full capsules; a small inter-band gap; bold dark readable text; and one light secondary paper annotation. The exact phrase stays in one semantic h1.
2. **Portfolio material:** keep warm paper and fine existing grain. The visible reference grid is coarse and faint; a grid adaptation should be local to the hero, not added behind every section. Texture is behind reading ink. No pure-white page canvas is needed.
3. **Hierarchy:** hero is the most expressive object. Main section titles remain compact, centered as complete text, and unboxed. Use a narrow underlay or quiet accent stroke instead of selection frames or corner handles.
4. **Responsive behavior:** let text and bands remain in normal flow, grow for enlarged text and retain safe decorative bounds. Fit complete phrases at ordinary phone sizes without freezing the layout with clipping or permanent nowrap. Compress the poster's outer blank margins for the real webpage.
5. **Identity and content:** use the original portrait, the existing advisory claim and actual CTA destinations. Do not transfer Atin identity, campaign year, tools promise, pencil/cursor/sparkles, Hushh product language or invented statistics.

## Dissent and proposals requiring validation

- A reviewer suggested 700-weight main section titles. Existing 500-weight section schema remains the current authority unless the implementation deliberately tests and selects a change.
- Some reviewers suggested full capsule bands on each main section title. Most favored quieter unboxed underlays or strokes; repeating the hero composition risks recreating the rejected repetitive-heading problem.
- Suggested phone sizes/gutters varied (28px at 320px, 34px at 390px; 16–20px gutters). These are image-derived starting points, not measured values or reasons to replace existing 24px gutters if the actual text fits.
- Portrait positioning proposals differed. One reviewer suggested a desktop 58/42 split, while others preferred a centered stack with the portrait after the introduction or CTA. The common requirement is a stable centered headline and a clear actual offer, not a specific new grid.
- Hero font proposals ranged around 40–48px on tablet/desktop. They do not authorize uncontrolled enlargement of ordinary section text.

## Verification limits

These are real image reviews and design recommendations. They are not responsive browser checks, physical-device coverage, screenshots of the revised site, build results, or deployment proof. The color-contrast figures above are a reviewer-reported calculation using the supplied opaque colors. Root must validate the actual implemented composition, browser wrapping, colors and scope separately.

## Completion

Completed: **24 distinct image-review agents plus one reference orchestrator**, all in this task's reference track. All 24 returned their findings. No production files were changed by this track. Only this intermediate audit was written by the orchestrator.
