# Dhiraj Mishra — Lead-to-Cash Advisory in React

Complete React equivalent of public Site v47, including the shared-footer revision on Home and Services.

- Live: https://dhiraj-mishra-advisory.one92843.chatgpt.site/
- Footer: https://dhiraj-mishra-advisory.one92843.chatgpt.site/#footer
- Source commit: `c99654acd559ed6241764b2a84a9b661759f37bf`.
- Baseline: public v46, `9a3440e5fee9277c167fb13e2d207512b96d6b63`.
- Publication succeeded; existing public audience preserved.
- Exported 2026-12-14T05:27:44.177709+05:30, Asia/Kolkata.

## Current revision

The shared footer uses the supplied reference's inset dark stage, faint dotted branding and overlapping notched sheet. The warm light sheet and plum dark sheet follow the existing editorial palette. The brand row, compact link groups and lower legal strip stay readable with 24px brand, 16px primary links and 14px supporting copy/actions. Optical watermark lettering is decorative, not a fourth reading tier.

The original LetsAimIt, Home, Services, LinkedIn, email and Back to top destinations, copyright/company/location text and Privacy dialog remain intact. Existing icon-link meanings have concise visible labels. No new marketing claims, link categories, newsletter or contact CTA are added. The footer is shared by both routes and has a stable #footer anchor.

Home, the approved Archivo hero, portrait, experience, navigation, corrected logos, theme and contact behavior remain unchanged. Services preserves the restored v40 paragraph presentation. Results preserves all six company cards and qualified Personio figures. How I work preserves the complete v46 engagement board. Historical folders retain earlier decisions and do not supersede current source.

## Source map

| Path | Purpose |
| --- | --- |
| src/components/Footer.jsx | React footer wrapper |
| src/gallery/page-chrome.js | Identical shared native/React renderer; header preserved |
| public/pages.css | Existing page styles plus footer-scoped additions |
| public/assets/ | Complete local fonts, images and authentic company artwork |
| reference/current-published/ | Native production reference for this release |
| reference/preservation-manifest.json | Published identity and exact shared-file hashes |
| reference/footer-sheet-reference.png | Supplied visual reference |
| docs/footer-sheet47/ | Actual reviewers, implementation and verification |
| docs/history/version-46/ | Immutable revision baseline |
| docs/engagement-board46/ | Previous How I work implementation and evidence |

The managed native Site uses static HTML/CSS/JavaScript built with build.mjs. Its authored dist files must not be deleted as disposable build output. This separate React source preserves equivalent markup, assets, styling and behavior. Temporary viewport tools belong in documentation, never production output.

## Run

Node.js 22.12 or later:

```bash
npm ci
npm run dev
npm run build
npm run preview
npm run verify
node scripts/verify-scoped-revision.mjs
npm test
```

Serve dist from the domain root. Both routes are prerendered from their React components and retain essential content without JavaScript.

## Verification actually performed

Exact evidence and limitations are in docs/footer-sheet47/ and docs/verification.json. Final ZIP integrity is recorded separately in the export receipt.

```json
{
  "checks": {
    "status": "passed",
    "nativeBuild": "passed",
    "nativeRuntimeSyntax": "passed",
    "reactBuild": "passed",
    "scopedRevision": {
      "outsideFooterUnchanged": true,
      "headerPrefixPreserved": true,
      "originalLinksAndPrivacyPreserved": true,
      "unchangedSharedAssets": 55,
      "unchangedProductionFiles": 58
    },
    "preservation": {
      "bodyMarkupEquivalent": true,
      "routes": [
        "/",
        "/services/"
      ],
      "exactAssetsAndStylesheets": 56,
      "cssByteForByte": true,
      "assetsByteForByte": true
    },
    "behaviorTests": {
      "passed": 15,
      "failed": 0,
      "evidence": "final-behavior-tests.txt"
    },
    "productionCSSSha256": "63e46518e2b700de6b46822c026de8a6c4b06dd641554aa5181d438dcad932d0",
    "temporaryQAFilesRemoved": true,
    "publicFooterMatchesSource": true,
    "publicThemeAndPrivacy": "passed",
    "independentDesktopVisualReview": "passed",
    "independentQualityReview": "passed"
  },
  "browser": {
    "engine": "Cloud Chrome; controlled same-origin iframe viewports",
    "measuredCases": 24,
    "normalServicesWidths": [
      320,
      390,
      560,
      800,
      1020,
      1200,
      1440
    ],
    "doubledRootServicesWidths": [
      320,
      390,
      1440
    ],
    "homeWidths": [
      320,
      1440
    ],
    "themes": [
      "light",
      "dark"
    ],
    "allGeometryAndContentChecksPassed": true,
    "contrastPairs": 240,
    "minimumComputedContrast": 7.6391222693343765,
    "matrixEvidence": "browser-layout.json",
    "actualKeyboardFocus": "Back to top focused by Tab; measured 3.75px outline and 1.25px offset",
    "screenshotState": "Three actual published desktop screenshots captured: Services light, Services dark, Home light. Root visually inspected all three.",
    "publicChecks": "public-verification.json",
    "publicCases": 4,
    "screenshots": [
      "screenshots/public-desktop-light.jpg",
      "screenshots/public-desktop-dark.jpg",
      "screenshots/public-home-light.jpg"
    ],
    "visualReviewEvidence": "reviews/design-coordinator.md"
  },
  "agents": {
    "referenceReaders": 24,
    "implementationContributors": 24,
    "productionFragmentContributors": 19,
    "verificationAndSyncContributors": 5,
    "coordinators": 4,
    "totalActualSubagents": 52,
    "concurrency": "Executed in bounded waves, not 52 simultaneous agents."
  },
  "limitations": [
    "Responsive browser evidence uses controlled Chrome iframe widths, not physical phones or Safari.",
    "Doubled-root cases test text enlargement, not OS/browser zoom equivalence.",
    "Published screenshots cover desktop. Phone layout is backed by measured browser geometry, not phone screenshot pixels.",
    "Contrast uses measured computed solid surfaces; no pixel sampling or full accessibility-conformance claim.",
    "44px CSS targets can measure 43.984px after current browser pixel rounding at observed DPR 0.8."
  ]
}
```
