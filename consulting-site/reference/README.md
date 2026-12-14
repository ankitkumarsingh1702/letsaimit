# Dhiraj Mishra — Lead-to-Cash Advisory

Public portfolio: https://dhiraj-mishra-advisory.one92843.chatgpt.site/

The site has two independently rendered pages:

- **Home**: introduction, selected work, experience, revenue problems, recommendations and contact.
- **Services**: Services I offer, Results (including Personio) and How I work.

## Edit and build

`content.js` stores shared approved copy; current hero presentation and copy come from `build.mjs`, which renders both HTML routes. Current career chronology comes from `experience-gallery-data.js`; old content fields and historical documentation may be superseded. Section renderers and scoped styles preserve the shared design. Runtime behavior is in `dist/app.js`, with self-hosted assets under `dist/assets`.

Run `npm run build` after editing source, then `npm run check`. There are no third-party native runtime dependencies. `.openai/hosting.json` identifies the existing Site and its static `dist` output. Preserve the current audience through the supported Sites publication workflow.

## Current Services design

The latest user decision restores the exact paragraph-only Services implementation from public v40, commit `4c7b1c6b444111b10ac944ac3ba728035080c2fc`. The v41 schematics and v42 paper illustrations are rejected and historical. This is a targeted section restoration from current source, not a repository reset.

All nine approved service names and paragraphs remain visible. Strategy, Systems and Transformation use the v40 inline category treatment, existing soft highlights and original 12px paragraph scale. The exact renderer and CSS were recovered from v40. Home, current hero font, navigation, corrected logos, Results, Personio, contact behavior and other current work remain intact. See `docs/services-restore43/verification.json`.

## Current Results design

Results combines Salesforce, DocuSign, Pebl, Intuit and two Personio notes in one six-card pinned-paper board. The existing Results heading stays unchanged. Each company card contains its complete metrics and supporting copy; Personio keeps its source qualifiers and target wording. Cards use 24px values, 16px company names and 14px supporting copy in Plus Jakarta Sans. Warm editorial surfaces, authentic company logos, quiet grid texture and dimensional thumbtacks follow the supplied reference. Three desktop columns become two on tablet and one on phones. See `docs/results-pinned44/` for the source contract, 36 actual agent reviews and verification.

## Current How I work design

The `#engage` section uses one centered engagement board adapted from the supplied project-dashboard reference. A narrow brief rail holds the complete scope, length and fees introduction and the real conversation action. A shallow strip, aligned title column, four staggered reading ribbons, dotted guides and restrained hatching form one continuous composition. The existing How I work heading remains unchanged, with 16px engagement names and 14px supporting copy in locally bundled Plus Jakarta Sans.

All four original titles and complete descriptions remain visible. They are alternative ways to engage, not sequential phases. No weeks, completion percentages, assigned people or delivery durations are added. The 90-day roadmap is a planning output. Scope and fees remain project-specific; the conversation action still points to `/#contact`.

This section expands beyond the reading rail, up to 1152px. Container-based reflow moves the brief above the lanes and stacks names above descriptions as space narrows. Text stays in normal flow. The native renderer is `engagements.js`; its strictly scoped styles are appended to `dist/pages.css`, preserving all earlier stylesheet bytes. See `docs/engagement-board46/` for this revision's contract, actual contributor roster and verification evidence.

## Current shared footer design

The footer on Home and Services follows the supplied inset-sheet reference: a centered plum-charcoal stage, faint dotted LetsAimIt lettering and a warm sheet with a shallow notched top edge. The existing brand sits above compact navigation, company, contact and utility groups; a slim copyright row closes the composition. Reading text uses locally bundled Plus Jakarta Sans at 24px for the brand, 16px for primary navigation and 14px for details/actions. The large repeated wordmark is decorative and hidden from assistive technology.

All existing destinations, legal text and the Privacy dialog remain intact. LinkedIn, Email and Back to top expose concise visible labels for their existing actions. The footer has a stable `#footer` anchor. Container-based reflow preserves complete content and 44px controls on small viewports and with enlarged text. Light/dark themes use the approved editorial palette; only decorative layers are clipped.

The renderer remains the footer tail of `page-chrome.js`; its header prefix is unchanged. New styles append to `dist/pages.css` and are strictly rooted in `#top > .site-footer`. The matching React wrapper and renderer retain equivalent markup and behavior. See `docs/footer-sheet47/` for the reference, actual contributor roster, scope checks and responsive evidence. The previous v46 How I work board remains unchanged.

