# Results — one section, five companies

## Scope

The shared `#proof` section combines Results and the former standalone Personio case study. Keep the section title **Results**. Salesforce, DocuSign, Pebl, Intuit and Personio appear as five open editorial rows on the inherited paper surface. All eight primary metrics are visible without opening a disclosure. Company details expand in place.

Preserve `#result-salesforce`, `#result-salesforce-automation`, `#result-docusign`, `#result-pebl`, `#result-pebl-self-serve` and `#result-intuit` on visible metric blocks. Keep `#personio` on its article and `#personio-title` on its h3. There is one Results h2, not a second Personio section title.

## Font contract

| Role | Size | Weight |
| --- | --- | --- |
| Section h2 | 24px desktop / 22px phone | 500 |
| Company h3 and primary metric | 16px | 600 |
| Labels, descriptions, controls and detailed copy | 14px | 400; controls/emphasis 600 |

Use Plus Jakarta Sans. Sizes are expressed in rem so browser text enlargement is respected. The shared section-title stylesheet remains the authority; no local h2 override. Figures use tabular numerals and may wrap. Do not enlarge supporting text to fill space.

## Materials and layout

Use continuous #FAF6F0 paper / #241F23 dark paper, existing grain, #231E20 / #FFF8F5 ink, #574F53 / #D6C9D1 supporting ink and #66254F / #F2B6C5 plum emphasis. Fine metric underlines use approved honey, coral and lavender tokens. Do not add a white enclosing card, invented chart, noisy texture, emoji or oversized statistics.

Retain the 600px desktop reading rail and centered h2. Company headers and details controls align across rows. Each control has a 44px minimum target. Paired metrics use two columns when the container has room and stack below 30em. At very narrow or enlarged text widths, disclosures move into normal flow below the metrics. Details wrap within the reading rail.

## Meaning and evidence

Six existing result narratives remain verbatim. Personio keeps its 2026 engagement context, both original metric qualifiers and all five work bullets. **EUR 646K is annual recurring revenue at stake, not revenue earned.** **12,200 is the scope of a 2027 renewals program, not completed renewals.** 80%+ remains a target; 1,233 hours remains rework. $4.2B AOV describes automated deal scope, not revenue generated.

`results.js` is the shared native/React markup renderer. Approved data comes from `content.js`; React holds the matching export in `src/data/results-data.js`. Native disclosures retain keyboard behavior, focus rings, reduced-motion support and forced-color overrides. No custom accordion state is needed.
