> Historical version34. The current whole-hero contract is `hero-composition35.md`; its later user instruction permits the integrated portrait, introduction and CTA redesign.

# Hero typography: current four-tier contract

Date: 13 December 2026, Asia/Kolkata. Baseline: public Site v33, source `a0ed6efc90d12ce77adafdf4c18819aede9e887d`.

## Scope and source

This revision is confined to `#main > section.hero.reading > div.hero-poster > div`, the existing `.hero-blueprint-copy`. The latest instruction asks for the supplied architectural poster’s actual typographic composition and constructed stroke texture. The current hero is rendered by `build.mjs`; the separate React equivalent is `src/components/Hero.jsx`. The last loaded scoped stylesheet is `hero-editorial.css`. Earlier three-tier and two-band heroes are historical.

Keep the complete approved words and one semantic live h1:

1. From
2. first lead to
3. paid
4. invoice.

CSS uppercase supplies the poster treatment. The full introduction remains: “I’m Dhiraj. I help software companies connect pricing, sales quotes and billing.” This tells a new visitor who the advisor is, whom he helps and what work he covers.

## Reference translation

The supplied poster uses four rows: a short opening, a wide setup, a very large third-row word, and a supporting closing row. The three supporting capital heights are similar. Threshold-dependent raster estimates of the user image give supporting caps 36–37px and the focal cap 161px, with visible gaps 34/26/31px. The visible focal/support ratio is approximately 4.35–4.47.

The portfolio uses natural, locally bundled Plus Jakarta Sans. Three supporting rows share one role; PAID alone uses the optical focal role. The complete block is centered, while its four tiers and introduction share an internal left edge. No glyph stretching, rasterized words or extra font is introduced.

| Role | Normal-size scale | Weight | Leading | Tracking |
| --- | --- | --- | --- | --- |
| Opening/setup | `clamp(1.5rem, 4vw, 2.5rem)`;24–40px |700|1.2|.02em|
| Focal PAID |4.4 × supporting size;105.6–176px|800|.88|−.035em|
| Closing INVOICE. |same supporting size;24–40px|700|1.2|.06em|
| Full introduction |1rem;16px|400|1.55|0|

The 4.4 multiplier was chosen from actual browser font measurements. At 100px, PAID at 800 has 75px above the baseline and 0 below; the supporting capitals at 700 have 76px above and 2 below. Ascent-only comparison gives 4.34, while total ink height gives 4.23; both are estimates rather than identical measures to the reference raster bounds. This is a closer optical hierarchy, not proof of exact cap-height equivalence. Non-hero typography remains unchanged. The opening row has an additional .1em gap, which accounts for visible glyph spacing rather than treating CSS grid-gap as the complete visual gap.

## Paper, linework and color

Preserve the existing warm ivory/plum-charcoal paper and grain, ink and blush/plum accent tokens. No white card, skyline, copied logo, decorative slogan, numeric measurement claim or emoji is added.

The focal letters have an opaque accent silhouette with a clipped, authored rectilinear floor-plan drawing: offset walls, partial rectangles, door arcs, stair-like parallel details and sparse intersections. The drawing uses a single non-repeating SVG background, not a uniform repeated lattice. Light/dark line ink adapts through existing theme tokens. The final plan uses1-unit strokes at18% and.7-unit strokes at12% opacity. Worst overlap is27.84%; modeled contrast is4.75:1 light and5.60:1 dark, meeting the project’s4.5:1 minimum. The initial21%/14% combination fell below that project target in light mode and was corrected. These are compositing calculations, not sampled screenshot pixels.

Construction guides use open, unequal extensions, thin arrows, registration intersections and sparse dots. Main rails were moved outside the common glyph edge after source review; their coordinates and attached marks move together. They do not form a selection box or card around the headline.

Decorative guides remain behind text, never interactive, and add no accessible copy. CSS support fallbacks leave plain legible text when background clipping is unavailable and hide the dimensional mask when masking is unavailable. Forced-colors and print remove decoration and restore solid text.

## Responsive and enlarged text

The title supplies the intrinsic width of the centered copy assembly. Supporting type has an 18cqw available-width ceiling and focal type a 42cqw ceiling, based on the existing poster width. The parent’s inline-size containment does not alter portrait or action rules.

At actual320/390/560/561/767/1280px browser widths, all four headline tiers remain unbroken. The full introduction forms three balanced phone lines and two desktop lines, without a one-word final line. No horizontal overflow was measured. At320px with a 32px root font, PAID and INVOICE. stay whole; FIRST LEAD TO reflows at spaces. The paragraph grows to 32px and remains complete. These ceilings preserve words under enlarged text; the focal font does not itself double. This is a reflow/content-visibility check, not a claim of uniform 200% text enlargement or a full accessibility certification.

Phone dimension extensions are reduced below 360px so decoration stays within the page. No fixed text height, ellipsis, line clamp or hidden essential content is introduced.

## Protected design and behavior

The original portrait, advisor label, all CTA markup and all CTA CSS rules/media contexts remain exact from v33. All eight existing main titles remain exact. Native Services HTML is byte-identical to v33: Strategy, Systems and Transformation, nine names and 27 detail bullets remain open on the 760px reading rail. Forty-eight shared assets/styles outside `hero-editorial.css` remain byte-identical. Personio qualifiers, career chronology, route forwarding, contact destinations, theme and runtime behavior are retained.

## Fidelity and evidence limits

The approved words are not the reference’s words. With natural Plus Jakarta Sans and equal supporting cap heights, INVOICE. cannot have the same width as CLEAR VISION. The final signoff is shorter than the focal line; this remains a material difference. This is a careful reference adaptation, not a pixel-identical reproduction or a claim to have identified the reference font.

The initial reference audit records a fidelity hold for the former three-tier/generic-grid candidate. The final implementation resolves row count, focal position, measured cap ratio, architectural stroke texture, asymmetric dimensions and guide clearance. It does not erase that audit’s width constraint. Root browser geometry and actual reviewer image/source findings are recorded separately.

Local desktop and phone screenshot capture timed out. No accepted local screenshot or pixel-perfect visual sign-off is claimed. Live publication screenshots, if successfully captured later, are recorded separately in the React export. Physical iPhone, Safari, forced-colors, print and reduced-motion rendering are not claimed. Source fallback rules were inspected.
