# 18 — Text/art proportions

**Clean.** `dist/services-editorial.css` gives `.service-overview` a flexible `minmax(0, 1fr)` text track, artwork capped at 300px and a 24px gap. `.service-layout` keeps lower capabilities in two equal columns with `20px 28px` gaps. Categories have 24px separation and separator padding; the last row removes its padding/rule.

`services.js` groups the introduction and first capability together. At 44rem, CSS stacks copy, remaining capabilities, then artwork (`order: 0/1/2`), retaining the 300px cap. Artwork uses `min-height: 0`; no float layout or font reduction appears. Text remains 1rem/.875rem. `dist/pages.css` preserves the 880px rail and specified mobile gutters.

These match `docs/design-guidelines/services.md`. Source-only review; no browser verification repeated. Approved composition preserved; no implementation changes.
