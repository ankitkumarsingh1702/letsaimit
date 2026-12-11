# Services — portfolio editorial system

## Intent and scope

This guideline governs `#services` and its heading. The latest user correction requires the offer to be explicit: **Services I offer**. The selection frame highlights **Services**. Do not replace that intent with a list of topics, or add a second heading/subtitle that repeats it.

The section belongs to Dhiraj Mishra / LetsAimIt. Hushh supplies the approved color system, not the business identity or product copy. Current row revisions are recorded in `docs/services-rows/`; the three-column implementation and reviews in `docs/services/` describe Site version 24 and are historical.

## One service group per row

Render Strategy, Systems and Transformation as three full-width rows, one after another at every screen size. The centered content rail is at most 880px wide. Each genuine h3 sits at the left of its row header, with **View details** at the right. A short first-person explanation and its compact diagram follow. Expanded service scope uses the whole row.

Desktop rows repeat a text/diagram arrangement. The 42em Services-container breakpoint stacks the explanation before its diagram. Shared gutters, fine separators and consistent gaps provide separation without enclosing cards or opaque section backgrounds. Below 18em, the disclosure returns to normal document flow to avoid narrow/enlarged-text title collisions. Do not shrink text to make controls fit.

## Typography

| Role | Desktop | Phone | Weight | Line height |
| --- | --- | --- | --- | --- |
| Shared section h2 | 24px | 22px | 500 | 1.35 |
| Category h3 and capability h4 | 16px | 16px | 600 | 1.45 |
| Descriptions and diagram labels | 14px | 14px | 400; 600 for meaningful emphasis | 1.5–1.55 |
| View details / Hide details | 14px | 14px | 600 | 1.55 |
| Expanded capability copy | 14px | 14px | 400 | 1.65 |

Use the bundled Plus Jakarta Sans and rem units. Body copy, controls and diagram labels do not gain another size. Shared section-heading styles remain the authority for h2. Use normal wrapping, readable line height and spacing; do not introduce forced line breaks, truncation or clipped content.

## Exact palette and material

Inherit the continuous paper canvas and page grain: `#FAF6F0` / `#241F23`. Text remains ink `#231E20` / `#FFF8F5`, muted text `#574F53` / `#D6C9D1`, and shared action/focus `#66254F` / `#F2B6C5`.

Concentrate confident color on meaningful selections and exposed diagram layers:

- Strategy uses a plum backsheet, solid gold `#F7C66A` Subscription selection, and a coral `#ED805C` / `#F7A584` Partner pricing annotation.
- Systems uses a plum `#66254F` / `#8F376B` Quotes selection, a violet `#80629F` / `#BAA0D3` backsheet, and clear Quote → Order → Invoice connectors.
- Transformation uses a plum backsheet and destination emphasis with deep-coral `#C14B5B` / `#F7A584` transfer arrows.

Foreground sheets use warm raised paper `#FFFAF4` / `#2E272D`. Depth comes from 7px layer offsets, crisp edges and compact contact shadows. Faint diagonal hatch and a localized color field stay behind the diagrams. Do not import the references' green/blue colors, unrelated app marks, fake controls or unsupported metrics.

Warm text on light plum measures 10.44:1; on dark poster plum 6.83:1. Dark ink on coral measures 6.14:1, dark-mode coral 8.35:1 and gold 10.36:1. Decorative color never lowers reading-text opacity.

## Content and interaction

Preserve all nine approved service titles and 27 capability bullets, their grouping and order. Visible summaries describe the work in plain English. Diagrams use real HTML text at the same 14px role; decorative depth and glyphs are excluded from the accessibility tree.

Use native details/summary with the existing shared name for one-open grouping. Controls have contextual accessible names, a chevron, 44px minimum height and a 3px plum focus outline. Preserve Enter/Space behavior, visible focus, reduced-motion support and forced-color readability. No nested fake button is added.

## Implementation and evidence

Native: `services.js`, the Services entry in `section-headings.js`, and `dist/services-editorial.css`. React: the identical renderer in `src/gallery/services.js`, `src/components/Services.jsx`, and `public/services-editorial.css`.

Four leads and 24 fresh image readers established the row direction before implementation. Current browser evidence is in `docs/services-rows/browser-checks.json`. It records desktop/phone/dark layout, enlarged-text reflow and keyboard checks separately from screenshot limitations. Do not claim pixel-level approval from computed geometry alone.
