# 08 — Mobile flow

**Severity: none — source review clean.**

`dist/services/index.html:30` preserves Services → Results → Personio → How I work and nine capability blocks. `services.js` emits every capability and bullet without disclosures; artwork is `aria-hidden`.

`dist/services-editorial.css:367` stacks all service text before artwork, capped at 300px, at container widths ≤44rem. Its 16em artwork and 18em Services queries recompose diagrams for narrower space or enlarged type. `dist/results-editorial.css:104` stacks metrics at 30em. `dist/pages.css:63` wraps the header; its 560px query stacks engagement rows.

Shared heading rules, `dist/style.css:15`, and section type tokens retain phone 22px headings, 16px items and 14px copy through rem sizing.

Reviewed against both current guidelines. CSS/DOM evidence only; no rendered appearance or overflow claim.
