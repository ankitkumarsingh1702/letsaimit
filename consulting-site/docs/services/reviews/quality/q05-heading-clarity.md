# q05 — First-visit heading clarity

Source-only review of current native `services.js`, `section-headings.js`, `dist/services-editorial.css`, the Services markup in `dist/index.html`, and the React heading/component mirror. No rendered claims.

The current heading identifies the main subject, and the three descriptions provide enough structure to avoid a separate introductory paragraph. However, two concrete wording concerns remain:

1. **The heading names subjects without explicitly offering help.** “Pricing, quotes & billing” can initially resemble a page about the consultant’s own fees. Consider the single merged heading **“Help with pricing, quotes & billing”**. This adds service intent without a new claim or redundant introduction. The existing shorter wording remains understandable when reached through the Services navigation, so this is an editorial improvement rather than a functional blocker.

2. **The category summaries are unevenly specific.** “CRM” assumes familiarity, while “mergers” can imply transaction advice beyond the documented systems integration. Suggested summaries: Strategy — **“Pricing, sales plans and partner programs”**; Systems — **“Sales, quoting and billing systems”**; Transformation — **“Data moves and system integration”**. These descriptions use plain English and stay within the existing service details. Merger integration remains discoverable under its original title.

The markup currently contains one Services `h2` and no introductory paragraph. Keep that structure. Limit any correction to the heading parts and category-description strings in both implementations; preserve all nine original service titles and 27 bullets. The reviewed CSS assigns supporting copy 14px/400 and item titles 16px/600; these suggestions require no typography change.
