# Dhiraj Mishra — advisory portfolio in React

Complete React equivalent of the existing static consulting portfolio, matching **public Site v40**.

- Home: https://dhiraj-mishra-advisory.one92843.chatgpt.site/
- Services: https://dhiraj-mishra-advisory.one92843.chatgpt.site/services/
- Published/source commit: `4c7b1c6b444111b10ac944ac3ba728035080c2fc`.
- Revision baseline: v39, `802ed6545a71259ea00695dd75e47ee3253640c6`.
- Existing public audience preserved.

## Current change: nine editorial service paragraphs

Services I offer now presents three open paragraphs for Strategy, three for Systems and three for Transformation. Each category label appears inline with its first paragraph. Categories, exact service names and paragraph text share the same 12px Plus Jakarta Sans scale with 21px leading; labels and names use weight 600, prose uses 400. The existing main title remains 24px desktop and 22px phone.

The supplied reference informs the centered prose and flat pastel highlights. Strategy uses the existing honey-soft color, Systems orchid-soft, and Transformation blush/accent-soft. The existing warm ivory or deep-plum paper and subtle grain continue through the section. No separate category heading tier, title/list grid, cards, illustrations or collapsed service content remain.

All nine service names and all 27 original capabilities are preserved. The original bullet strings remain in canonical source as evidence; nine approved paragraph fields supply the visible content. Existing category anchors remain. Text uses a `min(100%, 62ch, 30rem)` measure within the 760px outer rail, 12px paragraph gaps and 28px group gaps. Opening rows and block paragraphs use balanced wrapping.

## Checks actually performed

- Native build and JavaScript syntax check passed.
- React build and both-route prerendering passed.
- Both route bodies are equivalent to native output, comparing element order, attributes, classes, IDs and text while ignoring formatting whitespace and framework comments. All 56 shared assets/styles are byte-identical.
- Scoped comparison against v39 passed: Home content and Services content outside `#services` are preserved, including the existing Services main title. All 55 unaffected existing assets/styles are byte-identical.
- All 15 behavior tests passed, including navigation, themes, route forwarding, contact behavior, recommendations and hydration. The Services assertion now covers nine paragraphs, three groups, full approved text and retained anchors.
- Fourteen actual Cloud Chrome layout cases cover `/services/`: eight normal-root cases at requested widths 320, 390, 768 and 1280px in light/dark appearance, plus six doubled-root-text cases at 320, 390 and 1280px. The requested 768px case measured 767 CSS pixels. All measured text fits its rail with zero horizontal overflow.
- Normal-size paragraphs have no lone-word final lines in the eight measured cases. With root text doubled from 16px to 32px, paragraph text becomes 24px with 42px leading. At those enlarged sizes, four paragraphs at 320px and five at 390px have lone final words; those words remain visible and do not overflow. This is a root-font-size check, not browser zoom.
- Public v40 was opened through the live header Services link. Nine paragraphs, three groups, local 12px/21px typography, light/dark highlights, zero horizontal overflow and Home/Services-only navigation were verified. Toggling appearance created no menu panel; the original light appearance was restored.

**Actual agent count:** 24 reference/design readers and 24 implementation/QA agents, executed in batches. Their individual reports and roster are included under `docs/services-paragraphs40/`.

**Visual-check limits:** The initial desktop screenshot was obtained and visually inspected before the balanced-wrapping correction. Final local phone and desktop screenshot calls timed out; no successful final screenshot is claimed. Final geometry, wrapping, colors and type sizes were measured in the live browser. No physical-device, Safari, forced-colors rendering or print-output checks are claimed.

Evidence: `docs/services-paragraphs40/`, `docs/verification.json`, `docs/preservation-report.json` and `docs/scoped-revision-check.json`. `release40.json` records the actual publication; initial screenshots and historical checks are explicitly labeled.

## Preserved design and content

Home and Services remain the only header navigation tabs. The sun/moon button changes appearance directly. Manual, saved and OS-driven appearance behavior, the contact ribbon, links, deep-link forwarding and contact destinations remain intact.

The approved hero uses local Archivo for its four display rows. Its portrait, guides, photographic city/handshake blend, introduction and action pair remain unchanged. Other reading and UI copy uses Plus Jakarta Sans. Approved corporate logo assets and presentation from v39 remain unchanged.

Results, Recent work with Personio and How I work remain on Services. Personio's EUR 646K remains annual recurring revenue **at stake**; 12,200 remains the **2027 renewal-program scope**. About and Built at remain removed. This remains the Dhiraj Mishra/LetsAimIt consulting identity.

## Run and build

Use Node.js 22.12 or later.

```bash
npm ci
npm run dev
npm run build
npm run preview
```

Serve `dist/` at the domain root. Both routes contain their primary content before JavaScript runs.

```bash
npm run verify
node scripts/verify-scoped-revision.mjs
npm test
```

## Source map

| Path | Purpose |
| --- | --- |
| `src/components/Services.jsx` | Services route composition |
| `src/gallery/services.js` | Shared native/React paragraph renderer |
| `src/data/service-groups.js` | Canonical service groups, original bullets and approved paragraphs |
| `public/services-editorial.css` | Scoped paragraph type, alignment, spacing and highlights |
| `src/components/Hero.jsx` | Preserved approved hero markup |
| `public/assets/` | Local images, corporate artwork and fonts |
| `reference/content.js` | Canonical native copy source |
| `reference/services.js` | Native paragraph renderer |
| `reference/current-published/` | Exact native v40 production output |
| `reference/preservation-manifest.json` | Release identity and shared-file hashes |
| `docs/services-paragraphs40/` | Current contract, 48 agent reports, capability mapping and actual evidence |
| `docs/history/version-39/` | Preserved baseline for this revision |
| `docs/logo-audit38/` | Prior company-logo decisions and v38/v39 evidence |
| `docs/header-navigation37/` | Approved two-tab header evidence |
| `docs/headline-font36/` | Approved hero headline font evidence |

The managed Site remains a static HTML/CSS/JavaScript project built with `build.mjs`. Its authored `dist` assets and scripts must not be deleted as disposable output. This separate React export preserves equivalent markup, assets, styling and behavior. Native deployment contains 61 static files; the temporary viewport harness is retained under documentation only.
