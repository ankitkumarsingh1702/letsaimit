# 03 — Color system

**Clean — no screen-palette regression found.** Both HTML routes load `editorial.css` after `style.css` and `pages.css` last. `dist/editorial.css:6–87,114–125` supplies warm paper `#FAF6F0` / `#241F23`, theme-specific ink, plum, honey, coral and violet; legacy variables alias these tokens.

`dist/services-editorial.css:146–245` pairs warm sheets with dark ink on honey/coral and warm ink on poster plum. `dist/results-editorial.css:11–61`, `dist/section-headings.css:13–31` and `dist/pages.css:18–25,54–62` reuse the shared tokens. Services markup contains no inline color overrides. The unused white token and print-only white canvas do not affect ordinary screen appearance.

The current palette agrees with `docs/design-guidelines/services.md` and `docs/page-split/page-contract.md`; historical neutral-palette notes do not describe the active cascade.

**Limitation:** source-only review; rendered compositing and contrast were not measured.