## Shared visual rules

Use locally bundled Plus Jakarta Sans for reading/UI text and Archivo for the four-row hero headline. Keep the existing warm paper/grain canvas with its approved light/dark palette. The whole hero now shares one center axis: Dhiraj's portrait, four live headline rows, the exact software-company introduction and the action pair. The separate advisor badge is removed. PAID carries architectural plan detail; INVOICE has a broader natural optical size. The supplied grayscale city/handshake image forms a softly masked photographic base, blended into the existing canvas.

Hero setup rows scale24–40px; condensed weight900 PAID scales134.4–224px at width62; weight700 INVOICE scales43.2–72px at width110. Introduction and actions share16px type. Container-aware ceilings preserve complete focal/closing words under enlarged text. Actions retain their exact destinations with48px minimum height and consistent2px corners. The source image remains byte-identical to the user attachment.

All eight page/section titles share 24px desktop / 22px phone at weight 600, centered text and a quiet lower-third color accent. Selection rectangles and handles are removed. Heading blocks use 24px bottom spacing; an existing heading introduction sits 12px below its title. Category and item titles remain 16px at weight 600; supporting copy and actions remain 14px. Essential content stays open and naturally wraps.

Read `docs/design-guidelines/hero-headline36.md` for the current headline font amendment and `docs/design-guidelines/hero-composition35.md` for the retained whole-hero contract. The copy-only four-tier hero in `hero-type34.md` is historical version34. The three-tier blueprint hero is historical version 33. The non-hero title rules in `docs/design-guidelines/headings.md` remain current; its old two-band hero is historical version 32. The reusable Portfolio Editorial Consistency skill and other section guidelines still apply outside this scope; latest user corrections take precedence.

## Navigation and contact

The shared header exposes Home and Services. Old Home service/result bookmarks forward to the new page. Contact links return to `/#contact`. The contact form validates input and prepares an email draft for the visitor to send; it does not post to a server. Existing recommendations, career disclosures, scroll behavior, theme preference and reduced-motion support are preserved.

## Verification records

- `docs/footer-sheet47/`: shared-footer reference, actual contributor roster and current v46-baseline scope/verification evidence.
- `docs/engagement-board46/`: latest How I work board revision, reference study, implementation contributors and scoped verification.
- `docs/results-pinned44/`: current merged Results contract, reference, review roster and verification.
- `docs/services-restore43/`: current Services restoration evidence.
- `docs/services-artwork42/`: rejected historical artwork revision and its verification evidence.
- `docs/services-composition41/`: historical v41 composition evidence.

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

The matching React export includes build, behavior, native/React parity and scope checks. The footer revision compares against public v46 and protects every page element outside the shared footer, the original header renderer prefix, existing destinations and Privacy behavior, and 55 unaffected shared assets/styles. The previous engagement revision compares against public v45: all Home content, every Services-page element outside `#engage`, the exact How I work heading, all original engagement copy, prior anchors and links, and 55 unaffected shared assets/styles are protected. The earlier Results revision retains its own v43 baseline and historical verification in `docs/results-pinned44/`. Published release identity is supplied by Sites and the finalized React export; historical records retain their original revision context.

## Header navigation amendment (after v36)

Home and Services are the only navigation tabs on both routes and all viewport sizes. The extra dropdown and hamburger are removed. The existing sun/moon control sits directly in the header and preserves manual, saved and OS appearance behavior. The contact ribbon, all52 existing assets/styles and all content outside the header stay unchanged. See docs/header-navigation37/ for scope, measurements and actual checks.

## Company logo amendment (after v37)

Intuit now uses the current full standalone wordmark from its official press kit in work experience and recommendations, replacing the small circular favicon. Its original blue remains unchanged, with a small warm-paper backing on the green career artwork for legibility. The recommendation tile uses a soft blush surface in both appearances; the older uppercase footer identity is not mixed into dark mode.

Docusign uses the complete official Nexus and wordmark, with matching original black-text and white-text SVGs. Wide marks keep their aspect ratios. Salesforce's cloud logo is readable in the work strip and recommendations; Bristlecone has more width in the career gallery. LinkedIn uses its original blue icon in light mode and an official white icon in dark mode, without grayscale/inversion.

See docs/logo-audit38/ for the two independent identity reviews, source URLs and hashes, final scope review, responsive measurements, and checks. The production output excludes the temporary viewport harness; a reproducible copy remains under docs.
