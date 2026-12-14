# Dhiraj Mishra — Home and Services in React

The existing advisory portfolio, split into two real pages using the original source, approved copy, local font, artwork and interactions.

- Home: https://dhiraj-mishra-advisory.one92843.chatgpt.site/
- Services: https://dhiraj-mishra-advisory.one92843.chatgpt.site/services/
- Export date: 12 December 2026
- Published Site version: **30**
- Source commit: `fcabbddb9b2cbcdf6312a9d6a5bf3053df2ea323`
- Publication identity and live verification: `docs/verification.json` and `reference/preservation-manifest.json`.

## This revision

The header exposes **Home** and **Services**, with a current-page state.

| Home | Services |
| --- | --- |
| Introduction and selected-work strip | Services I offer |
| Work experience | Results |
| Where revenue gets stuck | Recent work with Personio |
| What colleagues say | How I work |
| Get in touch | Contact destination back to Home |

Services, Results and Personio moved from Home. The four approved How I work options are restored on Services. The previously removed About and Built-at sections remain removed.

All nine services, 27 capability bullets, six result metrics, two qualified Personio figures, five Personio notes and four engagement options are visible immediately. There is no View details accordion on the Services page. The existing three service illustrations are preserved.

## Shared design

Both pages inherit the existing warm-paper/grain canvas and plum, honey, coral and violet accents. No additional large hero or white panel has been introduced.

| Role | Desktop | Phone | Weight |
| --- | --- | --- | --- |
| Section/page title | 24px | 22px | 500 |
| Category, capability and metric | 16px | 16px | 600 |
| Copy, labels and actions | 14px | 14px | 400 / 600 |

The font is the bundled Plus Jakarta Sans. Supporting text uses 1.55 line height. Rem units respect enlarged-text settings. The Services page has one semantic h1, three category h2 headings and h3 capabilities; semantic roles do not increase their visual size.

The Services rail is 880px. Its explanation and first capability share a compact row with a 300px diagram and 24px gap; the other two capabilities sit below. At narrower widths, all three capabilities read continuously before the decorative art. Results, Personio and engagement content use a 760px reading rail.

Services-page section spacing is 48px margin plus 32px top padding, becoming 36px plus 28px on phone. The first section has only a 44px top margin, or 28px on phone. Heading-to-content spacing is 24px. Header navigation wraps naturally at enlarged text sizes, and the footer Privacy action retains enough room for its label.

## Run and build

Use Node.js 22.12 or later.

```bash
npm ci
npm run dev
```

Open `/` or `/services/` in the development server. For production:

```bash
npm run build
npm run preview
```

Serve `dist/` over HTTP at the domain root. It contains a fully prerendered `index.html` and `services/index.html`; do not open them as local files. Both include their complete primary content before JavaScript runs. Vite development and preview also support both routes.

## Source map

| Path | Purpose |
| --- | --- |
| `src/App.jsx` | Chooses Home or Services content |
| `src/gallery/page-navigation.js` | Route identity, metadata and old-bookmark forwarding |
| `src/gallery/page-chrome.js` | Shared Home/Services navigation and footer |
| `src/components/Services.jsx` | Services page heading and capabilities |
| `src/gallery/services.js` | Original diagrams and approved service renderer |
| `src/gallery/results.js` | Readable company results and standalone Personio engagement |
| `src/gallery/engagements.js` | Four restored engagement options |
| `src/data/` | Approved service, results, career and contact content |
| `public/pages.css` | Shared navigation and compact Services-page spacing |
| `public/services-editorial.css` | Original service composition and responsive art |
| `public/results-editorial.css` | Visible numbers and their explanations |
| `src/behavior/portfolio.js` | Theme, menu, privacy, draft-email and copy interactions |
| `reference/current-published/` | Matching native Site production files |
| `docs/page-split/` | Page contract, actual review rosters and browser evidence |
| `docs/history/version-29/` | Unmodified baseline for this revision |

## Compatibility and preserved content

Home’s approved introduction, Work Experience, revenue-problem cards, recommendations, contact content and imagery remain unchanged apart from necessary links to the new page. Work Experience dates are unchanged.

Old Home fragments such as `/#services`, `/#proof`, `/#personio`, `/#engage` and `/#result-intuit` forward to the matching target on `/services/`, preserving query strings. New links point directly to the correct route. Without JavaScript, the physical page links and all Services content still work; Home includes a fallback route hint.

Appearance choice is shared across both pages. The contact form still prepares an email draft for the visitor to review and send. It does not submit a message to a server. Components absent from a route are skipped safely during initialization.

Personio’s EUR 646K remains annual recurring revenue **at stake**, not revenue earned. The 12,200 figure remains the 2027 renewal-program scope. Automation targets and estimated rework are not presented as completed savings.

## Verification

```bash
npm run verify
npm test
node scripts/verify-scoped-revision.mjs
```

The preservation check compares the native and React body on both routes and verifies all 48 shared assets/stylesheets exactly. The scoped check compares retained Home sections, service text and diagrams, result figures and explanations, Personio notes and engagement copy with the approved baseline. It also checks every internal destination, unique IDs and visible primary content.

Behavior tests cover existing contact/copy/recommendation/theme behavior, independent career details, hydration on both routes, Services operation without a contact form and legacy fragment forwarding. All 15 tests passed. See the verification report for their scope.

Browser checks use the original production HTML in an authored viewport harness at 320, 390, 768, 1024 and 1280px, including dark appearance, 200% root-text enlargement and script-disabled reading. These are browser layout checks, not physical-device or Safari tests. On the checked Services cases all 27 deliverables are visible, heading centers align, supporting copy follows its scale and no horizontal page overflow occurs. Header links, Contact, Back, legacy result links, appearance and Escape dismissal were exercised separately.

All 54 independent reviews are complete: 24 reference-image reviews, 22 design/typography/texture/alignment/fidelity reviews and eight clarity/spacing reviews, with four orchestrators. Read the actual review rosters under `docs/page-split/` for their scope. Reference/source reviews are distinguished from root browser and build evidence. No new generated artwork is needed for this page split, and no important Services-page content is collapsed.

## Editing notes

Read `docs/page-split/page-contract.md` and the current Services/Results design guidelines before editing. Preserve the source artwork, approved words, route destinations and shared typography. Mirror renderer/style changes to the native source and React export, then rebuild both pages.

The full archive contains historical audit screenshots and original artwork masters. The smaller runnable export omits only optional PNG audit images under `docs/` and `source-art/`; it retains every website source file, runtime asset, production build and verification script.
