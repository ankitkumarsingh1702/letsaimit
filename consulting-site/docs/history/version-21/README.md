# Dhiraj Mishra — React source

Complete editable React + Vite source for the public consulting portfolio.

**Live website:** https://dhiraj-mishra-advisory.one92843.chatgpt.site/#experience  
**Export date:** 11 December 2026  
**Published Site version:** 21  
**Source commit:** `81984b80824de72dbae2b66ef1ee594717a500c5`

## This revision

Work Experience contains **11 companies, 12 positions and 11 authentic company marks**, using the latest career history supplied by the user. Each company has its own entry. Intuit’s two roles appear together, with their separate dates and achievements, inside “More about.”

| Company | Dates |
| --- | --- |
| Personio | Jul 2026–Present |
| Pebl | Nov 2024–Apr 2026 |
| Salesforce | Feb 2021–Nov 2024 |
| DocuSign | Dec 2019–Feb 2021 |
| Intuit | May 2017–Nov 2019 |
| goTransverse | Oct 2016–May 2017 |
| Rackspace | Dec 2014–Oct 2016 |
| Cisco | Jun 2013–Dec 2014 |
| KT | May 2012–May 2013 |
| Bristlecone India | Jun 2011–Feb 2012 |
| Wipro Technologies | Dec 2007–Jun 2011 |

Visible copy is concise; complete role titles, supplied locations, employment types, achievements and named skills remain available in each disclosure. The Salesforce record preserves the distinct **99.89% LTV accuracy** and **99.99% financial accuracy** figures. Scraped “+N skills” and duration counters are omitted. Earlier roles without supplied achievements have no invented outcomes.

## Typography and design

Plus Jakarta Sans is bundled locally. Every experience entry uses only **two sizes**, including expanded details, on phones and desktops:

| Role | Size | Weight |
| --- | --- | --- |
| Company name | 16px | 700 |
| Role, dates and body | 14px | 400–500 |
| Actions and detail subheadings | 14px | 600 |
| Shared section heading | 24px desktop / 22px phone | 500 |

Sizes use rem units so browser text scaling remains available. There are no smaller phone overrides, clipped role labels or ellipses.

The user’s editorial system supplies warm paper `#FAF6F0`, dark paper `#241F23`, plum ink, rose heading highlights and the exact company-bound accent/tint families. Card bodies are transparent. Color sits inside the **5:4 notched artwork**, with restrained drafting lines, grain and shallow depth. The circular launch action and body links use the matching accent.

Each company has a distinct editable SVG illustration tied to its supplied work: subscription routing, quoting, migration validation, partner orders, reconciliation, usage billing, cloud systems, service integration, database routing, SQL connections and service-oriented architecture. These are conceptual illustrations, not screenshots of proprietary products. No fake microcopy, emoji or invented product interfaces are embedded in them.

The grid uses three columns above **54rem**, two at **54rem and below**, and one at **36rem and below**, measured against the gallery container. Both themes share the same composition. The specified dark-media filter remains `brightness(.88) saturate(.9)`.

“More about” uses native disclosures with correct native state before JavaScript loads. The first five company entries link to relevant portfolio results; the remaining six link to clearly labelled official company websites. Intuit’s result link reveals its result inside “More results.”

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

The current canonical and social URLs are preserved. Connecting `consulting.letsaimit.com` remains a separate hosting/domain operation; update the canonical and social URLs in `index.html` when that domain is connected.

## Included source

