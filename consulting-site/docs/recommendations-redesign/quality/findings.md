# Recommendations redesign — 26 focused quality reviews

These are bounded, read-only source audits of the current implementation. Every reviewer was newly spawned with a fresh context (`fork_turns=none`), without a model override. At most two child reviewers were active at once. Root performs browser QA; these reports do not claim browser measurements or interaction tests. Findings describe source at the time of each review; fixes applied during the reviews are reconciled in the final resolution section.

Native source: `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout`.

React source: `/workspace/scratch/6d3c6cdd8a31/services-rows/react/dhiraj-portfolio-react`.

Reference image: `/workspace/scratch/6d3c6cdd8a31/upload/image(20261211-133917).png`. Reviewers in the palette and reference-fidelity categories inspected the image when relevant; all 26 reviews require actual source inspection.

## 01 — Font size and roles: native

PASS — Font size and role hierarchy match the contract in source. Native `recommendations.js:25` renders full selector names; line 29 separates main author and role. `dist/recommendations-editorial.css:5–6` defines 14px body and 16px author equivalents; lines 33–45 apply 14px to selector names, quotations, roles, position, links, and controls. `.rec-attribution strong` receives 16px at lines 104–109. `dist/style.css:1–4` supplies Plus Jakarta Sans and inherited button typography. `dist/section-headings.css:3–7` retains the H2 role, using 24px desktop and 22px mobile tokens. No visible font-role override defect found. Read-only source audit; browser rendering was not tested.

## 02 — Font size and roles: React

PASS — Checked selector-button typography collapsing the 14/16 distinction. React `src/components/Recommendations.jsx:5` uses the shared renderer. `src/gallery/recommendations.js:25,29` preserves full selector names and associates each quotation with its author and role inside figure/figcaption. `public/recommendations-editorial.css:33–46` gives selector names, quotations, roles, and controls `.875rem` (14px); `.rec-attribution strong` receives `1rem` (16px). `public/style.css:1–4` supplies Plus Jakarta Sans and button font inheritance. The shared heading retains 24px desktop/22px mobile through `--heading` and `public/section-headings.css`. No visible text-role fix indicated. Source audit only; browser verification is reserved for root.

## 03 — Cascade inconsistency: native scope

PASS — Native `build.mjs:64` and `dist/index.html:12` load recommendations CSS last. Every rule in `dist/recommendations-editorial.css` is scoped to `#recommendations`, preventing paragraph, blockquote, figure, or button styling from reaching other sections. Typography explicitly establishes 14px quote/control/role/selector text and 16px authors. Global resets in `dist/style.css:4` remain compatible, and current `.rec-quote` markup avoids legacy `.quote` styling. `dist/editorial.css:98–114` changes colors without changing type tokens. Shared H2 rules in `dist/section-headings.css` retain 24px/22px sizing and inherited Plus Jakarta Sans. No concrete cascade bug found. This is source inspection, with actual rendering left to root.

## 04 — Cascade inconsistency: React responsive and theme states

ISSUE — At review time, React `public/recommendations-editorial.css` set `.rec-initials` to `var(--rec-name)` (16px). The visible DB fallback from `src/gallery/recommendations.js` therefore differed from the strict remaining-text-at-14px rule. Change it to `var(--rec-body)`. Otherwise the cascade passes: `index.html` loads the stylesheet after shared layers; `.reading` retains centered responsive sizing with the local 680px token; `.rec-quote` avoids legacy `.quote` rules. `#recommendations [hidden]` overrides grid displays. Heading rules preserve 24px/22px, attribution remains 16px, and dark colors resolve through `editorial.css`. New rules remain section-scoped. No browser testing performed.

## 05 — First-visit content: orientation and purpose

