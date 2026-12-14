# Hero and title refresh — 13 December 2026

## Request and baseline

The user clarified the scope as the entire hero component and every main section title. Work continued from public Site version 31, commit `708d39b57c2f59d51d05edbdc10cf9221d648254`, after checking the actual managed main branch. No newer remote source was present at opening.

## Implemented design

The hero uses the supplied poster’s two flat rounded bands, a small angled advisor label and a faint graph grid, translated into the existing lavender, honey, plum and warm paper palette. The original portrait and approved wording remain. All eight main titles use one compact 24/22px scale, centered text and a quiet lower-third color accent. Selection frames and handles are removed. Heading proximity is consistently 24px below the group and 12px between title and an existing introduction.

Read `../design-guidelines/headings.md` for exact typography, colors, spacing, responsive rules and precedence. The supplied reference is recorded in `references/atin-poster-reference.png`; it is a design reference, not a website image or attributed new artwork.

## Preservation

Home and Services routes, navigation, legacy fragment forwarding, theme, contact destinations, original images and out-of-scope animation remain. All approved hero/title words remain unchanged. All body markup outside the hero and main title contents matches version 31. The Services page retains its 760px reading rail and all nine service names/27 bullets immediately readable. Personio figures retain their source qualifiers.

## Evidence

- `browser-layout.json`: nine passing rendered layout cases, four final proximity checks, found/fixed issues and explicit capture limits.
- `scoped-revision-check.json`: native-reference and React output both preserve the approved scope and content.
- `validation.json`: build, parity, behavior and scope results.
- `reviews/`: actual independent review rosters, source findings and resolutions. All 48 reviewers and 4 orchestrators completed. `review-roster.json` records the exact 52-agent roster: 24 reference, 8 type/alignment, 10 clarity/spacing/disclosure and 6 texture/creativity reviewers.

The local browser capture repeatedly timed out. The responsive evidence is actual DOM geometry and computed/text-line measurement, not accepted screenshots, pixel comparison, Safari or physical-device testing. Temporary browser-review HTML is removed from production before publication.
