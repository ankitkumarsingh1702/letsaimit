# Recommendations redesign — lead 4

Scope: read-only review of the current `#recommendations` redesign. Each of six new readers independently inspected the actual reference image at `/workspace/scratch/6d3c6cdd8a31/upload/image(20261211-133917).png` with `view_image`. Readers used fresh contexts (`fork_turns=none`), without model overrides, and at most two children were active at once. Application source and browser state were untouched; this report is the only file written by the lead.

Sources inspected as relevant: native `content.js` and `build.mjs`; React `src/components/Recommendations.jsx`, `src/behavior/portfolio.js`, and `src/App.jsx`; existing styles. The final typography clarification is H2 24px desktop/22px mobile, selected author 16px, and selector names, quotes, roles, links, and controls 14px, all in Plus Jakarta Sans.

## Exact reader roster

| Reader | Agent task | Distinct review focus | Actual image inspected |
| --- | --- | --- | --- |
| 19 | `/root/recommendations_lead_4/reader19` | Mobile geometry | Yes |
| 20 | `/root/recommendations_lead_4/reader20` | Desktop centering | Yes |
| 21 | `/root/recommendations_lead_4/reader21` | Keyboard, focus, and accessible state | Yes |
| 22 | `/root/recommendations_lead_4/reader22` | Progressive enhancement and reduced motion | Yes |
| 23 | `/root/recommendations_lead_4/reader23` | Type cascade, 200% text, and grid accessibility | Yes |
| 24 | `/root/recommendations_lead_4/reader24` | State, content, and native/React cleanup parity | Yes |

## Reader 19 — mobile geometry

The actual reference supports an inset toolbar and generous spacing, but mobile needs reduced panel padding. At 320px, use 16px outer gutters, approximately 16px panel padding, and three `minmax(0,1fr)` selectors with 8px gaps. Stack each company mark above its full name; permit natural wrapping, especially “Matthew Coates, CAMS,” without truncation. Keep touch targets at least 44px. Below approximately 480px, place Previous/count/Next together, then the LinkedIn CTA across a second toolbar row. Use the final 22px mobile H2, 16px selected author, and 14px remaining type. Let the overlapping grid determine height naturally so long attributions remain completely visible.

## Reader 20 — desktop centering

The actual reference’s strongest geometry is its centered outer shell, left-aligned content, and separately inset bottom toolbar. Use a 680px maximum width with automatic inline margins, border-box sizing, approximately 36px corners, and 28px desktop content padding. Keep the heading and panel on the same center axis. Align selector edges, quotation, and attribution to one interior left edge; allow approximately 24px between selectors and quotation. Inset the toolbar approximately 12px and leave 24px above it. Translate the reference’s white surface into existing warm blush grain, a fine plum border, and a restrained diffuse shadow. Avoid excessive empty stage padding.

## Reader 21 — keyboard and focus

The actual reference presents three prominent selectable thumbnails and a distinct inset toolbar. Use native `button type="button"` elements for selectors and Previous/Next, exposing selection with `aria-pressed` and retaining normal Tab, Enter, and Space behavior. Avoid tab roles unless implementing the complete tabs keyboard pattern. Give every control a visible plum focus ring and generous hit area; distinguish selection through border and text weight as well as color. Keep focus on Previous/Next during group changes; do not move it into the quote. Announce only “Recommendation 4 of 6, [name]” through a polite atomic status region. Keep the LinkedIn CTA an anchor and inactive figures inaccessible.

## Reader 22 — progressive enhancement and reduced motion

The actual image’s three selectors, generous spacing, rounded shell, and inset toolbar support this direction. SSR should render all six complete figures visibly in document order, with interactive controls initially hidden and the current closed `<details>` removed. Initialization validates elements, attaches listeners, establishes active figure/selector/count and accessibility attributes, then sets the enhancement marker last. Gate grid overlap and inactive visibility on that marker. Cleanup cancels pending callbacks, removes listeners, and removes the marker, `inert`, `aria-hidden`, and transient selection attributes, restoring all six figures. Return this cleanup through `initializePortfolio` for React effect replay. Under reduced motion, switch instantly and disable transitions and smooth scrolling.

## Reader 23 — typography, 200% text, and grid accessibility

The actual image’s defining structure is generous composer padding, three selectors, and an inset toolbar. Scope Plus Jakarta Sans and size rules to `#recommendations`, explicitly covering buttons, links, strong text, and captions to defeat inherited quote styles. Use rem equivalents of heading 24/22, selected author 16, and remaining text 14, with unitless line heights. At 200% text, allow names, roles, selectors, and toolbar to wrap; use `min-width:0`, flexible tracks, and `overflow-wrap:anywhere` without fixed heights. Overlapping figures retain natural height while inactive figures receive `visibility:hidden`, `inert`, and `aria-hidden`. Never hide focused descendants. Keep navigation outside figures, announce only position changes, and restore every figure during cleanup.

