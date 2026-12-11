# Dhiraj Mishra — complete React source

Editable React + Vite source for the complete consulting portfolio, including the production build, local images, company marks, font, interactions, source artwork and design records.

**Live section:** https://dhiraj-mishra-advisory.one92843.chatgpt.site/#services  
**Export date:** 11 December 2026  
**Published Site version:** 24  
**Source commit:** `e9fd682f180dd6f0f05d1e68fb8ebfdd245a9c4f`

## This revision

Services now has one clear heading: **Pricing, quotes & billing**. It uses the existing Work Experience title treatment and centered composition. The redundant introductory line is removed.

Three related illustrations explain the service groups: a price book for Strategy, a connected quote-to-invoice flow for Systems, and source-to-target records for Transformation. Their warm paper surfaces, fine rules, shallow depth and honey, orchid and rose lighting blend into the existing page. All artwork labels are real HTML and follow the same font schema as the surrounding section.

Each category has a labelled **View details / Hide details** disclosure with a chevron. The nine approved service titles and all 27 capability bullets remain verbatim and in order. Native details/summary preserves keyboard behavior and one-open grouping.

Work Experience, revenue notes, hero, collage, results, other sections, navigation, contact and footer remain exact. Removing only Services and its new stylesheet link leaves the native document byte-identical to Site version 23. Existing stylesheets, behavior and assets are unchanged.

## Services type schema

The locally bundled **Plus Jakarta Sans** is the only page font family.

| Role | Desktop | Phone | Weight |
| --- | --- | --- | --- |
| Section heading | 24px | 22px | 500 |
| Category and capability titles | 16px | 16px | 600 |
| Supporting text, artwork labels and capability lists | 14px | 14px | 400; 600 for meaningful emphasis |
| View details / Hide details | 14px | 14px | 600 |

Rem units respect enlarged text. The section heading keeps the shared highlight, thin frame and corner handles. Three desktop columns become one centered column below the Services container breakpoint. The diagrams recompose when enlarged text requires it; content is not clipped.

Light and dark appearance retain the same structure. They reuse the established warm paper, plum, rose, honey and orchid tokens. Read `docs/design-guidelines/services.md` before changing this section.

The reusable **Portfolio Editorial Consistency** skill is installed separately with ID `6b1bc3db25848191a9d64103162fd477`. Its applicable rules are documented in the repository guideline so future editors can follow them without the personal skill.

## Run and build

Use Node.js 22.12 or later.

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
| `src/components/Services.jsx` | React Services section |
| `src/gallery/services.js` | Shared precise Services renderer and artwork |
| `src/data/service-groups.js` | All nine approved services and 27 capability bullets |
| `public/services-editorial.css` | Scoped typography, artwork, colors and responsive behavior |
| `src/gallery/section-headings.js` | Shared heading words and highlight placement |
| `public/section-headings.css` | Preserved common heading schema |
| `src/App.jsx`, `src/components/` | Complete React page |
| `src/data/`, `src/gallery/career-art/` | Preserved career content and illustrations |
| `src/behavior/` | Appearance, navigation, disclosures, contact, privacy and scroll behavior |
| `public/assets/` | Local images, company marks, font and license |
| `dist/` | Ready-to-host production build |
| `reference/current-published/` | Matching native HTML, CSS and behavior source |
| `reference/build.mjs`, `reference/services.js` | Native build and Services renderer |
| `reference/preservation-manifest.json` | Release identifiers, source commit and asset hashes |
| `docs/design-guidelines/services.md` | Current Services design contract |
| `docs/services/` | Four supplied references, source reviews, scope and browser evidence |
| `docs/verification.json`, `docs/preservation-report.json` | Current verification |
| `docs/history/version-23/` | Prior release metadata and verification |
| `tests/`, `scripts/`, `package-lock.json` | Existing tests, build scripts and locked dependencies |

Historical design references, previews, source artwork and release records remain in the export. Retired components are not rendered by the active page. Dependencies, credentials and temporary QA pages are excluded from the ZIP.

## Verification

```bash
npm run verify
npm test
```

The native and React builds pass. React matches the native body's element order, attributes, classes, IDs, text and links, ignoring only formatting whitespace and framework comments. **44 assets and stylesheets match exactly. All eight existing behavior and hydration tests pass.**

Controlled browser measurements cover requested widths **320, 390, 768, 980, 1000 and 1280px**, dark appearance at **390/1280px**, and doubled text at **320px**. The review frame's client width is 3px below each selected outer width; the report records both values. Services has no horizontal overflow in these cases. Normal-size desktop art heights and category title baselines align. All three categories expand at the smallest width; Enter/Space and the visible focus treatment work.

After publication, the public Services page was reloaded and its desktop pixels inspected. Its single heading is 24px, genuine titles 16px and supporting text 14px. The actual public viewport measured 1348px with no horizontal overflow. The live disclosure opens and mirrors its state into aria-expanded.

The earlier preview screenshot attempts timed out. A later public desktop capture succeeded, but the final phone-preview control was blocked by browser URL/security policy. No workaround was attempted. Phone verification is therefore based on the earlier live DOM/layout and interaction checks, not a final phone screenshot. These checks use Chromium, not physical devices or Safari. No pixel-difference test is claimed.

Four leads coordinated 24 fresh image-reference readers and 26 fresh quality reviewers. Reports identify source review, reference-image inspection, browser measurements and their limits. See `docs/services/leads/quality-summary.md` for the actual reviewer roster and reconciled findings.

## Editing and deployment

Change Services words/artwork in `src/gallery/services.js`; preserve capability data unless a copy change is requested. Keep its styles scoped under `#services` in `public/services-editorial.css`. The main section-heading schema stays in `public/section-headings.css`.

Stylesheet order: **base → editorial → experience-editorial → experience-gallery → revenue-notes → section-headings → services-editorial**.

The contact form prepares an email draft; it does not send mail to a server. The current canonical/social URLs are retained. Connecting `consulting.letsaimit.com` is a separate domain operation; update metadata URLs when that domain is connected.
