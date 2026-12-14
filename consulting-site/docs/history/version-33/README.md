# Dhiraj Mishra — advisory portfolio in React

The existing consulting portfolio with the latest architectural hero headline and introduction, approved content, original assets and complete Home/Services behavior.

- Home: https://dhiraj-mishra-advisory.one92843.chatgpt.site/
- Services: https://dhiraj-mishra-advisory.one92843.chatgpt.site/services/
- Export date: 13 December 2026, Asia/Kolkata
- Published Site version: 33 · source commit `a0ed6efc90d12ce77adafdf4c18819aede9e887d`.
- Revision baseline: public Site version 32, commit `a206c8dd6e0fcc932d0f0a6ab5cebfd8747e6caf`.
- Publication identity and evidence: `docs/verification.json` and `reference/preservation-manifest.json`.

## This revision

The latest user instruction narrows the scope to the headline and complete introduction within `#main > section.hero.reading`. Work experience and all other section titles were approved. CTA markup and styling were explicitly excluded from the redesign.

The supplied architectural poster is translated into a centered assembly with one shared internal left edge: smaller “From first lead” and “to paid” tiers lead into the dominant live-text “invoice.” The complete introduction follows that same edge. Open drafting lines, a faint graph grid and restrained detail inside the focal lettering blend into the existing warm paper. All exact words are retained.

The portrait, advisor label, Let’s talk and Services actions, all eight main titles, and every other body element remain unchanged from version 32. All CTA CSS rules are preserved, including their media contexts, hover, focus and reduced-motion behavior. The complete native Services HTML is byte-identical to v32. There is no new illustration, logo, skyline, numeric dimension label, emoji, white panel or animation.

## Design contract

Plus Jakarta Sans remains bundled locally. The existing light/dark editorial canvas and palette are retained.

| Role | Responsive size | Weight / leading |
| --- | --- | --- |
| Hero focal word | `clamp(3rem, 12vw, 5rem)`; 48px at 320/390px, 80px at 1280px | 800 / 1.06 |
| Hero setup tiers | `clamp(1.25rem, 3.5vw, 1.5rem)`; 20px phone, 24px desktop | 700 / 1.3 |
| Complete hero introduction | 16px | 400 / 1.55 |
| Existing advisor label | 14px | 500 / 1.45, unchanged |
| Existing actions | 14px | 600 / 1.5, unchanged |
| Eight main titles | 24px desktop / 22px phone | 600, unchanged |
| Existing item/supporting roles | 16px / 14px | Unchanged |

The two clamps continue smoothly at 560/561px. The copy wrapper fits the intrinsic headline width, stays centered, and permits natural reflow. At normal phone size the three headline tiers remain intact and the introduction has four balanced lines; desktop has two intro lines. At 200% root text on 320px, the focal word splits over two lines and the full paragraph remains visible. No fixed text height, ellipsis, line clamp or permanent nowrap is added.

Read `docs/design-guidelines/hero-blueprint.md` for the full current contract. The non-hero title rules in `docs/design-guidelines/headings.md` remain current; its two-band hero is a version 32 historical record. Current instructions override older reference treatments.

## Pages and content

| Home | Services |
| --- | --- |
| Hero and selected-work strip | Services I offer |
| Work experience | Results |
| Where revenue gets stuck | Recent work with Personio |
| What colleagues say | How I work |
| Get in touch | Contact destination back to Home |

Services stays plain editorial text on a 760px rail: Strategy, Systems and Transformation, nine service names, 27 bullets and three introductions, all immediately visible. No cards, illustrations or View details disclosure is restored.

Source claims and qualifiers are preserved. Personio’s EUR 646K is annual recurring revenue **at stake**, and 12,200 is the 2027 renewal-program scope. Neither is reframed as revenue earned or customers delivered.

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

Serve `dist/` over HTTP at the domain root. Both `index.html` and `services/index.html` contain complete primary content before JavaScript runs.

## Source map

