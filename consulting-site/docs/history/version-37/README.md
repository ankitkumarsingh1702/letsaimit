# Dhiraj Mishra — advisory portfolio in React

Complete React equivalent of the existing static consulting portfolio, matching **public Site v37**.

- Home: https://dhiraj-mishra-advisory.one92843.chatgpt.site/
- Services: https://dhiraj-mishra-advisory.one92843.chatgpt.site/services/
- Published/source commit: `eedbd0e8779efe553a7c19d206c592139b028858`.
- Revision baseline: v36, `df1293f63e3e06c83de0729c45dbfdb69c8f9b3e`.
- Export date: 13 December 2026, Asia/Kolkata.
- Existing public audience preserved.

## Current change: only two navigation tabs

Home and Services are the only header navigation tabs on both routes. They remain directly visible on desktop and phones. The redundant section-link dropdown, `#header-menu-panel`, and hamburger are removed.

The existing light/dark appearance control occupies the old hamburger position as an accessible sun/moon icon button. Clicking it changes appearance directly and opens no panel. Manual, saved and OS-driven appearance behavior remains supported. The existing Talk to Dhiraj ribbon and wordmark remain unchanged.

No CSS or other assets were changed. All body markup outside the header, including the complete approved hero, remains equivalent to v36. Native and React runtime changes remove only the obsolete menu listeners. The existing behavior tests were updated for the intended direct-navigation behavior.

## Checks actually performed

- Native build and JavaScript syntax check passed.
- React build and prerendering passed.
- Native/React body equivalence passed on both routes; all 52 shared assets/styles are byte-identical.
- Scoped comparison against v36 passed: all markup outside the header is retained, with unchanged page links/active indicators, contact ribbon and wordmark.
- All 15 behavior tests passed, including hydration, themes, direct navigation, contact, privacy, recommendations and motion.
- Six actual Chrome viewport measurements cover both routes at 320, 390 and 1280px. Both tabs were visible, the menu was absent, and horizontal overflow was zero. CSS 44px controls measured approximately 43.984px because of fractional browser scaling.
- At320px, the native preview theme control changed appearance without opening a panel. Services→Home and Home→Services navigation preserved the appearance choice and correct active tab.
- On the actual public v37 site, both tabs were clicked successfully and the appearance control was exercised. The original light appearance was restored. The returned header image was visually inspected.

One actual read-only reviewer, `/root/header_scope37`, independently inspected the source diff, preserved content and file hashes. The reviewer did not claim browser testing. No physical-device or Safari coverage is claimed. The screenshot API's first clipped request timed out; a subsequent capture returned the saved header image.

Evidence: `docs/header-navigation37/`, `docs/verification.json`, `docs/preservation-report.json` and `docs/scoped-revision-check.json`.

## Preserved design and content

The whole hero's headline uses the approved local Archivo variable font: wider 700 supporting lines, condensed 900 PAID at width 62, and wider 700 INVOICE. at width 110. All reading/UI text remains Plus Jakarta Sans. The portrait, warm ivory/deep plum colors, guides, texture, introduction, actions and supplied city/handshake image remain unchanged.

Services retains its 760px reading rail, Strategy/Systems/Transformation groups, nine service names and 27 detail bullets, immediately readable. Section titles retain 24px desktop/22px phone sizing; item titles 16px and supporting copy 14px. About and Built at remain removed.

Personio's EUR 646K remains annual recurring revenue **at stake**; 12,200 is the **2027 renewal-program scope**. Existing links, deep-link forwarding and contact destinations are preserved. This remains the Dhiraj Mishra/LetsAimIt consulting identity.

## Run and build

Use Node.js 22.12 or later.

```bash
npm ci
npm run dev
npm run build
npm run preview
```

Serve `dist/` at the domain root. Both routes are prerendered with their primary content before JavaScript runs.

```bash
npm run verify
node scripts/verify-scoped-revision.mjs
npm test
```

## Source map

| Path | Purpose |
| --- | --- |
| `src/gallery/page-chrome.js` | Shared header/footer markup; current header change |
| `src/behavior/portfolio.js` | Preserved interactions; obsolete menu handlers removed |
| `src/components/Hero.jsx` | Approved hero markup |
| `public/hero-editorial.css` | Approved Archivo type, guides, photo blend and fallbacks |
| `public/assets/fonts/` | Archivo font and license |
| `src/data/experience-gallery-data.js` | Current career chronology |
| `public/` | Complete local assets and authored styles |
| `reference/current-published/` | Exact native v37 production output |
| `reference/preservation-manifest.json` | Verified release identity and shared-file hashes |
| `docs/header-navigation37/` | Current decision, source review and verification |
| `docs/history/version-36/` | Previous release baseline and reports |
| `docs/headline-font36/` | Approved headline font/reference evidence |
| `docs/hero-composition35/` | Historical whole-hero composition evidence |

The managed Site remains a static HTML/CSS/JavaScript project built with `build.mjs`. Its authored `dist` files must not be deleted as disposable output. This separate React export preserves equivalent markup, assets, styling and behavior.