| Path | Purpose |
| --- | --- |
| `src/data/experience-gallery-data.js` | Active eleven-company career history and destinations |
| `src/gallery/career-art/` | Eleven editable illustrations, shared geometry and surface rendering |
| `src/gallery/experience-gallery-art.js` | Artwork dispatcher |
| `src/gallery/experience-gallery-render.js` | Shared markup and full career-detail rendering |
| `src/components/Experience.jsx` | React experience integration |
| `src/App.jsx`, `src/components/` | Complete active React page |
| `src/behavior/` | Appearance, navigation, contact, copy, dialog and disclosure logic |
| `public/experience-gallery.css` | Active gallery layout and two-size type system |
| `public/style.css`, `public/editorial.css`, `public/experience-editorial.css` | Preserved shared layers |
| `public/assets/` | Local images, authentic company marks, font and font license |
| `dist/` | Complete ready-to-host production build |
| `reference/current-published/` | Matching native HTML, CSS and JavaScript |
| `reference/career-art/`, `reference/experience-gallery-*.js` | Native source modules |
| `reference/preservation-manifest.json` | Exact release identifiers and asset hashes |
| `docs/design-guidelines/experience-gallery.md` | Implementation specification |
| `docs/experience-precision/` | Career contract, browser evidence, 68-task review manifest and resolutions |
| `docs/verification.json`, `docs/preservation-report.json` | Current release verification |
| `docs/brand-assets/` | Earlier official-logo provenance; current Cisco provenance is in `docs/experience-precision/` |
| `docs/history/`, `docs/previews/`, `source-art/` | Preserved earlier revision material |
| `tests/`, `scripts/`, `package-lock.json` | Behavior tests, build tools and locked dependencies |

The older `src/data/experience.js` and `reference/experience.js` are retained as history. The active gallery imports `experience-gallery-data.js`. Retired About and Built-at components remain under `reference/`; they are absent from the active page. Dependencies, credentials and temporary QA pages are excluded from the ZIP.

## Preservation and behavior

The React build matches the published native body’s element order, text, classes, IDs, attributes and destinations without adding a layout wrapper. All **41 asset and stylesheet checks** match. The complete page is prerendered and remains readable without JavaScript.

Markup outside Experience, shared styles, existing assets and behavior code remain unchanged from version19. Existing behavior includes navigation, appearance, disclosures, the manually scrollable work strip, result navigation, email copying, privacy dialog and contact draft preparation. The contact form opens an email draft; it does not send messages to a server.

Company marks retain their original source geometry and proportions. Cisco now uses the official inline SVG from Cisco’s homepage. Current company identities do not imply those exact logos were used throughout historical employment.

## Verification

```bash
npm run verify
npm test
```

The production build, native/React body comparison, **41 asset checks**, and **eight behavior/hydration tests** pass. Thirteen controlled browser cases cover normal widths **320, 390, 560, 680, 768, 960, 1024 and 1440px**, dark appearance at **320/390/1440px**, and 200% root text at **320/1440px**. Gallery content remains contained, eleven logos load, both actions stay separate and hit targets remain at least 44px.

Public desktop and phone screenshots were inspected by the root and an independent reviewer. The final public version21 was reloaded and checked for the eleven career entries, 14/16px schema, loaded Plus Jakarta Sans, centered content and keyboard disclosure behavior. Space opens Intuit’s details, Enter closes them, its focus outline is 3px and its two positions use 14px text across the full article width.

The final release differs visually from version20 by nothing: version21 only removes a redundant static collapsed-state attribute so native disclosures remain correct without JavaScript. Existing JavaScript synchronization still works.

**Verification limits:** Chromium checks, not physical-device or Safari testing. Dark appearance was verified through controls, measured tokens and contrast calculations; no dark public screenshot was captured. At 320px with 200% root text, an unchanged metric/detail-mark outside Experience extends 14px beyond the viewport; the updated gallery remains contained. No automated pixel-difference comparison or GPU profiling was performed.

The requested **44 artwork specialists and 24 guideline reviewers** completed their tasks in batches. The manifest links each task to its review or artwork output. Concrete corrections and considered recommendations are recorded in `docs/experience-precision/review-resolutions.md`.

## Editing

Edit career content and destinations in `src/data/experience-gallery-data.js`, each illustration in `src/gallery/career-art/`, and detail rendering in `src/gallery/experience-gallery-render.js`. Preserve the supplied date ranges and distinguish LTV accuracy from financial accuracy.

Stylesheet order is intentional: **base → editorial → experience-editorial → experience-gallery**. Keep gallery changes scoped to `#experience`; keep the two typography roles shared across every entry and breakpoint. Existing work-strip screens remain editable HTML/SVG over the laptop artwork.
