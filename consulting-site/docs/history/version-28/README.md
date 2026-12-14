# Dhiraj Mishra — complete React source

The full consulting portfolio in React + Vite, with the production build, local font and images, company marks, interactions, artwork, source references and design guidelines.

**Contact:** https://dhiraj-mishra-advisory.one92843.chatgpt.site/#contact  
**Export date:** 11 December 2026  
**Published Site version:** 28  
**Source commit:** `4bc4e62934ee4f169821f70a4fb288aceff19ec1`

Final publication metadata is recorded in `docs/verification.json` and `reference/preservation-manifest.json`.

## This revision

Only **Get in touch** (`#contact`) changes. The supplied Pinterest reference becomes a centered 1:2 composition with a textured plum identity panel, a warm utility panel, compact navigation, the real email address and the original Write a note disclosure. A raised envelope badge supplies the reference’s dimensional accent. Faint envelope-fold linework beneath the panels preserves depth without adding oversized readable type.

The section identifies Dhiraj as an independent advisor and reuses the existing offering: helping software companies connect pricing, sales quotes and billing. Explore points to Services, Results and Work Experience. LinkedIn, email and LetsAimIt use the existing destinations. There are no invented contact channels or newsletter features.

The original four-field form is preserved exactly, including labels, maximum lengths, validation, mailto draft preparation, explanatory text, status and copy fallback. **Prepare email opens a draft for review in the visitor’s email application; it does not send a message to a server.** Until JavaScript enables the fieldset, the scripting-dependent copy/disclosure controls are hidden and the literal email link remains usable.

The entire page body outside `#contact` is equivalent to published version 27. The preceding Recommendations design, Services, Results, Work Experience, hero, header, footer and all existing assets remain intact. The earlier removal of `#engage` stays intact.

## Typography

The locally bundled **Plus Jakarta Sans** remains the only page font. This section follows the existing shared heading schema:

| Role | Desktop | Phone | Weight |
| --- | --- | --- | --- |
| Section heading | 24px | 22px | 500 |
| Dhiraj identity | 16px | 16px | 600 |
| Body, navigation, email, labels, fields, status and controls | 14px | 14px | 400 / 600 |

Supporting copy has 1.55 line-height. Rem values respect visitor text enlargement. Ordinary words wrap naturally; the email can break within its address when necessary. The section title retains the shared centered frame and highlight.

Read `docs/design-guidelines/contact.md` before editing. Earlier section guidelines are included. The reusable Portfolio Editorial Consistency skill is installed separately with ID `6b1bc3db25848191a9d64103162fd477`; this source remains usable without that personal skill.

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
| `src/components/Contact.jsx` | Active React contact section |
| `src/gallery/contact.js` | Renderer shared with the native Site |
| `src/data/contact-data.js` | Existing email and LinkedIn destination |
| `public/contact-editorial.css` | Scoped layout, typography, material and responsive states |
| `src/gallery/section-headings.js` | Shared title words and highlights |
| `src/behavior/portfolio.js` | Preserved contact/page behavior |
| `reference/current-published/` | Matching native production files |
| `docs/history/version-27/` | Previous release baseline and verification |
| `docs/contact-redesign/` | Reference/quality reviews and browser evidence |

## Verification

```bash
npm run verify
npm test
node scripts/verify-scoped-revision.mjs
```

All **11 behavior and hydration tests** pass, including exact email-draft construction, validation, clipboard fallback, disclosure behavior and hydration. The strict preservation check confirms complete native/React body equivalence and **47 exact asset/stylesheet hashes**. A separate scope check confirms that the body outside `#contact` remains equivalent to version 27, with **23 valid fragment links** and no duplicate IDs. Of the 50 previous native production files, 49 remain byte-for-byte unchanged; generated HTML changes only to load the new scoped CSS and replace this section. Existing native interaction code is unchanged.

Live Chromium viewport checks cover **320, 390, 768, 1024 and 1280** widths, light/dark appearance, the open form and 200% text at 320/768. A narrow identity column at enlarged tablet text was found and fixed by a rem-based container breakpoint. Final repeated cases found no local text overflow. Keyboard Enter opens the disclosure, Tab reaches Name with visible focus, and an empty submit focuses the required Name field. Copy email produced its success feedback. Exact clipboard payload and fallback are covered by the behavior tests.

A script-disabled browser iframe verified that the literal email and fallback explanation remain visible while the scripting-dependent controls are hidden. No message was sent during verification. Field boundaries use a stronger dedicated border token; panel edges remain subtle.

Local preview screenshot capture timed out. Viewport results are live DOM geometry, computed styles, accessibility and control checks; they are not physical-device, Safari or pixel-difference tests. See `docs/contact-redesign/browser-qa.json` for observations and limitations. The published desktop section was then visually inspected from a successful screenshot. The public page confirmed centered 820px layout, the 24/16/14px schema, loaded brand icon, the exact clipboard email readback, and opening/closing of the original form. See `docs/contact-redesign/public-release-check.json`.

Four orchestration leads coordinated **24 fresh reference readers** and **26 fresh quality reviewers** for this contact revision. Their exact rosters and original reports are included in `docs/contact-redesign/`. Source-review findings are separate from root build and browser evidence.

## Earlier changes preserved

Recommendations retains all six approved quotations and authors, its selector/toolbar and the original LinkedIn link. Services remains three sequential rows with all nine service titles and 27 capability bullets. Results retains five company rows and all eight visible primary figures. Personio’s EUR 646K remains annual recurring revenue **at stake**; 12,200 remains the scope of the 2027 renewal program. Neither is relabelled as completed sales.

## Editing notes

Keep new styles scoped to `#contact`. Preserve stylesheet order: base → editorial → experience styles → revenue notes → section headings → services → results → recommendations → contact. Mirror authorized changes in the native/React renderer and stylesheet. Do not add a second font-size system or change other sections to fix a local layout issue.

Existing canonical and social URLs are retained. Connecting `consulting.letsaimit.com` is a separate domain operation.
