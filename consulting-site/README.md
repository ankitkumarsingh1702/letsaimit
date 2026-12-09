# Dhiraj Mishra — React source export

This is the editable React + Vite source for the latest published Lead-to-Cash portfolio. It preserves the existing page rather than introducing another design.

**Published baseline:** https://dhiraj-mishra-advisory.one92843.chatgpt.site/

**Export date:** 9 December 2026  
**Saved Site version:** 6  
**Source commit:** `3f945806ecf668e4185477c277fac330a32d2d63`

## Run locally

Use Node.js 22.12 or later. The export was built and checked with Node.js 24.22.3.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. The development server prerenders the React components and hydrates them in the browser.

## Build and preview

```bash
npm run build
npm run preview
```

The complete production site is in `dist/`. Upload the contents of that directory to a static web host at the domain root. No Node.js server is required after the build. Use a web server; opening `dist/index.html` directly with a `file://` URL does not resolve its root-relative asset paths.

This ZIP does not change DNS or connect a custom domain. The existing canonical and social URLs are preserved from the published version. If you later deploy to `consulting.letsaimit.com`, update those URLs in `index.html` as part of that deployment.

## What's included

| Path | Purpose |
| --- | --- |
| `src/App.jsx` | Original page structure, composed from editable React components |
| `src/components/` | Header, hero, every content section, footer and privacy dialog |
| `src/behavior/portfolio.js` | Existing theme, contact, copy, disclosure and dialog behavior |
| `public/style.css` | Original stylesheet, copied without changes |
| `public/assets/` | Original fonts, logos, icons and displayed images |
| `source-art/` | Full-resolution source artwork already supplied with the site |
| `dist/` | Ready-to-host production build |
| `reference/current-published/` | Exact original HTML, CSS and JavaScript used for comparison |
| `reference/build.mjs` and `reference/content.js` | Original static generator and content retained for provenance |
| `reference/preservation-manifest.json` | Baseline version and SHA-256 hashes for assets and stylesheet |
| `docs/` | Asset provenance and preservation results |
| `scripts/` | Build and preservation verification |
| `tests/` | Interaction and React hydration checks |
| `package-lock.json` | Locked dependency versions for reproducible installation |

`node_modules/` is intentionally omitted. `npm ci` installs the dependencies from the lockfile.

## Preservation

The original CSS, font file and all bundled assets are byte-for-byte unchanged. The rendered body retains the original element order, text, classes, IDs, links and attributes. There is no additional layout wrapper. The spacing, breakpoints, colors, hover states, transitions and reduced-motion rules remain in the original stylesheet.

The React version prerenders the complete page so its content remains available without JavaScript, as in the original. React-generated image preload hints are placed in the document head. They do not add visual elements.

The original page has no video elements, embedded player, iframe or canvas; no new media has been added to this export.

The current approved design and content are the source of truth. The earlier brief is not reapplied to this export.

## Existing functionality

- Light/dark appearance with the same prepaint script and `letsaimit-appearance` preference key.
- Native expandable service groups, work details, results and recommendations.
- Native manually scrollable work strip, initially centered on the same middle image.
- Email address copying with the original clipboard fallback.
- Contact form validation and email-draft preparation, including the copy-message fallback.
- Privacy dialog and original close behavior.
- Existing external destinations and section anchors.

The form prepares a draft in the visitor's email app. It does not submit a message to a server. The visitor reviews and sends the email themselves; this is the unchanged published behavior.

## Check the export

```bash
npm run build
npm run verify
npm test
```

`npm run verify` compares the prerendered body with the original HTML and checks the SHA-256 hashes of every preserved stylesheet/asset in both `public/` and `dist/`. It ignores formatting-only whitespace and framework comments.

`npm test` checks theme persistence, disclosures, copy actions and fallback, contact validation and exact draft composition, dialog handlers, listener cleanup, and hydration without recovery errors or extra layout wrappers. Email navigation is captured in memory during tests; tests send no messages.

The supplied verification report records source/DOM/hash checks and four passing automated tests. It does not claim a new screenshot-based pixel comparison.

## Editing

Edit the relevant component in `src/components/` to change content. Edit `public/style.css` only when you intentionally want a design change. Keep the current document structure when retaining fidelity because the stylesheet uses the original hierarchy and classes.

The files in `reference/` are a preserved baseline, not the React build entry points. `npm run build` uses `src/`, `index.html`, `public/`, and the Vite configuration.

## Fonts and media

Plus Jakarta Sans is bundled locally. Its license is included at `public/assets/Plus-Jakarta-Sans-OFL.txt`. Existing photo and artwork provenance is retained in `docs/v3-asset-sources.md` and `docs/v3-image-prompts.json`.

This source export does not republish or modify the live website.
