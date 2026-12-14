# Results reference audit: 24 distinct readers

Completed 2026-12-13. All 24 reader tasks were separately spawned, with no more than two readers active concurrently. Every reader confirmed actual viewing of the supplied PNG using `view_image` and reading the complete supplied guideline before analysis. Content-focused readers also read the relevant native source. The coordinator also viewed the image and read the guideline.

This audit covers the supplied reference and source. It makes no claim of browser validation. Readers edited only their individual review notes; no production files were changed by this audit team. All 24 notes have been checked against the 150-word limit.

Later title clarification: the user requires the headline to remain entirely unchanged, including its existing 24px desktop / 22px phone behavior. This supersedes earlier reader suggestions that assumed 24px at every viewport. See [the draft audit](../DRAFT-audit.md) for accepted refinements and resolved disagreements.

## Actual reader roster

| No. | Actual child task name | Review | Words |
| --- | --- | --- | ---: |
| 01 | `/root/proof44_reference_orchestrator/reference01_proportions` | [01-proportions.md](01-proportions.md) | 144 |
| 02 | `/root/proof44_reference_orchestrator/reference02_stagger` | [02-stagger.md](02-stagger.md) | 130 |
| 03 | `/root/proof44_reference_orchestrator/reference03_cardframe` | [03-cardframe.md](03-cardframe.md) | 130 |
| 04 | `/root/proof44_reference_orchestrator/reference04_thumbtacks` | [04-thumbtacks.md](04-thumbtacks.md) | 126 |
| 05 | `/root/proof44_reference_orchestrator/reference05_logotile` | [05-logotile.md](05-logotile.md) | 130 |
| 06 | `/root/proof44_reference_orchestrator/reference06_metricposition` | [06-metricposition.md](06-metricposition.md) | 140 |
| 07 | `/root/proof44_reference_orchestrator/reference07_salesforcecontent` | [07-salesforcecontent.md](07-salesforcecontent.md) | 136 |
| 08 | `/root/proof44_reference_orchestrator/reference08_docusigncontent` | [08-docusigncontent.md](08-docusigncontent.md) | 138 |
| 09 | `/root/proof44_reference_orchestrator/reference09_peblcontent` | [09-peblcontent.md](09-peblcontent.md) | 133 |
| 10 | `/root/proof44_reference_orchestrator/reference10_intuitcontent` | [10-intuitcontent.md](10-intuitcontent.md) | 140 |
| 11 | `/root/proof44_reference_orchestrator/reference11_personiorenewal` | [11-personiorenewal.md](11-personiorenewal.md) | 135 |
| 12 | `/root/proof44_reference_orchestrator/reference12_personiosystems` | [12-personiosystems.md](12-personiosystems.md) | 142 |
| 13 | `/root/proof44_reference_orchestrator/reference13_desktopreadability` | [13-desktopreadability.md](13-desktopreadability.md) | 135 |
| 14 | `/root/proof44_reference_orchestrator/reference14_phone320` | [14-phone320.md](14-phone320.md) | 123 |
| 15 | `/root/proof44_reference_orchestrator/reference15_phone390` | [15-phone390.md](15-phone390.md) | 131 |
| 16 | `/root/proof44_reference_orchestrator/reference16_tablet` | [16-tablet.md](16-tablet.md) | 123 |
| 17 | `/root/proof44_reference_orchestrator/reference17_typehierarchy` | [17-typehierarchy.md](17-typehierarchy.md) | 136 |
| 18 | `/root/proof44_reference_orchestrator/reference18_fontconsistency` | [18-fontconsistency.md](18-fontconsistency.md) | 146 |
| 19 | `/root/proof44_reference_orchestrator/reference19_firstvisitorclarity` | [19-firstvisitorclarity.md](19-firstvisitorclarity.md) | 142 |
| 20 | `/root/proof44_reference_orchestrator/reference20_numberqualifiers` | [20-numberqualifiers.md](20-numberqualifiers.md) | 138 |
| 21 | `/root/proof44_reference_orchestrator/reference21_centergravity` | [21-centergravity.md](21-centergravity.md) | 147 |
| 22 | `/root/proof44_reference_orchestrator/reference22_spacing` | [22-spacing.md](22-spacing.md) | 133 |
| 23 | `/root/proof44_reference_orchestrator/reference23_lighttexture` | [23-lighttexture.md](23-lighttexture.md) | 134 |
| 24 | `/root/proof44_reference_orchestrator/reference24_darktexture` | [24-darktexture.md](24-darktexture.md) | 144 |

