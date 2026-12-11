# 20 — Migration: accessibility and mobile scope

**PASS — no blocking regression found for note 05, “System changes lose data.”**

Read-only comparison of `revenue-notes.js`, `dist/revenue-notes.css`, and `dist/app.js` against `baseline-v22`, with the emitted Migration item in `dist/index.html` and relevant inherited styles checked. No application edits or browser use.

## Findings

- **Native disclosure and description semantics are preserved.** The emitted Migration item is byte-for-byte identical to the baseline. Its first `<details>` child remains a native `<summary>` containing the live-text heading. The description remains a paragraph inside that disclosure; `aria-controls="revenue-migration-description"` resolves to its unique ID. The title and contract-history/customer-value/tax-data copy are unchanged. All six emitted revenue disclosures retain `open`; there is no exclusive group or added tab stop.
- **Keyboard behavior remains native.** `dist/app.js` is byte-identical to the baseline. Its `toggle` listener mirrors `detail.open` into `aria-expanded` without intercepting summary Enter/Space behavior. The native `open` state exists before that optional ARIA mirror and without JavaScript.
- **Focus now outlines the whole paper.** Focus stays on the summary, while `.revenue-note:focus-within` draws a 3px accent outline with a 5px offset, 11px radius, and raised stacking order. Suppressing the summary-local outline therefore has an explicit parent replacement. The paper clip path affects only decorative `::after` artwork, and the reviewed note/section styles introduce no clipping ancestor. Forced-colors mode uses `Highlight` for this ring.
- **Decorative badge size is separate from the interactive target.** The `05` badge remains `2.375rem` square—38px at the default 16px root size with global `border-box` sizing—and is `aria-hidden`. The actual summary retains `min-height: 44px`, including on phones. The unchanged data-transfer SVG and its 44px wrapper remain decorative; the SVG is also `focusable="false"`. No separate badge or icon control was introduced.
- **Responsive grid and overflow safeguards are retained.** The six/three/two/one-column rules, container thresholds, gaps, note padding, and stagger rules match the baseline. Grid tracks retain `minmax(0, 1fr)`; slots retain `min-width: 0`; descriptions retain `overflow-wrap: break-word`; mobile notes can grow with content. No fixed text height or new clipping rule was added. The upright-paper change removes decorative rotation while retaining section centering.

| Layout | Migration position | Preserved top stagger |
| --- | --- | --- |
| Six columns | Row 1, column 5 | `0` |
| Three columns | Row 2, column 2 | `2.5rem` |
| Two columns | Row 3, column 1 | `0` |
| One column | Row 5 | `0` |

## Root-supplied live evidence

The root reviewer reports identical positions and sizes at viewport widths 320, 390, 560, 768, 1024, 1280, and 1440px; dark-mode checks at 390 and 1440px; and doubled-text checks at 320 and 1440px. Root also observed the focus treatment and verified that Enter closes and Space reopens the **first** revenue note. These are root observations, not independent browser checks by this reviewer; the shared native renderer supports the same interaction for Migration, but this review does not claim a separate live keyboard test of note 05.

## Scope conclusion

Revenue styles remain scoped to `#leaks`; the section-title helper change leaves this card's markup and behavior intact. Preserve the native disclosure, initial open state, unchanged data-transfer icon, decorative 38px badge, 44px summary minimum, whole-paper focus ring, and existing responsive safeguards. **No corrective application edit is requested.**