## Reader 24 — state, content, and native/React parity

The actual reference’s three equal selector positions, generous quote area, and inset toolbar support the planned composer. Keep `index ∈ [0,5]`, `group = Math.floor(index/3)`, and exactly three current-group selectors; update person, quote, count, and navigation boundaries together. The existing six quote strings and order match. Native `copy()` converts role middle dots to commas, matching React; explicitly use identical source-exact attributions in both new renderers. Preserve the LinkedIn CTA and URL. Register recommendation cleanup in `initializePortfolio()`’s returned cleanup. Remove listeners, enhancement flags, `inert`, `aria-hidden`, and mutated selection/tabindex/disabled state; hide controls and restore all six readable figures. StrictMode replay must leave one handler set and fresh state.

## Lead synthesis

### Composition and responsive geometry

Use one centered panel capped at 680px, with all quotation and attribution content left-aligned. The reference supplies the outer shape, three square visual anchors, roomy reading area, and separate inset toolbar. Translate those qualities into the existing plum, blush, honey, and coral palette with warm grain, rather than copying its pure white surface or composer-only controls. Keep the section heading and panel aligned to the same center axis. Start with approximately 28px desktop inner padding, reducing to 16px on narrow screens. Account for existing page gutters once; do not add a second full set of outer margins inside an already constrained container.

Three named company-mark selectors should remain visible for the active group. Flexible equal columns, explicit `min-width:0`, and natural name wrapping are necessary for the longest name and for increased text size. Real company marks provide context; the full name identifies the person. On narrow screens, give Previous/count/Next a navigation row and let the exact LinkedIn CTA occupy its own full-width row. Allow the toolbar to wrap at other widths too, so enlarged text does not depend solely on a viewport breakpoint.

### Type and natural height

Set the final type scale explicitly inside `#recommendations`: heading 24/22px, main attribution name 16px, and all selector names, quotations, roles, links, and controls 14px. Reader 19's early review suggested 16px selector names; the later root clarification resolves those selectors to 14px while retaining 16px for the selected author's main attribution. Use appropriate rem equivalents and unitless line height so text enlargement can work naturally. Existing quote inheritance is a concrete cascade risk; style the paragraph, strong element, caption, links, and buttons deliberately.

The enhanced stage should put all six figures in the same CSS grid cell. `visibility:hidden` preserves the inactive figures' intrinsic contribution to height, so the tallest complete quote and attribution determines the stage size without a fixed height, clipping, or JavaScript measurement. Apply `inert` and `aria-hidden="true"` to inactive figures as well. Keep all controls outside those figures, avoid transitions that expose two passages simultaneously, and never hide a focused descendant. Extra stage padding should remain modest; the retained tallest content already creates natural space beneath shorter quotations.

### Selection, focus, and status

Use one selected index as the source of truth. Derive the visible group with `Math.floor(index / 3)`, then synchronously update selected selector, displayed figure, count, and boundary behavior. Previous/Next should move through all six recommendations and change the visible group when necessary. Selectors can be ordinary pressed-state buttons, avoiding unnecessary tab-pattern complexity. Provide visible focus and a selection treatment that does not depend on color alone. Preserve focus on the navigation button that triggered a group change. A short polite status should identify the recommendation number and person without announcing the entire quote after every action.

### Fallback and cleanup are one contract

Baseline HTML must contain all six complete readable figures, with no recommendation trapped inside a closed disclosure. Hide only the interactive selection controls until initialization succeeds; preserve a working LinkedIn anchor in fallback. The enhancement marker should be committed last, after required nodes, handlers, and initial state are ready. Scope every overlap and inactive-state rule to that marker so a script failure leaves normal document flow.

The native and React implementations should share the renderer, canonical content, scoped CSS, and isolated `initializeRecommendations` behavior. Return a cleanup function, compose it into `initializePortfolio`, and restore the baseline on teardown. Remove handlers, enhancement state, accessibility exclusions, and all altered control state; restore all six figures and hide enhancement-only controls. A React initialize→cleanup→initialize cycle must behave like one fresh initialization. No timers, autoplay, typewriter effect, or quote animation are needed. Disable optional hover transitions under reduced motion.

### Content parity and scope

Keep the six source quotes in their current order and retain every full name and role. Preserve the exact existing external CTA text and recommendations URL. Current native rendering and React agree on comma-normalized role separators, while `content.js` contains middle dots; the new shared rendering must make one explicit source-exact choice for both outputs rather than silently diverging. This redesign is confined to `#recommendations`; no other sections require alteration.
