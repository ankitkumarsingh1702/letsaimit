# Results and Personio — separate, fully visible sections

## Scope

The dedicated `/services/` page reads **Services → Results → Personio → How I work**. The `#proof` section retains the shared title **Results** and four open editorial company rows: Salesforce, DocuSign, Pebl and Intuit. The separate `#personio` section follows it with the shared title **Recent work with Personio**. Each section has its own h2. Preserve the approved content and visual language while keeping this page split.

Six primary metrics belong to Results and two belong to Personio. All eight metrics, all six result narratives, the Personio introduction and all five Personio work bullets are visible on initial render. There are no main-content details/summary elements, disclosure controls, hidden narratives or custom accordion state.

Preserve `#result-salesforce`, `#result-salesforce-automation`, `#result-docusign`, `#result-pebl`, `#result-pebl-self-serve` and `#result-intuit` on visible metric blocks. Keep `#personio` on the standalone section and `#personio-title` on its h2. The page navigation and existing links resolve these anchors on `/services/`; legacy Home hashes redirect through the shared route helper.

## Font contract

| Role | Size | Weight |
| --- | --- | --- |
| Section h2 | 24px desktop / 22px phone | 500 |
| Company h3 and primary metric | 16px | 600 |
| Labels, descriptions, engagement context and detailed copy | 14px | 400; meaningful emphasis 600 |

Use the bundled Plus Jakarta Sans. Sizes are expressed in rem so browser text enlargement is respected. The shared section-title stylesheet remains the authority for both h2 titles; no local h2 override. Figures use tabular numerals and may wrap. Do not enlarge supporting text to fill space.

## Materials and layout

Use continuous `#FAF6F0` paper / `#241F23` dark paper, existing grain, `#231E20` / `#FFF8F5` ink, `#574F53` / `#D6C9D1` supporting ink and `#66254F` / `#F2B6C5` plum emphasis. Fine metric underlines use approved honey, coral and violet tokens. Do not add a white enclosing card, invented chart, noisy texture, emoji or oversized statistics.

On the Services page, Results and Personio share the centered 760px reading rail specified by `dist/pages.css`, with centered h2 titles and left-aligned company content. Desktop rails have a maximum width of `calc(100% - 80px)`; below 560px they use 24px side gutters. Each section has 48px top margin and 32px separator-to-heading padding on desktop, changing to 36px and 28px below 560px. Keep the 24px heading-to-content gap.

Company rows use 24px gaps and fine separators. Paired metrics use two equal columns with a 28px column gap and 16px row gap when the container has room; they stack below the Results container's 30em threshold. Narrative copy begins 16px below the metrics. Normal wrapping and the container-based layout must accommodate narrow widths and enlarged text without clipping or shrinking copy.

## Meaning and evidence

Six existing result narratives remain verbatim. Personio keeps its 2026 engagement context, both original metric qualifiers and all five work bullets. **EUR 646K is annual recurring revenue at stake, not revenue earned.** **12,200 is the scope of a 2027 renewals program, not completed renewals.** 80%+ remains a target; 1,233 hours remains rework. $4.2B AOV describes automated deal scope, not revenue generated.

`results.js` is the shared native/React markup renderer and exports separate Results and Personio sections. Approved data comes from `content.js`; React holds the matching export in `src/data/results-data.js`. `dist/results-editorial.css` owns company, metric and narrative styling; `dist/section-headings.css` owns shared titles; `dist/pages.css` owns route-specific rails and outer spacing. Preserve forced-color readability and print reflow.

Source reviews document markup, content and CSS intent. Browser evidence for geometry, clipping and appearance must be recorded separately and must distinguish computed checks from visual inspection. Historical combined-section or disclosure reviews do not validate this split.
