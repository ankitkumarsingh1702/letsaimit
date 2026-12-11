# Dhiraj Mishra — complete React source

Editable React + Vite source for the consulting portfolio, with the complete production build, local images, company marks, typography, interactions and source references.

**Live section:** https://dhiraj-mishra-advisory.one92843.chatgpt.site/#leaks  
**Export date:** 11 December 2026  
**Published Site version:** 23  
**Source commit:** `4b2dde3451cf0b29c3822766c02895e92363462e`

## This revision

All main section headings follow the existing **Work experience** heading: the same small type scale, centered alignment, highlighted word or phrase, fine frame and four corner handles. Heading introductions share one 14px role. Approved heading wording is preserved.

The six revenue notes are now upright. Their order, stagger, size, padding, badges, corner icons, cutouts and curved connectors match Site22. The note faces use exact Hushh editorial color tokens. Fine grain and shallow shadows blend them into the existing warm page surface.

The complete **82,777-byte Work Experience section is unchanged**, including all eleven companies, their detailed positions, artwork, company marks and interactions. The hero, work collage, section body content, navigation, contact and footer retain their existing behavior and design.

## One consistent type schema

The locally bundled **Plus Jakarta Sans** remains the only page font family.

| Role | Size | Weight | Line height |
| --- | --- | --- | --- |
| Main section heading | 24px desktop / 22px phone | 500 | 1.35 |
| Main section introduction | 14px | 400 | 1.55 |
| Revenue note title | 16px | 600 | Existing 1.35 |
| Revenue explanation | 14px | 400 | Existing 1.55 |
| Decorative number | 14px | 600 | Existing role |

Each note retains exactly two text sizes. Rem units respect enlarged text. The existing experience heading is the explicit reference; the larger generic section scale in the cross-project design guide is not imported.

Both appearances share the same layout. Light page color remains #FAF6F0 and dark remains #241F23. Revenue faces use deep coral, coral, honey, violet, warm cream and plum. Dark values resolve through the existing editorial tokens, with contrasting text on each face. No generated image, new font, background panel or extra copy is introduced.

## Run and build

Use Node.js 22.12 or later. This export was verified with Node.js 24.22.3.

```bash
npm ci
npm run dev
```

Open the URL printed by Vite. For production:

```bash
npm run build
npm run preview
```

The included `dist/` directory is the complete prerendered React build. Serve it at the domain root over HTTP. Root-relative assets do not resolve by opening HTML directly from the filesystem. The page is readable before JavaScript runs.

## Included files

| Path | Purpose |
| --- | --- |
| `src/components/SectionTitle.jsx` | Shared React section heading |
| `src/gallery/section-headings.js` | Approved title words and highlight placement |
| `public/section-headings.css` | Shared heading and introduction schema |
| `src/gallery/revenue-notes.js` | Revenue content, semantic markup and precise SVG icons |
| `public/revenue-notes.css` | Upright note styling, grain, palette and responsive layout |
| `src/App.jsx`, `src/components/` | Complete React page |
| `src/data/`, `src/gallery/career-art/` | Preserved career content and illustrations |
| `src/behavior/` | Existing appearance, navigation, disclosures, contact, privacy and motion logic |
| `public/assets/` | Local images, company marks, font and license |
| `dist/` | Ready-to-host production build |
| `reference/current-published/` | Matching native HTML, CSS and behavior source |
| `reference/build.mjs`, `reference/section-headings.js` | Matching native build and title helper |
| `reference/preservation-manifest.json` | Release IDs, source commit and asset hashes |
| `docs/design-guidelines/section-headings.md` | Current heading and revenue specification |
| `docs/upright-headings/` | Current review evidence, supplied guideline and scope proof |
| `docs/verification.json`, `docs/preservation-report.json` | Current verification |
| `docs/history/version-22/` | Previous release README, metadata and verification |
| `tests/`, `scripts/`, `package-lock.json` | Existing tests, build scripts and locked dependencies |

Previous design references, source artwork, release evidence and retired components remain in the export. Retired About and Built-at components are not rendered by the active page. Dependencies, credentials and temporary comparison pages are excluded from the ZIP.

## Verification

```bash
npm run verify
npm test
```

The native and React builds pass. React matches the native body's element order, attributes, classes, IDs, text and links, ignoring only formatting whitespace and framework comments. **43 assets and stylesheets match exactly. All eight existing behavior and hydration tests pass.**

The full native document matches Site22 after normalizing only the new heading highlight spans and stylesheet link. The revenue list HTML is byte-identical. Shared styles, behavior files, career data and career artwork are unchanged.

Eleven controlled browser cases cover widths **320, 390, 560, 768, 1024, 1280 and 1440px**, dark appearance at **390/1440px**, and doubled root text at **320/1440px**. All cases preserve revenue note positions and dimensions relative to the grid, upright paper, text containment and existing experience-title geometry. Normal-size cases have no document overflow. Enter collapses a note and Space reopens it, with a visible whole-paper focus outline.

Desktop and phone preview screenshots were inspected. Current public-release verification is recorded in `docs/verification.json`. The review manifest contains four focused reviews per revenue note: composition, typography, color/material and accessibility/responsiveness.

These checks use Chromium, not physical devices or Safari. Enlarged-text checks verify the requested headings and revenue notes; they do not claim to repair unrelated pre-existing page overflow. No pixel-difference test is claimed.

## Editing and deployment

Edit section words in `src/gallery/section-headings.js`. Keep the main title schema in `public/section-headings.css`; avoid per-section overrides. Revenue changes stay scoped to `#leaks` in `public/revenue-notes.css`.

Stylesheet order: **base → editorial → experience-editorial → experience-gallery → revenue-notes → section-headings**.

The contact form prepares an email draft; it does not send mail to a server. The current canonical and social URLs are retained. Connecting `consulting.letsaimit.com` is a separate domain operation; update those metadata URLs when that domain is connected.
