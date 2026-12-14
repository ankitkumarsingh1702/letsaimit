# Draft review audit: eight additional distinct readers

Completed 2026-12-13: four creativity readers and four background-blend readers. These are eight newly spawned reader tasks, distinct from the 24 initial reference readers. Total across these two phases: 32 distinct readers. No more than two reader children were active concurrently.

Every reader confirmed actually viewing the supplied reference PNG, reading the complete guideline, and reading the current results renderer and Results CSS. Relevant inherited styles, built markup, and brand asset source were inspected where needed. No draft screenshots were supplied to these readers; their findings are source/reference assessments and explicitly do not claim rendered browser testing. Root handles browser QA. No production files were edited by the review team.

## Actual roster and word counts

| Group | Actual child task | Review | Words |
| --- | --- | --- | ---: |
| creativity | `/root/proof44_reference_orchestrator/creativity01_proportions` | [01-proportions.md](creativity/01-proportions.md) | 163 |
| creativity | `/root/proof44_reference_orchestrator/creativity02_thumbtackmaterial` | [02-thumbtackmaterial.md](creativity/02-thumbtackmaterial.md) | 175 |
| creativity | `/root/proof44_reference_orchestrator/creativity03_metriclogolayout` | [03-metriclogolayout.md](creativity/03-metriclogolayout.md) | 156 |
| creativity | `/root/proof44_reference_orchestrator/creativity04_phonealignment` | [04-phonealignment.md](creativity/04-phonealignment.md) | 150 |
| blend | `/root/proof44_reference_orchestrator/blend01_lightpaper` | [01-lightpaper.md](blend/01-lightpaper.md) | 149 |
| blend | `/root/proof44_reference_orchestrator/blend02_darkpaper` | [02-darkpaper.md](blend/02-darkpaper.md) | 159 |
| blend | `/root/proof44_reference_orchestrator/blend03_framelogocontrast` | [03-framelogocontrast.md](blend/03-framelogocontrast.md) | 157 |
| blend | `/root/proof44_reference_orchestrator/blend04_texturerestraint` | [04-texturerestraint.md](blend/04-texturerestraint.md) | 166 |

## Resolved implementation choices

- **Existing section title remains completely unchanged.** Root clarified the user's explicit request to leave the headline alone: its existing shared styling is 24px desktop and 22px phone. The phone review identified the 22px source rule under an earlier all-24px assumption; the clarification resolves that item without a code change. Do not apply its suggested title-token override. Card metrics remain 24px, company names 16px, and prose/labels 14px.
- **Absolute logo placement is accepted.** Root moved the logo to the upper-right frame/inset boundary and freed the entire header width for metrics. Creativity readers 03 and 04 reread the updated CSS and assessed that version. The previous reserved logo-column squeeze is resolved.
- **Lighter pin shadows are accepted.** Keep the physical cap/neck/base structure, reduce the whole-pin cast shadow, remove the cap's exterior shadow, and keep a short foot contact shadow. Root accepted this material refinement.
- **The 48px desktop stagger remains.** Root rejected the proportions reader's 144px width-scaled proposal because it creates excessive blank space with this real content. The earlier recommendation remains a recorded aesthetic outlier, not an outstanding defect.
- **Ivory logo wells remain in both themes.** The frame/logo reviewer inspected actual asset fills and found black paths in Personio artwork. A universal dark logo-well replacement would harm its visibility. Preserve authentic, unfiltered artwork and the warm neutral well.

## Remaining recommendations for root's rendered judgment

1. **Dark card elevation:** two blend readers independently identify the 50% ivory top highlight as disproportionate to the site's 13% dark highlight token. The dark-paper reviewer also recommends adaptive shadow tokens because the hardcoded light shadows nearly match the dark canvas. Suggested dark-only treatment:

   ```css
   :root[data-theme="dark"] #proof .result-company {
     box-shadow: 0 3px 5px var(--editorial-shadow),
       0 12px 24px var(--editorial-shadow),
       inset 0 1px 0 var(--editorial-highlight);
   }
   ```

   The source values are verified; predicted visual improvement still needs root's browser judgment.

2. **Board edge blending:** the current mask fades only vertically. Light-paper and texture reviewers recommend a gentle radial fade or an additional horizontal mask so the grid and dashed curves do not terminate at hard side edges. Keep inset reading surfaces opaque and add no further texture layers.
3. **Single-column connectors:** the texture reviewer recommends hiding the connector SVG through 767px instead of only through 560px, matching the single-column breakpoint and avoiding stretched paths across a long one-column board.
4. **Intermediate phone logo footprint:** the metric/logo reader suggests extending the 72×40px tile rule through 767px. This is consistency polish; it is not a demonstrated collision and should not override actual rendered legibility.

## Source checks that passed

The updated header retains full available metric width and meaningful phrase breaks. The phone reader found no additional source-forced horizontal overflow, with inferred text widths of 240px at a 320px viewport and 310px at 390px. All six cards remain intrinsically sized. The background is isolated, noninteractive, and hidden from assistive technology; the SVG is nonfocusable, and forced-colors/print rules remove decoration. No texture animation exists. These are source findings, not substitutes for browser geometry or screenshot checks.