PASS — First-visit orientation is clear. Native `section-headings.js` supplies “What colleagues say”; `recommendations.js` explains whose recommendations these are and identifies LinkedIn as the source. Named `.rec-selector` buttons identify authors, and `.rec-quote` pairs each quotation with name and role. The toolbar labels Previous/Next recommendations and includes a position indicator, making browsing understandable without instructions. `.rec-composer` is an internal class only: no writing, composing, sending, or submission language reaches visitors. `content.js` preserves the explicit LinkedIn CTA. The surrounding copy makes the reference-inspired component's purpose understandable. No content change warranted. Source review only; no browser testing performed.

## 06 — First-visit content: identity and company context

PASS — Native `recommendations.js` uses complete author names in `.rec-selector-name`, each button’s accessible label, and `.rec-attribution`. Duplicate Salesforce marks therefore accompany distinct named selectors for Neha Jain and Jeff Pasek. `content.js:242–272` supplies all six authors and explicit work context, including historical “worked together at” wording. Darren receives honest DB initials, consistent with his multi-company background. Visible colleague wording and individual figure captions identify people as authors. No company endorsement claim or invented portrait appears. The images are decorative while names carry identity, so repeated marks do not become duplicate accessible names. Source audit only; no browser testing performed.

## 07 — First-visit content: quote and attribution fidelity

PASS — Native `build.mjs` passes original testimonials directly to the renderer. `content.js` contains all six excerpts, matching React `src/data/recommendations-data.js` exactly: Louis Lehmann, Neha Jain, Jeff Pasek, Vijay Sarad, Darren Bibby, and Matthew Coates, CAMS. `recommendations.js` preserves complete quotes, names, credentials, existing ellipses, and capitalization, including “NO defects”; mapping preserves array order. Role and relationship meanings remain intact. Punctuation only: `roleCopy()` converts role middle dots into commas, consistent with previous native rendering. No invented claims or substantive content loss found. Static source review only; no browser testing performed.

## 08 — First-visit content: count and CTA

PASS — Native `content.js` contains six local recommendations; its CTA explicitly offers all 11 on LinkedIn, using the existing recommendations URL. `recommendations.js` provides genuine selector buttons, unlinked author names, and clear Previous/Next labels. `dist/recommendations.js` binds navigation, wraps across all six quotes, and shows three selectors in each of two groups. The count therefore represents recommendations, not group boundaries. Full quote announcements remain intentional; position is not live. The external link describes its different scope without implying eleven local slides. No concrete clarity bug found. Source review only; browser testing was not performed.

## 09 — Texture and palette: light and dark integration

PASS — Inspected the actual reference image and current CSS. Native `dist/recommendations-editorial.css` adapts the reference’s composer, tiles, and inset toolbar using warm paper/blush mixes, honey/orchid tile tints, and plum accents; `.rec-next` uses theme primary tokens instead of the reference’s green. The composer does not consume the pure-white card token. `dist/editorial.css` supplies corresponding dark plum surfaces, warm light text, blush accents, and theme-aware `::selection`, overriding the original blue selection. Quote, attribution, muted text, selected tiles, and focus outlines reference shared tokens. Stylesheet order confirms overrides. Source palette integration passes; browser appearance and numerical contrast were not measured.

## 10 — Texture and palette: local grain

ISSUE — Paper texture was obscured inside the composer at review time. The supplied reference and both recommendation files were inspected. Native `dist/recommendations-editorial.css` gave the composer an opaque gradient, while shared grain remained at `z-index:-1` in `dist/style.css`, with only opacity/blending adjustments in `dist/editorial.css`. Opaque tiles and toolbar also concealed that grain. Add a subtle noninteractive local noise layer above backgrounds and below content. Palette and marks otherwise pass: warm token fills, existing Pebl/Salesforce/DocuSign/Intuit assets, and DB initials; no emojis, invented portraits, or pure-white panel declarations. Browser appearance remains for root QA.

## 11 — Centering and gravity: desktop axis

