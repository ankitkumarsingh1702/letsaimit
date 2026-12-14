# Reviewer 04 — Intro measure and wrapping

Canonical name: `/root/hero35_type_orchestrator/type04_intro_wrapping`.

Personally viewed both supplied files: `image(20261213-134329).png` (blueprint/property poster) and `image(20261213-134836).png` (city/handshake). Neither is a current hero screenshot.

**Finding: retain the intro; no copy or measure change needed.**

- Fidelity: native `build.mjs:66` and React `src/components/Hero.jsx:20` contain exactly “I’m Dhiraj. I help software companies connect pricing, sales quotes and billing.” No forced break, nonbreaking space, or advisor badge appears in the hero.
- Current native `dist/hero-editorial.css` and React `public/hero-editorial.css` are byte-identical. `.hero-description` specifies 1rem/400/1.55, centered, `min(100%,28rem)`, balanced wrapping, and now the identical Plus Jakarta Sans/system-ui/sans-serif stack used by title/actions (`:101`, `:105`, `:42`, `:123`). At a 16px root, this is 16px with 24.8px leading.
- Cascade: the final hero stylesheet overrides the older ending `nowrap` with `white-space:normal` (`:110` versus `style.css:144`). Older direct-child intro selectors cannot match the nested paragraph. Native `build.mjs:107`, React `vite.config.js:18` and `index.html:23` establish ordering.
- Root’s initial geometry artifact, `docs/hero-composition35/initial-layout-before-refinement.json`, records three lines at 320/360 and two at 390/1280, with no one-word ending. These are Root’s earlier measurements, not my test or current visual acceptance.
- “Software companies” supplies the industry distinction missing from the generic skyline/handshake; extra labeling is unnecessary.

Limits: no browser used; current visual prominence, fallback wrapping, and post-refinement rendering remain unverified here.
