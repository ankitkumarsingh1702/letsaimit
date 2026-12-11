# Dhiraj Mishra — React source export

Complete editable React + Vite source for the public consulting portfolio.

**Live website:** https://dhiraj-mishra-advisory.one92843.chatgpt.site/#experience  
**Export date:** 11 December 2026  
**Published Site version:** 19  
**Source commit:** `032b7116e1bfe0331097f7652d62d57a22d9129f`

## Current revision

Work experience now contains **11 separate entries and 12 company logos**. Cisco Webex, GoTransverse, Rackspace, Wipro, Bristlecone and Korea Telecom each have their own entry. LetsAimIt and Personio remain together as one consulting relationship.

The first five entries retain their approved dates and job titles. The older entries say “Within 2013–2017” or “Within 2007–2013” and identify their scope as shared across that career period. Individual employer dates and job titles are not invented.

The experience gallery follows the supplied editorial design system: warm paper, plum ink, rose highlights and the exact accent/tint families. Each entry has a **5:4 notched illustration**, its company mark and a floating circular arrow. Original SVG artwork depicts relevant billing, quoting, partner and integration workflows. These are conceptual illustrations, not company product screenshots or claims of additional results. Copy and actions sit directly on the section canvas, without a separate enclosing card background.

The existing Plus Jakarta Sans font schema is retained. Shared section headings remain **24px on desktop and 22px on phones**. Gallery company headings are **20px, reducing to 18px on phones**; descriptions are **16px** and actions **14px**. The container grid uses three columns above **54rem**, two columns at **54rem and below**, and one column at **36rem and below**.

“More about” uses native disclosure elements. The first five entries offer “See work” links to relevant portfolio results; the older entries offer clearly labelled links to official company websites. Internal result navigation reveals the Intuit result when its enclosing disclosure is closed.

About and Built-at remain removed. Rendered section markup outside Experience is byte-identical to version 17. The hero, work-strip, other content and existing interactions are preserved. Light and dark appearance use the same composition; the operating system sets the initial theme unless a visitor has saved a manual choice.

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

`dist/` contains the complete prerendered production build. Serve its contents at the domain root over HTTP. Opening its HTML as a local file does not resolve root-relative assets.

The current canonical and social URLs are preserved. Connecting `consulting.letsaimit.com` is a separate hosting/domain operation; update those URLs in `index.html` when that domain is connected.

## Included files

| Path | Purpose |
| --- | --- |
| `src/data/experience-gallery-data.js` | Active 11-entry work history, logo references, approved scopes and destinations |
| `src/gallery/experience-gallery-art.js` | Editable original SVG illustration generator |
| `src/gallery/experience-gallery-render.js` | Shared gallery markup and disclosure structure |
| `src/components/Experience.jsx` | React experience integration |
| `src/App.jsx`, `src/components/` | Complete active React page |
| `src/behavior/` | Appearance, navigation, contact, copy, dialog and disclosure behavior |
| `public/style.css` | Preserved base typography and page geometry |
| `public/editorial.css` | Semantic palette, theme colors, texture and highlights |
| `public/experience-editorial.css` | Existing experience presentation layer |
| `public/experience-gallery.css` | Active gallery geometry, notch, action disc, typography and responsive rules |
| `public/assets/` | Local assets, authentic company marks, font and font license |
| `source-art/` | Earlier source artwork and generation prompts |
| `dist/` | Ready-to-host production build |
| `reference/current-published/` | Matching native HTML, stylesheets and JavaScript |
| `reference/experience-gallery-*.js` | Native gallery source modules |
| `reference/build.mjs`, `reference/content.js` | Native generator and approved portfolio content |
| `reference/preservation-manifest.json` | Release identifiers and asset hashes |
| `reference/retired-about/`, `reference/retired-built-at/` | Removed components retained as history |
| `docs/design-guidelines/experience-gallery.md` | Gallery design specification |
| `docs/verification.json`, `docs/experience-gallery-*` | Verification scope, browser measurements and review evidence |
| `docs/brand-assets/` | Official logo provenance and validation |
| `docs/previews/` | Review screenshots, including earlier revisions |
| `docs/history/version-17/README.md` | Preserved previous export documentation |
| `tests/`, `scripts/`, `package-lock.json` | Behavior tests, build scripts and locked dependencies |

`src/data/experience.js` and `reference/experience.js` are retained as historical seven-period data; the active gallery uses `experience-gallery-data.js`. Earlier reports and screenshots describe their recorded revisions. Dependencies, private credentials and temporary QA pages are excluded from the ZIP.

## Preservation and behavior

The React build matches the native published body, including element order, text, classes, IDs, attributes and link destinations. It adds no layout wrapper. All **40 asset/stylesheet checks** match the native release. The complete page is prerendered and remains readable without JavaScript.

Existing behavior includes the header menu, appearance control, disclosures, manual horizontal work-strip scrolling, result navigation, email copying, privacy dialog and contact draft preparation. The contact form opens an email draft; it does not send messages to a server.

Company marks retain their original source files and proportions. Official dark variants are used where available, with documented presentation adjustments for readability and background blending. These are current company identities, not claims about logos used during historical employment.

## Verification

```bash
npm run verify
npm test
```

The production build, native/React DOM comparison, **40 asset checks** and **eight behavior/hydration tests** pass. Browser checks cover widths of **320, 390, 560, 680, 768, 960, 1024 and 1440px**; dark appearance at **390/1440px**; and **200% root text at 390/1440px**. Gallery text, artwork and marks stay contained. Native disclosures and the hidden Intuit result reveal were verified.

Public desktop and phone screenshots were inspected by the implementation and design reviewers. See `docs/verification.json` for the final version 19 logo-blending check and exact verification scope. Dark appearance was checked through behavior, computed styles and measurements; a dark screenshot was not captured. Safari and physical-device testing were not performed.

## Editing

Edit career copy and destinations in `src/data/experience-gallery-data.js`, illustrations in `src/gallery/experience-gallery-art.js`, and markup in `src/gallery/experience-gallery-render.js`. Keep the older shared-period qualifiers unless verified individual dates become available.

The stylesheet order is intentional: **base → editorial → experience-editorial → experience-gallery**. Edit shared colors in `public/editorial.css` and gallery-specific rules in `public/experience-gallery.css`. The work-strip screens remain editable HTML/SVG over the existing laptop artwork.
