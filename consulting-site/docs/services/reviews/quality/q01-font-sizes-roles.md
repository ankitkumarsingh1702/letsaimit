# Q01 — Font sizes and semantic roles

## Source evidence

Values below assume the default 16px root; this is a source audit, not computed-style or rendered verification.

- `dist/style.css:1–4` loads local Plus Jakarta Sans and gives body `1rem`, weight 400, line-height 1.7.
- The Services h2 is correctly governed by the shared rule in `dist/section-headings.css:3–12`: `--heading` = 1.5rem (24px), weight 500, line-height 1.35; the ≤560px root override makes it 1.375rem (22px). Keep this rule and highlight unchanged.
- Header description is already .875rem (14px), weight 400, line-height 1.55 (`section-headings.css:33–41`).
- Category titles are spans inside native summary controls, explicitly `--sub` = 1.125rem (18px), weight 500, line-height 1.45 (`style.css:38`). Category descriptions are .875rem, weight 400, line-height 1.5 (`:39`).
- Expanded capability titles are semantic h3 elements (`build.mjs:58`). Global h3 rules give them 18px/500/1.45 (`style.css:25`); no Services override exists.
- Capability lists inherit body 16px/400; `.section li` enforces line-height 1.7 (`:26,42–43`). Summary’s own baseline is 14px/400/1.5 (`:27`), overridden by its title child. The icon has no typography role.

## Scoped correction

Add Services-specific semantic tokens for 1rem/600 category and capability titles, and .875rem/400 descriptions, lists and controls, with copy line-height about 1.55. Target the actual category/h3/list selectors; obsolete `.service-item` rules do not match current markup. Avoid changing global tokens or section-level `--weight-heading`, which would alter the shared h2. Verify closed/expanded computed styles and large-text wrapping in-browser afterward.
