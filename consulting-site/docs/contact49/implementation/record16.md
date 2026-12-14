# Implementation 16 — read-only contact measurements

Created `16-contact-measure.js`, exporting `measureContactLayout(doc, requested = {})`. The harness may supply `{ width, rootFont, theme }`; optional `email` and `linkedin` override source-verified destinations. The serializable result contains `requested`, `actual`, flat boolean `checks`, failed-check names in `issues`, numeric `boxes`, and computed `type` roles.

## Evidence and implementation

Read the task brief and native `contact.js`, `dist/contact-editorial.css`, `content.js`, `dist/style.css`, `dist/section-headings.css`, and relevant `dist/editorial.css` / `dist/pages.css` rules. These establish four approved labels, 1rem controls, .875rem labels, 48px input / 136px textarea minima, the 34rem container breakpoint, the retained footer rail, Plus Jakarta Sans, 44px direct actions, and the existing email / LinkedIn destinations and light/dark logo assets.

The module measures the supplied document and its own window. It checks requested versus actual viewport, root font, and theme; direct visibility and normal flow; surface containment; responsive columns and equal widths; title centering and contact/surface/footer alignment; typography; action targets; local and page horizontal overflow; destinations; logo visibility, asset paths, loaded intrinsic dimensions, and visible 18px size. Geometry and size checks allow 1 CSS pixel. Font-family comparisons use the primary family so the heading's additional fallback family does not create a false difference.

The inherited section divider intentionally extends beyond the contact rail. Its raw contact scroll excess is reported separately; local overflow checks inspect the writing surface, form, row, labels, direct-action container, and visible controls. Offscreen page content is allowed: visibility does not require the user to scroll to the section. No DOM, input values, styles, scroll state, network, storage, or navigation is changed by the measurement function.

## Verification and limits

Source-only contribution. Syntax validation is recorded after creation; rendered assertions are for root's UI-operated QA harness to execute after fonts and images settle. This record makes no browser-pass or visual-inspection claim. No production files were edited.
