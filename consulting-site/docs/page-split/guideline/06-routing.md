# 06 — Routing and links

**Clean — no new source-level defect found.**

`page-chrome.js:5–25` supplies ordinary Home/Services links, route-specific `aria-current`, local section navigation, and Services contact links to `/#contact`. `engagements.js:4` uses the same contact destination. `page-navigation.js:3–12` recognizes Services paths, migrates legacy Services/Results/Personio/engagement and result hashes while preserving queries, and supplies distinct metadata.

`build.mjs:57–85,104,113–114` retains the requested Home sections, emits Services → Results → Personio → How I work, writes both routes, and includes a no-JavaScript Services fallback. Generated `dist/index.html` and `dist/services/index.html` contain matching destinations, section/result IDs, active navigation and canonical metadata. `dist/app.js:33–58,146–160` dismisses menus without cancelling link navigation; contact handlers tolerate the Services page’s absent form.

Source-only review; no runtime claim.
