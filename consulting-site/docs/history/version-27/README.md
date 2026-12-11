# Dhiraj Mishra — complete React source

The full consulting portfolio in React + Vite, with the production build, local font and images, company marks, interactions, artwork, source references and design guidelines.

**Live recommendations:** https://dhiraj-mishra-advisory.one92843.chatgpt.site/#recommendations  
**Export date:** 11 December 2026  
**Published Site version:** 27  
**Source commit:** `f2573a7b152b91d1b6de5414a778155d87d07879`

Exact release IDs, checks and limitations are in `docs/verification.json` and `reference/preservation-manifest.json`.

## This revision

Only **What colleagues say** (`#recommendations`) changes. The Pinterest composer reference becomes one centered warm-paper panel with three author selectors, a complete quotation and attribution, and an inset reading toolbar. It uses the established paper, plum, honey, blush and orchid tokens with subtle local grain.

Previous and Next reach all six existing recommendations. The three selectors provide direct access within each group. The names, complete quote excerpts and work attributions are identical to version 26, and the existing **Read all 11 recommendations on LinkedIn** link is preserved. Existing company marks identify the supplied work context; Darren uses initials because his attribution mentions two companies. No portraits or endorsements were invented.

The section does not autoplay. Native keyboard controls, visible focus, inactive-slide accessibility states and cleanup are implemented. All six recommendations are present in the initial HTML and form a readable list without scripting. Natural overlapping grids reserve the tallest content and keep the panel stable when the selected person changes. At enlarged text sizes, the name selectors become compact rows instead of clipping.

The complete body outside `#recommendations` is equivalent to version 26. Work Experience, Services, Results, hero, header, footer and all original assets are preserved. The earlier removal of `#engage` and its navigation links remains intact.

## Typography

The locally bundled **Plus Jakarta Sans** remains the only page font. This section follows the existing shared heading schema:

| Role | Desktop | Phone | Weight |
| --- | --- | --- | --- |
| Section heading | 24px | 22px | 500 |
| Author under the quote | 16px | 16px | 600 |
| Quotation, work attribution, source, selector names and controls | 14px | 14px | 400 / 600 |

Rem units respect visitor text enlargement. Quotation line-height is 1.7; ordinary supporting text is 1.55. Full names and roles wrap naturally. The section title retains the same frame, highlight and centered alignment used elsewhere.

Read `docs/design-guidelines/recommendations.md` before editing. The existing Services and Results guidelines are also included. The reusable Portfolio Editorial Consistency skill is installed separately with ID `6b1bc3db25848191a9d64103162fd477`; this source remains usable without that personal skill.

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

Serve `dist/` at the domain root over HTTP. Root-relative assets do not resolve by opening HTML as a local file. The complete page is prerendered and readable before JavaScript loads.

## Source map

| Path | Purpose |
| --- | --- |
| `src/components/Recommendations.jsx` | Active React section |
| `src/gallery/recommendations.js` | Renderer shared with the native Site |
| `src/data/recommendations-data.js` | Six exact source recommendations and existing LinkedIn destination |
| `src/behavior/recommendations.js` | Accessible selection, navigation and cleanup |
| `public/recommendations-editorial.css` | Scoped layout, typography, texture and appearance |
| `src/gallery/section-headings.js` | Shared title words and highlights |
| `src/behavior/portfolio.js` | Existing page behavior and recommendation initialization |
| `reference/current-published/` | Matching native production source |
| `docs/history/version-26/` | Previous release baseline and verification |
| `docs/recommendations-redesign/` | Reference review, exact agent roster and browser evidence |

## Verification

```bash
npm run verify
npm test
node scripts/verify-scoped-revision.mjs
```

All **11 behavior and hydration tests** passed. Three of these cover exact recommendation data, all-six navigation, keyboard boundaries and cleanup/remount. The strict preservation check confirms complete native/React body equivalence and **46 exact asset/stylesheet hashes**. A separate scope check confirms that the body outside `#recommendations` remains equivalent to version 26, including all service capabilities, results and **20 valid fragment links**. The 46 original native production files other than generated HTML and the behavior entry point remain byte-for-byte unchanged. The behavior entry point only adds the recommendation initializer.

Live Chromium checks cover requested widths **320, 390, 768, 1024 and 1280**, light/dark appearance, both selector groups, 200% text at 320, keyboard navigation and the unenhanced fallback. No horizontal overflow was found. The 390px panel measures the same 603.22px height in both groups. Measurements record the actual viewport/client widths to account for scrollbar and subpixel rounding.

Local preview screenshots timed out. Phone checks are live DOM geometry, accessibility and control checks, not physical-device or Safari tests. After publication, the desktop section was visually inspected from a successful screenshot; Next/Previous, loaded images, the 24/16/14px schema and the exact LinkedIn destination were confirmed on the public page.

Four leads coordinated **24 fresh reference readers** and **26 fresh quality reviewers**. The complete source-review roster and findings are included. Their reviews are distinguished from root build and browser evidence.

## Earlier changes preserved

Services remains three sequential rows for Strategy, Systems and Transformation, with all nine service titles and 27 capability bullets. Results still combines Salesforce, DocuSign, Pebl, Intuit and Personio. All eight primary figures remain visible outside disclosures. Personio's EUR 646K remains annual recurring revenue **at stake**; 12,200 remains the scope of its 2027 renewal program. Neither is relabelled as completed sales.

## Editing notes

Keep this section's styles scoped to `#recommendations`. Preserve stylesheet order: base → editorial → experience styles → revenue notes → section headings → services → results → recommendations. Update both renderers and matching behavior when an authorized change is made.

The contact form prepares an email draft for review; it does not submit a message to a server. Existing canonical and social URLs are retained. Connecting `consulting.letsaimit.com` is a separate domain operation.
