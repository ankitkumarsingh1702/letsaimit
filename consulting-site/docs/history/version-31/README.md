# Dhiraj Mishra — Home and Services in React

The existing two-page advisory portfolio, with Services presented as plain editorial sections using the original approved copy, local font, colors and texture.

- Home: https://dhiraj-mishra-advisory.one92843.chatgpt.site/
- Services: https://dhiraj-mishra-advisory.one92843.chatgpt.site/services/
- Export date: 12 December 2026
- Published Site version: 31 · source commit `708d39b57c2f59d51d05edbdc10cf9221d648254`.
- Publication identity and live verification: `docs/verification.json` and `reference/preservation-manifest.json`.

## This revision

Only `#services` changes in this release. Strategy, Systems and Transformation are ordinary, fully open text sections. Their nine service titles, 27 bullets and three introductions are unchanged. The three UI illustrations, card layers and reserved artwork columns are removed. The rest of both pages is preserved.

## Existing page organization

The header exposes **Home** and **Services**, with a current-page state.

| Home | Services |
| --- | --- |
| Introduction and selected-work strip | Services I offer |
| Work experience | Results |
| Where revenue gets stuck | Recent work with Personio |
| What colleagues say | How I work |
| Get in touch | Contact destination back to Home |

The version 30 page split moved Services, Results and Personio from Home and restored the four approved How I work options on Services. The previously removed About and Built-at sections remain removed.

All nine services, 27 capability bullets, six result metrics, two qualified Personio figures, five Personio notes and four engagement options are visible immediately. There is no View details accordion on the Services page. The three service illustrations and their card-like UI layers have been removed at the user’s request. No service card, diagram or image remains.

## Shared design

Both pages inherit the existing warm-paper/grain canvas and plum, honey, coral and violet accents. No additional large hero or white panel has been introduced.

| Role | Desktop | Phone | Weight |
| --- | --- | --- | --- |
| Section/page title | 24px | 22px | 500 |
| Category, capability and metric | 16px | 16px | 600 |
| Copy, labels and actions | 14px | 14px | 400 / 600 |

The font is the bundled Plus Jakarta Sans. Supporting text uses 1.55 line height. Rem units respect enlarged-text settings. The Services page has one semantic h1, three category h2 headings and h3 capabilities; semantic roles do not increase their visual size.

Services uses the same 760px reading rail as Results, Personio and How I work. Each category has a centered title and short introduction. Its three service entries appear one after another, with a 1:2 title/bullet text grid and 24px gap on desktop. At a Services container width of 36rem or less, each title sits directly above its bullets. There is no reserved artwork column or extra background panel.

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
| `src/gallery/services.js` | Plain service sections with approved content |
| `src/gallery/results.js` | Readable company results and standalone Personio engagement |
| `src/gallery/engagements.js` | Four restored engagement options |
| `src/data/` | Approved service, results, career and contact content |
| `public/pages.css` | Shared navigation and compact Services-page spacing |
| `public/services-editorial.css` | Plain editorial service layout and responsive text flow |
| `public/results-editorial.css` | Visible numbers and their explanations |
| `src/behavior/portfolio.js` | Theme, menu, privacy, draft-email and copy interactions |
| `reference/current-published/` | Matching native Site production files |
| `docs/page-split/` | Page contract, actual review rosters and browser evidence |
| `docs/history/version-30/` | Unmodified baseline for this revision |

## Compatibility and preserved content

Home’s entire body markup is unchanged from version 30, including its approved introduction, Work Experience, revenue-problem cards, recommendations, contact content, imagery and links. Work Experience dates are unchanged.

Old Home fragments such as `/#services`, `/#proof`, `/#personio`, `/#engage` and `/#result-intuit` forward to the matching target on `/services/`, preserving query strings. New links point directly to the correct route. Without JavaScript, the physical page links and all Services content still work; Home includes a fallback route hint.

Appearance choice is shared across both pages. The contact form still prepares an email draft for the visitor to review and send. It does not submit a message to a server. Components absent from a route are skipped safely during initialization.

Personio’s EUR 646K remains annual recurring revenue **at stake**, not revenue earned. The 12,200 figure remains the 2027 renewal-program scope. Automation targets and estimated rework are not presented as completed savings.

## Verification

```bash
npm run verify
npm test
node scripts/verify-scoped-revision.mjs
```

The preservation check compares the native and React body on both routes and verifies all 48 shared assets/stylesheets exactly. The scoped check compares retained Home sections, all approved service text, result figures and explanations, Personio notes and engagement copy with the approved baseline. It also checks every internal destination, unique IDs and visible primary content.

Behavior tests cover existing contact/copy/recommendation/theme behavior, independent career details, hydration on both routes, Services operation without a contact form and legacy fragment forwarding. All 15 tests passed. See the verification report for their scope.

This revision’s browser checks use the production HTML/CSS in an authored viewport harness at 320, 390, 768 and 1280px, including dark appearance, 200% root-text enlargement and script-disabled reading. These are browser layout checks, not physical-device or Safari tests. On the checked Services cases all 27 deliverables are visible, heading centers align, supporting copy follows its scale and no horizontal page overflow occurs. Navigation and unrelated interactions retain the version 30 implementation and are covered by the existing behavior tests. Local screenshot capture timed out; the current public verification report records visual review after publication.

Exactly 46 distinct review agents completed this change under four review coordinators: 24 reference readers, 14 typography/texture/alignment reviewers and eight clarity/spacing reviewers. Actual agent rosters, individual notes and the independent release gate are recorded under `docs/services-plain/`. Historical page-split reviews remain under `docs/page-split/`. The latest no-card instruction overrides earlier illustrated Services layouts.


## Editing notes

Read the current Services guideline and `docs/services-plain/` before editing. Preserve the approved words, route destinations and shared typography. Keep the user-requested plain service sections without restoring old artwork. Mirror renderer/style changes to the native source and React export, then rebuild both pages.

The full archive contains historical audit screenshots and original artwork masters. The smaller runnable export omits only optional PNG audit images under `docs/` and `source-art/`; it retains every website source file, runtime asset, production build and verification script.
