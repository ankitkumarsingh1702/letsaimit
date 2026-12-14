# Review 05 — Semantics and readability

**Status: Clean (source review).**

- `dist/index.html:33` and `dist/services/index.html:30` each contain one h1. Services follows h1 → category h2 → capability h3; Results, Personio and How I work have separate h2s (`services.js:60`; `section-headings.js:21`).
- All nine capabilities/27 bullets, six result narratives, eight metrics, five Personio bullets and four engagement rows are ordinary initial markup (`dist/services/index.html:30`; `results.js:22`; `engagements.js:4`). No main Services disclosures; the header menu may disclose.
- Decorative service art is `aria-hidden`; articles, lists and metric definition lists are genuine, with meaningful navigation/control labels (`services.js`; `page-chrome.js:8`).

Matches `docs/design-guidelines/services.md` and `docs/design-guidelines/results.md`.

**Limitation:** Source inspection only; no browser, screen-reader, zoom or computed-visibility verification.