PASS — Source geometry confirms one centered panel with a 680px maximum. Native `dist/recommendations-editorial.css` sets `#recommendations { --reading: 680px; }`; `dist/style.css` supplies `.reading` auto inline margins and a symmetric available-width cap. On the 960px paper, the section has equal 140px side space. `.section` adds vertical spacing only. Heading and intro retain centered text and auto margins, sharing the panel axis. `recommendations.js` renders exactly one `.rec-composer` directly inside the reading section, without another reading wrapper. Equal content padding and toolbar margins are internal insets, not duplicate outer gutters. `editorial.css` changes appearance without shifting geometry. No fix needed.

## 12 — Centering and gravity: phone geometry

PASS — In native `dist/style.css`, phone `.paper` spans the viewport; `.reading` supplies symmetric 20px gutters at 320px and 360px. Consequently, the composer measures 280px and 320px. Global border-box sizing, the 1px border, and `.rec-content`’s 16px side padding leave 246px and 286px for content. `recommendations-editorial.css` gives three equal selector columns with 8px gaps, approximately 76.67px and 90px wide. Flexible tracks, zero minimum widths, and wrapping names prevent horizontal expansion; full names remain visible across lines. `dist/recommendations.js` exposes three choices per group. No fix indicated. Source calculation only; browser geometry remains for root QA.

## 13 — Centering and gravity: mobile toolbar

ISSUE — Mobile fallback CTA had an uneven vertical inset. In native `dist/recommendations-editorial.css`, mobile `.rec-link { grid-row:2; }` also applied before enhancement. The renderer initially hides Previous/count/Next, leaving an empty first row plus the 8px gap: approximately 17px above the fallback link versus 9px below. Scope placement to `[data-rec-enhanced] .rec-link`. Otherwise source inspection supports balanced 320–560px behavior: equal 44px control columns center the count; the full LinkedIn CTA wraps centrally; symmetric margins and border-box preserve equal physical insets. The 7px focus-outline extent fits within 8px toolbar padding without ancestor clipping. No browser testing performed.

## 14 — Centering and gravity: desktop content alignment

PASS — Source inspection preserves the reference’s desktop gravity. Native `recommendations-editorial.css` combines the 680px reading token with auto margins in `style.css` to center the panel. `.rec-selectors` keeps three equal anchors in a left-aligned 350px grid with 14px gaps. Tiles, quotation, and attribution share `.rec-content`’s 28px horizontal inset; the global blockquote reset prevents accidental indentation. Quote text remains left aligned, while `section-headings.css` centers only the separate heading and introduction. `.rec-toolbar` has symmetric 11px outer margins and independent 8px padding; its stronger next control balances the right side. These are source-defined relationships, not rendered measurements. No alignment fix indicated.

## 15 — Type/layout/alignment: 200% text

ISSUE — At 200% text-only enlargement, `.rec-topline` in native `dist/recommendations-editorial.css` remained a nonwrapping flex row; `.rec-source` kept `min-width:auto` and could not break “recommendations.” At 320px, margins and composer padding left approximately 202px for the enlarged word. Add `.rec-source { min-width:0; overflow-wrap:anywhere; }`. Unlike page zoom, text-only enlargement increases text while preserving viewport width and breakpoint selection. Long names, full roles, quotations, and CTA already wrap; the six-item count has adequate room. The overlapping quotation grid grows intrinsically, and neither recommendations JavaScript file imposes fixed-height clipping. Source review only; browser confirmation remains necessary.

## 16 — Type/layout/alignment: keyboard and focus

PASS — Native `recommendations.js` uses native selector and navigation buttons, so Tab, Enter, and Space retain standard behavior. `dist/recommendations.js` now bases arrows on the focused selector, wraps correctly, supports Home/End, reveals and focuses the destination before concealing its former group, and updates exactly one pressed state. Inactive figures receive `aria-hidden` and `inert`; their content contains no interactive descendants. Cleanup moves control focus to the persistent CTA before hiding controls. CSS supplies a 3px focus outline, forced-colors support, and explicit hidden suppression. The intentional polite, atomic quote announcement remains intact; position is not live. Source audit only.

