# Review 14 of 24 — Invoices typography and clarity

**Result: PASS. No findings requiring changes.**

Scope: read-only review of note 04, “Invoices do not match contracts,” against `baseline-v22`. No application files were changed and no browser work was performed by this reviewer.

## Approved content and markup

The approved title remains **“Invoices do not match contracts”** and the description remains **“Contract changes do not reach billing. Finance fixes the differences by hand.”** The title clearly states the problem; the body explains the cause and resulting manual finance work without introducing new claims.

The complete invoice `<li>` in the current built `dist/index.html` is byte-for-byte identical to the baseline: 1,114 bytes, SHA-256 `9ebce229445129294cbce18d8b1859a1866d1f48b84f6762252743212bdb0058`. This includes its open native disclosure, summary, `h3`, 04 index, live title and description, icon, connector, IDs, and ARIA attributes. The shared `revenueNote(issue, index)` implementation is also identical. The only JavaScript change in `revenue-notes.js` is the shared section-title import and its use for the parent section heading; the invoice data and note markup did not change.

Evidence: current and baseline `revenue-notes.js`, especially current line 10 and lines 38–45; invoice markup extracted from each `dist/index.html`.

## Typography and hierarchy

| Element | Verified treatment | Assessment |
| --- | --- | --- |
| Invoice title | `1rem` / 16px at the standard 16px root size; weight 600; line-height 1.35 | Preserves approved card title hierarchy. |
| Invoice description | `.875rem` / 14px; weight 400; line-height 1.55 | Preserves approved body hierarchy and readable sentence spacing. |
| 04 index | `.875rem` / 14px; weight 600 | Reuses the body size; no third card text size. |
| Main section heading | `--heading`: `1.5rem` / 24px, changing to `1.375rem` / 22px at viewport widths of 560px or less; weight 500 | Shared main-section hierarchy remains distinct from the card title. |
| Section introduction | `.875rem` / 14px; weight 400; line-height 1.55 | Consistent with the shared introduction role. |

The card retains exactly two text sizes, 16px and 14px. Its title/body size, weight, line-height, letter-spacing, and balanced wrapping declarations are unchanged from the baseline. Font family remains inherited from the page.

Evidence: `dist/revenue-notes.css` lines 3–5, 114–123, 137–140, and 155–166; `dist/style.css` root tokens and the 560px media rule; `dist/section-headings.css` lines 2–11 and 33–41.

## Shared section heading and selector isolation

The new main-title selector is `#main > section.section > .section-heading > h2`. It requires a direct section heading `h2`; it cannot match the invoice card's `h3.revenue-note-heading` within `ol > li > details > summary`. The introduction selector similarly requires a `p` directly under the section header, so it cannot match `.revenue-description` inside the card. The shared highlight rules are also restricted to the section header, and invoice card text has no highlight class. The card's explicit `#leaks .revenue-note-heading` rule continues to supply its own size and weight.

`sectionTitle('leaks')` preserves the visible parent title “Where revenue gets stuck” and highlights only “revenue.” Its centered title and highlight use the same type tokens and highlight declarations as the existing Work experience treatment: inline highlight, 4px inline margins, shared selection colors, 1px outline with 3px offset, and four 5px corner handles. The existing `experience-editorial.css` is byte-for-byte unchanged, as is the built Work experience `h2` markup. The new shared title stylesheet loads after the revenue stylesheet and applies the intended section-header treatment.

Evidence: `section-headings.js` lines 4–6 and 15–21; `dist/section-headings.css` lines 3–41; current and baseline `dist/experience-editorial.css` lines 22–41; `dist/style.css` existing shared main-title rule; stylesheet order in `dist/index.html` line 12.

## Natural wrapping and responsive evidence

Both `.revenue-title-text` and `.revenue-description` preserve `text-wrap: balance`. There are no manual `<br>` elements or nowrap restrictions in the invoice markup. The title uses a minimum block size rather than a fixed height, and that minimum is removed in the one-column layout. The description retains `overflow-wrap: break-word` as a fallback. These rules allow natural text growth without changing the approved wording.

The parent reviewer supplied browser results for all seven tested widths from 320px through 1440px: no overlaps or horizontal overflow, with the Work experience heading matching the baseline. This review relies on those supplied browser measurements for rendered geometry; it independently verifies the source, built markup, cascade scope, tokens, and baseline equality described above.

**Disposition:** Approve note 04 typography and clarity for this revision.
