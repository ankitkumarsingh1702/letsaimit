# Hero composition v35 — texture and image audit

## Outcome and actual review count

**Eight new texture/design reviewers completed**, under `/root/hero35_texture_orchestrator`, with no more than two children active at once. Every reviewer actually viewed both user attachments, inspected the relevant implementation, and saved a separate report of at most 250 words. These are eight reviewers plus one orchestrator, separate from the reference and typography tracks.

The final source is ready for publication and live optical review. **No confirmed source blocker remains after the grid-opacity correction.** This conclusion does not substitute for inspecting the actual composited photograph and typography in a screenshot.

Final native `dist/hero-editorial.css` and React `public/hero-editorial.css` are byte-identical: **14,803 bytes**, SHA-256 **`202425ebc0a045f0f9424f862091d32da8a20a8a29d84d41305bf57138bf908b`**. The orchestrator independently verified the final `.20` opacity on `.hero-poster::before`.

## Contrast finding and its resolution

Reviewers 01/02 inspected the prior 14,789-byte CSS, before the broad grid stage had an opacity limit. They independently confirmed the `.16`/`.10` encoded SVG groups and their maximum combined opacity of `.244`. They also found that plain-canvas or grain-only calculations omitted the two broad grid strokes behind the lettering.

The conservative pre-correction grid-intersection model was 3.75832:1 in light and3.66401:1 in dark. These analytical bounds do not establish that maximum plan detail, grain and grid strokes actually coincide in the rendered glyph; they did show that the earlier grain-only 4.91245 result was not a complete background bound.

ROOT applied **`.hero-poster::before { opacity: .20; }`** to the composited broad graph field. This preserves the shared editorial grid color, open dimension guides and the in-letter plan detail. It quiets only the broad background grid.

| Model input/result | Light | Dark |
| --- | ---: | ---: |
| Maximum plan-group overlap | .244 | .244 |
| Maximum paper grain alpha | .0273 | .02275 |
| Two grid strokes combined, then group opacity | `(1−.92²)×.20=.03072` | `(1−.91²)×.20=.03438` |
| Conservative final text contrast | **4.6658184314:1** | **5.2201667143:1** |

The model applies grain first, then the composited grid group, and compares against the maximum plan-lightened/darkened interior glyph color. It ignores radial-mask attenuation for a conservative estimate. `texture-contrast-model.json` preserves inputs, RGB results and all 12 recorded title-to-scene clearances. Every recorded PAID rectangle is above the scene; the smallest vertical clearance is 13.4765625px. Open draft guides also stay outside its rectangle in the examined geometry. The dark introduction's conservative photo/grain/grid bound was 9.78866:1; action fills are opaque.

Reports 01/02 deliberately retain their pre-application wording and hashes. The later application and final-source verification are recorded here. This is analytical source evidence, not pixel sampling, antialiasing analysis, formal WCAG certification or optical approval.

## Photographic base and continuity

The original supplied handshake image, native asset and React asset are identical: **540×360 pixels**, **107,405 bytes**, SHA-256 **`6fde6b87dbe330656d8cda1dc4dd88e69ead1f4542745fbfbf12d0a0febe0b5c`**. It has not been regenerated, sharpened or given invented detail. The 720px maximum stage permits 1.333× enlargement; softness is an explicit background tradeoff.

Top-aligned cover in a 2:1 scene shows approximately source y 0–270. The complete clasp and tallest tower remain inside the geometric crop; the source's lower blank area is removed. The scene parent blends with multiply over ivory and screen over plum-charcoal, while the child uses grayscale and dark inversion. This placement avoids isolating a pale image rectangle inside the mask.

The existing continuous paper grain remains on the shared canvas. The extra legacy headline-grain pseudo is disabled; there is no new white hero panel or duplicate noise layer. No reference logo or architectural measurement claims enter the production hero. The original portrait is unchanged.

## Architectural texture and semantics

Decoded plan SVG contains paired walls, five door swings, stairs, ticks and smaller drafting marks beyond the regular grid. It is clipped into live Plus Jakarta Sans text over an opaque accent base. The controlled photographic foundation, quiet grid and open guides use the reference's architectural vocabulary while preserving the portfolio's font, colors and consulting copy.

The decorative scene has `aria-hidden="true"`, an empty image alt and `pointer-events:none`. Its z0 layer sits below the portrait and poster at z1, so it cannot intercept CTA input. The headline, introduction and actions remain live semantic content. Solid-color text fallbacks, mask fallback, forced-colors/print rules and reduced-motion behavior are present in source. This track did not perform an assistive-technology or interaction test.

## Remaining optical checks for the published page

- The top gradient makes the tallest tower tip extremely faint; the lowest fingertips enter the 94–100% bottom fade. Confirm the overall clasp and city still read clearly.
- Dark inversion can read as a photographic negative. Inspect the hands and window brightness as part of the full composition.
- Inspect the plan detail at phone scale for distracting mottling and confirm the graph field feels continuous with the paper.
- Keep the exact software-company introduction prominent so the architectural backdrop does not imply real-estate consulting.

These are specific visual checks, not confirmed source defects. No accepted local screenshot exists; the local capture tool timed out. ROOT's 12-case geometry is existing evidence reviewed by this track, not tests rerun by these reviewers.

## Actual reviewer roster

| # | Lens | Canonical reviewer | Words |
| --- | --- | --- | ---: |
| 01 | light contrast | `/root/hero35_texture_orchestrator/texture01_light_contrast` | 217 |
| 02 | dark contrast | `/root/hero35_texture_orchestrator/texture02_dark_contrast` | 195 |
| 03 | mask crop and clasp | `/root/hero35_texture_orchestrator/texture03_mask_crop` | 214 |
| 04 | paper grain | `/root/hero35_texture_orchestrator/texture04_paper_grain` | 202 |
| 05 | source image fidelity | `/root/hero35_texture_orchestrator/texture05_source_fidelity` | 189 |
| 06 | letter-plan fidelity | `/root/hero35_texture_orchestrator/texture06_plan_fidelity` | 221 |
| 07 | scene accessibility | `/root/hero35_texture_orchestrator/texture07_accessibility` | 228 |
| 08 | texture coherence | `/root/hero35_texture_orchestrator/texture08_coherence` | 221 |

`texture-roster.json` records completed statuses, reference hashes and individual report hashes.
