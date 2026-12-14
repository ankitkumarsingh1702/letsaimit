# Dhiraj Mishra — complete React source

The consulting portfolio in React + Vite, with its production build, bundled font, images, company marks, preserved interactions, source references and design guidelines.

**Website:** https://dhiraj-mishra-advisory.one92843.chatgpt.site/#services  
**Export date:** 12 December 2026  
**Published Site version:** 29  
**Source commit:** `b4081b910ec21ffcad17baf9504baa35f663fb7a`  
**Revision:** Compact, immediately readable Services

Exact publication metadata is recorded in `docs/verification.json` and `reference/preservation-manifest.json`.

## This revision

Only `#services` changes. Strategy, Systems and Transformation remain three sequential service groups. Every description and capability is visible immediately, including before JavaScript loads. The old View details / Hide details controls and exclusive accordion wrappers are removed.

At the 880px desktop rail, each group's explanation and first capability use the wider text column beside a compact 300px diagram, with a controlled 24px gutter and vertical centering. The other two capabilities share the row below. This fills the available space without extending a tall, empty diagram column. Below a 44rem container width, the intro and all three capabilities read continuously in one column, followed by the decorative artwork.

The heading-to-content gap is 24px. Capability rows use 20px spacing, their paired desktop columns use 28px, and bullet items use 6px. The outer Services-only margin/padding is reduced from 128/80px to 72/40px on desktop and from 88/56px to 48/32px on phone. Other sections retain their existing spacing.

All three category names and introductions, all nine capability titles, all 27 bullets and all three diagram markups are preserved. The warm paper, grain, plum/coral/gold/violet artwork and local Plus Jakarta Sans remain consistent with the page.

## Typography

| Role | Desktop | Phone | Weight |
| --- | --- | --- | --- |
| Shared section heading | 24px | 22px | 500 |
| Category and capability headings | 16px | 16px | 600 |
| Intro, capability copy and diagram labels | 14px | 14px | 400 / 600 |

Reading copy uses 1.55 line height. Rem units respect text enlargement. There are no fixed content heights, truncation rules or forced line breaks. The section heading keeps the shared centered highlight.

Read `docs/design-guidelines/services.md` before editing. The guideline explicitly supersedes the earlier one-open accordion requirement. General guidance in `docs/design-guidelines/README.md` keeps essential information visible and calls for checking outer as well as inner whitespace.

## Run and build

Use Node.js 22.12 or later.

```bash
npm ci
npm run dev
```

For a production build:

```bash
npm run build
npm run preview
```

Serve `dist/` over HTTP at the domain root; root-relative assets do not resolve by opening the HTML as a local file. The full page is prerendered before hydration.

## Source map

| Path | Purpose |
| --- | --- |
| `src/components/Services.jsx` | Active React Services section |
| `src/gallery/services.js` | Renderer shared with the native Site |
| `src/data/service-groups.js` | Nine approved capabilities and 27 bullets |
| `public/services-editorial.css` | Scoped layout, material and responsive rules |
| `src/gallery/section-headings.js` | Existing shared title words and highlights |
| `src/behavior/portfolio.js` | Existing page interactions, unchanged |
| `reference/current-published/` | Matching native production files |
| `docs/history/version-28/` | Previous release baseline and verification |
| `docs/services-readable/` | Review records, scope checks and browser evidence |

## Verification

```bash
npm run verify
npm test
node scripts/verify-scoped-revision.mjs
```

The 11 existing behavior/hydration tests pass. The generic disclosure test now targets a remaining Work Experience disclosure because Services no longer requires one. Native interaction code is unchanged.

Strict preservation verifies the entire native/React body and 47 exact asset/stylesheet hashes. The scoped check compares both outputs with version 28: all body content outside Services is identical, all service words and diagram markup are preserved, all 23 fragment links resolve, and no duplicate IDs exist. Of 51 prior native production files, 49 are byte-for-byte unchanged; only generated HTML and the scoped Services stylesheet change.

Rendered Chromium checks cover 320, 390, 768, 1024 and 1280 widths across light/dark and script-disabled modes, including 200% root-text enlargement at 320 and 768. They confirm nine headings, 27 bullets, no Services disclosures, no hidden reading content, and no horizontal page overflow. Separate text-box checks find no reading-text overflow in the narrow, enlarged and no-script cases. Full-page desktop geometry confirms the actual reduced outer gap independently of the isolated fixture.

Local screenshot capture timed out. Local evidence is DOM geometry, computed styles and accessibility; it is not a physical-phone, Safari or pixel-difference test. The published desktop section was visually inspected successfully, and its 880px centered layout, 24/16/14px type, 24px text/diagram gap, visible capabilities and lack of horizontal overflow were confirmed. Publication checks are in `docs/services-readable/public-release-check.json` and `docs/verification.json`.

Two initial source reviewers and four additional reviewers requested by the user covered behavior, layout, whitespace, proportions, readability and responsive reflow. Their source findings are distinct from root build/browser checks. The current service descriptions are essential offer information, so no content is collapsed.

## Earlier work preserved

Work Experience, revenue problems, Results, Recommendations, Contact, hero, header, footer, images and other interactions remain intact. The Contact form still prepares an email draft for review; it does not send a message to a server. The earlier removal of `#engage` remains intact. Personio's EUR 646K stays annual recurring revenue at stake, and 12,200 stays the scope of the 2027 renewal program.

## Editing notes

Keep changes scoped to the authorized section, use the existing typography roles, and mirror native/React renderers and styles. Preserve stylesheet order. Historical screenshots and original artwork masters are optional audit material, not runtime dependencies; the full archive includes them, while the smaller runnable export retains every website source file, live asset and validation script.
