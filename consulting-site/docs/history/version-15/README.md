# Dhiraj Mishra — React source export

Editable React + Vite source matching the current public consulting portfolio.

**Live website:** https://dhiraj-mishra-advisory.one92843.chatgpt.site/#experience  
**Export date:** 11 December 2026  
**Saved Site version:** 15  
**Source commit:** `c24d2b72dfe8458901fc73da589745418b41e93c`

## Current revision

Work experience now follows the supplied reference: six career cards in a three-column desktop grid, followed by one full-width early-career row. All seven career records remain visible, with their approved employers, dates, roles and work areas.

The cards use the existing blue palette, light paper texture, fine dividers and original company marks. Their layout becomes two columns when the available width supports it, and one column on phones through 560px. Larger text can reduce the column count further.

The section uses three type sizes in Plus Jakarta Sans: the shared 24px desktop / 22px phone section heading, 18px career headings, and 14px supporting text. “Lead-to-Cash” and “Product Manager” remain together where space permits.

The header, hero, work-strip imagery, company grid, other sections, existing behavior and assets match the prior approved portfolio. The About section remains removed. All nine main section headings still use the same schema.

## Run locally

Use Node.js 22.12 or later. This export was built with Node.js 24.22.3.

```bash
npm ci
npm run dev
```

Open the URL printed by Vite.

## Build and preview

```bash
npm run build
npm run preview
```

`dist/` is the ready-to-host production build. Serve its contents at the domain root over HTTP. Opening the HTML directly as a local file does not resolve root-relative assets.

The export preserves the current canonical and social URLs. Deployment to consulting.letsaimit.com is separate; update those URLs in `index.html` when connecting that domain.

## Included files

| Path | Purpose |
| --- | --- |
| `src/components/Experience.jsx` | Editable career records and reference-based card layout |
| `src/App.jsx`, `src/components/` | Complete active React page |
| `src/behavior/` | Existing appearance, navigation, contact, copy and dialog logic |
| `public/style.css` | Current published stylesheet |
| `public/assets/` | All original assets and locally hosted font |
| `source-art/` | Preserved artwork sources and generation prompts |
| `dist/` | Prerendered production build |
| `reference/current-published/` | Matching native HTML, CSS and JavaScript |
| `reference/build.mjs`, `reference/content.js` | Native source generator and approved content |
| `reference/preservation-manifest.json` | Current publication identifiers and asset hashes |
| `reference/retired-about/` | Archived components, not imported or rendered |
| `docs/verification.json` | Current verification record |
| `docs/experience-*.md`, `docs/experience-*.json` | Reference analysis, review roster, layout decisions and evidence |
| `docs/previews/experience-*.png` | Final public desktop/phone captures and inspection crops |
| `docs/references/experience-card-reference.png` | User-supplied reference |
| `tests/`, `scripts/`, `package-lock.json` | Existing checks, build scripts and locked dependencies |

Dependencies, temporary QA pages and credentials are excluded from the ZIP.

## Preservation and behavior

The React build matches the native published body: element order, text, classes, IDs, attributes and destinations, with no extra layout wrapper. CSS and all 27 stylesheet/asset manifest entries match their native counterparts. The complete page is prerendered and available without JavaScript.

Current behavior includes the header menu, saved light/dark appearance, native disclosures, horizontal work-strip scrolling, result links, email copying, privacy dialog and contact email-draft preparation. The contact form prepares a draft in the visitor’s email app; it does not send a message to a server.

All seven career records are visible without a disclosure. The removed About collage remains archived; its guarded utility safely exits when the collage is absent.

## Verification

```bash
npm run verify
npm test
```

The production build, native/React DOM comparison, 27 stylesheet/asset checks and six existing behavior/hydration tests pass.

Final browser checks cover 320, 390, 560, 561, 768, 800, 801, 1024 and 1440px widths, dark appearance at 390px, and 200% root text at 390/1440px. All career records, dates and topics remain contained, and all nine main section headings match. The phone breakpoint stays one column.

Earlier measurements with a visible scrollbar reduced a 390px iframe to a 371px client width. At 200% text, that configuration exposed overflow in the unchanged hero/results content while Experience still fitted. Those observations are retained in `docs/experience-browser-checks-with-scrollbars.json`. This revision is scoped to Experience; it is not a claim of universal whole-page reflow.

The requested review team comprised 32 actual subagents: two leads, 24 reference specialists and six final reviewers. The root agent and design lead directly inspected fresh version 15 desktop and phone screenshots. Physical-device and Safari testing were not performed.

The current README, verification record and preservation manifest describe this release. Older reports and screenshots are retained as historical records. The final design report includes the version 15 confirmation after the line-wrap correction.

## Editing

Change career copy in `src/components/Experience.jsx` and its scoped styles in `public/style.css`. The font and license are included locally. Existing work-strip screens remain editable HTML/SVG over the preserved laptop artwork.
