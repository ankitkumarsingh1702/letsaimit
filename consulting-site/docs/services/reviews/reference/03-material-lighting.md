# Reference review 03: Material, lighting, color, and depth

Analyst: `/root/services_lead_1_document/material_03`

Scope: Direct inspection of `upload/image(20261211-090631).png` and the supplied `husshdesignguideline(2).txt`. Read-only design analysis for `#services` and the header. No app or browser inspection was performed.

## Observed in the reference image

- The background is a continuous, very soft green and pale gray-green field. The strongest green sits toward the lower right; the upper area is lighter and quieter. There is no hard-edged backdrop shape.
- The document is visually opaque and almost white. Its broad uninterrupted surface makes the small editing marks easy to distinguish. This observed white treatment must be translated to warm ivory because the user explicitly excludes a pure-white panel.
- The foreground prompt is visibly translucent in appearance: a pale green lower half, cooler bright upper edge, luminous outline, rounded corners, and soft shadow separate it from the document. This is an appearance observation; the image does not establish the rendering technique.
- Depth comes mainly from one clear overlap: the prompt covers the bottom of the document. A subtle shadow beneath it reinforces that relation. There is no stack of many competing floating pieces.
- Light is broad and diffuse. The prompt's upper edge is brighter, while the shadow below is soft and spread out. Neither the document nor the prompt has a sharp chrome reflection or dramatic directional spotlight.
- Color is localized. Deleted passages have pale pink fills; inserted passages have pale green fills. The actual body text remains gray. Black is concentrated in the heading, prompt text, and one submit circle.
- The image does not provide enough visible detail to establish a specific grain size or noise opacity. The softness of its gradients should not be reported as measured texture.

## Proposed translation for Services

Use warm paper with a restrained luminous edge. Keep the three categories in one centered group with equally weighted visual stages. Translate the relationship between the opaque document and the lighter foreground sheet, rather than reproducing a word processor or copying its green background.

### Material and palette specification

| Role | Proposed light value | Proposed dark value | Use |
| --- | --- | --- | --- |
| Section canvas | `--editorial-paper: #FAF6F0` | `#241F23` | Quiet continuous base |
| Main sheet | `--editorial-card: #FFFAF4` | `#2E272D` | Opaque support behind all reading text |
| Recessed detail | `--editorial-card-soft: #F4ECE4` | `#352C34` | Inset diagram track or shallow well |
| Main ink | `--editorial-ink: #231E20` | `#FFF8F5` | Headings and important diagram labels |
| Supporting ink | `--editorial-muted: #574F53` | `#D6C9D1` | Descriptions and secondary labels |
| Accent | `--editorial-accent: #66254F` | `#F2B6C5` | Selected element, focus ring, or meaningful connector |
| Border | `rgb(102 37 79 / 0.16)` | `rgb(234 201 215 / 0.18)` | Fine perimeter and inner divisions |

Use these three tint families as visual accents, while keeping their readable text on an opaque surface:

| Service | Proposed tint | Material application | Relevant visual form |
| --- | --- | --- | --- |
| Strategy | Honey `#FCE7C3`, with amber `#86501D` detail | A pale honey wash behind a warm paper decision brief | A small prioritized plan with one choice clearly emphasized. Use only labels supported by the approved service copy. |
| Systems | Orchid `#EFE6F2`, with plum `#66254F` detail | A shallow orchid diagram well and one slightly raised connection plate | A small connected workflow with legible direction and shared alignment. Avoid decorative disconnected nodes. |
| Transformation | Blush `#F4DCE2`, with plum `#66254F` detail | A soft blush stage beneath a layered progress sheet | A compact sequence of milestones using approved terminology. Avoid invented percentage gains or outcome claims. |

### Depth and lighting limits

1. Use three visual levels at most: the section canvas, the main card sheet, and one raised or inset detail. Do not add several floating badges to manufacture depth.
2. Keep the tint mostly inside each visual stage. A subtle shared glow may sit behind the centered group, but should fade before it reaches body copy or neighboring sections.
3. Suggested starting shadow, explicitly a proposal rather than an image measurement: `0 10px 28px rgb(58 32 48 / 0.06)` plus a fine border. A smaller foreground piece can use `0 5px 14px rgb(58 32 48 / 0.08)`. Tune down if the three-card group looks heavy.
4. A thin upper-edge highlight in warm ivory may suggest the reference's soft light. It should be a local edge treatment, not a white rectangular panel.
5. Add fine static grain only inside the background or decorative visual stage, at approximately `0.015–0.025` opacity as a proposed starting range. Keep it out of text and controls, and remove it if it reads as noise at phone size.
6. Restrict any frosted effect to a small visual element. Supporting copy needs an opaque backing and must not depend on blur to remain readable. Dark mode should use the supplied dark surfaces rather than translucent pale overlays.
7. The guideline's contrast values describe its defined color pairs. Recheck any new tinted, gradient, or translucent combination instead of assuming those contrast claims carry over.

## Header translation

Give the existing header a warm paper surface matching the section, a fine plum-tinted divider, and only a faint lower shadow if separation is needed. The header should feel like the same material family as the Services cards. Do not import the reference's editor toolbar, the source's plus control, or a raised document tab as new header functions.

## Phone adaptation

- Stack the three services with equal visual height and consistent inner padding. Each visual keeps a centered mass inside its own card.
- Reduce the spread and opacity of glows and shadows before reducing the diagram's labels. Flatten the one raised detail into the same plane if it crowds the reading area.
- Keep the font rules unchanged: Plus Jakarta Sans; section heading 22px on phones and 24px on desktop; item titles 16px; all supporting copy, diagram labels, navigation, and controls 14px.
- Preserve opaque text backing. Use a solid warm fill when backdrop blur is unavailable, reduced transparency is preferred, or the visual becomes muddy.

## Guardrails

The existing approved service capabilities remain the content source. Color and material do not authorize new promises. Merge Services and its long introduction into one clear heading, using the inherited heading sizes. Make every added diagram part explain an approved capability. Exclude arbitrary plus marks, ornamental fake controls, pure-white sheets, giant type, glossy chrome, strong gradients behind text, and repeated heavy shadows.
