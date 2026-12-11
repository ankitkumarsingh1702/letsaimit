# 01 — QUOTES composition review

**Finding:** The quote note can be made upright without changing its layout. Its text, badge, icon, slot, and disclosure are already upright; only its two paper pseudo-elements rotate.

## Exact tilt removal

- In `dist/revenue-notes.css`, the shared `.revenue-note::before, .revenue-note::after` rule applies `transform: rotate(var(--note-turn))`. QUOTES inherits `--note-turn: -1.5deg` from `.revenue-note-slot`.
- Replace that shared paper transform with `transform: none`. Remove the `@container revenue-story (max-width: 30rem)` override `transform: rotate(calc(var(--note-turn) * .5))`, which otherwise restores a −0.75° quote tilt on narrow screens. `transform-origin` and the unused `--note-turn` declarations can be removed as cleanup.
- Preserve both `transform: translateX(-50%)` declarations on `#leaks` and `#leaks::before`; these center the section and its rule. Do not apply a blanket transform reset to the section or descendants.

## Composition to retain

- `revenue-notes.js` places QUOTES first in `revenueIssues`, with badge `01`, `data-tone="quotes"`, and the existing title/body. Keep that source order and native open `<details>` structure.
- QUOTES has no stagger padding at any breakpoint. Preserve the six-column grid, 20px desktop column gap, 8px grid top padding, 17rem note minimum height, and note padding. Preserve the existing three-, two-, and one-column breakpoints and every other slot's stagger rules. Removing paint transforms does not change these layout boxes; the paper's painted corners naturally straighten around the same center.
- Keep the 5px inset colored face, warm outer rim, soft shadow, bottom-right SVG notch, numbered circular badge, clock/document icon, and first curved connector. The reference screenshot shows these already provide the handmade character after the angle is removed. No new decorative marks are needed.
- Retain the badge's `top: -1.0625rem; left: .4375rem`, icon's `right: -1px; bottom: 1px`, 44px icon well, and 22px SVG. These are independently anchored to the upright note and must not receive compensating offsets.

## Palette and heading scope

The current light quote face `#C14B5B` is the guide's exact Poster Deep Coral. Apply any approved palette adjustment through existing fill/ink/rim variables, retaining the texture and geometry. The current dark quote fill `#452935` is not a section 2.1–2.3 token and should be covered by the palette pass.

Apply the shared `#experience-title` treatment only to the section h2, `#leaks-title`, and give its intro the shared section-intro role. Keep this note's h3 at 16px and body at 14px; do not put selection frames around card titles or alter Work Experience selectors.

**Blockers:** None. The native module is `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/revenue-notes.js` at the checkout root, not in a `native/` directory. This review made no implementation changes and used no Browser.
