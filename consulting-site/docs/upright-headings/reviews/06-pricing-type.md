# 06 — Pricing note typography and copy

**Verdict:** Preserve the current Pricing note typography and copy. No note-level typography change is needed for the shared section-heading revision.

- Exact title: **Pricing is hard to change**
- Exact body: **Every price or package change needs help from engineering.**
- Keep the title as `h3#revenue-pricing-title`: inherited Plus Jakarta Sans, `1rem` (16px at the default root size), weight 600, line-height 1.35, letter-spacing −.015em. Its `.revenue-title-text` retains `text-wrap: balance`.
- Keep the body at `.875rem` (14px), weight 400, line-height 1.55, normal letter-spacing, `text-wrap: balance`, and `overflow-wrap: break-word`.
- Apply the `#experience-title` treatment only to main section `h2` elements. Do not broaden it to `h3`, `.revenue-note-heading`, or the `--revenue-title` / `--revenue-weight-title` tokens. The 24px/22px, weight-500 section title role must not reach this note.

## Wrapping assessment

At the existing six-column threshold, the section is just over 1135px wide through its 1160px cap. Subtracting grid padding, gaps, and note padding leaves approximately **138–142px** for the Pricing text. Balanced multiline wrapping is appropriate here; the title's 2.7em minimum block size is a minimum, not a clamp. The note height can grow with its content, and only the paper pseudo-element is clipped. Removing the paper rotation does not alter these text widths.

The one-column phone layout starts at a 480px container width and uses 24px note padding plus 6px grid padding per side. With the existing 48px viewport inset, text has **212px at a 320px viewport** and **282px at 390px**. The title minimum block size resets to zero, while the summary keeps its 44px minimum touch height. Natural line breaks can therefore change without text clipping or a copy edit.

Keep automatic wrapping; do not add manual `<br>` elements, `nowrap`, fixed title heights, or smaller type to force identical lines across widths. Exact line endings remain dependent on loaded font metrics and should be checked in the root agent's final visual review.

**Scope:** Source review of `brief.md`, native `revenue-notes.js`, and `dist/revenue-notes.css`, with the inherited font/box-sizing rules checked in `dist/style.css`. No app edits or browser use.
