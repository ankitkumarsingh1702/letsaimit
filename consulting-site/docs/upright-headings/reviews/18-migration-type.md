# Review 18 of 24 — Migration typography and clarity

**Result: PASS. No findings requiring changes.**

Scope: read-only review of note 05, “System changes lose data,” against `baseline-v22`. No application files were changed and no browser work was performed by this reviewer. Source conclusions below were independently checked; rendered conclusions are attributed separately to the root agent’s browser evidence.

## Approved content and markup

The approved title remains **“System changes lose data”**. The description remains **“Contract history, customer value and tax data can go missing when systems change.”** The short title names the problem directly; the body identifies the affected data and the system-change context. No copy revision is needed.

The complete migration `<li>` in the current built `dist/index.html` is byte-for-byte identical to the baseline: **1,144 bytes**, SHA-256 `dddc0ba03117b922e7bd0a25c36a63a57f2d3d3f927616e3a144900644837ccb`. This includes its open disclosure, summary, `h3`, 05 index, live text, icon, connector, IDs, and ARIA attributes. The full `revenueIssues` data array and shared `revenueNote(issue, index)` function are also identical. The JavaScript changes are confined to importing the shared section-title helper and using it for the parent heading.

Evidence: current and baseline `revenue-notes.js`, particularly current line 11 and lines 38–45; migration markup extracted from both built `dist/index.html` files.

## Typography and hierarchy

Pixel values in the table assume the standard 16px root size; the source uses rem units and retains text scaling.

| Element | Source-verified treatment | Assessment |
| --- | --- | --- |
| Migration title | `1rem` / 16px, weight 600, line-height 1.35, tracking `-.015em` | Preserves the approved title role. |
| Migration description | `.875rem` / 14px, weight 400, line-height 1.55, zero tracking | Preserves the approved body role. |
| 05 index | `.875rem` / 14px, weight 600, line-height 1 | Reuses the body size; adds no third text size. |
| Main section heading | `--heading`: `1.5rem` / 24px, changing to `1.375rem` / 22px at viewport widths of 560px or less; weight 500 | Matches the existing Work experience title role. |
| Section introduction | `.875rem` / 14px, weight 400, line-height 1.55 | Follows the shared introduction role. |

The note retains exactly **two text sizes**, 16px and 14px. Its font family remains inherited from the page’s Plus Jakarta Sans family. Title, description, and index size/weight declarations are unchanged from the baseline. No responsive rule introduces another note text size.

Evidence: `dist/revenue-notes.css` lines 3–5, 65–77, 114–140, and 155–166; `dist/style.css` root tokens and the 560px media rule; `dist/section-headings.css` lines 2–11 and 33–41. The base `dist/style.css` is byte-for-byte unchanged from the baseline.

## Shared heading treatment and selector isolation

The shared main-title selector is `#main > section.section > .section-heading > h2`. The migration title is an `h3.revenue-note-heading` inside `ol > li > details > summary`, so it cannot match that selector. The shared introduction rule requires a `p` directly under the section header; the migration description is a child of `details`, so it cannot match either. Highlight selectors remain within `.section-heading`, and the note has no highlight class. The inherited `--section-intro` variable is only consumed by the introduction role, while the note keeps its explicit revenue tokens.

`sectionTitle('leaks')` preserves the visible heading “Where revenue gets stuck,” highlighting “revenue.” Its typography uses the same existing heading tokens as Work experience. The shared highlight reproduces the existing inline block, 4px inline margins, selection ink/fill/frame tokens, 1px outline, 3px outline offset, and four 5px corner handles. The existing `dist/experience-editorial.css` and built Work experience `h2` markup are both byte-for-byte unchanged. The shared stylesheet is loaded after the revenue stylesheet, and its specificity applies the intended section-header treatment without reaching the note.

Evidence: `section-headings.js` lines 4–21; `dist/section-headings.css` lines 3–41; current and baseline `dist/experience-editorial.css` lines 22–41; stylesheet order in `dist/index.html` line 12.

## Natural wrapping

The title and description both retain `text-wrap: balance`. The migration markup contains no manual `<br>` elements, nowrap treatment, or wording changes. The title uses a minimum block size rather than a fixed height, and that minimum is removed in the one-column layout. The description retains `overflow-wrap: break-word`. The note’s existing minimum heights, padding, column changes, gaps, and stagger offsets are unchanged, so this revision introduces no new source-level constraint on the available text width or growth.

This establishes preservation of the existing natural wrapping behavior. It does not independently prove rendered line endings or orphan counts; those require browser observation.

Evidence: `dist/revenue-notes.css` lines 40–77, 123, 155–166, and 191–213, compared with the baseline; unchanged migration markup.

## Root-owned browser evidence

The root agent’s saved `browser-checks.json` records all seven standard-size viewport widths: **320, 390, 560, 768, 1024, 1280, and 1440px**. Every case reports note position and size matching Site22, text contained, no badge or icon collisions, no revenue horizontal overflow, all eight main headings contained, and the experience heading matching its baseline. The reported note schema is 16px/600 for titles and 14px/400 for descriptions; introductions are 14px/400.

The same root-owned record reports contained note text, matching note geometry, and no revenue horizontal overflow at **200% root text size** at 320px and 1440px. The root handoff also reports no blocking orphan issue. That visual conclusion is attributed to the root reviewer; this source review did not independently count rendered words per line. The recorded browser method is Chromium, and these checks do not claim coverage of physical devices or other engines.

**Disposition:** Approve note 05 typography and clarity for this revision. No application changes are requested.
