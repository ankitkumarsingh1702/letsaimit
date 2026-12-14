# Reviewer 05 — CTA integration

Canonical name: `/root/hero35_type_orchestrator/type05_cta_integration`

Viewed first: `image(20261213-134329).png` and `image(20261213-134836).png`. The references establish centered architectural type and the city/handshake image; neither supplies CTA styling.

**Finding: no source-level CTA blocker or native/React mismatch found.**

- Native `build.mjs:60–74` and React `src/components/Hero.jsx:8–36` place intro and actions inside `.hero-blueprint-copy`; destinations remain `#contact` and `/services/`.
- Native `dist/hero-editorial.css` and React `public/hero-editorial.css` are byte-identical. Lines 111–126 center the group and set 20rem maximum width, 12px gap, auto-fit 7rem tracks, 48px minimum height, 2px corners, and 1rem/600 type (16px at the default root size). Shared fallback fonts match the intro.
- `style.css:6,159–174,256–257` introduces no winning conflict: the nested actions avoid old direct-child rules; the new grid selector has higher specificity. Hero CSS loads last (`build.mjs:107`; React `dist/index.html:13–22`).
- `hero-editorial.css:131,166,172–177` supplies visible focus, reduced-motion handling, and forced-color tokens. Token calculations from `editorial.css:7–35,53–81` give primary text contrast 10.44:1 light/15.65:1 dark; hover remains ≥9.60:1; secondary text ≥15.26:1. Focus versus paper is ≥9.48:1.

Limits: static source/cascade review and token arithmetic only; no browser rendering, interaction tests, or current optical approval. Historical `initial-layout-before-refinement.json` was not used as validation. No implementation edits recommended.