## Consolidated implementation guidance

- Preserve six sibling cards in row-major order: Salesforce, DocuSign, Pebl, Intuit, Personio renewals, Personio systems. Three desktop columns and two rows carry the reference; the middle column is lower. Keep intrinsic heights, align cards at their starts, reserve offset space, and clear staggering on tablet/phone layouts.
- The colored paper frame needs a substantial top rail, approximately 40–48px, with an approximately 8px side/bottom rim. Use one continuous warm inset sheet with roughly 16–20px internal padding. Keep all text inside that sheet. Suggested outer/inset radii are approximately 22px/16px.
- Make the tack a physical pushpin: oval cap, visible neck, domed foot, upper-left highlight, darker lower-right rim, tight contact shadow, and soft cast shadow. The consensus desktop scale is approximately 28–30px wide and 33–36px tall, centered across the top edge.
- Place authentic company logos in a compact upper-right tile, preserving proportions, with enough clearance from the metric. Use the actual business metric in the upper-left position. Secondary metrics and their descriptions remain in normal flow. A separate decorative card index is optional and was not consensus.
- Preserve the existing section title exactly. A later binding clarification from root confirms its existing shared 24px desktop / 22px phone behavior must remain unchanged. Keep company names at 16px, prose and labels at 14px, and key metrics at 24px. Retain Plus Jakarta Sans and the existing self-hosted font request. Recommended prose line-height is 1.5–1.55. Wrap long DocuSign/Intuit metrics at meaningful phrase boundaries instead of shrinking type.
- Preserve all currently visible copy. Salesforce keeps both migration and enterprise automation narratives; Pebl keeps both outcomes. Personio renewals receives the approved intro, both existing metrics with full labels, and bullets 2/3. Personio systems receives the fixed 2026 connective sentence, bullets 0/1/4, and the supported headline “1,950 fields inventoried.” Preserve “Consulting engagement, 2026” inside a card.
- Never present EUR 646K ARR at stake, 12,200 renewals in the 2027 program, or the 80%+ automation target as completed results. Keep AOV, eligible-contract scope, averages, timeframes, source populations, and all other source qualifiers attached to their figures.
- At 320–390px, use one column, approximately 16–24px page gutters, approximately 32–36px gaps, and `min-width:0` on cards and text/grid children. All card heights remain intrinsic. No clamping, clipping, hidden copy, internal scrolling, or smaller type.
- Light texture: ivory canvas `#FAF6F0`, clean inset `#FFFAF4`, 28px grid at approximately 7.5% plum opacity, and subdued dashed curves behind opaque cards. Clip only decorations. Keep decoration pointer-inert and hidden from accessibility APIs.
- Dark texture: deep-plum canvas `#241F23`, warm inset `#2E272D`, primary ink `#FFF8F5`, body/muted ink `#D6C9D1`, with muted approved plum/honey/coral/violet frames. Preserve tack and frame edge lighting so material depth remains legible. Maintain text contrast and suppress decorative layers in forced colors.

## Disagreements and accepted resolutions

1. **Desktop stagger:** recommendations range from 40–64px; 48–56px is a restrained starting point for the longer portfolio copy. Some readers prefer transforms plus reserved bottom padding; later spacing/composition readers prefer margin offsets that contribute to grid sizing. Either must account for the displacement and avoid overlap.
2. **Three-column breakpoint:** early readers suggested 1024px; the tablet reader recommends 1200px for a more comfortable text measure. Resolve from the actual site container and rendered line lengths.
3. **Logo tile:** suggestions range from 40px to 56px desktop, with 36–48px phone suggestions. Preserve authentic artwork, a compact square visual well, and collision-free metric clearance; do not force every wordmark to fill the well.
4. **Weights:** company/metric recommendations differ between 600 and 700. Preserve the established site weight where appropriate; the fixed sizes and single typeface are unanimous.
5. **Index versus business metric:** a few readers proposed a separate 01-style index to match the reference literally. Most directly place the business metric upper-left; that better uses the limited hierarchy for this adaptation.
6. **Attribution metadata:** early content readers proposed adding source attributions visibly. Root clarified that these are currently nonvisible canonical metadata. Accepted resolution: preserve them in `content.js` and preserve all currently visible copy in the cards without adding repetitive UI labels.
7. **Texture grain:** the light reader keeps grain off reading insets; the dark reader suggests fine inset grain. Prefer clean reading surfaces unless very low-opacity grain has been visually confirmed not to impair 14px text.
