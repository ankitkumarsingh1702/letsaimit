# Revenue notes — implementation specification

## Scope and source

Only `#leaks` (“Where revenue gets stuck”) changes in Site version 22. Work Experience and all other page sections remain unchanged from version 21. The reference is the user-supplied Pinterest poster with six staggered colored paper notes. It is adapted to the existing editorial palette and font, with centered section titles as requested.

Native source: `reference/revenue-notes.js`. React integration: `src/components/RevenueLeaks.jsx`, sharing `src/gallery/revenue-notes.js`. Styles: `public/revenue-notes.css`. All new selectors include `#leaks`.

## Typography

| Role | Size | Weight | Line height |
| --- | --- | --- | --- |
| Shared section heading | 24px desktop / 22px phone | 500 | Existing heading token |
| Note title | 1rem / 16px | 600 | 1.35 |
| Explanation and intro | .875rem / 14px | 400 | 1.55 |
| Number badge | .875rem / 14px | 600 | 1 |

The locally bundled Plus Jakarta Sans is used throughout. Each note has exactly two sizes. Title and body wrapping is balanced. Copy remains real HTML, never rasterized. No text shadow or blur is applied to it. The semantic title weight is `--revenue-weight-title`.

## Color and surface

The page surface remains warm paper `#FAF6F0` in light mode and `#241F23` in dark mode. No enclosing panel is added. Notes have a warm rim, a colored inset, faint static grain and small local shadows.

| Note | Light face | Light text | Dark face | Dark text |
| --- | --- | --- | --- | --- |
| Quotes | `#C14B5B` | `#FFF8F5` | `#452935` | `#FFF8F5` |
| Pricing | `#E97960` | `#231E20` | `#452B29` | `#FFF8F5` |
| Partners | `#F7C66A` | `#231E20` | `#40351F` | `#FFF8F5` |
| Invoices | `#BA789D` | `#231E20` | `#35294A` | `#FFF8F5` |
| Migration | `#FCE7C3` | `#231E20` | `#423122` | `#FFF8F5` |
| Mergers | `#F7A584` | `#231E20` | `#503548` | `#FFF8F5` |

Light rim: `#FFF9F3`. Dark rim: `#44343F`. Light connector ink: `#66254F`; dark: `#D6A9BC`. The grain only darkens its colored backing, with a theoretical maximum alpha of 0.0245. All text/face combinations remain above 4.5:1, including that bound. The rose note uses white focus ink; other notes use plum in light mode and rose in dark mode.

## Composition and responsive rules

The section expands locally to a centered rail of at most 1160px. The rest of the page keeps its existing widths. The grid responds to the revenue container:

| Container width | Columns | Stagger |
| --- | --- | --- |
| Above 70.9375rem | 6 | Even notes offset 5rem |
| 40.625rem–70.9375rem | 3 | Middle note of each row offset 2.5rem |
| 30rem–40.625rem | 2 | Even notes offset 1.5rem |
| 30rem or less | 1 | No vertical stagger; rotation reduced |

Only the paper pseudo-elements rotate. Text stays upright. Desktop connector arrows sit in open spaces; they are hidden below the six-column layout. Notes use 5px colored insets, modest rounding and a corner notch for the small icon. Number circles overlap the top rim. Their geometry scales with root text size.

## Content and behavior

Intro: “Six problems I help software teams fix.” The six topics are slow quotes, difficult price changes, email-based partner orders, mismatched invoices, data loss during system changes and separate systems after a merger. Existing explanations remain intact. The fifth title is shortened to “System changes lose data.”

All six native `details` elements are open on first load. Their summary headings support Enter and Space, with a visible 3px focus outline and at least a 44px target height. Number badges, connectors and icons are decorative and hidden from assistive technology. The list retains semantic order. Reduced-motion and forced-color rules are scoped to this section.

## Validation

See `docs/revenue-notes/browser-checks.json`, `scope-proof.json`, `public-release-check.json` and `review-resolutions.md`. Normal-size widths from 320px to 1440px pass containment, wrapping, center alignment and two-size typography checks. Complete native/React equivalence is recorded in `docs/preservation-report.json`.
