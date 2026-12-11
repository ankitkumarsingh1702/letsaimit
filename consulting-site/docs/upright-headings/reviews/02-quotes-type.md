# 02 / 24 — Quotes note: typography and copy

## Conclusion

Preserve the Quotes note's copy and existing 16px title / 14px description roles. The current hierarchy is clear and consistent with the other five notes. Removing the paper rotation and choosing the approved editorial colors are sufficient; there is no typography or copy reason to enlarge, rewrite, reposition, or redesign this note.

## Copy and first-visit reading

The native data supplies exactly:

- Title: **Quotes take too long**
- Description: **Sales teams wait for approvals, and buyers wait for quotes.**

The title names the problem in four familiar words. The description immediately names the two affected groups and the source of their delay. Both should remain verbatim. The native markup renders the note as an open `details` element, so the explanatory text is available on first visit without requiring an interaction. Its title remains an `h3` below the section's `h2`; the decorative index and icon are hidden from assistive technology.

## Type roles to preserve

| Role | Existing treatment | Review decision |
| --- | --- | --- |
| Main section heading | `--heading`: 24px, 22px at the existing small-screen breakpoint; weight 500; line height 1.35; inherited Plus Jakarta Sans | Use the authoritative `#experience-title` schema. Keep the main-title selection treatment at this role. |
| Quotes note title | `--revenue-title: 1rem` (16px); weight 600; line height 1.35; tracking −0.015em | Preserve. The existing difference in weight and size separates title from body without competing with the section heading. |
| Quotes description | `--revenue-copy: .875rem` (14px); weight 400; line height 1.55; normal tracking | Preserve. Its approximately 21.7px line spacing supports the short text within the existing narrow note. |
| Note number | 14px; weight 600; line height 1 | Preserve as a decorative orientation cue. |
| Revenue introduction | Currently uses the note-copy variable in the revenue override | Align with the existing section-introduction role as requested, independently of note body styling. Do not change `--revenue-copy` to achieve this. |

The guide's generic 40px section scale and 24–28px card-heading scale are not appropriate substitutions here: the explicit project brief makes the existing `#experience-title` schema and the 16px/14px note roles authoritative. Keep the inherited family; no new font loading or weight system is required.

## Legibility detail for the palette revision

The baseline Quotes face is `#C14B5B` with `#FFF8F5` text. Calculated sRGB contrast is approximately **4.52:1**, leaving little margin for a 14px reading role. The proposed token-only color update should preserve a stronger text/background pair rather than compensating by making the text larger. For example, the guide's exact plum `#66254F` with exact light ink `#FFF8F5` calculates to approximately **10.29:1**; the palette reviewer can select the final appropriate pair.

Keep the current balanced wrapping, natural word wrapping, title/body spacing, open disclosure state, and established grid/stagger. The note's live text is already unrotated; the tilt is applied to paper pseudo-elements. Removing those paper transforms improves the composition without changing type metrics or note positions.

## Evidence and scope

Reviewed `brief.md`, native `revenue-notes.js`, `dist/revenue-notes.css`, the base type tokens in `dist/style.css`, and the supplied Hushh guide's color/selection/type sections. This is a source review, with no browser inspection and no implementation edits. Contrast figures were calculated from the literal source colors; final rendered wrapping and contrast should be confirmed in the parent task's visual verification.
