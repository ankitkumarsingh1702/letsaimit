# Final Services paragraph contract

All 24 design readers inspected the actual reference and current guideline. Latest user instructions override the old title/list layout. CANDIDATE.md now contains the approved nine paragraph bodies. Keep exact existing nine service titles. Use the narrowed Billing verb and plain-English acronym expansions in that file. Do not add facts, outcomes or metrics.

## Source and markup

Add a `paragraph` body string to each existing service record in native content.js, retaining the original bullets as source evidence. Keep every other content field unchanged. Native data remains canonical; generate React src/data/service-groups.js from content.serviceGroups. Do not hardcode another prose array in the renderers.

Native services.js and React src/gallery/services.js stay identical. Keep Services.jsx wrapper and servicesContents/servicesSection API. Each article retains service-story and its category modifier plus aria-labelledby. Its service-prose wrapper retains the existing service-CATEGORY-detail ID. First row is a div.service-opening containing a native category h2 (or h3 where pageHeading=false), category separator dot span aria-hidden=true, and first p.service-paragraph as inline siblings. Heading retains service-CATEGORY-title ID. Remaining two p.service-paragraph are blocks. Three articles, nine paragraphs, no list, details, hidden content, illustration or card. Each paragraph starts with a flat highlighted span.service-name containing the exact service title, punctuation outside, then escaped body text. Category, name, paragraph all same12px type.

## CSS

Only native dist/services-editorial.css / React public equivalent may change. Entire old Services CSS can be replaced to remove its grid, title/list, underlines, borders and inherited category paddings. Preserve existing #services 760px rail and page gutters; internal paragraph measure min(100%,62ch,30rem). Keep main heading shared24px/22px and24px title gap. All paragraphs/category names: local Plus Jakarta Sans, .75rem,1.75leading, zero tracking, opaque --editorial-ink.400 body/600 category and service names. Centered, text-wrap:pretty base with text-wrap:balance on each opening row and block paragraph after measured orphan correction; no nowrap/manualbr/fixed heights/clipping. Paragraphgap12px, article gap28px, no extra border/padding. Strategy service-name background honey-soft; Systems orchid-soft; Transformation accent-soft. Flat square inline highlight with0 .16em padding and box-decoration-break:clone. No connectors, quote glyphs, shadows, panels or animations. All wrappers transparent on current paper/grain. Forced-colors and print stay readable.

## Scope verification

Baseline is public v39 commit802ed6545a71259ea00695dd75e47ee3253640c6, archived in React docs/history/version-39. Native production output and React output must match. Home entirebody exact; Services body exact after removing #services; shared Services main title exact. All55assets/styles outside services-editorial.css must be byte-identical to v39. Original27bullet strings retained in canonical data and fully mapped into9paragraphs. All6categorytitle/detail anchors and site navigation remain. Update existing27<li> test for9paragraphs/3groups, completecontent and no disclosures, withoutweakening unrelatedchecks. Native/React build, existingbehavior suite, parity, affectedresponsive browser layout needed.

## Working protocol

Each agent edits ONLY explicitly assigned files. Do not build/commit/publish or run browser independently. Root merges, builds, previews and publishes, so no source race. Read-only implementation validators write only assigned report, which must identify real source checks and any unperformed browser checks. Write reports services40/reviews/implementation/NN-topic.md. No childagents. Keep reports concise100–180words.
