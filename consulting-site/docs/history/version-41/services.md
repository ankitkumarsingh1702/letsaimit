# Services — three editorial compositions

## Status and scope

This is the implementation contract for the **v41 candidate**, based on public v40 commit `4c7b1c6b444111b10ac944ac3ba728035080c2fc`. The latest user correction supersedes v40's inline categories, narrow paragraph measure, uniform 12px type and no-illustration contract. Each category now owns a separate reference-based composition. Publication is pending at this documentation update; do not assign a published version or source commit before confirmation. Current evidence is in [../services-composition41/](../services-composition41/).

Only `#services` on `/services/` changes. Preserve Home, navigation, Results, Personio, How I work, contact behavior and the shared **Services I offer** h1: 24px desktop / 22px phone, weight 600, with its existing lower-third accent from [headings.md](headings.md). Keep Plus Jakarta Sans and the existing ivory/plum paper and grain.

## Structure and copy

Render three `article.service-story` groups: Strategy, Systems, Transformation. Each begins with a separate category heading above `div.service-composition`: h2 on the Services page, or h3 when `pageHeading=false`. Remove the former inline `service-opening` wrapper and dot separator.

Each composition contains two upper notes, an opening quote/connector row, three ordinary paragraphs in `div.service-prose`, a closing quote/connector row and one lower-right note. Every paragraph starts with its exact service name in `span.service-name`; punctuation sits outside the highlight, followed by escaped approved copy. All nine paragraphs remain immediately readable.

| Category | Services in order | Retained anchors |
| --- | --- | --- |
| Strategy | GTM Strategy; Product & Pricing Strategy; Partner Ecosystem | `service-strategy-title`, `service-strategy-detail` |
| Systems | Salesforce CRM; CPQ & Revenue Cloud; Billing Systems | `service-systems-title`, `service-systems-detail` |
| Transformation | Data Migration; M&A Integration; Middleware & Integration | `service-transformation-title`, `service-transformation-detail` |

Articles retain their category modifier and `aria-labelledby`; headings own title anchors and prose wrappers own detail anchors. Preserve `servicesContents`, `servicesSection` and the shared `serviceStory` renderer. Canonical `content.js` retains all nine exact names, nine approved paragraph strings and 27 original capability strings unchanged. Keep the capabilities in prose without visible bullet lists, preserve approved acronym expansions and scoped verbs, and add no claims or metrics. React's `src/data/service-groups.js` remains generated from canonical data.

## Typography and spacing

| Role | Size at a 16px root | Weight | Line height |
| --- | --- | --- | --- |
| Main page title | 24px desktop / 22px at 560px or below | 600 | 1.35 |
| Separate category heading | 1rem / 16px at every width | 600 | 1.5 / 24px |
| Paragraph | .875rem / 14px desktop; .75rem / 12px at 560px or below | 400 | 1.7 / 23.8px desktop, 20.4px phone |
| Inline service name | Same as its paragraph | 600 | Inherited |
| HTML note caption | .75rem / 12px | 600 | 1.5 / 18px |

Categories and prose stay centered with zero letter spacing and fully opaque `--editorial-ink`. Captions align left in `--editorial-muted`. Use natural wrapping, `text-wrap: pretty` with balanced paragraph wrapping, `overflow-wrap: break-word` and intrinsic text heights. Do not add manual line breaks, truncation or permanent nowrap.

The scoped selector `[data-page="services"] #main > #services.service-editorial` sets `width: min(1120px, calc(100vw - 64px))` and `max-width: none`, with `left: 50%` and `translateX(-50%)` keeping the stage on the existing page axis. Its specificity defeats later `pages.css` width rules. Desktop prose is `min(84%, 840px)`. At 560px or below, reset the breakout positioning/transform, use automatic width with 16px side margins and make prose 100% wide without an inner gutter.

Keep 24px after the main title, 16px below category headings (14px on phones) and 12px between paragraphs. Separate complete compositions with a fine existing-color rule, 20px margin above and 20px padding below. Note widths are `min(24%, 220px)` desktop / `min(44%, 220px)` phone; their captions grow naturally. Reserved quote/connector rows are 44px desktop / 32px phone, with 48px / 40px decorative quote glyphs. All prose and article heights remain content-driven.

