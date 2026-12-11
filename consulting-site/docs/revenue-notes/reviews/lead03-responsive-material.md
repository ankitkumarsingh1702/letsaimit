# Lead 03 — Responsive layout and material synthesis

## Scope and decision

Reviewed the revenue section only (`#leaks`). Consolidated A01–A04, M01–M02 and Q01–Q07, then checked the current revenue stylesheet and the parent's live browser measurements. No implementation files, browser state or Work Experience content were changed by this review.

**The current revenue implementation passes the reviewed responsive, typography and material requirements. No additional redesign is justified.** The final enlarged-text attribution is now recorded: no revenue descendant overflows and no badge collides with a title. Complete the packaging and visual release checks below.

## Responsive center and spacing

- The six-note composition retains the reference's alternating paper rhythm on wide desktop. It reflows to three, two and one columns without changing reading order. The last row is complete at each column count.
- Across ten recorded light-mode widths from 320 through 1440px, every note remains contained, the document has no horizontal overflow, and icons do not collide with copy. The section-axis deviation is at most 0.356 CSS px; heading and intro center offsets are zero.
- At 390px and 1440px, dark mode preserves the same geometry and type roles. The notes begin open in all recorded conditions, so a first-time visitor does not need to discover a control to read the six problems.
- On narrow phones, the stagger clears, the paper rotation halves, and the notes form a vertical sequence with deliberate gaps. The text itself is never rotated.
- The 560px outer-gutter breakpoint creates a small width discontinuity. It causes no recorded clipping or orphan column and does not justify expanding this revision into a broader grid rewrite.

## Typography and resolved findings

| Earlier finding | Current resolution |
| --- | --- |
| Old revenue content inherited 18px / 16px sizes | Explicit local title/body roles are 16px / 14px at the normal root size. |
| Titles and badges hard-coded weight 650 | Both use `--revenue-weight-title: 600`; body remains 400. |
| Fifth title wrapped to three desktop lines | “System changes lose data” conveys the issue clearly in two recorded desktop lines. The description retains customer value and tax data. |
| One-word paragraph endings | Balanced live text has no final one-word title or body line at any of the ten normal-size widths. |
| Enlarged numbers could crowd a fixed badge | Badge dimensions, border and offset now scale in rem units. Source geometry leaves 14–16px clearance above enlarged titles. |
| Quote focus ring had low contrast | The local white focus color raises contrast to 4.519:1 in light mode and 12.332:1 in dark mode. |

The section heading continues to use the shared heading role and the inherited Plus Jakarta Sans family. Do not raise every title to a three-line minimum: the shorter fifth title has already solved the observed baseline problem without adding empty space to all notes.

## Material and visual hierarchy

The existing warm page paper (`#FAF6F0`, dark `#241F23`) remains continuous beneath the notes. There is no enclosing white or black panel. Rose, coral, honey, lavender, cream and apricot faces use the supplied palette; dark mode maps them to corresponding deep tints.

Paper rims, grain and shallow shadows stay on local pseudo-elements behind live text. Grain has a conservative maximum black alpha of 2.45%, and no text filter or text shadow is applied. All body/title/number combinations retain at least 4.5:1 contrast, including this grain bound. The fine arrows and corner symbols remain decorative and do not create extra tab stops.

This is an implementation and measurement synthesis, not a new pixel screenshot inspection. The parent's final visual comparison should confirm the rim, notch and connector appearance at actual display size.

## Remaining release conditions

1. **Enlarged-text attribution resolved.** The final 320px / 32px root-font record has an empty `revenueOverflow` array and all six badge/title collision flags are false. The whole-document overflow is outside `#leaks` and is already recorded in the prior release. Preserve the authorized scope and do not modify Work Experience to address that separate condition. Root-font enlargement is a stress test, not evidence of testing every browser zoom configuration.
2. At this narrow enlarged-text condition, allow long-word final lines. Do not shrink the requested enlarged text or force nonbreaking phrases to satisfy the normal-size aesthetic rule.
3. Remove the temporary `dist/review-internal.html` from the publishing artifact and source ZIP.
4. The parent reports final native and React builds, 42 asset-preservation checks and eight behavior/hydration tests passing. Q07 proves the 82,777-byte Work Experience section and all 11 entries are unchanged, with shared styles, scripts and experience artwork byte-identical. Preserve these same files in the release artifact.

Parent browser evidence already confirms Enter collapses a note, Space reopens it, the expanded state updates, and focus remains on the same summary. No additional interaction change is needed.

## Evidence

- `reviews/a01-desktop-center.md` through `reviews/a04-note-alignment.md`
- `reviews/m01-texture-light.md`, `reviews/m02-texture-dark.md`
- `reviews/q01-type-enforcement.md` through `reviews/q07-scope-preservation.md`
- `browser-checks.json`, `scope-proof.json`
- Native `dist/revenue-notes.css`, inherited `dist/style.css` and `dist/editorial.css`
