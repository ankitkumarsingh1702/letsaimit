# Dhiraj Mishra — advisory portfolio in React

The existing consulting portfolio with the current hero and main-title refresh, approved copy, original assets and complete Home/Services behavior.

- Home: https://dhiraj-mishra-advisory.one92843.chatgpt.site/
- Services: https://dhiraj-mishra-advisory.one92843.chatgpt.site/services/
- Export date: 13 December 2026, Asia/Kolkata
- Published Site version: 32 · source commit `a206c8dd6e0fcc932d0f0a6ab5cebfd8747e6caf`.
- Publication identity and live verification: `docs/verification.json` and `reference/preservation-manifest.json`.
- Revision baseline: public Site version 31, commit `708d39b57c2f59d51d05edbdc10cf9221d648254`.

## This revision

The user clarified the scope as the whole hero component and all eight main section titles. The hero translates the supplied poster into two flat lavender/honey bands, a small tilted advisor label and a faint local grid/grain, using the existing portrait and approved words. The section titles use a consistent compact scale and a quiet lower-third color accent. The old selection rectangles and corner handles are removed.

Hero actions remain Let’s talk and Services, with the same destinations. All main title words remain unchanged. All body markup outside the hero and main title contents is preserved from version 31. The original section images, animation, contact form, career details, recommendations and theme behavior remain.

## Shared design

Plus Jakarta Sans is bundled locally. The continuous warm-paper canvas and existing light/dark palette are retained; no white background panel is added.

| Role | Desktop | Phone | Weight |
| --- | --- | --- | --- |
| Hero promise |44px|32px|800|
| Main page/section title |24px|22px|600|
| Hero explanation |16px|16px|400|
| Hero label/actions |14px|14px|500/600|
| Existing category/item title |16px|16px|600|
| Existing supporting copy |14px|14px|400|

Main heading blocks have 24px bottom spacing. Existing title introductions sit 12px below the heading. At normal 320px width, each hero phrase remains together; enlarged text may wrap naturally. Actions keep a minimum 48px height and stack when enlarged text needs more room.

The complete current contract is `docs/design-guidelines/headings.md`. It supersedes older selection-frame and main-title weight 500 guidance. Other section rules remain in effect. The source reference and actual review records are in `docs/heading-refresh/`.

## Page organization and content

| Home | Services |
| --- | --- |
| Hero and selected-work strip | Services I offer |
| Work experience | Results |
| Where revenue gets stuck | Recent work with Personio |
| What colleagues say | How I work |
| Get in touch | Contact destination back to Home |

Services remains plain editorial text on a 760px rail: Strategy, Systems and Transformation, nine service names, 27 bullets and three introductions. All are visible immediately. No service cards, illustrations or View details disclosure is restored. Its 16px item titles and 14px supporting text are unchanged.

Results retain their measured outcomes. Personio’s EUR 646K is annual recurring revenue **at stake**, not revenue earned; 12,200 is the 2027 renewal-program scope. The existing qualifiers, notes and engagement options are preserved.

## Run and build

Use Node.js 22.12 or later.

```bash
npm ci
npm run dev
```

For production:

```bash
npm run build
npm run preview
```

Serve `dist/` over HTTP at the domain root. Both `index.html` and `services/index.html` contain their complete primary content before JavaScript runs. Vite development and preview support both routes.

## Source map

| Path | Purpose |
| --- | --- |
| `src/components/Hero.jsx` | Current live-text hero and actions |
| `src/components/SectionTitle.jsx` | Shared main-title rendering |
| `src/gallery/section-headings.js` | Eight approved title strings and accent tones |
| `public/hero-editorial.css` | Scoped hero typography, texture, layout and accessibility rules |
| `public/section-headings.css` | Shared main-title scale, alignment and proximity |
| `src/App.jsx` | Home/Services route composition |
| `src/gallery/page-navigation.js` | Route identity and legacy fragment forwarding |
| `src/gallery/page-chrome.js` | Shared navigation and footer |
| `src/gallery/services.js` | Open service sections with approved copy |
| `src/gallery/results.js` | Results and qualified Personio engagement |
| `src/gallery/engagements.js` | Four How I work options |
| `src/data/` | Approved content and career chronology |
| `src/behavior/portfolio.js` | Theme, menu, privacy, draft-email and copy behavior |
| `reference/current-published/` | Exact native production output for the exported version |
| `docs/heading-refresh/` | Current contract, source reviews and browser evidence |
| `docs/history/version-31/` | Prior verified baseline and its historical records |

The managed Site repository is native static HTML/CSS/JavaScript built with `build.mjs`. This React project is a separate, equivalent export. Its reference folder includes the matching native output; it is not a replacement for the managed repository.

## Navigation and contact

The header provides Home and Services with current-page state. Old Home fragments for Services, Results, Personio and How I work forward to their corresponding Services targets while preserving query strings. Physical route links and all primary content work without JavaScript.

Appearance preference is shared across routes. The contact form validates input and prepares an email draft for the visitor to review and send. It does not post a message to a server. The direct email destination remains available without opening the optional composer.

## Verification

```bash
npm run verify
npm test
node scripts/verify-scoped-revision.mjs
```

The preservation check verifies equivalent native/React body markup on both routes and 49 byte-identical shared assets/stylesheets. The scoped check compares with version 31: approved hero/title words, portrait, destinations and every body element outside the allowed scope remain unchanged. It also checks unique IDs, internal anchors, all nine services/27 bullets and the absence of old live selection frames.

The existing behavior suite passed all 15 tests during this task. It covers contact, copy, recommendations, theme, independent career details, both route hydrations and legacy fragment forwarding. No runtime behavior was changed by the final CSS spacing or JSX whitespace adjustments.

Nine rendered browser layout cases cover 320px, 390px, 1280px and a 767px actual tablet viewport (768px harness setting), including dark appearance, 200% root text and script-disabled Services reading. Four additional final proximity checks confirm 24px heading-bottom / 12px introduction-top spacing on both routes at 320px and 1280px. These are browser geometry/computed-style/text-line checks, not physical-device or Safari coverage.

Screenshot capture timed out on both local preview and the published page. No revised screenshot was accepted, and no pixel-perfect or screenshot-based acceptance is claimed. Live Home and Services were also checked at 1363px: all eight titles use 24px/600, hero uses 44px and the verified colors, all service details remain open, and both hero actions reach their intended destinations. Full evidence and limits are in `docs/verification.json` and `docs/heading-refresh/browser-layout.json`.

Exactly 48 reviewers and 4 orchestrators completed this revision: 24 reference-image readers, 8 typography/alignment reviewers, 10 clarity/spacing/disclosure reviewers and 6 texture/creativity reviewers. The exact 52-agent roster and responsibilities are recorded in `docs/heading-refresh/review-roster.json`. Historical review counts under earlier revision folders describe those earlier tasks only.

## Editing notes

Keep native and React hero/title markup, styles and assets aligned. Preserve the current two-route structure, source claim qualifiers, plain Services design and approved words. Rebuild both routes and run the preservation/scope checks after implementation changes. Current instructions override older reference treatments.

The export retains all source, lockfile, runtime assets, built routes, native reference output and verification scripts. Dependency folders and temporary preview fixtures are omitted.
