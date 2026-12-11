# Recommendations redesign — lead 1 reference review

## Scope and source

Six fresh read-only readers were assigned distinct views of the current reference. Each was instructed to open the actual image with `view_image`; all six returned concrete findings based on that reference. No app or browser changes were made by this lead or its readers.

- Reference: `/workspace/scratch/6d3c6cdd8a31/upload/image(20261211-133917).png`
- Reference canvas: 1200 × 1200px.
- Scope: only `#recommendations`.
- Preserve: all six real endorsements, real attributions, and external LinkedIn destinations.
- Intended visual language: centered composition, restrained warm texture, desktop and phone support.
- Palette: warm paper `#FAF6F0`, dark `#241F23`, ink `#231E20`, plum `#66254F`, blush `#F4DCE2`, coral `#ED805C`, honey `#F7C66A`, lavender `#80629F`.
- Type: Plus Jakarta Sans; section title 24px desktop / 22px mobile; names 16px; quotes, roles, and controls 14px.
- Exclude: white panel, emoji, fabricated portraits, dead close/microphone/plus controls, and fake AI UI.

## Exact reader roster

Canonical task names are the agent identifiers returned by `spawn_agent`. All six used `fork_turns: none`; no model override was supplied. No more than two readers were active concurrently.

| Reader | Canonical agent identifier | Assigned view | Status |
| --- | --- | --- | --- |
| 1 | `/root/recommendations_lead_1/composition_reader` | Panel composition and ratios | Complete |
| 2 | `/root/recommendations_lead_1/tile_reader` | Image tile arrangement | Complete |
| 3 | `/root/recommendations_lead_1/whitespace_reader` | White space and optical center | Complete |
| 4 | `/root/recommendations_lead_1/toolbar_reader` | Toolbar geometry | Complete |
| 5 | `/root/recommendations_lead_1/mobile_reader` | Mobile translation | Complete |
| 6 | `/root/recommendations_lead_1/fidelity_reader` | Reference fidelity risks | Complete |

## Reader 1 — panel composition and ratios

The reference centers a roughly **900 × 678px panel** within a square canvas: a **1.33:1 width-to-height ratio**, approximately 75% of the canvas width. Its large corner radius is about 54px. Main content has roughly 40px side padding, while the bottom toolbar sits only 15px inside the shell. Three approximately 160px square tiles occupy the upper left, spanning about 62% of the content width. The text begins around 48px below them; generous space separates its final line from the toolbar, which consumes about 18% of panel height.

For recommendations, retain this centered silhouette using warm paper and a restrained shadow. Place three typographic endorsement previews above a spacious selected quote, with real attribution. Use the inset footer for functional navigation across all six endorsements and the selected LinkedIn link. On phones, let previews scroll horizontally and allow the quote area to grow naturally.

## Reader 2 — image tile arrangement

The reference uses three roughly 160 × 160 px tiles in one horizontal row, about 40 px inside the composer’s left edge. Their top and bottom edges align; there is no rotation, vertical offset, or overlap. The outer tiles have approximately 30 px corner radii. The middle image is a cutout within the same square footprint, creating extra apparent space around its silhouette. Tile spacing is about 16–32 px, and the row leaves generous empty space on the right. The large text begins roughly 42 px below the images.

For recommendations, retain this orderly triptych using verified existing recommender photos only. If those are unavailable, use three clearly decorative crops from existing portfolio work, keeping real attribution beside each endorsement. On phones, scale the three squares together with consistent gaps; avoid a stacked collage or fabricated portraits.

## Reader 3 — white space and optical center

The reference places its rounded composer almost exactly at the canvas center: roughly 150px of exterior space on each side and 260px above and below. Its shadow adds weight beneath the panel, while generous upper breathing room keeps it optically balanced. Content shares a clear left edge about 40px inside the panel; the toolbar is more deeply spread, inset only about 15px. Three equal tiles sit on a steady rhythm, followed by approximately 40px before the text. The large quiet gap beneath the text is essential to the composition.

For #recommendations, retain this centered silhouette using warm paper and restrained texture. Align endorsement tiles, quote text, and attribution; let the inset footer anchor the bottom. Give the quote area generous, flexible space so all six authentic endorsements remain readable. On phones, reduce exterior margins and interior gaps proportionally, while allowing longer quotes to determine height.

## Reader 4 — toolbar geometry

The reference’s approximately 900px-wide shell uses a large 52–56px corner radius. Its bottom toolbar sits just 14–16px inside the shell, while the image row and text begin about 40px from the left edge. The toolbar is roughly 124px tall with a 40px radius, giving it a distinct nested shape. Within it, the leading square controls are about 88px, separated by 16px; the middle controls form one rounded group with a smaller inset selected state. A flexible gap separates that group from the trailing action, keeping the right edge firmly aligned.

For #recommendations, preserve this geometry using a warm-paper shell, softly tinted inset toolbar, and restrained radius hierarchy. Use functioning previous/next endorsement buttons, a clear six-item position indicator, and the current author’s real LinkedIn link. Keep controls at 14px and comfortably tappable on phones; do not reproduce the reference’s close, microphone, plus, or AI controls.

## Reader 5 — mobile translation

The reference’s defining mobile composition is a rounded outer composer containing three square tiles, a spacious text block, and a toolbar inset along the bottom. Preserve that order and centered silhouette. At 360–390px widths, use 16px page gutters, 18px inner padding, a 26–28px outer radius, and three 72–84px tiles with 10px gaps and 16–18px radii. Use existing imagery only; otherwise make those tiles clearly labeled endorsement selectors.

