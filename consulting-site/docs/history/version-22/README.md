# Dhiraj Mishra — React source

Complete editable React + Vite source for the consulting portfolio.

**Live revenue section:** https://dhiraj-mishra-advisory.one92843.chatgpt.site/#leaks  
**Export date:** 11 December 2026  
**Published Site version:** 22  
**Source commit:** `e613839fefde535edd6b28765521af3e068790f5`

## This revision: revenue only

Only **“Where revenue gets stuck” (`#leaks`)** has changed. The user explicitly asked to leave Work Experience alone. Its complete HTML, all eleven company entries, twelve positions, company marks, illustrations, content and interactions remain unchanged from version 21. The rest of the page is also preserved.

The supplied Pinterest reference is translated into six staggered paper notes: overlapping number badges, cream rims, corner cutouts, curved arrows and shallow shadows. Warm grain blends with the existing editorial background. There is no enclosing background panel. Text stays upright and selectable.

The heading and short introduction are centered. Each explanation is visible on first load, and native disclosures still support keyboard collapse and reopening. Copy uses simple English. The fifth title is shortened to **“System changes lose data”**; all six approved explanation paragraphs are retained.

## Typography and layout

The locally bundled **Plus Jakarta Sans** is used throughout the page.

| Revenue role | Size | Weight |
| --- | --- | --- |
| Shared section heading | 24px desktop / 22px phone | 500 |
| Note title | 16px | 600 |
| Explanation and intro | 14px | 400 |
| Number badge | 14px | 600 |

Each note uses exactly two sizes. Rem units allow enlarged text. Titles and explanations use balanced wrapping; ten normal-size viewport checks show no last single-word line. Small screens reflow the notes into a readable vertical sequence.

The revenue container uses **6 / 3 / 2 / 1 columns**, with thresholds at 70.9375rem, 40.625rem and 30rem. Arrow artwork is shown only in the six-column layout. Paper rotation never rotates the live text. Both appearances share the same structure. Light paper remains `#FAF6F0`; dark paper remains `#241F23`. Rose, coral, honey, lavender and warm cream come from the supplied editorial palette.

The reference is a faithful responsive adaptation, **not a pixel-identical reproduction**. Taller notes preserve readable 16px/14px content, while centered titles and portfolio colors follow the user's instructions.

## Run locally

Use **Node.js 22.12 or later**. This export was built with Node.js 24.22.3.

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

`dist/` contains the complete prerendered production build. Serve it at the domain root over HTTP. Root-relative assets do not resolve when opening its HTML as a local file.

The current canonical and social URLs are preserved. Connecting `consulting.letsaimit.com` remains a separate hosting/domain operation; update canonical and social URLs when that domain is connected.

## Included source

| Path | Purpose |
| --- | --- |
| `src/gallery/revenue-notes.js` | Revenue copy, precise decorative icons and note markup |
| `src/components/RevenueLeaks.jsx` | React integration of the revised section |
| `public/revenue-notes.css` | Revenue-only layout, texture, responsive and accessible states |
| `src/App.jsx`, `src/components/` | Complete active React page |
| `src/data/experience-gallery-data.js` | Preserved eleven-company career history |
| `src/gallery/career-art/` | Preserved editable company illustrations |
| `src/behavior/` | Appearance, navigation, contact, copy, dialogs and disclosure logic |
| `public/assets/` | Local images, company marks, font and font license |
| `public/style.css`, `public/editorial.css`, `public/experience-*.css` | Unchanged shared and experience styling |
| `dist/` | Complete ready-to-host React production build |
| `reference/current-published/` | Matching native HTML, CSS and JavaScript |
| `reference/build.mjs`, `reference/revenue-notes.js` | Native build and revenue module |
| `reference/preservation-manifest.json` | Exact release identifiers and asset hashes |
| `reference/revenue-pinterest-reference.png` | User-supplied design reference |
| `docs/design-guidelines/revenue-notes.md` | Revenue implementation specification |
| `docs/revenue-notes/` | Reference analysis, review manifest, browser evidence and decisions |
| `docs/verification.json`, `docs/preservation-report.json` | Current release verification |
| `docs/experience-precision/` | Previous career-content and artwork review evidence |
| `docs/history/version-21/` | Previous release README, verification and manifest |
| `tests/`, `scripts/`, `package-lock.json` | Existing behavior tests, build tools and locked dependencies |

Earlier source, design documents, previews and source artwork remain in the export. Retired About and Built-at components remain under `reference/` and are absent from the active page. Dependencies, credentials and temporary QA pages are excluded from the ZIP.

## Preservation and verification

```bash
npm run verify
npm test
```

The native build and React production build pass. React matches the complete native body's element order, attributes, classes, IDs, text and destinations without introducing layout wrappers. **42 assets and stylesheets match exactly.** All **eight existing behavior/hydration tests pass**, including navigation, appearance, disclosures, gallery result links, contact drafting, copy, privacy and collage motion. The page is prerendered and readable without JavaScript.

The entire native document matches version 21 byte-for-byte after excluding the revenue section and its new stylesheet link. The **82,777-byte Work Experience section is unchanged**. All shared stylesheet, behavior, content, career data and artwork files also match the baseline.

Fourteen controlled browser cases cover normal widths **320, 390, 560, 680, 768, 960, 1024, 1200, 1280 and 1440px**, dark appearance at **390/1440px**, and doubled root text at **320/1440px**. All normal-size cases have contained text, centered heading and intro, no icon collisions, no document overflow and the same 16px/14px note schema. Enter collapses a note; Space reopens it; native accessibility state and keyboard focus update correctly.

Fresh public version 22 desktop and phone screenshots were inspected by the root and dedicated creative reviewers. The public URL was opened after deployment; live DOM confirms all six explanations open, 16px titles, 14px body, weight 600 and all eleven unchanged experience entries.

**Verification limits:** Chromium, not physical-device or Safari testing. Dark mode was checked through live controls, computed colors and contrast calculations; no public dark screenshot was captured. At 320px with doubled root text, the revised revenue section and all its descendants remain inside the viewport, but an unchanged whole-page overflow outside this section is recorded. At that extreme text enlargement, readable type takes priority over avoiding a final single-word line. No pixel-difference comparison is claimed.

The review record contains **24 reference analyses**, dedicated typography, clarity, texture, alignment and layout reviews, **four actual-pixel creative reviews**, and **four orchestration leads**. No generated raster art was required; the optional 32 image-creation tasks were not used.

## Editing

Edit revenue copy and icons in `src/gallery/revenue-notes.js`, and styling in `public/revenue-notes.css`. Keep new rules scoped to `#leaks`. The semantic type roles are `--revenue-title`, `--revenue-copy` and `--revenue-weight-title`.

Stylesheet order is intentional: **base → editorial → experience-editorial → experience-gallery → revenue-notes**. The shared layers remain untouched. The contact form still opens an email draft; it does not send messages to a server.
