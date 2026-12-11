# 24 — Merger note: accessibility and responsive preservation

**PASS — no blocker for note 06, “A merger leaves systems separate.”**

Read-only comparison of current `revenue-notes.js`, `dist/revenue-notes.css`, and `dist/app.js` with `baseline-v22`, plus the emitted merger item in `dist/index.html` and inherited layout styles. No browser use or application edits.

## Findings

- **Native markup, initial state, and approved text are unchanged.** The emitted merger `<li>` is byte-for-byte identical to the baseline. Its `<details open>` retains `<summary>` as its first child, the live-text `h3`, and the description paragraph: “Teams still use different systems, prices and customer records after a merger.” The summary's `aria-controls` resolves to the unique `revenue-mergers-description` ID. All six revenue disclosures retain `open`.
- **There are no extra focus stops.** The unchanged `06` badge and icon wrapper remain `aria-hidden="true"`; the unchanged systems SVG is also `focusable="false"`. Neither introduces a link, button, or `tabindex`. The summary remains the native disclosure control. `dist/app.js` is byte-identical to the baseline; its `toggle` listener mirrors `detail.open` to `aria-expanded` without replacing native activation.
- **Focus outlines the whole paper.** The summary-local outline is replaced by `.revenue-note:focus-within`: a 3px accent outline, 5px offset, 11px radius, and raised stacking order. The notch clip applies only to decorative `::after` artwork; the reviewed note and ancestor layout rules do not clip this outline. Forced-colors mode supplies `Highlight` for the ring.
- **Original target and decoration dimensions remain intact.** The summary retains its 44px minimum height, including the narrow layout. The badge remains `2.375rem` square (38px with the default 16px root and inherited border-box sizing); the decorative icon keeps its 44px wrapper and 22px SVG. These decorations add no independent target.
- **Responsive bounds are preserved.** Section width limits, container thresholds, gaps, padding, six/three/two/one-column layouts, `minmax(0, 1fr)` tracks, `min-width: 0` slots, and description wrapping match the baseline. Note 06 retains top stagger values of `5rem`, `0`, `1.5rem`, and `0` across those layouts. Card minimum heights remain 17rem, 14rem, then content-sized at the narrowest threshold. Upright decorative layers add no text-height or overflow constraint.

## Root-supplied live evidence

Root reports identical note geometry and no collisions or overflow at 320, 390, 560, 768, 1024, 1280, and 1440px; dark mode at 390 and 1440px; and doubled text at 320 and 1440px. Root also observed Enter/Space activation on the shared note renderer. These are root's live checks, not independent browser checks by this reviewer; no separate live keyboard test of note 06 is claimed.

**No corrective application edit is requested.**
