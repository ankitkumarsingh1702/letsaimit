# Hero and main headings

> Version 32 record. The eight non-hero title rules remain current. The later user request protects those titles and the CTA, and replaces only the hero headline and full introduction with the architectural treatment in `hero-blueprint.md`. Its 48–80px focal word and 20–24px setup tiers supersede the two-band hero specifications below. The v32 verification and agent counts in this document describe that earlier revision only.

## Current scope and precedence

On 13 December 2026 the user clarified: “hero components and sare sections ke title.” This authorizes the complete Home hero and all eight main titles across Home and Services. It supersedes the previous selection-highlight rectangles, corner handles and main-title weight 500. It does not authorize a new Services layout, different claims or unrelated body typography.

Keep the original portrait and approved words. The hero identifies an independent advisor helping software companies connect pricing, sales quotes and billing. The two direct actions remain Let’s talk to `#contact` and Services to `/services/`.

## Reference translation

The supplied Atin poster supplies two rounded, flat color bands, centered bold words, one small tilted paper label and a faint graph grid. Translate this into the existing warm paper canvas, Plus Jakarta Sans and portfolio colors. Use the full poster composition only for the hero. Main section titles receive a quiet, borderless lower-third accent so a long consulting page remains readable.

Do not import the reference's branding, 2026 label, pencil, cursor or sparkles. Keep text as live HTML. No generated portrait, illustration, emoji, pure-white panel, heavy shadow or animation is added.

## Shared type schema

| Role | Desktop | Phone at 560px or below | Weight | Line height |
| --- | --- | --- | --- | --- |
| Hero promise |44px|32px|800|1.18|
| Main page/section title |24px|22px|600|1.35|
| Hero explanation |16px|16px|400|1.55|
| Advisor label |14px|14px|500|1.45|
| Hero actions |14px|14px|600|1.5|
| Existing category/item title |16px|16px|600|Existing scoped rule|
| Existing supporting copy |14px|14px|400|Existing scoped rule|

Use the local variable Plus Jakarta Sans file with system sans-serif fallback. Sizes are expressed in rem units. Larger heading roles do not change body or item roles. No fixed-height text box, clipping, ellipsis or permanent nowrap is allowed. A narrow phone keeps each hero phrase together at normal text size; enlarged text may wrap naturally.

## Composition and spacing

The hero uses a 600px rail and a maximum 528px poster, bounded by the existing side gutters. The original 64px circular portrait is centered above it. The advisor label tilts −3 degrees with a modest 2px paper edge. The two equal bands have an 8px gap on desktop and 7px on phone. Hero top padding is 40px desktop and 24px phone; the explanation follows by 20px or 18px.

The two actions have a minimum 48px height and 12px gap. A responsive grid permits a single column at enlarged text sizes. Normal 320px phones retain two actions without horizontal clipping. At 360px and below, band side padding reduces to 8px while the 32px font is retained.

All eight main headings share a center axis. Their wrapper has 24px bottom margin, and existing short introductions have 12px top margin. The colored lower-third accent is part of the title span, without a surrounding box. Main titles wrap inside their container. Services retains its 760px reading rail and 560px maximum h1 measure. Existing outer section layouts remain intact.

## Color and texture

The continuous light/dark page palette remains unchanged. Hero bands use lavender `#BAA0D3` and honey `#F7C66A`, with print ink `#231E20` in either theme. These colors preserve strong text contrast. The small label and actions use existing theme-aware paper, ink and plum tokens.

The hero adds only a faint local graph grid, fading toward its edges, and a fine low-opacity grain over the bands. It does not add a solid background container. The main-title accents use the existing theme-aware orchid-soft, honey-soft or accent-soft tokens. All text stays fully opaque.

## Behavior and accessibility

Retain one h1 per route, existing heading IDs, navigation, legacy fragment forwarding, contact destinations and theme behavior. The advisor label is outside the h1. All nine Services names and 27 bullets stay immediately visible. Optional career/contact disclosures are unchanged because their primary information remains visible before them.

Keyboard focus is visible on both hero actions. Reduced motion removes their transition. Forced colors remove decorative layers and retain readable text/button boundaries. Print removes decorative textures and label rotation. These rules are implemented in CSS; the verification report distinguishes code review from browser modes actually exercised.

## Source and evidence

Native sources are `build.mjs`, `section-headings.js`, `dist/hero-editorial.css` and `dist/section-headings.css`. The hero stylesheet is loaded last. The React export mirrors these through Hero, Experience and SectionTitle components, the shared title renderer and identical public stylesheets.

`docs/heading-refresh/` records source review and measured browser layout. The current React scoped check compares with native version 31, permits only hero/title markup changes, and verifies preserved words, anchors, service completeness and unrelated assets. Screenshot capture of the revised local page timed out; geometry checks must not be described as accepted visual screenshots or physical-device coverage.
