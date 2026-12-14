# Review 09 — Services font sizing

**Clean (source review).** `dist/style.css` defines `--heading: 1.5rem`, `--weight-heading: 500`, and the ≤560px override `--heading: 1.375rem`; root font sizing remains browser-default. `dist/section-headings.css` applies these tokens explicitly to section/page `h2`/`h1`: 24px desktop and 22px phone at a 16px root. `dist/services-editorial.css` sets category/capability headings to `1rem`/600 and descriptions, bullets, artwork, and inherited art labels to `.875rem` (16px/14px equivalents). Its `#services` selectors outrank legacy class/global heading rules. `services.js` uses matching category h2/h3, capability h3/h4, and span-based artwork selectors. No responsive font-size overrides conflict in the reviewed files; typography sizes use rem.

**Limitation:** Source-only, bounded to the supplied files; no independent computed-style, stylesheet-loading, or browser verification.
