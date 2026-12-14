# Dhiraj Mishra — Lead-to-Cash Advisory

Public portfolio: https://dhiraj-mishra-advisory.one92843.chatgpt.site/

The site has two independently rendered pages:

- **Home**: introduction, selected work, experience, revenue problems, recommendations and contact.
- **Services**: Services I offer, Results, Recent work with Personio and How I work.

## Edit and build

`content.js` stores shared approved copy; current hero presentation and copy come from `build.mjs`, which renders both HTML routes. Current career chronology comes from `experience-gallery-data.js`; old content fields and historical documentation may be superseded. Section renderers and scoped styles preserve the shared design. Runtime behavior is in `dist/app.js`, with self-hosted assets under `dist/assets`.

Run `npm run build` after editing source, then `npm run check`. There are no third-party native runtime dependencies. `.openai/hosting.json` identifies the existing Site and its static `dist` output. Preserve the current audience through the supported Sites publication workflow.

## Current Services design

The current **v41 candidate**, based on public v40 commit `4c7b1c6b444111b10ac944ac3ba728035080c2fc`, gives Strategy, Systems and Transformation separate reference-based compositions. Each category heading sits above its three complete paragraphs, with schematic notes upper-left, upper-right and lower-right, plus decorative quotes and dashed elbow connectors. The latest correction supersedes v40's inline categories, narrow measure and no-illustration contract. All nine service names, approved paragraphs and 27 original capability strings remain unchanged and open.

The Services I offer title remains 24px desktop / 22px phone. Plus Jakarta Sans prose is 14px desktop / 12px at 560px or below with 1.7 leading; categories remain 16px at weight 600 and HTML captions use 12px. The scoped stage is `min(1120px, calc(100vw - 64px))`, centered on the existing page axis, with `min(84%, 840px)` prose. Phones use 16px outer gutters and full-width prose. A fine rule with 20px on each side separates complete compositions. Honey, orchid and blush repeat in service order inside every group, linking exact title highlights to nine original workflow schematics without invented data. The continuous ivory/plum canvas remains, with transparent wrappers and no cards or disclosures.

Read `docs/design-guidelines/services.md` for the contract and `docs/services-composition41/verification.json` for current evidence. The roster contains 28 unique agents: 24 design and four spacing reviewers; follow-ups do not add agents. Fourteen measured browser cases show no horizontal overflow or detected overlaps and category headings above every composition. Builds, behavior, preservation and parity checks pass. Screenshot capture failed, so no current screenshot-based visual acceptance is claimed. Publication remains pending at this documentation update.

Historical `docs/services-paragraphs40/` and `docs/services-plain/` evidence does not validate this composition. Results still has four company groups and six metrics; Personio remains separate with two qualified figures and engagement details. All four How I work options remain present.

## Shared visual rules

Use locally bundled Plus Jakarta Sans for reading/UI text and Archivo for the four-row hero headline. Keep the existing warm paper/grain canvas with its approved light/dark palette. The whole hero now shares one center axis: Dhiraj's portrait, four live headline rows, the exact software-company introduction and the action pair. The separate advisor badge is removed. PAID carries architectural plan detail; INVOICE has a broader natural optical size. The supplied grayscale city/handshake image forms a softly masked photographic base, blended into the existing canvas.

Hero setup rows scale24–40px; condensed weight900 PAID scales134.4–224px at width62; weight700 INVOICE scales43.2–72px at width110. Introduction and actions share16px type. Container-aware ceilings preserve complete focal/closing words under enlarged text. Actions retain their exact destinations with48px minimum height and consistent2px corners. The source image remains byte-identical to the user attachment.

All eight page/section titles share 24px desktop / 22px phone at weight 600, centered text and a quiet lower-third color accent. Selection rectangles and handles are removed. Heading blocks use 24px bottom spacing; an existing heading introduction sits 12px below its title. Category and item titles remain 16px at weight 600; supporting copy and actions remain 14px. Essential content stays open and naturally wraps.

Read `docs/design-guidelines/hero-headline36.md` for the current headline font amendment and `docs/design-guidelines/hero-composition35.md` for the retained whole-hero contract. The copy-only four-tier hero in `hero-type34.md` is historical version34. The three-tier blueprint hero is historical version 33. The non-hero title rules in `docs/design-guidelines/headings.md` remain current; its old two-band hero is historical version 32. The reusable Portfolio Editorial Consistency skill and other section guidelines still apply outside this scope; latest user corrections take precedence.

## Navigation and contact

The shared header exposes Home and Services. Old Home service/result bookmarks forward to the new page. Contact links return to `/#contact`. The contact form validates input and prepares an email draft for the visitor to send; it does not post to a server. Existing recommendations, career disclosures, scroll behavior, theme preference and reduced-motion support are preserved.

## Verification records

- `docs/services-composition41/`: current v41 candidate contract, 24 design reviews, four spacing reviews, 14 browser measurement cases and verification; publication is pending and screenshot capture failed.

- `docs/services-paragraphs40/`: historical v40 nine-paragraph Services contract, 24 design reviews, 24 implementation reviews, capability coverage and responsive evidence.

- `docs/headline-font36/`: current headline-only font comparison, baseline and responsive evidence.

- `docs/hero-composition35/`: current full-hero composition, reference/design review rosters, responsive measurements and preservation evidence.
- `docs/hero-type34/`: historical version34 typography and publication evidence.
- `docs/hero-blueprint/`: historical version 33 three-tier headline treatment.
- `docs/heading-refresh/`: version 32 hero history and the still-current eight-title treatment.
- `docs/services-plain/`: preserved plain Services design and version 31 evidence.
- `docs/page-split/`: two-page navigation contract and version 30 checks.
- `docs/design-guidelines/`: current section-specific requirements.
- Earlier revision folders: historical designs and provenance.

The matching React export includes build, behavior, native/React preservation and scope checks. The retained logo revision compares with version37. That historical logo check preserved non-logo body markup, the complete hero and header, Services content, claims and destinations. The historical v40 paragraph revision compares with version39. The current v41 candidate instead compares with public v40 commit `4c7b1c6b444111b10ac944ac3ba728035080c2fc`: Home and Services outside `#services` are preserved, all55 unaffected assets/styles are byte-identical, both routes have normalized DOM equivalence, and56 shared files are byte-identical. Current results and limitations are recorded in `docs/services-composition41/verification.json`; publication identity must be recorded only after publication succeeds.

## Header navigation amendment (after v36)

Home and Services are the only navigation tabs on both routes and all viewport sizes. The extra dropdown and hamburger are removed. The existing sun/moon control sits directly in the header and preserves manual, saved and OS appearance behavior. The contact ribbon, all52 existing assets/styles and all content outside the header stay unchanged. See docs/header-navigation37/ for scope, measurements and actual checks.

## Company logo amendment (after v37)

Intuit now uses the current full standalone wordmark from its official press kit in work experience and recommendations, replacing the small circular favicon. Its original blue remains unchanged, with a small warm-paper backing on the green career artwork for legibility. The recommendation tile uses a soft blush surface in both appearances; the older uppercase footer identity is not mixed into dark mode.

Docusign uses the complete official Nexus and wordmark, with matching original black-text and white-text SVGs. Wide marks keep their aspect ratios. Salesforce's cloud logo is readable in the work strip and recommendations; Bristlecone has more width in the career gallery. LinkedIn uses its original blue icon in light mode and an official white icon in dark mode, without grayscale/inversion.

See docs/logo-audit38/ for the two independent identity reviews, source URLs and hashes, final scope review, responsive measurements, and checks. The production output excludes the temporary viewport harness; a reproducible copy remains under docs.
