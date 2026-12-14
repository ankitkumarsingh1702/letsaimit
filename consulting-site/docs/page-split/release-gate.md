# Home / Services release gate

**Result: no integration blockers found in this bounded review.**

## Directly checked

Native `build.mjs` and React `src/App.jsx`, client hydration and prerender entry points agree: Home retains hero, selected-work strip, experience, revenue leaks, recommendations and contact; `/services/` contains `services`, `proof`, `personio` and `engage` in order. Both physical HTML routes exist and their parsed bodies match between implementations.

Shared headers expose Home and Services with the correct current-page state. Services contact actions reach `/#contact`; legacy service/result hashes retain query strings when forwarded. Every emitted local fragment resolves, with no duplicate IDs or missing referenced assets.

Services has one h1, h2 section/category headings and h3 item headings, with no main-content disclosures. Source copy retains the qualified Personio figures: EUR 646K ARR at stake, 12,200 renewals in the 2027 program, an 80%+ automation goal and about 1,233 annual rework hours. These are copy-preservation findings, not independent verification of business outcomes.

Native deployment output contains 53 files, including 48 assets/stylesheets identical to React output. Eleven shared renderer/navigation modules match exactly; 79 source files have no missing relative imports. No temporary QA filenames remain in native deployment output. Home-only contact, recommendations and collage initialization are guarded. Back-restoration appearance handling is present in native runtime, React source and the emitted React bundle. Footer copy and Privacy use `.875rem` in `pages.css`.

## Evidence boundaries

Read `page-contract.md`, `build-verification.json`, `browser-verification.json` and React preservation/scope reports. Existing evidence records 15 passing tests, preserved content/art, 24/22px titles, 16px item headings, 14px copy and successful browser interactions. Browser evidence uses iframe viewports, including 320px and enlarged text; this review did not repeat browser tests or claim physical-device coverage.

## Pending publication

Remaining guideline/content/whitespace review consolidation, publication, live-route verification and final publication metadata remain with the root orchestrator. This gate does not certify those pending steps.
