# Review 16 — Phone heading alignment

**Clean; no severity finding.** Shared `section-headings.css:3–31` centers Services, Results, Personio, and How I work titles, balances wrapping, and keeps highlights inline with 4px framing allowance. `style.css:15` supplies `--heading:1.375rem` (22px at the default root size). `pages.css:38,69–74` gives Services-route sections matching 24px gutters and a 24px heading-to-content gap. Its route selector overrides the narrower 20px rules in `style.css:16` and `services-editorial.css:382–384`; Home’s preserved ≤360px gutters remain separate.

**Limit:** Source-only pass across the four assigned stylesheets. Root-reported 320/390px and dark 320px at 200% checks confirm centered current titles and no overflow; no browser checks repeated. Highlight wrapping assessment covers existing labels, not arbitrary replacement text.
