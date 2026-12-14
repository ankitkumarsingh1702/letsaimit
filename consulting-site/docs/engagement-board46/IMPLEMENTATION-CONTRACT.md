# Engagement board implementation contract

Locked after all 24 reference readers completed and their individual notes were read. Reader24 explicitly reviewed this architecture against the supplied image. The roster and final synthesis live under reviews/reference.

## Fixed scope and copy

Read BRIEF.md and the final reference synthesis before contributing. Root alone integrates production files and publishes. Work only in `engage46/implementation/` with the filename assigned to you. No overlapping edits and no browser use by contributors.

Production source remains `engagements.js` and a single appended, strictly `#engage`-scoped block in `dist/pages.css`. Preserve the old pages.css bytes as a prefix, including unrelated rules. New rules must override existing engagement rules with adequate specificity. Native build generates Services HTML. React consumes the identical native renderer and CSS.

Keep the original `engagement-option` and `engagement-cta` classes for behavior/compatibility. Preserve every existing word, punctuation, destination, and heading markup. The only additional visible string allowed is the already canonical `content.sections.engagements.headline`: **Four ways to engage.** Do not add schedule/status/progress copy, figures, weeks, phases, utility controls, vendor icons, avatars, or fake buttons.

## Markup contract

Module-level helpers are assembled into the existing native engagements.js. Existing `sectionTitle` import and escaping helper stay. All helpers return strings.

- `renderEngagementBrief()` returns `<div class="engagement-brief">` with the exact intro as `.engagement-intro` and existing CTA in `.engagement-contact`. Intro may use an inline strong around `Scope, length and fees` without changing text.
- `renderEngagementToolbar()` returns `<div class="engagement-toolbar">`, containing `.engagement-overview` with canonical Four ways to engage., and `.engagement-swatches[aria-hidden="true"]` with four spans bearing `data-engagement-tone="plum|coral|violet|honey"`. The tiles are decoration, not controls.
- `renderEngagementOption(item,index)` returns `<article class="engagement-option" data-engagement-tone="..." aria-labelledby="engagement-option-N-title">`, containing `<h3 id="engagement-option-N-title">` and `<div class="engagement-ribbon"><p>` with the single entire description. Use `esc`. N is index+1 in IDs only; no visible numbering. Do not split descriptions into fragments.
- `engagementsContents(items)` returns the unchanged `.section-heading` with exact `sectionTitle('engage')`, then `.engagement-board` containing the brief followed by `.engagement-workspace`, which contains toolbar followed by `.engagement-options` with four options. The section wrapper and ID remain unchanged.

## CSS contract

Root selector: `[data-page="services"] #main > #engage.engagement-section`.
Use container name `engage` and inline-size containment for readable content-driven reflow. Default is one column. The scoped root breaks out of the narrow reading rail like the existing Results section: centered, width `min(1152px, calc(100vw - 40px))`, no max-width restriction, margin-inline0, left50%, translateX(-50%). Preserve existing vertical section spacing and heading rules.

- Tokens on root: `--engage-title:1rem`, `--engage-copy:.875rem`, `--engage-label-width:12rem`, `--engage-gap:1.25rem`. No new 24px internal headline. Main heading remains 24/22 from existing CSS.
- `.engagement-board`: one quiet warm shell, thin border, restrained outer shadow; one column by default. All child minimum widths0; no fixed text heights or overflow clipping.
- `.engagement-brief`: exact intro near top, real CTA near bottom when side-by-side; normal-flow flex spacing. On narrower layouts intro and CTA group above lanes. P14px, leading1.55; optional intro strong same size600.
- `.engagement-workspace`: min-width0.
- `.engagement-toolbar`: slim strip, overview14px/600 and four decorative tone tiles; wrapping allowed. Keep tiles visually separate from actual controls, no hover/focus/pointer effects.
- `.engagement-options`: four intrinsic rows. No timescale. Faint decorative dotted guides below reading surfaces; dotted horizontal row divisions.
- `.engagement-option`: label above ribbon by default; margin0; border-bottom dotted; content-driven height. Last row no separator. At container44rem+, label and ribbon use minmax(0,var(--engage-label-width)) and minmax(0,1fr), controlled gap.
- h3:16px/600/1.45, slight tracking-.015em, balanced natural wrapping, primary ink. Text below always14px/400/1.55, left aligned, pretty wrap. No nowrap, ellipsis, line clamp or fixed line counts.
- `.engagement-ribbon`: broad quiet colored band with narrow saturated leading edge and pale tail; copy in normal flow with ample inset. Accent is decorative, paragraph sits on opaque-ish readable surface. One complete paragraph per lane.
- At container62rem+: board brief12rem and workspace1fr; briefborder-right; toolbar spans workspace top. At container66rem+: modest lane offsets using margin-inline on ribbons, preserving a wide paragraph measure. Keep all phones free of offsets.
- At <=44rem: single-column lanes, compact padding and title/body gap; no desktop miniaturization or sideways scroll. No hiding the intro or CTA.
- Four tones: plum(accent/soft), coral(poster-coral/paper mix), violet(poster-violet/orchid-soft), honey(honey/honey-soft). Native light/dark tokens remain authoritative. Primary/muted text, never white over pale accents. No generic green/blue/white theme copied from reference.
- Fine diagonal hatching is confined to decorative trailing strip or empty cells, never dense below text. No new imagery is needed.
- Preserve focus ring3px editorial accent, CTAmin-height44px, usable wrapping, forced colors and print. No new animation is necessary.

