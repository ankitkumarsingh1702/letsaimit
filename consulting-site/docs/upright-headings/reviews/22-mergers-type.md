# Review 22 of 24 — Merger note typography and first-time clarity

**Result: PASS.** No issue found within this review's scope. Note 6 preserves its approved copy and two-size type hierarchy. The shared section-heading treatment does not reach the note heading.

## Scope and evidence

This was a read-only source review of the merger entry, its rendered markup, and the relevant CSS, compared with `baseline-v22`. No application files were edited and no browser was used. The only file created is this review.

Primary source: [revenue-notes.js](sandbox:/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/revenue-notes.js), [revenue-notes.css](sandbox:/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/dist/revenue-notes.css), and [section-headings.css](sandbox:/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/dist/section-headings.css). Shared token values were also checked in [style.css](sandbox:/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/dist/style.css).

## Approved copy is unchanged

| Element | Exact current and baseline text |
| --- | --- |
| Title | A merger leaves systems separate |
| Explanation | Teams still use different systems, prices and customer records after a merger. |

The current merger object at `revenue-notes.js`, line 12, is identical to the baseline object at [baseline revenue-notes.js](sandbox:/workspace/scratch/6d3c6cdd8a31/upright-heading-revision/baseline-v22/revenue-notes.js), line 11. A direct string comparison also confirmed that the complete `revenueNote()` renderer is unchanged. The JavaScript diff contains only the shared section-title import and the section header's use of that helper; it does not change note content or markup.

The five-word title identifies a familiar business event and a concrete problem. The explanation makes “separate” tangible through systems, prices, and customer records, and establishes that the problem continues after the merger. It reads plainly on a first visit, uses no acronym, and adds useful detail without introducing another claim or a second topic.

## Two text sizes remain intact

The source defines `--revenue-title: 1rem`, `--revenue-copy: .875rem`, and `--revenue-weight-title: 600` in `revenue-notes.css`, lines 3–5. At the normal 16px root size these resolve as follows; the rem units retain text scaling.

| Note element | Size | Weight | Source evidence |
| --- | --- | --- | --- |
| Title / note `<h3>` | 16px (`1rem`) | 600 | `.revenue-note-heading`, lines 114–122 |
| Explanation | 14px (`.875rem`) | 400 | `.revenue-description`, lines 155–167 |
| Number `06` | 14px (`.875rem`) | 600 | `.revenue-index`, lines 124–142 |

The number reuses the body-size token and does not add a third text size. The title's line height remains 1.35, and the explanation's remains 1.55. All three type tokens and the complete first CSS blocks for the heading, title text, index, and description are identical to [baseline revenue-notes.css](sandbox:/workspace/scratch/6d3c6cdd8a31/upright-heading-revision/baseline-v22/dist/revenue-notes.css).

A search across all built CSS files found these note-specific type declarations only in `revenue-notes.css`. Its responsive rules change layout, title minimum height, and description spacing; they add no alternate text size or weight. The icon's 22px SVG dimension is artwork sizing, not an additional text size.

## Section heading treatment stays scoped

`style.css`, line 2, defines the shared heading as `1.5rem` / 500, and line 15 changes it to `1.375rem` at viewport widths of 560px or less: 24px and 22px at the normal root size.

`section-headings.css`, lines 3–12, applies those tokens through `#main > section.section > .section-heading > h2`. The revenue section's corresponding rule explicitly targets `.section-heading h2` (`revenue-notes.css`, lines 23–29). Neither selector matches the note's `<h3>`.

The note renderer places its heading inside `ol > li > details > summary`, outside the section header (`revenue-notes.js`, lines 38–45). Its explicit `#leaks .revenue-note-heading` size and weight also override the generic `h3` defaults. The shared highlight selectors require a `.section-heading` ancestor and an `.editorial-title-highlight` class, neither of which applies to the note title. The section's 24/22px, weight-500 treatment therefore does not bleed into note 6.

## Natural wrapping and reported rendering checks

The title and explanation remain plain escaped text in the renderer, without inserted line breaks or decorative text fragments (`revenue-notes.js`, line 41). The title uses `text-wrap: balance` (`revenue-notes.css`, line 123); the explanation also uses balanced wrapping and `overflow-wrap: break-word` (lines 165–166). This preserves natural wrapping as available width changes, without hard-coding line endings. The narrow-container rule removes the title's minimum block size (line 207).

**Parent-task browser evidence, not independently repeated here:** the parent reports no text/icon collisions and exact geometry at viewport widths 320, 390, 560, 768, 1024, 1280, and 1440, plus doubled-text checks. This review independently verifies the source and baseline relationships above; those live rendering results remain attributed to the parent task.

**Disposition:** keep the merger note's current copy and typography. No correction requested.
