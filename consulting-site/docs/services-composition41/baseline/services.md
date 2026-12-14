# Services — centered editorial paragraphs

## Status and scope

This is the implementation contract for the Services revision based on public version 39. Completed checks are recorded separately in `docs/services-paragraphs40/verification.json`; publication identity is recorded by the matching source export. The latest instruction supersedes the version 31 title/list grid and its 16px titles and 14px bullets inside `#services` on `/services/`. Earlier illustrated layouts, separate category introductions and visible bullet lists are historical.

Keep the existing Home/Services split, navigation, Results, Personio, How I work, Home and contact behavior. The shared **Services I offer** h1 remains unchanged, including its 24px desktop / 22px phone size, weight 600 and quiet lower-third accent from [headings.md](headings.md). The new paragraph roles below are a scoped exception to older shared category and body typography guidance.

## Structure and copy

Render three semantic `article.service-story` groups in this order: Strategy, Systems, Transformation. Each contains three `p.service-paragraph` elements, for nine paragraphs total. Each paragraph begins with a `span.service-name` containing the exact existing service title; punctuation sits outside the highlight, followed by escaped paragraph text. Service names are inline labels rather than separate headings.

The first row of each group is `div.service-opening`. Its category heading, an `aria-hidden="true"` centered-dot separator and the first paragraph are inline siblings. Use an h2 on the Services page, or h3 when the existing renderer receives `pageHeading=false`. The remaining two paragraphs are block elements. There are three inline category labels, with no separate oversized category row.

| Category | Service names, in order | Retained anchors |
| --- | --- | --- |
| Strategy | GTM Strategy; Product & Pricing Strategy; Partner Ecosystem | `service-strategy-title`, `service-strategy-detail` |
| Systems | Salesforce CRM; CPQ & Revenue Cloud; Billing Systems | `service-systems-title`, `service-systems-detail` |
| Transformation | Data Migration; M&A Integration; Middleware & Integration | `service-transformation-title`, `service-transformation-detail` |

Each article retains its category modifier and `aria-labelledby`; the category heading owns the title anchor and `div.service-prose` owns the detail anchor. Preserve the `servicesContents` and `servicesSection` renderer APIs.

Canonical `content.js` stores one approved `paragraph` string per service. Retain all 27 original bullet strings unchanged as source evidence; their capabilities are fully covered in the nine prose bodies, without rendering a list. Preserve every other content field. Keep the approved plain-English acronym expansions and scoped GTM and Billing verbs. Add no outcome, metric, certification or broader capability claim. Derive React's `src/data/service-groups.js` from canonical data instead of maintaining another prose array in a renderer.

## Typography and spacing

| Role | Size | Weight | Line height |
| --- | --- | --- | --- |
| Main page title | 1.5rem / 24px desktop; 1.375rem / 22px at 560px or below | 600 | 1.35 |
| Inline category label and service name | .75rem / 12px | 600 | 1.75 / 21px |
| Paragraph body and category separator | .75rem / 12px | 400 | 1.75 / 21px |

Use locally bundled Plus Jakarta Sans with rem sizes. Category labels, service names and prose share zero letter spacing, centered alignment and fully opaque `--editorial-ink`. Use `text-wrap: pretty` as the base and `text-wrap: balance` on each opening row and block paragraph, with natural wrapping and no manual line breaks, permanent nowrap, fixed text heights, truncation or clipping. The 21px leading describes a normal 16px root; rem sizing and unitless leading continue to respond to larger browser text settings.

Keep the 760px section rail and existing page gutters. The inner paragraph measure is `min(100%, 62ch, 30rem)`, centered within that rail. Leave 24px after the main heading, 12px between paragraphs and 28px between category groups. Add no group divider or extra category padding. The page keeps its 44px top margin, reduced to 28px on phones; the section uses `calc(100% - 80px)` maximum width on desktop and 24px side gutters at 560px or below. The paragraph flow is the same across viewport sizes; the former title/list breakpoint is removed.

## Highlights, color and texture

Use one flat, square highlight per service name, with `padding: 0 .16em`, no border or shadow and `box-decoration-break: clone` so a wrapped name retains its background naturally.

| Category | Existing highlight token | Light / dark value |
| --- | --- | --- |
| Strategy | `--editorial-honey-soft` | `#FCE7C3` / `#49382B` |
| Systems | `--editorial-orchid-soft` | `#EFE6F2` / `#35293D` |
| Transformation | `--editorial-accent-soft` | `#F4DCE2` / `#503548` |

Inherit the continuous paper canvas and grain: light `#FAF6F0`, dark `#241F23`. All group and prose wrappers stay transparent. Do not add cards, enclosing panels, borders, shadows, glows, illustrations, images, new texture layers, quote glyphs, connectors or animations. The former category underlines and bullet markers are removed.

## Reading and accessibility

All nine paragraphs render directly, with no details, summary, View details, hidden content or click requirement. Preserve semantic category headings, the page h1 and all six category anchors. Forced colors use system text and canvas colors. Print uses black text without highlight backgrounds and keeps paragraph content together when possible. These are implementation requirements; browser-mode and physical-device checks must be reported only when actually performed.

## Source and verification requirements

Native sources are [content.js](../../content.js), [services.js](../../services.js) and [dist/services-editorial.css](../../dist/services-editorial.css). React mirrors the renderer in `src/gallery/services.js`, uses generated `src/data/service-groups.js` and keeps an identical stylesheet in `public/`. The existing `Services.jsx` wrapper and prerendered routes remain. No shared stylesheet or `dist/pages.css` change is required.

The preservation baseline is public version 39, commit `802ed6545a71259ea00695dd75e47ee3253640c6`, archived in React's `docs/history/version-39/`. Required checks compare the complete Home body, the Services body outside `#services`, the shared Services main title, and all 55 assets/styles other than `services-editorial.css` against that baseline. Native and React production output must match. Replace the former 27-list-item assertion with nine paragraphs and three groups, complete capability coverage, retained anchors and no disclosures; keep unrelated checks intact.

Native/React builds, the existing behavior suite, parity checks and affected responsive browser layouts are required release gates. The separate verification record records the actual completed checks and limitations. [../services-plain/](../services-plain/) contains historical version 31 evidence; heading-refresh evidence establishes earlier main-title work, not validation of the new paragraph layout. Distinguish measured geometry from visual inspection in the final verification record.
