# Combined Results — working decisions

## Scope and meaning

Combine the current `#proof` and standalone `#personio` sections into one `#proof` section headed **Results**. Its heading uses the unchanged shared section-title treatment. Five company articles appear in first-appearance order: Salesforce, DocuSign, Pebl, Intuit, Personio. All primary numbers are visible without opening a disclosure.

Keep each existing result anchor on its visible metric block: `result-salesforce`, `result-salesforce-automation`, `result-docusign`, `result-pebl`, `result-pebl-self-serve`, `result-intuit`. Keep `personio` on its company article and `personio-title` on its h3, so existing experience links still work. Remove the standalone Personio h2 and section wrapper.

## Visible metric labels

| Company | Exact primary metric | Plain-language label |
| --- | --- | --- |
| Salesforce | $1.7B | Slack invoice contracts migrated |
| Salesforce | $4.2B AOV | Enterprise deals automated |
| DocuSign | 3 days → <1 hr | Average partner order time |
| Pebl | 50% faster | Time to quote |
| Pebl | +40% | Signed master service agreements |
| Intuit | 240 hrs / qtr | Finance time saved |
| Personio | EUR 646K | Annual recurring revenue at stake |
| Personio | 12,200 | 2027 renewals in the uplift pricing program |

Full existing result narratives stay verbatim in company-specific native disclosures. Personio retains its 2026 engagement context, two original metric qualifiers and all five work-detail bullets. The EUR 646K figure represents risk identified, not revenue earned; 12,200 is program scope, not completed renewals; 80%+ is a target, not a realized result; 1,233 hours is estimated rework, not savings. $4.2B AOV remains automated deal scope.

## Composition and typography

Use five open rows over the inherited warm page texture, with fine horizontal rules and generous but consistent gaps. Each company name is left aligned; a compact View details control sits right. A restrained metric ledger beneath connects each number to its label. Two metrics may sit side-by-side on desktop; phone pairs stack naturally. No generic oversized statistic cards, white enclosing panel, emoji, unsupported chart or invented business artwork.

Plus Jakarta Sans only. Shared h2: 24px desktop / 22px phone, 500. Company h3 and metric values: 16px / 600. All labels, explanations, disclosures and detailed copy: 14px. Metrics use tabular numerals and meaningful plum emphasis; fine gold/coral/lavender accents stay inside exact Hushh tokens. Header remains centered; details stay left aligned. Preserve light/dark structure and enlarged-text reflow.

## Verification

Confirm one Results h2, all five companies, eight visible primary metrics, six original result narratives, original Personio qualifiers and five work bullets. Preserve all deep links. Check phone/desktop, dark appearance, enlarged text and native disclosure keyboard support. Update the existing gallery-link test to expect the newly visible Intuit target rather than the removed More results wrapper. Compare all HTML outside Services and the merged Results region with v24; preserve other sections and assets.
