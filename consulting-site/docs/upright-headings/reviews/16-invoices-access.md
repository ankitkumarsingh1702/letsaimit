# 16 — Invoices: accessibility, responsive behavior, and scope

**PASS — no blocking regression found for note 04, “Invoices do not match contracts.”**

This was a read-only source review against `baseline-v22`. Reviewed `revenue-notes.js`, `dist/revenue-notes.css`, `dist/app.js`, the emitted Invoices item in `dist/index.html`, relevant inherited CSS, and the revision brief. No browser was used and no application file was edited.

## Static evidence

- **Native disclosure and unchanged content:** The emitted Invoices `<li>` is byte-for-byte identical to the baseline. The renderer still emits `<details class="revenue-note" open>` with `<summary>` first, the same live-text heading, and the same description. `aria-controls="revenue-invoices-description"` still resolves to that paragraph. The fourth position, `04` badge, invoice artwork, copy, and initial open state are preserved. No custom control role, extra tab stop, or exclusive disclosure group is introduced.
- **Keyboard behavior is preserved in source:** `dist/app.js` is byte-identical to the baseline. Its native `toggle` listener mirrors `detail.open` into `aria-expanded`; it does not replace the summary's Enter/Space behavior. Native `<details open>` supplies the initial disclosure state, including before the optional ARIA mirror is updated. The note remains operable without JavaScript.
- **Visible focus surrounds the paper:** The summary's old local outline is replaced by `.revenue-note:focus-within { outline: 3px solid var(--revenue-focus); outline-offset: 5px; border-radius: 11px; z-index: 2; }`. Focus remains on the summary. The ring extends outside the paper without taking layout space; the paper's clip path applies only to its decorative `::after` layer. No inspected note or ancestor rule clips the ring. The focus token uses the shared editorial accent, and forced-colors mode explicitly switches the ring to `Highlight`. This establishes the intended focus treatment in source; this reviewer did not independently inspect its rendered appearance.
- **Target sizes are correctly distinguished:** The interactive summary retains a 44px minimum height, including the single-column rule. The `04` badge is decorative, hidden from accessibility APIs, and measures `2.375rem` — 38px at the default 16px root size under the global `border-box` rule. It is not a separate 44px control. The 44px invoice wrapper, its SVG, and the connector are also decorative; the SVGs remain nonfocusable.
- **Responsive geometry and overflow protections remain:** Grid columns, breakpoints, gaps, note padding, minimum heights, and stagger rules are unchanged. `minmax(0, 1fr)`, slot `min-width: 0`, description `overflow-wrap: break-word`, and content-sized phone cards remain. No new fixed text width or clipping rule was added. Upright paper is implemented by removing rotation from the decorative layers, with the section-centering translation retained.

| Layout | Invoices position | Preserved top stagger |
| --- | --- | --- |
| Six columns | Row 1, column 4 | `5rem` |
| Three columns | Row 2, column 1 | `0` |
| Two columns | Row 2, column 2 | `1.5rem` |
| One column | Row 4 | `0` |

At the default root size, the phone rules yield a 272px container and 260px paper at a 320px viewport. The paper begins 30px from the viewport edge, leaving 22px after the 5px outline offset and 3px stroke. This is source arithmetic, not a new viewport measurement.

## Supplied live verification

The root reviewer reports exact preserved positions across seven widths from 320px to 1440px; dark-mode checks at 390px and 1440px; doubled-text checks at 320px and 1440px; no note overlaps; and Enter collapse / Space reopen. These are root-observed results, not firsthand browser tests by this reviewer. The source findings are consistent with them.

## Scope conclusion

Revenue presentation remains scoped to `#leaks`. The section-heading helper change does not alter the Invoices card or its disclosure. Preserve the native summary, initial open state, decorative semantics, 38px badge, 44px summary minimum, whole-paper focus ring, and existing responsive stagger. **No corrective application edit is requested.**