Set the section heading to 22px, names to 16px, and quotes, roles, and controls to 14px. Quotes should wrap naturally at approximately 1.6 line height, with content-driven height and no truncation. Stack the inset toolbar into navigation and a full-width LinkedIn link when needed; every control must operate across the six authentic endorsements. Use warm paper or blush surfaces, plum emphasis, and restrained texture. Apply `min-width: 0`, wrapping attribution text, and border-box sizing to prevent horizontal overflow.

## Reader 6 — reference fidelity risks

The reference’s strongest identity comes from one centered, broadly rounded composer, a generous text area, three equal image tiles aligned near the upper left, and a nearly full-width toolbar inset tightly along the bottom. Preserve that hierarchy, the large corner radii, soft grounded shadow, and clear breathing room between tiles, quotation, and controls. Adapt the shell to warm paper with restrained texture; the screenshot’s white surface is not essential.

Omit “Drafts,” the close button, cursor, microphone, plus, sparkle, Image/Video selector, and green send button. Use genuine endorsement selectors and working LinkedIn links instead. Fabricated portraits would misrepresent the real endorsers; abstract tiles can carry the three-tile rhythm. Biggest fidelity risks are turning this into six separate cards, centering every internal element, shrinking the quote area, or placing controls outside the shell. On phones, retain the tile trio and inset toolbar without squeezing text or overflowing controls.

## Lead synthesis — actionable geometry

### Preserve the composition

The shell, rather than every internal element, is centered. Preserve a left-aligned content axis for the tile row, quotation, and attribution. The reference is a single coherent panel with a wide lower control surface. Six standalone testimonial cards would discard its defining composition.

| Element | Reference estimate | Adaptation guidance |
| --- | --- | --- |
| Outer panel | x150–1050, y261–939; 900 × 678px | Center one panel; approximately 900px maximum width is a defensible desktop starting point. Treat the 1.33:1 ratio as visual guidance, not a clipping constraint. |
| Outer corner radius | 52–56px | Preserve a visibly broad radius; reduce to about 26–28px on phones. |
| Main content inset | About 40px left/right | Keep a consistent shared left edge. Reduce to around 18–20px on phones. |
| Three tile footprints | About 160px square | Use equal square footprints, aligned tops and bottoms. No rotation, overlap, or alternating vertical offsets. |
| Tile corners | About 30px on the outer tiles | Keep generous rounding; approximately 16–18px on phones. |
| Tile spacing | Roughly 16–32px, including cutout optical space | Use a consistent actual gap, around 16–24px desktop and 10px phone. Let artwork differences create optical variety. |
| Tile-to-quote gap | About 40–48px | Retain visible separation; reduce proportionally on phone without collapsing sections together. |
| Quote area | Left aligned; substantial open space before footer | Preserve full real text at 14px and roughly 1.6 line height. Height must follow the longest visible endorsement. |
| Toolbar inset | About 14–16px from shell edges | Keep the footer closer to the shell edge than the content axis. This nested inset is a high-value fidelity detail. |
| Toolbar outline | About 124px high; about 40px radius | Preserve the substantial nested rounded shape; adapt actual height to real controls rather than copying oversized placeholder buttons. |
| Toolbar grouping | Leading group, flexible gap, trailing primary action | Map to real endorsement navigation and the selected author’s LinkedIn destination. |

### Resolve the mobile recommendations

Reader 1 suggested horizontal preview scrolling; readers 2, 5, and 6 favor retaining the visible trio. Prefer three visible square tiles at 360–390px widths, around 72–84px each, with 10px gaps. This keeps the reference recognizable immediately and avoids requiring a gesture to reveal the trio. Allow real content, including attribution, to wrap. Use a second footer row for the LinkedIn link when one-row controls would crowd the panel. Never enforce a fixed quote height, clipped quotation, or a minimum width that causes page overflow.

### Keep imagery honest

The image row contributes strongly to the reference. Existing, verified recommender portraits are suitable only if genuinely available. Otherwise use clearly decorative existing portfolio crops or non-portrait artwork; do not imply that abstract imagery depicts the endorsers. Typographic selectors are an honest fallback, but would lose some image-led resemblance. Maintain the three equal visual footprints whichever safe content is available.

### Use the requested visual system

Use warm paper or a subtly tinted paper surface rather than pure white. Keep texture restrained enough that the 14px quotations remain crisp. Apply plum to meaningful active or primary states; use blush and the other warm accents sparingly in artwork or inset surfaces. The shell’s soft grounded shadow should separate it from the surrounding section without becoming the focal point.

### Preserve real functions and content

The footer must navigate every one of the six original endorsements and expose each endorsement’s existing LinkedIn destination. Make the current item obvious with a six-item position indicator and/or genuine selectors. Do not carry over any decorative interaction borrowed from the composer—close, Drafts, cursor, plus, microphone, sparkle, media mode, or send controls—unless it has an actual relevant action; none is needed for this adaptation.

## Source correction by implementation owner

The source has one general Dhiraj Mishra LinkedIn recommendations URL, not individual author profile or endorsement URLs. Any reader proposal for a selected-author URL is not adopted. The redesigned toolbar will retain the existing general destination and the original “Read all 11 recommendations on LinkedIn” wording. All six source quotes and attributions remain exact. Company marks are contextual labels, not new corporate endorsements.
