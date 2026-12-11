# Q05 — Actual wrapping and first-visitor readability

## Scope and evidence

Reviewed only `#leaks`. Read the current `revenue-notes.js`, `dist/revenue-notes.css` and root's `browser-checks.json`. The browser evidence was collected by the parent through the managed preview and CUA; this review did not run a second browser session. No implementation or Work Experience files were changed.

## Decision

**Pass for normal-size responsive typography and wording. No further copy edits are needed.**

- All ten recorded light-mode widths—320, 390, 560, 680, 768, 960, 1024, 1200, 1280 and 1440px—have no final one-word title or paragraph lines, no document overflow, no clipped text and no icon/text collision.
- The two note type roles are explicit: `1rem` title at weight 600 and `.875rem` description/badge at weight 400/600. At the normal 16px root, those are 16px and 14px. Section headings retain the existing shared heading role.
- `text-wrap: balance` is applied to live title and paragraph text. There are no brittle manual line breaks, hard text heights or per-note font-size exceptions.
- The responsive grid reflows from six columns to three, two and one. The 390px and 1440px dark-mode checks also record contained copy and the same type roles.
- The section heading and introductory line remain centered; the maximum reported section-axis offset is under 0.36 CSS px.

## Why the copy works for a first visitor

The introduction, **“Six problems I help software teams fix.”**, identifies both the audience and the advisor's role in seven words. The six titles use ordinary business language: quotes, prices, email orders, contracts, data and mergers. None requires the visitor to know CPQ, RevOps, an internal product name or a system acronym.

Each description names what happens and why it matters. The revised **“System changes lose data”** title makes the type of move explicit and avoids the former three-line desktop heading. Its description preserves contract history, customer value and tax data, so clarity is not gained by removing approved business meaning. All six explanations start visible.

## Enlarged-text qualification

The recorded 32px root-font test is a text-enlargement stress test, not a claim of testing every browser zoom configuration. At 1440px, the layout reflows to two columns and retains all checks. At 320px, the note text remains contained and avoids icon collision, but some long-word endings become single-word lines. Keep that behavior: shrinking enlarged text or forcing nonbreaking phrases would undermine readability.

The same 320px enlarged-text record reports **whole-document horizontal overflow**. Its source has not been established by this review. Root should finish the separate overflow attribution before release and should not label the whole document as passing 200% reflow until that is resolved. This does not justify changing Work Experience or other sections under the user's revenue-only scope.

## Recommendation

Keep the present copy and type schema. Complete the outstanding document-overflow attribution, then run the existing final scope and build gates. No optional typography redesign is warranted.