## 17 — Type/layout/alignment: touch targets

PASS — Native renderer, behavior, and CSS make each `.rec-selector` wrap both tile and name, with its click handler on the whole button; mobile columns remain wider than 44px. Global border-box sizing preserves `.rec-control` at 44×44px. `.rec-link` makes its entire padded surface clickable, has a 44px minimum height, and spans the mobile toolbar. Selector gaps are 8–10px; toolbar gaps are 8px. Inactive quotes use `visibility:hidden`, `pointer-events:none`, and `inert`. Navigation wraps, so disabled states are unnecessary. No local grain pseudo-element existed at audit time; global paper overlays ignore pointer events. Source audit only; actual touch testing remains with root.

## 18 — Type/layout/alignment: natural height

ISSUE — Toolbar stability was not guaranteed across selector groups. Native `recommendations-editorial.css` correctly overlaps all six `.rec-quote` figures in one grid cell with `visibility:hidden`; complete quotation and attribution contribute to natural sizing. No quote height constraint, clamp, clipping, or JavaScript measurement appears. However, behavior toggled `choice.hidden` between groups, while `.rec-selectors` had an unconstrained intrinsic row height. Longer names such as “Matthew Coates, CAMS” could increase that row and move stage and toolbar at group boundaries. Minimal fix: overlap complete selector groups and hide inactive groups with visibility so natural heights remain reserved. Source review only; no measured rendering.

## 19 — Type/layout/alignment: reduced motion

PASS — Current native `dist/recommendations.js` uses direct click/keyboard selection without autoplay, timers, animation frames, or typewriter effects. Both focus transfers use `focus({ preventScroll:true })`. In `recommendations-editorial.css`, `.rec-stage` overlaps all quotes in one grid cell, retaining the tallest quotation’s space; visibility changes introduce no quote-height animation or sliding movement. Optional transitions affect only tile borders/shadows and control colors, and the reduced-motion query disables both. Global `dist/style.css` additionally disables all transitions/animations with `!important` and changes document scrolling to auto. The composer’s grain is a static SVG background. No motion defect found; no browser testing claimed.

## 20 — Type/layout/alignment: native/React parity

PASS — Native/React parity is synchronized in the current files. Native `recommendations.js` and React `src/gallery/recommendations.js` are byte-identical, as are native `dist/recommendations.js` versus React `src/behavior/recommendations.js`, and the corresponding CSS files. All six quotes, names, and roles match canonical `content.js`; LinkedIn destination and CTA label also match. Source wrapping, overlapping selector groups, explicit button typography, embedded grain, and fallback CTA positioning are present in both versions. React `src/components/Recommendations.jsx` uses the shared renderer, `index.html` loads the stylesheet, and `src/App.jsx` installs behavior through `initializePortfolio`, including recommendation cleanup. No parity defect found. Static source comparison only.

## 21 — Type/layout/alignment: no-JavaScript fallback

PASS — Static fallback is intact. In native `recommendations.js` and `dist/index.html`, all six complete `.rec-quote` figures appear in document order without `hidden`, `inert`, or closed disclosures. Selector container, navigation buttons, and count start hidden, enforced by `#recommendations [hidden]`. The LinkedIn CTA is an ordinary usable anchor. In `recommendations-editorial.css`, quote overlap and concealment require `[data-rec-enhanced]`; baseline figures retain spacing and separators. The mobile CTA’s second-row placement is also enhancement gated. Behavior sets the enhancement marker after initialization; absent scripting or failure before initialization leaves complete static content readable. No fallback defect found in this source review.

## 22 — Type/layout/alignment: cleanup and React replay

PASS — Native `dist/recommendations.js` and React `src/behavior/recommendations.js` both remove the enhancement marker, live-region attributes, and quotation/selector `aria-hidden` and `inert`; reset pressed state, control visibility, and count; and remove every registered listener. Cleanup moves focus to the persistent LinkedIn link before hiding controls. Removing the marker restores all six quotations in normal document flow. New selector visibility rules leave no stale attributes. Both renderers provide that readable fallback initially. React `portfolio.js` invokes recommendation cleanup, and `App.jsx` returns it through the effect chain. Reinitialization starts cleanly at recommendation one. Source inspection found no lifecycle defect.

