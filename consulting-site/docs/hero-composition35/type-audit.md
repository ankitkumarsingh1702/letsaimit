# Full hero typography and composition audit

Orchestrator: `/root/hero35_type_orchestrator`.

**Exactly eight new child reviewers completed this track.** Each actually viewed both supplied files, `image(20261213-134329).png` and `image(20261213-134836).png`, then inspected the current native and React hero implementation. All eight individual reports are 250 words or fewer. `type-roster.json` records their actual canonical names, completed status and report paths. No browser, deployment or production-edit work was performed by this review track.

## Conclusion

The final source implements a coherent, centered architectural composition with one local typeface, explicit type roles, the full approved introduction and a unified action pair. **No unresolved source-level typography or layout defect remains from this track.** The review identified two actual responsive defects and a short-desktop fold issue; ROOT reproduced or measured them, implemented scoped corrections, and recorded the affected geometry again.

This is source review plus inspection of ROOT's recorded geometry. It is not optical approval of an unseen final screenshot or a claim of pixel identity with the reference.

## Reviewers and findings

| Reviewer | Focus | Finding |
| --- | --- | --- |
| `/root/hero35_type_orchestrator/type01_font_schema` | Font and type schema | Local variable Plus Jakarta Sans, weights and nominal roles are coherent. The minor intro fallback-stack mismatch and `cqw` fallback recommendation were addressed. |
| `/root/hero35_type_orchestrator/type02_natural_proportions` | Natural glyph proportions | No glyph stretching or replacement typeface. A wider INVOICE base is useful, but its 2× setup size gives it more emphasis than the reference's closing line; final optical hierarchy still warrants visual inspection. |
| `/root/hero35_type_orchestrator/type03_center_guides` | Center axis and drafting guides | Text, portrait, introduction, actions and photographic base share a mathematical center. Small asymmetry belongs to the decorative guides. The predicted enlarged-phone guide overflow was subsequently reproduced and fixed by ROOT. |
| `/root/hero35_type_orchestrator/type04_intro_wrapping` | Introduction measure and clarity | Exact approved sentence retained, without forced line breaks or nonbreaking spaces. The centered 1rem / 1.55 paragraph has balanced wrapping and a 28rem maximum. No additional wording is needed. |
| `/root/hero35_type_orchestrator/type05_cta_integration` | Actions, grid, cascade and focus | Both links now belong to the same copy group. Words, order and destinations remain intact; consistent 16px/600 type, 48px minimum height, 12px gap and focus rules are coherent. |
| `/root/hero35_type_orchestrator/type06_portrait_proximity` | Portrait and vertical relationship | Actual Dhiraj portrait and semantics retained. Badge removal is explicitly authorized. The later desktop spacing refinement makes the portrait-to-title allocation match the compact phone treatment more closely. |
| `/root/hero35_type_orchestrator/type07_desktop_composition` | Desktop proportions and height | 760px is the hero's maximum width, not a fixed height. The photographic base has a purposeful lower area. The recorded CTA bottom near 780px exposed a short-desktop fold issue, subsequently corrected. |
| `/root/hero35_type_orchestrator/type08_phone_scaling` | Phone and enlarged root text | ROOT's final 320px/390px records retain complete PAID and INVOICE., zero horizontal overflow and larger stacked actions at a 32px root. Non-hero content and supplied image remain preserved. |

## Corrections and final evidence

1. **Fallback consistency:** The introduction now explicitly uses the same `Plus Jakarta Sans, system-ui, sans-serif` stack as the heading and actions. Container-unit overrides are gated by `@supports (font-size: 1cqw)`. These are confirmed source corrections; unsupported-engine behavior was not independently browser-tested by this track.
2. **Orphan period at enlarged text:** ROOT found the INVOICE period wrapping at 320px with a 32px root. The closing ceiling changed from 20cqw to 19cqw. Final geometry retains the whole word and period.
3. **Guide overflow:** Reviewer03 calculated a possible overshoot above the original 360px cutoff. ROOT reproduced 6px of horizontal overflow at 390px with a 32px root (`enlarged-before-rail-fix.json`). The 22px exterior bounds now apply through 560px. Final 320px and 390px enlarged-root cases record zero overflow.
4. **Short desktop action visibility:** Earlier geometry placed the CTA bottom at 779.94px. ROOT reduced desktop spacing by 26px, preserving phone overrides. Fresh 1280px measurement now places the CTA bottom at **753.984px** and the hero bottom at **869.980px**. `desktop-refinement.json` records the refreshed desktop checks; the final 12-case `browser-layout.json` incorporates them. This supports the complete action row fitting within a 768px-high view at the recorded header position, without claiming a separately tested physical device.

The final geometry artifact contains twelve cases spanning 320/360/390/560/561/767/1280px, light/dark appearance, enlarged root text and script-disabled rendering. ROOT's records show zero horizontal overflow, four whole headline tiers at normal root size, the complete introduction in two or three normal-size lines, and centered bounds. At enlarged root size the setup phrase may reflow and the display ceilings limit size; the evidence does not establish uniform doubling of every tier.

## Source checked at close

Native `dist/hero-editorial.css` and React `public/hero-editorial.css` are byte-identical: **14,789 bytes**, SHA-256 **`08f994208b04ae75f9cee96ff4ee4219b9a0cbaece1fdcd752073123a6abdc26`**.

The final source includes the fallback corrections, 19cqw closing cap, phone guide fix, desktop spacing reduction and ROOT's later plan-opacity adjustment. The texture track will independently assess that paint adjustment; this audit does not substitute for its contrast work.

Individual reports preserve observations made during the review sequence. Their earlier values—such as 38px desktop portrait clearance, 20cqw closing cap or the 779.94px CTA bottom—are historical observations, superseded by the final corrections above. No current screenshot, physical-phone inspection or Safari testing was performed in this track. The remaining visual check is perceived hierarchy, guide placement and image blending after rasterization.
