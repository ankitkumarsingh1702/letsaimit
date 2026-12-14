# Contact v49 — typography, grid and preservation contract

Reviewed native `contact.js`, `dist/contact-editorial.css`, `dist/section-headings.css`, shared field styles and the existing editorial token definitions. No new reference image is present in this turn. This is a source review and implementation recommendation, not browser validation.

## Layout contract

- Preserve `#contact`'s external rail exactly: `width: 820px; max-width: calc(100% - 80px); margin-inline: auto`. At the existing `max-width: 760px` breakpoint retain `width: auto; max-width: none; margin-inline: 24px`. This keeps the v48 footer sheet aligned with Contact.
- Keep `<header class="section-heading">` and the existing `sectionTitle('contact')` output. Remove its introductory paragraph. Shared heading spacing stays 24px; no new heading-specific font rule.
- Use one centered form sheet occupying the full Contact rail. No secondary identity panel, Explore navigation, accordion, sticker, or 68px decorative blank area.
- Scope a new `.contact-form-sheet` container to `#contact`. Recommend 24px internal padding on desktop and 16px on phones, with `min-width: 0` and no fixed/minimum section height.
- `#contact .form-two`: `display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px`. Name and Company share this row only when the actual form content width is at least 32rem. Below that, use one column. Container-based reflow is preferable so enlarged text also stacks the pair.
- Work email and How can I help? each span the complete form content width. Fields stay in normal document flow. Use `width: 100%; min-width: 0; max-width: 100%` and `box-sizing: border-box` on controls.
- The lower social/contact row sits after the form with a quiet top rule and a 16px gap. A `display:flex; flex-wrap:wrap; justify-content:center; align-items:center; gap:8px 20px` row keeps optical center consistent. Use concise visible labels `LinkedIn` and `Email`; place the copy button adjacent to Email. This avoids forcing a 30-character address into the phone rail.

## Type mapping

| Element | Selector | Size / weight / line height |
| --- | --- | --- |
| Existing section heading | Existing shared `.section-heading > h2` rule | 24px desktop / 22px at ≤560px, 600, 1.35 |
| Field labels | `#contact #contact-form label` | 14px, 600, 1.45 |
| Input and textarea text | `#contact #contact-form :is(input, textarea)` | 16px, 400, 1.5 |
| Primary form action | `#contact #contact-form .form-submit` | 16px, 600, 1.4 |
| Social links and status | `#contact :is(.contact-direct-link, .form-status)` | 14px, 400–500, 1.55 |

Use the existing locally bundled Plus Jakarta Sans and inherited system fallback. Do not retain the old blanket 14px `#contact :is(... input, textarea ...)` rule. Keep letter spacing at zero for controls and labels; the existing heading keeps its own tracking. No further font family or display tier is required.

## Spacing and controls

- Labels: 6–8px to their inputs; 16–20px between field blocks. Avoid margins on both the grid row and each label producing double spacing.
- Inputs: minimum 48px high, 12px horizontal padding. Textarea: minimum 132px, vertical resizing allowed. No fixed height on the wrapper.
- Submit: minimum 48px high. Social links and the copy icon each have a minimum 44×44px interaction area; the visible icon can remain 18–20px.
- Copy icon has a stable accessible name `Copy email address`; its state announcement belongs in a polite live status, without replacing the icon with a long label that shifts the row.
- Preserve a 3px `var(--editorial-accent)` focus outline with 3–4px offset. Never clip outlines with wrapper overflow.

## Colors and texture

Use warm `--editorial-paper`/`--editorial-card` surfaces and existing ink/muted/accent tokens. A narrow plum/blush top rule or restrained inset paper edge provides the creative detail. Reuse fine paper grain below content at approximately 0.035–0.045 opacity. Avoid a pure-white input slab, large shadows, unrelated colors or ornamental SVG art. Dark mode should continue through existing token overrides.

## Integration and preservation hazards

1. Remove the old `#contact:has(#contact-form fieldset:disabled) :is(.copy-email, .contact-compose)` hiding rule. Otherwise a frontend-only disabled fieldset may also hide the new copy control or entire form.
2. Remove old accordion, badge and panel-specific rules instead of leaving overlapping padding/font rules to influence the replacement form.
3. Keep native and React renderer markup equivalent, and sync contact CSS/runtime changes to both outputs. Preserve field names `name`, `company`, `email`, `message` for a simple integration contract.
4. The existing runtime opens an email draft on submit and its Privacy copy describes that behavior. If the new frontend no longer does so, update both together. A form with no configured endpoint must not announce delivery or clear entered data.
5. Keep real LinkedIn and `mailto:` anchors, descriptive accessible names and any existing verified structured-data identity. These are semantic link improvements; do not promise SEO rankings.
6. No production change is needed in hero, navigation, Services, Results, How I work, footer or shared heading styles.

## Responsive acceptance checks

Measure at 320, 390, 800 and 1440px in both themes; additionally check 320 and 1440px at 32px root text. Confirm the outer Contact edges still match the footer sheet, all four fields are visible without opening a disclosure, field borders stay within the rail, labels do not collide, and no content or focus outline clips. Validate empty/invalid fields, keyboard focus order, copy-email success/failure and honest unconfigured-submit behavior. Report controlled browser measurements separately from screenshots and physical-device coverage.
