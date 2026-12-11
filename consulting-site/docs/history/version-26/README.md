# Dhiraj Mishra — complete React source

The complete consulting portfolio in React + Vite, including the production build, local font and images, company marks, interactions, artwork, source references and design guidelines.

**Live Results:** https://dhiraj-mishra-advisory.one92843.chatgpt.site/#proof  
**Live Services:** https://dhiraj-mishra-advisory.one92843.chatgpt.site/#services  
**Export date:** 11 December 2026  
**Published Site version:** 26  
**Source commit:** `6f1ca1627d3056328d65ee7dd729567e977bc6cb`

Release metadata is recorded in `docs/verification.json` and `reference/preservation-manifest.json`.

## This revision

The `#engage` section (“How we can work together”) and both “How I work” navigation links have been removed. All other page content, styles and assets are unchanged from version 25.

## Previous Services and Results update

**Services I offer** is one centered section heading. Strategy, Systems and Transformation now appear in three sequential full-width rows. Each row places its category name at the left and its **View details** control at the right, with a brief explanation and relevant compact diagram below. The diagrams use the approved stronger plum, gold, coral and lavender accents over the inherited warm paper texture. The nine service titles and all 27 capability bullets remain unchanged.

**Results** combines the former Results and Personio sections into five company rows: Salesforce, DocuSign, Pebl, Intuit and Personio. All eight primary figures are visible without opening a disclosure. Full narratives and work details remain available under each company. Existing gallery and result links still reach their destinations; `#personio` now points to its article within `#proof`.

Personio’s EUR 646K stays labelled as annual recurring revenue **at stake**, and 12,200 is the scope of its 2027 renewal program. Neither is presented as completed sales. The existing six result narratives, two original Personio qualifiers and five Personio work bullets remain intact.

The earlier Services and Results changes are preserved. The current scope check compares the complete version 25 body after excluding only the removed section and its two navigation links, alongside the strict native/React body and asset comparison.

## Shared typography

Locally bundled **Plus Jakarta Sans** remains the only page font.

| Role | Desktop | Phone | Weight |
| --- | --- | --- | --- |
| Section heading | 24px | 22px | 500 |
| Service/company title and primary result value | 16px | 16px | 600 |
| Supporting text, diagram labels and detailed copy | 14px | 14px | 400 |
| Details controls and meaningful inline emphasis | 14px | 14px | 600 |

Rem units respect browser text enlargement. Existing section title highlights, rules, corner handles and centered alignment are preserved. Light and dark appearance use the same layout and established palette. Both areas inherit the page texture; there is no enclosing white card around company or service rows.

Read `docs/design-guidelines/services.md` and `docs/design-guidelines/results.md` before editing. The reusable Portfolio Editorial Consistency skill is installed separately with ID `6b1bc3db25848191a9d64103162fd477`; the included guidelines make the source usable without that personal skill.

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

Serve the included `dist/` directory at the domain root over HTTP. Root-relative assets do not resolve by opening the HTML as a local file. The entire page is prerendered and readable before JavaScript loads.

## Source map

| Path | Purpose |
| --- | --- |
| `src/components/Services.jsx`, `Results.jsx` | Active React sections |
| `src/gallery/services.js`, `results.js` | Renderers shared with the native Site source |
| `src/data/service-groups.js`, `results-data.js` | Approved content and facts |
| `public/services-editorial.css`, `results-editorial.css` | Scoped layouts, typography and appearance |
| `src/gallery/section-headings.js` | Shared title words and highlights |
| `src/behavior/portfolio.js` | Existing navigation, disclosures, contact and appearance behavior |
| `reference/current-published/` | Matching native production source |
| `reference/retired-personio/` | Archived former standalone component; not rendered |
| `docs/history/version-24/` | Previous release baseline and verification |

## Verification

```bash
npm run verify
npm test
node scripts/verify-scoped-revision.mjs
```

The strict preservation check compares the entire current native/React body and **45 asset/stylesheet hashes**. All **eight behavior and hydration tests** passed in version 25; they were not rerun for this content-only removal. The scoped revision check confirms the untouched body, all service capabilities, all original result narratives/qualifiers and **20 valid fragment links**.

Services browser measurements cover requested widths 320, 390, 768, 1024 and 1280. Results covers 320, 390, 768 and 1280. Both include dark appearance, 200% text at 320 and expanded disclosures. No horizontal overflow was found in the checked sections. Measurements record the selected viewport and actual iframe client width, including scrollbar and subpixel rounding.

A stale preview tab failed; a fresh tab restored live layout and keyboard checks. Preview screenshots timed out. These results are based on live Chromium DOM geometry and computed styles, not physical-device, Safari or pixel-difference testing. After publication, the desktop Results and Services views were visually inspected successfully, and the live Personio disclosure was checked. Phone verification remains based on DOM geometry and interactions. Full evidence is in `docs/verification.json`.

Eight leads coordinated 48 fresh reference readers and 26 fresh quality reviewers. Their source/reference work is distinguished from root browser and build evidence. Fresh review records are in `docs/services-rows/`, `docs/results-merge/` and `docs/services-results-quality/`. Older records in `docs/services/` describe the historical version 24 design.

## Editing notes

Keep scope-specific styles under `#services` and `#proof`. Preserve the stylesheet order: base → editorial → experience styles → revenue notes → section headings → services → results. Update both renderers and matching data only when content changes are authorized.

The contact form prepares an email draft for review; it does not submit a message to a server. Existing canonical and social URLs are retained. Connecting `consulting.letsaimit.com` is a separate domain operation.
