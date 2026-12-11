# Dhiraj Mishra — React source export

Complete editable React + Vite source matching the public consulting portfolio.

**Live website:** https://dhiraj-mishra-advisory.one92843.chatgpt.site/#experience  
**Export date:** 11 December 2026  
**Saved Site version:** 17  
**Source commit:** `4842eefe973822c67237528d5c7725cbfc80effa`

## Current revision

The “Built and shipped at” section is removed. Work experience now contains seven equal, unboxed records, including the 2007–2013 period. All twelve organizations have their company marks. Grouped periods remain grouped because the approved history does not provide separate employer dates or titles.

The supplied editorial color system is applied throughout the page: warm ivory, deep plum, rose highlights, and restrained honey/lavender washes. The hero has a softly masked drafting grid and the requested selection-style highlight. Work experience sits directly on one continuous textured surface, without individual card backgrounds, rounded borders, shadows or filled topic chips.

The work history uses three desktop columns, two where space allows, and one on phones. Its final record is centered at the same width as the others. Thin phone separators and consistent spacing distinguish each period. The current Plus Jakarta Sans schema remains: section titles 24px desktop/22px phone, roles 18px, supporting text 14px. The remaining page's body role is 16px.

The portfolio keeps Dhiraj/LetsAimIt branding and the approved content. The About section remains removed. The other section HTML, including the hero wording and work-strip workflows, is preserved. Their colors now share the editorial palette. First visits follow the operating system's appearance; a visitor's saved manual choice takes precedence.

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

`dist/` is the complete prerendered production build. Serve its contents at the domain root over HTTP. Opening the HTML as a local file does not resolve root-relative assets.

The current canonical and social URLs are preserved. Connecting consulting.letsaimit.com is a separate hosting/domain operation; update the canonical and social URLs in `index.html` when that domain is connected.

## Included files

| Path | Purpose |
| --- | --- |
| `src/data/experience.js` | Approved seven-period work history and twelve logo references |
| `src/components/Experience.jsx` | Shared unboxed record markup |
| `src/App.jsx`, `src/components/` | Complete active React page |
| `src/behavior/` | Appearance, navigation, contact, copy and dialog behavior |
| `public/style.css` | Preserved base typography and page geometry |
| `public/editorial.css` | Supplied semantic colors, theme parity, texture and highlight treatments |
| `public/experience-editorial.css` | Responsive work-history composition and logo presentation |
| `public/assets/` | Original and newly sourced assets, locally hosted font and font license |
| `source-art/` | Preserved source artwork and generation prompts |
| `dist/` | Ready-to-host React production build |
| `reference/current-published/` | Matching native HTML, stylesheets and JavaScript |
| `reference/build.mjs`, `reference/content.js`, `reference/experience.js` | Native generator, approved content and career data |
| `reference/preservation-manifest.json` | Current release identifiers and asset hashes |
| `reference/retired-about/`, `reference/retired-built-at/` | Retired components, absent from the active page |
| `docs/verification.json` | Current verification record |
| `docs/editorial-*` | Palette, layout, browser measurements and review evidence |
| `docs/brand-assets/` | Primary-source logo provenance and validation |
| `docs/previews/editorial-*` | Final public desktop/phone screenshots and inspection crops |
| `tests/`, `scripts/`, `package-lock.json` | Behavior checks, build scripts and locked dependencies |

Dependencies, private credentials and temporary QA pages are excluded from the ZIP. Earlier review records are retained as history; they do not describe the current layout.

## Preservation and behavior

The React build matches the native published body: element order, text, classes, IDs, attributes and link destinations. No extra layout wrapper is inserted. All 39 asset/stylesheet manifest entries match their native counterparts byte for byte. The complete page is prerendered and is readable without JavaScript.

Behavior includes the header menu, light/dark appearance, native disclosures, manual horizontal work-strip scrolling, result links, email copying, privacy dialog and contact draft preparation. The contact form opens an email draft; it does not send messages to a server.

Company marks come from official sites or company-issued press material. Their original files and proportions are retained. Official dark variants are used where available; presentation filters provide readable monochrome alternatives where necessary. Provenance is included. These are current company identities, not claims about the historical logo used during each employment period.

## Verification

```bash
npm run verify
npm test
```

The production build, native/React DOM comparison, 39 asset/stylesheet checks and seven behavior/hydration tests pass. The new behavior test covers OS appearance changes, saved manual preference and listener cleanup.

Browser measurements cover 320, 390, 560, 680, 768, 1024 and 1440px requested widths, light/dark appearance at 390/1440px, and 200% root text at 390/1440px. All work records, logos and text remained contained. All eight main section titles share the same computed font role. Two observed enlarged-text overflow cases in the hero highlight and results header were fixed; final measurements show no document overflow in the tested cases.

Fresh public desktop and phone screenshots were inspected after publication. They confirm all seven records, twelve organization marks, continuous texture and final highlight spacing. Dark appearance was checked through the live control, computed colors and responsive measurements; no dark screenshot was captured. Physical-device and Safari testing were not performed. See `docs/verification.json` for exact scope and limitations.

Three specialist agents reviewed this revision: palette/contrast, authentic logos, and experience composition. Older reports describe the earlier review team and card layout.

## Editing

Edit career copy and logo references in `src/data/experience.js`. Change structure in `src/components/Experience.jsx`, shared colors in `public/editorial.css`, and work-history layout in `public/experience-editorial.css`. The stylesheet order is intentional: base, editorial colors, then experience layout.

The work-strip screens remain editable HTML/SVG over the original laptop artwork. The palette uses CSS blending; no replacement or fabricated company screen data was introduced.
