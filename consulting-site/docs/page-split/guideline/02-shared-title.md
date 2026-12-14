# 02 — Shared section titles

**Clean.** `dist/section-headings.css:3–31` applies the shared centered title, highlight frame and corner handles to both h1 and h2. Tokens in `dist/style.css:2,15` retain 24px desktop / 22px phone, weight 500, line-height 1.35 at the default root size. `section-headings.js:4–21` preserves approved wording and highlighted words.

`services.js:82–89` promotes the Services title to h1 while retaining its treatment; Results, Personio and How I work remain h2s. Item titles remain 16px and supporting copy 14px in `dist/services-editorial.css`, `dist/results-editorial.css` and `dist/pages.css:41–54`.

`build.mjs:85` and React `src/App.jsx:25–27` retain Services → Results → Personio → How I work on the Services route. Shared title renderer and CSS match across implementations.

**Limitation:** source-only review; rendered geometry and appearance were not inspected.
