# Dhiraj Mishra — advisory portfolio in React

A complete React equivalent of the existing static consulting portfolio, with the current four-tier architectural hero, approved words, original assets, and complete Home/Services behavior.

- Home: https://dhiraj-mishra-advisory.one92843.chatgpt.site/
- Services: https://dhiraj-mishra-advisory.one92843.chatgpt.site/services/
- Export date: 13 December 2026, Asia/Kolkata.
- Published Site version: 34 · source commit `5f1bc516a734ddcc256b7f0baf9d8e3948339d0d`.
- Revision baseline: public Site v33, commit `a0ed6efc90d12ce77adafdf4c18819aede9e887d`.
- Exact release identity: `reference/preservation-manifest.json` and `docs/verification.json`.

## Current revision

The latest scope is the existing copy block at `#main > section.hero.reading > div.hero-poster > div`. The reference is the supplied architectural poster. Its four-row rhythm, third-row emphasis and constructed detail inside the giant letter strokes guide the new treatment.

The complete approved headline is arranged as **FROM / FIRST LEAD TO / PAID / INVOICE.** PAID is the only oversized row. All three supporting rows use the same font-size role. One live h1 retains the exact original sentence; CSS supplies the uppercase appearance. The complete introduction remains: “I’m Dhiraj. I help software companies connect pricing, sales quotes and billing.”

The assembly is centered, with a shared internal left edge for headline and intro. Focal strokes contain a fine architectural plan drawing with offset walls, partial rooms, door arcs and stair-like details. Open dimension guides have unequal extensions, small arrows and registration marks. The existing warm paper/grain and light/dark plum palette remain. The type is locally bundled Plus Jakarta Sans throughout.

The original portrait, advisor label, CTA markup and styling, all eight other main titles, and all remaining content and behavior are unchanged from v33. Native Services HTML is byte-identical to v33. No logo, skyline, extra slogan, emoji or numeric measurement claim is imported from the reference.

## Typography and responsive layout

| Role | Normal-size range | Weight / leading |
| --- | --- | --- |
| Supporting hero rows |24–40px, `clamp(1.5rem, 4vw, 2.5rem)`|700 /1.2|
| Focal PAID |4.4 × supporting role;105.6–176px|800 /.88|
| Complete introduction |16px|400 /1.55|
| Original advisor label |14px, unchanged|500 /1.45|
| Original actions |14px, unchanged|600 /1.5|
| Eight main titles |24px desktop /22px phone, unchanged|600|
| Existing item/supporting copy |16px /14px, unchanged|Existing rules|

The optical focal ratio comes from measured reference and bundled-font proportions, not an arbitrary new sitewide scale. Supporting/focal sizes also have 18cqw/42cqw available-width ceilings. These preserve words when root text is enlarged. No glyph stretching, extra font, fixed text height, ellipsis or line clamp is introduced.

Nine final browser cases record actual widths 320,390,560,561,767 and1280px, including light/dark appearance, a32px root at 320px and script-disabled Home at 390px. All normal-size cases retain four unbroken headline tiers. The intro has three lines through 767px and two at 1280px. All cases show the font loaded and zero horizontal overflow, with assembly center error below 0.02px. At enlarged root text, PAID and INVOICE. remain whole, the middle phrase reflows at spaces and the full paragraph grows to 32px. The focal size is capped for fit, so this is not a claim that every headline tier doubles.

Full design decisions and qualifications: `docs/design-guidelines/hero-type34.md`.

## Pages and preserved content

| Home | Services |
| --- | --- |
| Hero and selected work | Services I offer |
| Work experience | Results |
| Where revenue gets stuck | Recent work with Personio |
| What colleagues say | How I work |
| Get in touch | Contact back to Home |

Services remains plain editorial text on a 760px reading rail. Strategy, Systems and Transformation retain nine service names,27 bullets and three introductions, all immediately visible. No cards, illustrations or collapsed View details controls are restored.

Source qualifiers remain intact: Personio’s EUR 646K is annual recurring revenue **at stake**;12,200 is the **2027 renewal-program scope**. Neither is described as revenue earned or customers delivered. Current career chronology comes from the experience gallery data.

## Run and build

Use Node.js 22.12 or later.

```bash
npm ci
npm run dev
```

Production:

```bash
npm run build
npm run preview
```

Serve `dist/` over HTTP at the domain root. Both routes are prerendered with complete primary content before JavaScript runs.

## Source map

