# Reference reader roster

Exactly **24 distinct child agents** completed reference reviews. They ran in bounded waves with **at most two reader children active concurrently**; this is not a claim of 24 simultaneous readers. The coordinator also personally viewed the reference and read the brief, native footer, actual palette, and supplied guideline.

Every numbered note records that its named reader personally called **view_image** on the PNG and personally read the full brief, native footer functions, actual palette, and typography guidance. The notes and completed agent responses provide the recorded inspection evidence; the individual agent threads contain the original execution traces. Readers 17–24 also assessed the evolving implementation contract, and reader 20 amended its existing note after the scoped breakout decision. These reviews did not perform browser tests or production edits.

Canonical agent prefix for every exact task name below: **/root/footer47_reference_orchestrator/**. Full names, absolute note paths, word counts, evidence status, and recommendations are also preserved in **roster.json**.

| # | Facet | Actual task name | Note | Recommendation |
| --- | --- | --- | --- | --- |
| 01 | composition | reference01_composition | [01-composition.md](01-composition.md) | Use a dark stage, faint existing-brand lettering and an overlapping opaque sheet; translate the reference structure to the exact sparse content. |
| 02 | stage proportions | reference02_stage_proportions | [02-stage-proportions.md](02-stage-proportions.md) | Start near 82–84% desktop sheet width and 90–92% phone width; preserve dark headroom and a slim base while allowing content-driven height. |
| 03 | watermark form | reference03_watermark_form | [03-watermark-form.md](03-watermark-form.md) | Use the existing LetsAimIt identity, not new DM initials, as centered aria-hidden lettering occupying about 88–94% of the stage width. |
| 04 | dotted texture | reference04_dotted_texture | [04-dotted-texture.md](04-dotted-texture.md) | Clip a subtle 3px blush dot lattice to the letterforms; provide a faint solid-text fallback and keep real text undotted. |
| 05 | sheet overlap | reference05_sheet_overlap | [05-sheet-overlap.md](05-sheet-overlap.md) | Keep the sheet in normal flow over an absolutely positioned atmosphere layer, hiding roughly the lower quarter of the glyph area. |
| 06 | notch geometry | reference06_notch_geometry | [06-notch-geometry.md](06-notch-geometry.md) | Use a shallow broad central depression with short angled shoulders; shape only a decorative cap, never real content. |
| 07 | brand position | reference07_brand_position | [07-brand-position.md](07-brand-position.md) | Keep the authentic 22px logo and 24px LetsAimIt in a compact upper-left row aligned to the first column. |
| 08 | columns | reference08_columns | [08-columns.md](08-columns.md) | Use four unheaded desktop groups with tracks near 1fr 1.35fr 1fr 1fr, then reflow in source order. |
| 09 | divider accents | reference09_divider_accents | [09-divider-accents.md](09-divider-accents.md) | Add three 1px gutter rules with tiny endpoint crosses on desktop; remove vertical accents when columns reflow. |
| 10 | legal row | reference10_legal_row | [10-legal-row.md](10-legal-row.md) | Keep company and location together, exact copyright below the fine rule, and Privacy as the existing button. |
| 11 | social/action placement | reference11_social_actions | [11-social-actions.md](11-social-actions.md) | Show LinkedIn and Email labels with genuine assets; pair Privacy and Back to top separately without duplicating a lower icon row. |
| 12 | 24px role | reference12_role24 | [12-role24.md](12-role24.md) | Use 1.5rem only for the readable authentic brand/focus identity; giant lettering remains optical decoration. |
| 13 | 16px role | reference13_role16 | [13-role16.md](13-role16.md) | Use 1rem for Home and Services with stacked 44px minimum targets and aligned visible baselines. |
| 14 | 14px role | reference14_role14 | [14-role14.md](14-role14.md) | Use .875rem for support, actions and legal text, with natural wrapping and explicit footer ownership. |
| 15 | light palette | reference15_light_palette | [15-light-palette.md](15-light-palette.md) | Use #221C24 stage, #FFFAF4 sheet, #231E20 ink, #574F53 muted text and #66254F accent locally. |
| 16 | dark palette | reference16_dark_palette | [16-dark-palette.md](16-dark-palette.md) | Use #2E272D sheet with a restrained rose boundary over #221C24; preserve theme tokens and genuine dark assets. |
| 17 | phone 320 | reference17_phone320 | [17-phone320.md](17-phone320.md) | Reduce decoration to about 70–90px headroom and decide column count from actual sheet space and complete action width. |
| 18 | phone 390 | reference18_phone390 | [18-phone390.md](18-phone390.md) | Use a compact two-column arrangement when content fits, with full-width brand/copyright and natural enlarged-text fallback. |
| 19 | tablet | reference19_tablet | [19-tablet.md](19-tablet.md) | Use a source-order two-by-two grid and assess usable inner width, because the query container is the outer footer. |
| 20 | desktop centering | reference20_desktop_center | [20-desktop-center.md](20-desktop-center.md) | Apply the explicitly authorized footer-only centered breakout; preserve the page parent and verify actual viewport bounds. |
| 21 | enlarged text | reference21_enlarged_text | [21-enlarged-text.md](21-enlarged-text.md) | Permit a shrinkable brand text span with emergency breaking and natural icon-plus-label wrapping at enlarged root sizes. |
| 22 | content fidelity | reference22_content_fidelity | [22-content-fidelity.md](22-content-fidelity.md) | Preserve exact destinations, accessible names, escaped contact values, theme assets, legal strings and Privacy hook. |
| 23 | accessibility | reference23_accessibility | [23-accessibility.md](23-accessibility.md) | Keep decoration hidden/noninteractive, retain semantic order and names, preserve 44px targets and unobstructed 3px focus. |
| 24 | first-visit clarity | reference24_first_visit_clarity | [24-first-visit-clarity.md](24-first-visit-clarity.md) | Align the readable brand and first visible lines; keep action labels literal and the giant watermark faint and noninteractive. |

## Validation and resolved findings

All 24 numbered notes exist, all task names are distinct, all notes are no more than 350 words, and all record the required personal inspection. A capacity-rejected reader 21 spawn attempt created no extra agent; its successful retry followed reader 19 completion. Reader20's follow-up used the same existing agent, so the distinct reader count remains 24.

The initial composition notes considered integrating brand/company in the first column. The chosen design follows the brand-position and column readers: a separate compact brand row above four unheaded groups. The final desktop decision explicitly permits only the footer to use the existing engagement-style centered breakout; it does not widen the page parent or change global reading widths.

A source-cascade correction is retained here: some early notes mention the old base stylesheet's 13px legal/privacy declarations. The coordinator and reader 19 verified that current dist/pages.css already overrides those to .875rem/14px. The final implementation contract correctly preserves the 14px role.

See **SYNTHESIS.md** for the integrated recommendation and remaining measurements required during implementation.