## Contributor artifact assignments

1. `01-shell.js`: module helper `engagementsContents` plus `engagementsSection`, using the helper contract.
2. `02-brief.js`: `renderEngagementBrief` with complete exact intro and existing CTA.
3. `03-toolbar.js`: `renderEngagementToolbar` with canonical label and decorative swatches.
4. `04-option.js`: `renderEngagementOption`, escaping content, semantic h3 and one complete paragraph.
5. `05-shell.css`: scoped root tokens, expansion, board shell, min-width guards.
6. `06-brief.css`: brief normal-flow layout and intro styling; reserve CTA styling for15.
7. `07-toolbar.css`: slim strip, overview and swatch geometry, wrapping.
8. `08-lanes.css`: options/row base geometry, separators; no type/palette rules.
9. `09-labels.css`:16px h3 role, normal wrapping and consistent alignment.
10. `10-ribbons.css`: ribbon base geometry and leading edge; tones from12; no responsive offsets.
11. `11-copy.css`:14px paragraph roles, measures and wrap protection.
12. `12-tones.css`: tone variables on option and swatch; colors from native tokens only.
13. `13-dark.css`: restrained dark surface/depth adjustments, inherit native theme behavior.
14. `14-grid-texture.css`: noninteractive dotted guides and subtle trailing hatching; no extra markup or SVG art.
15. `15-cta.css`: real CTA integration,44px target, consistent14px text, hover/focus.
16. `16-desktop.css`: container62rem board/rail and66rem modest ribbon staggering.
17. `17-tablet.css`: container44rem label/body columns and medium-width brief layout.
18. `18-phone.css`: narrow layout refinements, no sidebar or desktop offsets on phones; enlarged-text safe.
19. `19-accessible.css`: forced-colors/print; no animation, readable focus, no information hidden.
20. `20-verify-scope.mjs`: meaningful verifier versus version45 for exact copy/heading/links and all outside-engage content, assets. Run from React root; root can integrate it as scripts/verify-scoped-revision.mjs. Preserve previous verifier in docs/history/version45.
21. `21-sync-react.py`: controlled synchronization of native renderer, CSS, built native reference, assets manifest; take explicit native/react directories; do not change publication metadata or claims. Root executes after production build.
22. `22-viewport-harness.html`: temporary same-origin UI harness based on prior proof44 version; controls viewport/theme/rootfont, measure and run suite. Import23 module. No production runtime changes.
23. `23-layout-measure.js`: exported DOM measurement function used by22; detect content visibility, overflow, label/ribbon overlaps, phone stack, type sizes, word-line wrapping and intro/CTA containment. Read normal rendered DOM only. No browser automation.
24. `24-contrast-check.mjs`: consume saved harness JSON and compute contrast from measured foreground/background pairs; validate required text>=4.5 and emit auditable JSON. Code contribution used in actual QA, not a hypothetical score.

Each contributor must personally inspect the supplied image and relevant exact source, produce the owned artifact, and report precise usage. The coordinator records24distinct names, paths and completion evidence. Root will adapt fragments for observed integration issues and explicitly record the incorporated work.

## Verification contract

Exact intro,4titles,4descriptions and CTA. Title outerHTML unchanged. Everything outside#engage unchanged against v45 on both routes;55unaffected shared assets identical; old pages.css remains unchanged prefix; new CSS strictly scoped. Native/React same markup, CSS, assets. Existing behavior tests retained. Responsive light/dark checks at320/390/560/800/1020/1200/1440, plus doubled-root checks320/390/1440; actual measurements recorded rather than claiming physical devices. Inspect actual render screenshots where capture succeeds. Publish through existing public Site workflow, then return verified URL and matching complete React export.

## Observed viewport measurement adjustment

The final near-tablet sample is1020CSSpx. The cloud browser device scale0.8 quantizes the originally planned1024px iframe to an observed1023px or1025px viewport.1020is exactly representable; the checker retains strict equality, and every actual width remains recorded. The18 completed final-style cases are retained with their original timestamps; two fresh1020light/dark measurements replace only the failed calibration attempts. Raw runs and composition lineage are preserved. This changes no production styling or content.
