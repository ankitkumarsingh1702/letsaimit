# Services typography review

Reviewed baseline-v23 source against the actual `portfolio-editorial-consistency/SKILL.md`. No source changes or rendered verification.

## Source evidence

- `dist/style.css:1–4` already loads bundled Plus Jakarta Sans. The inconsistency concerns type roles, not font family: `--sub:1.125rem`, `--body:1rem`, and `--meta:.875rem`.
- `dist/style.css:38–43` gives `.category-title` the 18px-equivalent subheading token at weight 500; `.category-description` uses 14px-equivalent metadata. `.service-scope ul` has no size override, so expanded bullets inherit the 16px-equivalent body role.
- `build.mjs:58` emits nested `.service-scope h3` elements. Global `h3` styling assigns the same 18px-equivalent token and weight 500. Thus expansion introduces larger headings and body text than the skill’s 16px/14px item scheme.
- `section-headings.js` supplies “Services”; `build.mjs:12,50,117` adds a separate explanatory paragraph. `dist/section-headings.css` already preserves the shared centered heading treatment.

## Scoped correction

Replace only the Services title and header paragraph with one meaningful h2, such as **“Pricing, quoting and billing”**. Retain `services-title`, the shared highlight, and all capabilities in the body.

Define Services-only semantic tokens: title `1rem`, weight 600; body/control/description `.875rem`, weight 400, line-height approximately 1.55. Apply them explicitly to `.category-title`, `.service-scope h3`, descriptions and lists. Preserve shared main headings at `1.5rem` desktop / `1.375rem` phone, weight 500. Do not change root tokens or other sections.

Phone wrapping, actual computed styles and disclosure geometry still require browser verification.
