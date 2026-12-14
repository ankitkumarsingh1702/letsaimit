# Dhiraj Mishra — Lead-to-Cash Advisory in React

Complete React equivalent of public Site v48, including the footer grid correction on Home and Services.

- Live: https://dhiraj-mishra-advisory.one92843.chatgpt.site/
- Footer: https://dhiraj-mishra-advisory.one92843.chatgpt.site/#footer
- Source commit: `ed8411ad8edf7f502e943dada68331693f99800e`.
- Revision baseline: public v47, `c99654acd559ed6241764b2a84a9b661759f37bf`.
- Publication succeeded; existing public audience preserved.
- Exported 2026-12-14T09:24:32.234030+05:30, Asia/Kolkata.

## Current revision

The user approved the footer design and requested a grid correction. Home’s outer footer now follows the 960px page frame; its 820px sheet aligns with Contact’s external edges. Responsive insets follow the same 24px phone /40px desktop rails. Services keeps its 1152px stage aligned with Results and How I work. Bounded gutters replace percentage widths, and all four desktop tracks are equal. The brand, links and copyright share the same internal edges.

The inset dark stage, dotted LetsAimIt lettering, notched sheet, colors, texture and 24/16/14px Plus Jakarta Sans remain approved. Existing copy, markup, assets, routes, links, Privacy and theme behavior remain unchanged from v47. The only production delta is footer-scoped CSS in pages.css.

## Source map

| Path | Purpose |
| --- | --- |
| src/components/Footer.jsx | React footer wrapper |
| src/gallery/page-chrome.js | Equivalent native/React shared renderer |
| public/pages.css | Authored styles including the grid correction |
| public/assets/ | Complete local fonts, images and authentic company artwork |
| reference/current-published/ | Native production reference for this release |
| reference/preservation-manifest.json | Current publication identity and exact asset/style hashes |
| docs/footer-grid48/ | Current measurements, two reviews and public screenshot |
| docs/history/version-47/ | Original v47 export metadata and scope verifier |
| docs/footer-sheet47/ | Previous footer design and historical verification |

The native Site is static HTML/CSS/JavaScript built with build.mjs. Its authored dist files must not be deleted as disposable build output. This separate React source preserves equivalent markup, assets, styling and behavior. Temporary viewport tools live under documentation and are absent from production.

## Run

Node.js 22.12 or later:

```bash
npm ci
npm run dev
npm run build
npm run preview
npm run verify
node scripts/verify-scoped-revision.mjs
```

Serve dist from the domain root. Home and Services are prerendered from their React components and retain essential content without JavaScript.

## Verification actually performed for v48

Native build/runtime syntax, React build, exact native/React body parity and 56 shared asset/style comparisons passed. The final scope verifier used the actual native checkout. A separate v47 comparison confirms only footer CSS changed in production.

16 Cloud Chrome layout cases passed: Home at 320, 390, 800 and 1440px in light/dark; Services at 320 and 1440px in light/dark; enlarged 32px-root Home at 320 and 1440px in light/dark. Measured outer and internal edge deltas are 0px; Contact alignment and equal-track spread differ by at most 0.02px from subpixel rounding. No measured text clipping or horizontal overflow occurred. Two actual independent reviewers approved source and recorded geometry.

The published Home and Services footer dimensions were checked after deployment. The public Home desktop screenshot was captured and visually inspected. Earlier local-preview screenshot attempts failed and are not counted as visual approval.

Coverage uses controlled Chrome viewports, not physical phones or Safari. Enlarged-root checks measure text enlargement, not OS/browser zoom. All prior revision test records remain historical and are not counted as new v48 tests. Complete raw evidence and limits are in docs/footer-grid48/ and docs/verification.json.