## Highlights and schematics

Repeat three matching service/annotation colors within every category, rather than coloring an entire category alike. Each service-name highlight is flat and square, with `padding: 0 .16em`, no shadow and cloned decoration when wrapped.

| Service position | Annotation position | Fill token: light / dark | Schematic line token |
| --- | --- | --- | --- |
| First | Upper left | `--editorial-honey-soft`: `#FCE7C3` / `#49382B` | `--editorial-amber-text` |
| Second | Upper right | `--editorial-orchid-soft`: `#EFE6F2` / `#35293D` | `--editorial-poster-violet` |
| Third | Lower right | `--editorial-accent-soft`: `#F4DCE2` / `#503548` | `--editorial-accent` |

Nine `figure.service-note` elements pair original SVG schematics with HTML captions repeating exact service titles. Use the shared `0 0 220 64` viewBox, theme-aware fills/strokes, non-scaling lines and thin `--editorial-rule` baselines. Strategy depicts routes to market, pricing models and a partner hub; Systems depicts opportunity-to-order, quote approval/revision and invoice/cash reconciliation; Transformation depicts record migration, merging entity structures and bidirectional system/data connections. These illustrate existing capabilities without invented axes, dates, measurements or outcomes.

Three dashed elbow paths per composition use 1px non-scaling strokes, `4 4` dashes and `--editorial-rule`. They occupy reserved quote rows outside the prose rectangle; fixed paths do not track individual glyphs. Quotation marks are decorative, without testimonial attribution. Keep all wrappers transparent over the continuous light `#FAF6F0` / dark `#241F23` canvas, without cards, enclosing panels, shadows, new texture layers or animation.

## Reading and accessibility

Preserve ordinary paragraphs, semantic category headings, the page h1 and all six anchors. No details, summary, hidden copy or interaction is required to read any service. Note wrappers and quote/connector rows are `aria-hidden="true"` because their content repeats the accessible prose; decorative SVGs are also hidden and non-focusable. Keep essential information in the paragraphs and captions as wrapping HTML text.

Forced-colors mode retains headings, prose and rules in system colors while hiding decorative notes, quotes and connectors. Print removes those decorations and highlight fills, restores full-width black prose and keeps headings/paragraphs together where possible. These are stylesheet behaviors, not claims that print or forced-colors testing occurred.

## Sources and verification

Native sources are [content.js](../../content.js), [services.js](../../services.js) and [dist/services-editorial.css](../../dist/services-editorial.css). React mirrors the renderer in `src/gallery/services.js`, generated data in `src/data/service-groups.js` and the stylesheet in `public/`; the existing `Services.jsx` wrapper remains. Shared styles and `dist/pages.css` remain unchanged.

[../services-composition41/verification.json](../services-composition41/verification.json) records passed native/React builds, native syntax checks and all 15 behavior tests, normalized DOM equivalence on two routes and 56 byte-identical shared files. Against public v40, Home, Services outside `#services`, the main Services title, all 55 unaffected assets/styles, nine names, nine paragraphs, 27 capability strings and six anchors are preserved. The roster contains **28 unique agents: 24 design reviewers and four spacing reviewers**; repeat follow-up work does not increase that count.

Fourteen Cloud Chrome measurement cases cover light/dark layouts at actual widths 320, 390, 767 and 1280px with a 16px root, plus 320, 390 and 1280px with a 32px root. All record zero horizontal overflow, no detected overlaps, every category above its composition, notes/text inside their stage and centered group/prose axes. At 1280px the stage/prose measure 1120/840px; phone prose fills the space between 16px gutters. Normal-size paragraphs have no one-word final lines; enlarged phone text has some, while remaining visible. Root-font enlargement is not browser zoom or physical-device testing.

Screenshot capture attempts failed. No current screenshots or pixel-level visual acceptance are claimed, and decorative glyph ink bounds were not measured. Physical-device and Safari testing were not performed. Historical evidence in `docs/services-paragraphs40/` and `docs/services-plain/` does not validate this composition. Record publication identity only after publication succeeds.