## 23 — Reference creativity and fidelity: shell composition

PASS — The viewed reference’s rounded shell, three square visual anchors, left-aligned reading region, and inset toolbar are meaningfully translated. Native `dist/recommendations-editorial.css` declares a 680px reading width, 34px shell radius, warm gradient, restrained grain, 28px content padding, three-column selector strip, and an 11px toolbar inset. `recommendations.js` replaces composer controls with recommendation navigation, attribution, and a source link; no unrelated creation affordances remain. The composition risk is extra blank space beneath shorter quotations because overlapping figures retain the tallest quotation’s height. That is an intentional stability tradeoff, not a demonstrated defect. Root’s browser QA should confirm proportion; source and actual reference were inspected.

## 24 — Reference creativity and fidelity: visual anchors

PASS — Viewed the actual reference and reviewed native renderer and stylesheet. Three square tiles, rounded composer, and inset toolbar preserve its recognizable structure. Company marks are paired with complete author names; `content.js` confirms their work contexts. Darren Bibby’s DB initials avoid assigning an ambiguous employer. No invented portraits or emoji appear. Selected tiles gain an accent border and bold name, giving the visual anchors useful interaction. The `@container rec-selectors (max-width:14rem)` rule deliberately changes enlarged-text selectors into compact horizontal rows with wrapping names and 44px tiles. This is accessibility adaptation, not fidelity drift. Assessment is source-based; no rendered testing claimed.

## 25 — Reference creativity and fidelity: functional toolbar

PASS — The viewed reference’s rounded inset control rail is meaningfully adapted in native `recommendations.js` as Previous, count, LinkedIn CTA, and Next. `dist/recommendations-editorial.css` gives `.rec-toolbar` a distinct inset surface, rounded border, grouped controls, and emphasized `.rec-next`. Desktop uses one row; below 560px the CTA occupies a full second row while navigation remains grouped. `dist/recommendations.js` wires both directions, wraparound, and count updates. The rendered `.rec-link` targets Dhiraj’s actual LinkedIn recommendations URL. No irrelevant composer inputs or dummy controls remain. Source review found no functional-toolbar defect; live browser verification remains with root.

## 26 — Reference creativity and fidelity: editorial fit

PASS — Viewed the actual reference and checked native renderer, behavior, stylesheet, and shared editorial tokens. Rounded composer, three selectors, left-aligned quotation, and inset toolbar preserve its structure while plum, blush, honey, orchid, and shared coral heading accents fit the existing palette. Body and author roles remain `.875rem` and `1rem`; selection uses border and weight emphasis. Full quotations remain intact, with real selector and navigation handlers. The grain-layer risk is addressed: `.rec-composer` establishes `isolation:isolate`; its `::before` uses `z-index:-1`, inherited rounding, low opacity, and `pointer-events:none`, preserving readable content and usable controls. No concrete defect found in source.

## Final resolution and synthesis

All **26 new focused reviewers completed**. Five defects or concrete risks raised by the focused reviewers were fixed while reviews continued. A keyboard defect raised by the lead and a selector-button typography issue reported by root were also fixed. The lead reread the current renderer, behavior, and CSS after these changes; reviewers 20–26 independently inspected the revised files. No unresolved source blocker remains from this review set. Root’s browser QA remains the authority for rendered appearance and interaction measurements.

### Resolved findings with current code evidence

