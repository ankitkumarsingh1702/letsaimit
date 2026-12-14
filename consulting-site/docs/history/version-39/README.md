# Dhiraj Mishra — advisory portfolio in React

Complete React equivalent of the existing static consulting portfolio, matching **public Site v39**.

- Home: https://dhiraj-mishra-advisory.one92843.chatgpt.site/
- Services: https://dhiraj-mishra-advisory.one92843.chatgpt.site/services/
- Published/source commit: `802ed6545a71259ea00695dd75e47ee3253640c6`.
- Logo-revision baseline: v37, `eedbd0e8779efe553a7c19d206c592139b028858`.
- Existing public audience preserved.

## Current change: correct company logos

Intuit now uses its current full standalone corporate SVG wordmark from its official press kit in work experience and recommendations. The previous circular favicon is no longer referenced. The original blue color is preserved, with a small warm-paper backing on the green career artwork and a soft blush recommendation tile for legibility in both appearances.

Docusign uses matching original corporate SVGs with the complete Nexus symbol and wordmark: black text on light surfaces and white text on dark surfaces. The Salesforce cloud has more readable small-placement sizing. Bristlecone has more width in its career placement. LinkedIn uses its original blue icon in light mode and the official white icon in dark mode, without recoloring the artwork through filters.

All visible company marks were audited. Existing authentic Personio, Pebl, Slack, goTransverse, Rackspace, Cisco, KT and Wipro artwork was retained. Source URLs, asset hashes, exact-match evidence and the cases where a fresh fetch was unavailable are recorded in the audit reports. No claim of fresh byte verification is made for those unavailable sources.

## Checks actually performed

- Native build and JavaScript syntax check passed.
- React build and prerendering passed.
- Both route bodies are equivalent to native output; all 56 shared assets/styles are byte-identical.
- Scoped comparison against v37 passed: non-logo markup, hero, header, Services content, claims, links and behavior remain exact. All 49 unaffected existing assets/styles remain byte-identical.
- All 15 existing behavior tests passed for the logo markup/runtime revision. The final v39 follow-up changes only the Intuit logo container's CSS backing; native build, React build, parity and scope checks were rerun afterward.
- Sixteen actual Chrome viewport cases cover Home and Services in light/dark appearance at requested widths 320, 390, 768 and 1280px. The 768px case measured 767 CSS pixels in this browser. All logo files loaded, stayed within their containers, and produced zero document horizontal overflow. The removed header menu remained absent.
- The final contrast follow-up has five recorded measurements covering four unique viewport/theme combinations. The 390px light phone image was viewed; the actual dark background and logo path were also inspected.
- The actual public v39 page was reloaded and checked. The Intuit SVG loaded with the intended warm-paper backing. Dark-mode Docusign and LinkedIn variants loaded and displayed correctly. The original light appearance was restored. The final public gallery screenshot was visually inspected.

Two actual independent reviewers worked on this task: `/root/logo_identity_a38` and `/root/logo_identity_b38`. The second reviewer also reviewed the final contrast-only follow-up; this does not increase the reviewer count. Some screenshot calls timed out. Only successful captures are reported. No physical-device or Safari testing is claimed.

Evidence: `docs/logo-audit38/`, `docs/verification.json`, `docs/preservation-report.json` and `docs/scoped-revision-check.json`. The logo-audit38 folder includes both the initial v38 release and the final v39 contrast follow-up; `release39.json` identifies the current publication.

## Preserved design and content

Home and Services remain the only header navigation tabs. The sun/moon button changes appearance directly and opens no dropdown. Manual, saved and OS-driven appearance behavior, the contact ribbon and wordmark remain preserved.

The approved hero headline uses local Archivo: wider 700 supporting lines, condensed 900 PAID at width 62, and wider 700 INVOICE at width 110. All reading/UI text remains Plus Jakarta Sans. The portrait, warm ivory/deep plum colors, guides, texture, introduction, actions and supplied city/handshake image are unchanged.

Services keeps its 760px reading rail, Strategy/Systems/Transformation groups, nine service names and 27 immediately readable bullets. Section titles remain 24px desktop/22px phone, item titles 16px and supporting copy 14px. About and Built at remain removed.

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
| `src/components/WorkStrip.jsx` | Selected-work logo presentation |
| `src/data/experience-gallery-data.js` | Current career chronology and brand paths |
| `src/gallery/recommendations.js` | Recommendation markup and brand paths |
| `src/gallery/page-chrome.js` | Shared header/footer and LinkedIn variants |
| `src/components/Hero.jsx` | Approved hero markup |
| `public/editorial.css` | Shared logo variant and work-strip styling |
| `public/experience-gallery.css` | Career-logo sizing and Intuit backing |
| `public/recommendations-editorial.css` | Recommendation logo styling |
| `public/hero-editorial.css` | Approved hero type, guides and photo blend |
| `public/assets/brands/` | Original locally bundled brand artwork |
| `reference/current-published/` | Exact native v39 production output |
| `reference/preservation-manifest.json` | Release identity and shared-file hashes |
| `docs/logo-audit38/` | Current logo decisions, reviews and evidence |
| `docs/history/version-37/` | Previous logo-revision baseline |
| `docs/history/version-38/` | Pre-backing published revision |
| `docs/header-navigation37/` | Approved two-tab header evidence |
| `docs/headline-font36/` | Approved headline font evidence |
| `docs/hero-composition35/` | Approved whole-hero composition evidence |

The managed Site remains a static HTML/CSS/JavaScript project built with `build.mjs`. Its authored `dist` files must not be deleted as disposable output. This separate React export preserves equivalent markup, assets, styling and behavior.
