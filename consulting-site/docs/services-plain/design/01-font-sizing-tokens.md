# Font sizing tokens

Agent: `/root/services_plain_design_lead/font_size_tokens`.

Inspected: `services.js`, `dist/services-editorial.css`, `dist/pages.css`, `dist/style.css`, `dist/section-headings.css`, `dist/editorial.css`, `dist/services/index.html` and both review briefs.

Source-only review; no personal browser execution. At the default root size, shared heading tokens resolve to 24px desktop/22px phone, weight 500; scoped service titles resolve to 16px/600 and descriptions/bullets to 14px/400. ID-scoped rules supersede legacy 18px h3 and body inheritance. Plus Jakarta Sans is locally declared and inherited. Rem units preserve text scaling. No sizing defect found; retain these tokens. No additional size preference proposed.