| Finding | Origin | Current source evidence | Status |
| --- | --- | --- | --- |
| Arrow movement used the selected index rather than the focused selector index | Lead source review; verified by reviewer 16 | Native `dist/recommendations.js:43–49` calculates ArrowRight/ArrowLeft from the handler’s `i`. It exposes and focuses the destination before concealing the previous group. | Resolved |
| Decorative DB initials used the 16px author token | Reviewer 04 | Native `dist/recommendations-editorial.css:103–114` now assigns `.rec-initials` `font-size:var(--rec-body)`. Main attribution retains `--rec-name` at lines 127–135. | Resolved |
| Opaque composer covered the site’s underlying grain | Reviewer 10 | Native CSS lines 12–34 establish an isolated composer stacking context and a local SVG-noise `::before` with inherited radius, low opacity, and `pointer-events:none`; dark theme adjusts blending. Reviewer 26 independently confirmed the treatment. | Resolved |
| Unenhanced mobile CTA acquired an empty grid row above it | Reviewer 13 | Native CSS lines 211–216 restrict `.rec-link { grid-row:2 }` to `[data-rec-enhanced]`; baseline toolbar remains a one-column grid. Reviewer 21 confirmed fallback source. | Resolved |
| Enlarged source text could overflow the top flex row | Reviewer 15; confirmed by root | Native CSS line 36 permits flex wrapping; line 63 gives `.rec-source` zero minimum width, a maximum width, and `overflow-wrap:anywhere`. Renderer line 36 now uses the shorter “From LinkedIn” cue. | Resolved |
| Different selector-name wrapping moved the stage and toolbar between groups | Reviewer 18; independently confirmed by root | Native CSS lines 83–88 overlap both groups’ selector positions, hiding inactive selectors with `visibility:hidden`. Behavior lines 29–33 uses `aria-hidden` and `inert`, preserving intrinsic sizes. The container query at CSS lines 220–227 supplies compact rows when needed. | Resolved |
| Selector button itself inherited 16px despite its visible 14px label | Root browser QA | Native CSS lines 48–61 include `.rec-selector` in the explicit `--rec-body` font rule. Reviewer 20 confirmed the updated declaration is synchronized to React. | Resolved |

The native and React renderer, behavior, and CSS pairs were byte-identical when reviewer 20 checked them. Both renderers consume the same six source records and retain the existing CTA text and URL. Role punctuation continues the previous rendering convention of replacing middle-dot separators with commas; quotation wording, names, credentials, and relationship meaning remain unchanged.

### Interaction and fallback decisions

All six quotation figures contribute to the enhanced stage’s natural height. Both selector groups similarly retain intrinsic height, preventing a longer name from moving the reading area. Inactive content is concealed with visibility and excluded from interaction/accessibility with `inert` and `aria-hidden`. No fixed quote height, line clamp, typewriter effect, autoplay, or JavaScript height measurement is introduced.

Baseline HTML contains every full figure in normal document flow. Selectors, navigation buttons, and count start hidden; the LinkedIn anchor remains usable. Enhancement is committed only after the initial state and listeners are installed. Cleanup removes listeners and transient attributes, restores the full fallback, resets the count, and moves focus to the persistent CTA before hiding focused controls. Reviewer 22 checked the React cleanup chain and the newly added selector attributes.

The full active quotation uses one polite, atomic live region by root’s deliberate choice. The position indicator is not another live region, avoiding duplicated announcements. The existing keyboard reviewer 16 also performed one bounded follow-up on toolbar focus order; this was a follow-up to an existing reviewer, not a 27th reviewer. Previous → CTA → Next matches desktop and remains functionally clear on mobile, although mobile produces a down-and-back visual focus path. Changing both visual layouts to navigation-first ordering would be an optional design refinement; responsive DOM reordering was not recommended for this patch.

### Visual assessment and limits

The design carries the reference’s rounded shell, three visual anchors, left-aligned reading area, and inset toolbar into the existing warm palette. Real company marks and honest initials support complete person names. The 24/22px heading, 16px selected author, and 14px remaining text hierarchy are explicit. Enlarged text may turn selectors into compact rows, an intentional readability adaptation that preserves complete names and touch targets.

