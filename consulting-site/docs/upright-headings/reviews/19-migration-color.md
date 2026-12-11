# Review 19 — Note 5: System changes lose data

**PASS — no color or texture blockers found.** Read-only source review; application files were not edited and no browser was used.

## Palette and token linkage

- `[data-tone="migration"]` sets `--note-fill: var(--editorial-honey-soft)` and `--note-ink: var(--editorial-ink)` in `dist/revenue-notes.css`.
- `dist/editorial.css` resolves those tokens to **#FCE7C3 / #231E20** in light mode and **#49382B / #FFF8F5** in dark mode, exactly matching the supplied guide’s §2.1 and CSS foundation. There is no later migration-specific override.
- The face uses `background-color: var(--note-fill)`. Heading and description inherit `color: var(--note-ink)` through the note; the 05 badge explicitly uses both tokens. The decorative icon separately uses the editorial accent.

## Texture-adjusted contrast

| Theme | Text / face | Flat contrast | Conservative minimum with face grain |
| --- | --- | ---: | ---: |
| Light | #231E20 / #FCE7C3 | 13.58:1 | 12.88:1 |
| Dark | #FFF8F5 / #49382B | 10.62:1 | 10.62:1 |

Ratios were calculated with the WCAG sRGB relative-luminance formula. The unchanged SVG texture emits black with alpha bounded by `0.035 × 0.7 = 0.0245`; this slightly darkens the light face and improves dark-mode contrast. The text is above the texture. The global paper grain is behind the opaque note face, so it does not compound the face grain. Both themes comfortably exceed the guide’s 7:1 core editorial target.

## Material preservation against baseline-v22

The inset face (5px), 11px outer/7px inner radii, notched clipping, exact grain data URI, thin mixed-color rim, and shallow light/dark shadows are preserved. The face rotation is now `none`, as intended for upright notes. The rim now follows `--editorial-card`; this changes its color while retaining its geometry and relief. Light migration honey is unchanged; dark migration honey changes from the baseline’s custom #423122 to the required #49382B. `editorial.css` is byte-identical to baseline.

**Sources:** current and baseline `dist/revenue-notes.css`, current and baseline `dist/editorial.css`, supplied `husshdesignguideline(1).txt`; supplemental read-only checks of `dist/style.css`, stylesheet order, and note markup.
