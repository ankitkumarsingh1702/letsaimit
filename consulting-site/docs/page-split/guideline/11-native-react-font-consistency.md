# 11 — Native/React font consistency

**Severity: clean within scope.** No concrete current typography divergence found.

Native `dist/` and React `public/` copies of `services-editorial.css`, `results-editorial.css`, `section-headings.css`, and `pages.css` are byte-identical. Services, Results, and Personio share 1rem item titles and .875rem body/meta roles; How I work uses the same sizes (`pages.css:41–60`). Section headings consistently inherit the font family and use `--heading`, `--weight-heading`, and `--leading-heading` (`section-headings.css:3–8`). React’s shared `sectionTitle` renderer covers all four sections without font overrides (`src/gallery/section-headings.js:4–21`).

**Source-only limit:** This bounded parity review does not independently verify global Plus Jakarta Sans loading, resolution of the 24px desktop/22px phone heading tokens, or computed browser styles. No runtime changes made.