| Path | Purpose |
| --- | --- |
| `src/components/Hero.jsx` | Current four-tier live headline and full intro; preserved portrait/label/actions |
| `public/hero-editorial.css` | Current scoped typography, constructed texture, layout and fallbacks |
| `src/components/SectionTitle.jsx` | Preserved shared main-title component |
| `src/gallery/section-headings.js` | Eight approved title strings and tones |
| `public/section-headings.css` | Preserved title scale, alignment and proximity |
| `src/App.jsx` | Home/Services composition |
| `src/gallery/page-navigation.js` | Route identity and legacy fragment forwarding |
| `src/gallery/page-chrome.js` | Shared navigation and footer |
| `src/gallery/services.js` | Immediately readable service sections |
| `src/gallery/results.js` | Results and qualified Personio engagement |
| `src/gallery/engagements.js` | Four How I work options |
| `src/data/` | Approved copy and career chronology |
| `src/behavior/portfolio.js` | Theme, menu, privacy, email-draft and copy behavior |
| `reference/current-published/` | Matching complete native production output |
| `docs/hero-type34/` | Current reference, real reviewers, browser measurements and scope evidence |
| `docs/history/version-33/` | Exact preceding native/source baseline and historical evidence |

The managed Site is static HTML/CSS/JavaScript built with `build.mjs`. Its authored `dist` CSS, JavaScript and assets are source material. This React export is a separate equivalent deliverable and does not replace that native repository.

## Navigation and behavior

Home and Services retain current-page navigation. Old Home service/results/Personio/engagement bookmarks forward to the correct Services target while preserving query strings. Primary links and content work without scripting.

Theme preference, independent career disclosures, recommendations and contact behavior remain intact. The contact composer validates input and prepares an email draft for the visitor to send; it does not submit messages to a server. The email destination remains visible without opening the optional composer.

## Verification and limits

```bash
npm run verify
npm test
node scripts/verify-scoped-revision.mjs
```

Native/React verification compares complete body markup on both routes and 49 shared assets/stylesheets. The scoped check compares with v33: all body markup outside the selected headline/intro is retained; portrait, advisor label, CTA and all eight other titles are exact. All CTA CSS rules and their media contexts are exact. Forty-eight other shared assets/stylesheets are unchanged, and the full native Services HTML is byte-identical. One h1 per route, unique IDs, valid local anchors, nine services and 27 open detail bullets are checked.

The existing 15 behavior tests passed fresh during this revision. Coverage includes hydration, routing, theme persistence, navigation, recommendations, independent disclosures, contact validation/drafting, clipboard fallback and privacy behavior. Final decoration-only refinements do not modify runtime logic.

The nine viewport records are actual Chromium geometry/computed-style/text-line observations, not screenshots or physical-device tests. Local preview screenshot capture timed out. The separate live desktop capture is described below. No exact pixel match, physical iPhone or Safari coverage is claimed. Forced-colors, print and reduced-motion fallbacks were source-reviewed. After publication, a live public desktop screenshot was successfully captured and visually reviewed. It is included as `docs/hero-type34/live-desktop.jpg`. It shows the four-tier hierarchy, readable complete introduction and visible architectural detail without letter/guide overlap. The natural signoff remains shorter than the reference. Phone capture remained unavailable; measured phone layout results are not represented as screenshots.

The reference uses different words and an unidentified font. Natural PJS and the approved sentence retain a shorter INVOICE. signoff than the reference’s CLEAR VISION. The four-tier cadence, optical hierarchy and constructed stroke details are closely studied adaptations; this export does not claim pixel-identical lettering.

Exactly 48 new reviewers and 4 new orchestrators completed this revision: 24 reference readers, 8 typography/alignment, 10 clarity/spacing/disclosure and 6 texture/creativity reviewers. All actual canonical names are recorded in `docs/hero-type34/review-roster.json`. Their source/reference reviews are distinct from root’s browser execution. Historical review counts and results are not reused as current evidence.

## Editing and preservation

Keep native and React markup, assets, styles and behavior equivalent. Current changes are limited to the selected hero copy block. Retain the approved v32 main-title treatment and the v33 portrait/advisor/CTA baseline. User instructions supersede older skill disclosure guidance.

This export includes all source, lockfile, bundled font, original images, runtime assets, built routes, complete native reference output and verification scripts. Dependency folders, git metadata, SSR intermediates and temporary preview files are excluded. Historical evidence remains explicitly versioned.

## Live release verification

The published Home was checked at a1363px browser viewport:40/40/176/40px headline tiers,16px introduction, bundled font loaded and final18% plan paint present. The Services action reached `/services/`, where all9service names and27bullets were open, with no Services disclosure. All8main titles remained24px/600. Let’s talk reached Home contact; the target settled at approximately32px from the viewport top. Both routes had no horizontal overflow in this live desktop check. Native repository HEAD and remote publication source are the exact commit above, and the working tree was clean.