Shorter quotations leave space beneath them because the stage retains the longest complete quotation. That is the deliberate cost of a stable reading area, not evidence of clipping. Reviewers assessed source and the reference image; they did not claim browser contrast measurements, screenshots, or device testing. Root owns that final rendered verification. Only the review files under this directory were written by this orchestration work.

## Root's live-browser verification

After the source reviews, root reported the following direct browser checks. These observations come from live DOM/geometry and interaction checks, not screenshot validation:

| Check | Observation reported by root |
| --- | --- |
| 390px, both selector groups | Panel height remained exactly 603.22px in each group. |
| 320px at 200% text | No horizontal overflow; selectors became readable full-width rows. |
| Responsive themes | 320px dark, 768px light, 1024px light, and 1280px dark layouts passed inspection. |
| Typography | H2 24/22px, main author 16px, quotations/roles/controls 14px. |
| Texture | Local grain was present in both light and dark themes. |
| Keyboard | ArrowRight from focused, unselected Neha selected Jeff; Enter on Next and Space on Previous worked. |
| Unenhanced 320px | All six quotations were visible; only the existing LinkedIn CTA remained in the toolbar, with no blank row. |

Preview screenshot capture was timing out at review completion. Root planned a public post-deployment capture attempt; this report does not claim that screenshot validation occurred.

## Exact category counts and reader roster

| Required category | Completed new reviewers |
| --- | ---: |
| Font size / roles | 2 |
| Cascade inconsistency | 2 |
| First-visit content | 4 |
| Texture / palette | 2 |
| Centering / gravity | 4 |
| Type / layout / alignment | 8 |
| Reference creativity / fidelity | 4 |
| **Total** | **26** |

| No. | Exact agent task | Focus |
| --- | --- | --- |
| 01 | `/root/recommendations_lead_4/quality01` | Native font sizes and roles |
| 02 | `/root/recommendations_lead_4/quality02` | React font sizes and roles |
| 03 | `/root/recommendations_lead_4/quality03` | Native cascade and scope |
| 04 | `/root/recommendations_lead_4/quality04` | React responsive and theme cascade |
| 05 | `/root/recommendations_lead_4/quality05` | First-visit orientation |
| 06 | `/root/recommendations_lead_4/quality06` | Person and company identity |
| 07 | `/root/recommendations_lead_4/quality07` | Quote and attribution fidelity |
| 08 | `/root/recommendations_lead_4/quality08` | Count and CTA clarity |
| 09 | `/root/recommendations_lead_4/quality09` | Light/dark palette integration |
| 10 | `/root/recommendations_lead_4/quality10` | Grain and surface integration |
| 11 | `/root/recommendations_lead_4/quality11` | Desktop panel and heading axis |
| 12 | `/root/recommendations_lead_4/quality12` | Phone outer geometry |
| 13 | `/root/recommendations_lead_4/quality13` | Mobile toolbar balance |
| 14 | `/root/recommendations_lead_4/quality14` | Desktop content alignment |
| 15 | `/root/recommendations_lead_4/quality15` | 200% text enlargement |
| 16 | `/root/recommendations_lead_4/quality16` | Keyboard and focus |
| 17 | `/root/recommendations_lead_4/quality17` | Touch hit areas |
| 18 | `/root/recommendations_lead_4/quality18` | Natural quote and selector height |
| 19 | `/root/recommendations_lead_4/quality19` | Reduced motion |
| 20 | `/root/recommendations_lead_4/quality20` | Native/React parity |
| 21 | `/root/recommendations_lead_4/quality21` | No-JavaScript fallback |
| 22 | `/root/recommendations_lead_4/quality22` | Cleanup and React replay |
| 23 | `/root/recommendations_lead_4/quality23` | Reference shell composition |
| 24 | `/root/recommendations_lead_4/quality24` | Visual anchors and identity |
| 25 | `/root/recommendations_lead_4/quality25` | Functional toolbar adaptation |
| 26 | `/root/recommendations_lead_4/quality26` | Editorial fit and local grain |