| Path | Purpose |
| --- | --- |
| `src/components/Hero.jsx` | Current live headline, full intro and unchanged portrait/label/actions |
| `public/hero-editorial.css` | Scoped architectural hero type, layout and accessibility rules |
| `src/components/SectionTitle.jsx` | Unchanged shared main-title component |
| `src/gallery/section-headings.js` | Eight approved titles and accent tones |
| `public/section-headings.css` | Preserved main-title scale, alignment and proximity |
| `src/App.jsx` | Home/Services composition |
| `src/gallery/page-navigation.js` | Route identity and legacy fragment forwarding |
| `src/gallery/page-chrome.js` | Shared navigation and footer |
| `src/gallery/services.js` | Open service sections |
| `src/gallery/results.js` | Results and qualified Personio engagement |
| `src/gallery/engagements.js` | Four How I work options |
| `src/data/` | Approved copy and career chronology |
| `src/behavior/portfolio.js` | Theme, menu, privacy, email-draft and copy behavior |
| `reference/current-published/` | Matching native production output |
| `docs/hero-blueprint/` | Current reference, real reviews and browser evidence |
| `docs/history/version-32/` | Exact preceding baseline and historical records |

The managed Site is static HTML/CSS/JavaScript built with `build.mjs`. Its authored `dist` CSS, JavaScript and assets are source material. This React project is a separate equivalent deliverable; it does not replace the managed native repository.

## Navigation and behavior

Home and Services retain current-page navigation. Old Home service/results/Personio/engagement fragments forward to the correct Services targets with query strings preserved. Route links and all primary content work without JavaScript.

Theme preference, recommendations, independent career disclosures and contact behavior remain intact. The contact composer validates input and prepares an email draft for the visitor to send; it does not submit messages to a server. The direct email destination remains visible without opening the optional composer.

## Verification

```bash
npm run verify
npm test
node scripts/verify-scoped-revision.mjs
```

The preservation check compares native and React body markup on both routes and all 49 shared assets/stylesheets. The scope check compares with v32: every body element outside the headline and complete introduction is preserved, the protected portrait/label/CTA are exact, all eight titles remain exact, all CTA rules are unchanged, and 48 other shared assets/stylesheets are unchanged. It also checks one h1 per route, unique IDs, valid local anchors, nine service names and 27 open bullets.

All 15 existing behavior tests passed during this task. Final CSS-only refinements do not change runtime behavior. Nine rendered browser cases cover actual widths 320, 390, 560, 561, 767 and 1280px. The 767px case uses the harness’s 768px setting. Cases include light/dark appearance, 200% root text at 320px, and script-disabled Home at 390px. All nine show the bundled font loaded and zero horizontal overflow; the text assembly’s center offset is at most 0.01px. These are actual browser geometry, computed-style and text-line checks.

The initial local screenshot attempt timed out. After publication, a desktop screenshot of the live public Home was successfully captured and visually reviewed; it is included as `docs/hero-blueprint/live-desktop.jpg`. A later 390px fixture screenshot still timed out, while its repeated rendered measurement passed. No pixel-perfect, physical-device or Safari coverage is claimed. Forced-colors, print and reduced-motion rules were source-reviewed; those modes were not rendered in this revision. Enlargement used a 32px root font, not browser zoom. Full methods, raw measurements and limits are recorded in `docs/hero-blueprint/`. Live Home and Services were checked at 1363px: the new 24/24/80px hero tiers and 16px intro are present, all eight main titles remain 24px/600, and the CTA links reach Services and Home contact.

Exactly 48 new reviewers and four new orchestrators completed this revision: 24 reference readers, eight typography/alignment reviewers, ten clarity/spacing/disclosure reviewers and six texture/creativity reviewers. The current review roster is recorded in `docs/hero-blueprint/review-roster.json`. It distinguishes actual new reviewers from orchestrators and from historical release reviews. Reviewer findings are source/reference evidence; the root’s browser execution is recorded separately.

## Editing and preservation

Keep native and React markup, styles and assets aligned. Preserve the two-route structure, source claim qualifiers, open Services content and approved words. The current scope is the headline and introduction only. Retain the verified v32 title treatment and CTA.

This export includes complete source, lockfile, local font, original images, runtime assets, built routes, native reference output and verification scripts. Dependency folders and temporary preview files are excluded. Historical evidence is labeled by revision so it cannot be mistaken for current checks.
