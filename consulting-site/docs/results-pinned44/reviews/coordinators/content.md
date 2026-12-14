# Coordinator 3 — Results v44 content and preservation review

## Decision

**PASS — no blocking content or anchor issue found in the reviewed native state.** The combined `#proof` section contains exactly six cards, in the requested order: Salesforce, DocuSign, Pebl, Intuit, Personio Renewals, Personio Systems and data. Every previously visible business metric, metric label and full description is retained. All five Personio notes, its introduction, consulting-engagement line and fixed 2026 sentence are present inside the two Personio cards. No invented business outcome was identified.

This is a source and parsed-HTML review, not a visual review or an independent verification of the underlying business facts. No browser, external research, build, production edit or publication was performed by this reviewer.

## Baseline and method

- Read `/workspace/scratch/ebccf2f20296/proof44/BRIEF.md` and the portfolio editorial consistency skill.
- Compared current native `content.js`, `results.js`, `build.mjs`, `services.js`, `section-headings.js` and `page-navigation.js` with Git `HEAD`, the published v43 baseline: `0b7020bd8fc72b1001d2a4f026489dd93978c07b`.
- Executed the v43 Results and Personio renderers using baseline content, then executed the current combined renderer. Parsed both with the installed `parse5` library and checked exact text, card containment, heading markup, IDs, ordering and route function behavior.
- Parsed the existing `dist/services/index.html` and compared its Results subtree with the current renderer and its Services subtree with v43. This reviewer did not rerun the build.
- **Executed the same 63 assertions again after the final phrase-wrapping changes and native rebuild; 63 passed; 0 failed.** The separate byte comparison was also rerun and confirmed that `dist/services-editorial.css` is unchanged from v43.

Reviewed `results.js` SHA-256: `8bebe9c9d70d84c0c5834d46481c19209f2858de3973c86d15056934e16c5b1c`.

Reviewed `content.js` SHA-256: `1847f9267e25f941a60759468169b81cea860968c72a2cf06b41a39347039fa9`.

Reviewed built Services page SHA-256: `904ec0a479b9b14b93a2b99e8dbe1fad933cf98ffc94c3b64978abb61f96dbd0`.

Final-source recheck: `balancedCopy()` adds a `result-phrase` span around trailing “service agreements” in the Pebl label and “sales-led one.” in Personio note 0. The parsed exact label and note comparisons still pass. A literal space now separates “Personio” from each subtitle in its heading text. These adjustments introduce no changed claim, qualifier, metric, description, or anchor. All claim mappings below remain valid for the updated hashes above.

## Exact legacy claim mapping

All six metric/label pairs have the same rendered text as v43. Each complete narrative below appears once as a paragraph inside its designated card, with the metric prepended in `strong`, as in the baseline. Line-break spans added to three metrics do not change their text.

| Canonical source | Card and retained metric anchor | Metric | Exact label | Exact description preserved |
| --- | --- | --- | --- | --- |
| `results[0]` | Salesforce — `result-salesforce` | `$1.7B` | Slack invoice contracts migrated | of Slack invoice contracts migrated onto Salesforce Billing: 99.99% of eligible contracts, 99.99% financial accuracy, 100% of data-quality issues resolved. |
| `results[4]` | Salesforce — `result-salesforce-automation` | `$4.2B AOV` | Enterprise deals automated | of highly customised enterprise deals automated across provisioning, commissions and revenue recognition, reducing SOX risk. |
| `results[1]` | DocuSign — `result-docusign` | `3 days → <1 hr` | Average partner order time | average partner order cycle, after introducing partner price books, business rules and a discount matrix. |
| `results[2]` | Pebl — `result-pebl` | `50% faster` | Time to quote | time-to-quote with AE-driven instant quoting; 70% AE adoption in 30 days and CSAT of 4/5 or higher. |
| `results[3]` | Pebl — `result-pebl-self-serve` | `+40%` | Signed master service agreements | signed MSAs from SMB self-serve quoting with e-signature, and 25% less drop-off from quote to signature. |
| `results[5]` | Intuit — `result-intuit` | `240 hrs / qtr` | Finance time saved | of finance time saved by redesigning cash reconciliation across 4M+ gateway and billing transactions. |

The Salesforce and Pebl secondary outcomes remain in the same respective company card. The addition of company logos and pin decoration introduces no business claim.

### Canonical attributions

`content.js` is byte-for-byte unchanged from v43. All six attributions remain in canonical data, and none has been added as repetitive visible card copy:

| Source | Preserved attribution |
| --- | --- |
| `results[0]` | Salesforce · M&A, Data Migration |
| `results[1]` | DocuSign · Partner Ecosystem |
| `results[2]` | Pebl · CPQ, GTM |
| `results[3]` | Pebl · Pricing, Self-serve |
| `results[4]` | Salesforce · CPQ, Billing |
| `results[5]` | Intuit · Billing, Middleware |

## Exact Personio mapping

### Renewals card

The card is the article with `id="personio"`, heading `id="personio-title"`, and visible company/subtitle text Personio / Renewals. It contains these existing strings exactly once:

- Consulting line: **Consulting engagement, 2026**
- Introduction: **Consulting engagement for a European HR SaaS company running product-led and sales-led motions on one subscription pipeline.**

Both existing Personio metrics and their full qualifiers are inside this card:

| Canonical source | Metric | Exact qualifier | New metric ID |
| --- | --- | --- | --- |
| `personio.metrics[0]` | EUR 646K | ARR a year at stake, surfaced in the renewal-quote business case | `result-personio-arr` |
| `personio.metrics[1]` | 12,200 | 2027 renewals in the uplift pricing program | `result-personio-renewals` |

The following two original notes are preserved word for word, once each, in this card:

| Source index | Exact note |
| --- | --- |
| `personio.bullets[2]` | Built the case for refreshing renewal quotes before auto-closure: about 1 in 10 renewals change after T-120, with around 1,233 rework hours a year. |
| `personio.bullets[3]` | Supported renewal uplift pricing toward 80%+ automation, against 62.5% manual today: tracker, user stories, test pack, and a Workato, HubSpot and Salesforce notification design. |

### Systems and data card

The card is the article with `id="personio-systems"`, heading `id="personio-systems-title"`, and visible company/subtitle text Personio / Systems and data. It contains the existing connective sentence exactly once:

**In 2026, I helped connect self-serve and sales-led subscriptions across Salesforce CPQ, Chargebee and Workato.**

Its headline `1,950` with the label `Fields inventoried` is a direct extraction of the existing inventory statement in `personio.bullets[4]`. It does not assert a new performance outcome. The original note containing that inventory remains complete below the headline.

The following three original notes are preserved word for word, once each, in this card:

| Source index | Exact note |
| --- | --- |
| `personio.bullets[0]` | Designed the PLG refactor of the Chargebee → Workato → Salesforce CPQ pipeline, so a self-serve seat change produces the same Opportunity, Quote, Order, Contract and Subscription as a sales-led one. |
| `personio.bullets[1]` | Quantified the data gap with live Salesforce checks: 15.4% of 63,540 PLG sessions never completed, and 32.4% of active subscriptions had no Chargebee ID. |
| `personio.bullets[4]` | Led an SFDC clean-up: 1,950 fields inventoried, 19 validation rules phased in from report to warn to block, and a role-based CPQ Smart Approval redesign. |

### Qualification audit

The exact wording continues to distinguish the Personio business case, future program scope, observed gaps and supported work from achieved performance outcomes:

- **EUR 646K:** explicitly remains ARR “at stake” and tied to the renewal-quote business case. The page does not turn it into ARR saved, recovered or generated.
- **12,200:** retains “2027 renewals in the uplift pricing program”; it is not described as completed renewals or a 2026 achievement.
- **80%+:** remains “toward 80%+ automation” with the contrasting current state “against 62.5% manual today.” It is not promoted to an attained automation rate.
- **1 in 10 / 1,233:** retain “about,” “around,” “Built the case,” and “a year,” preserving both approximation and business-case context. The 1,233 hours are not described as hours saved.
- **15.4% / 63,540 / 32.4%:** retain their original population descriptions and data-gap context, rather than appearing as improvements.
- **1,950 / 19:** remain fields inventoried and validation rules phased from report to warn to block. The approval redesign remains described as a redesign.

## Heading, containment and anchor preservation

The Results heading remains the same `h2#proof-title`, containing `<span class="editorial-title-band" data-title-tone="honey">Results</span>`. `section-headings.js` is unchanged. No new main-section title has been substituted.

One `section#proof` contains all six articles. The separate Personio section and Personio `h2` are removed as required for the merge. `personio` now identifies the Renewals article, and `personio-title` identifies its `h3`; existing IDs have not been dropped or duplicated.

All **19** IDs previously emitted by the v43 Results and Personio renderers are present exactly once in the combined section and in the built Services page:

- `proof`, `proof-title`
- `result-company-salesforce-title`, `result-salesforce`, `result-salesforce-automation`, `result-salesforce-detail`
- `result-company-docusign-title`, `result-docusign`, `result-docusign-detail`
- `result-company-pebl-title`, `result-pebl`, `result-pebl-self-serve`, `result-pebl-detail`
- `result-company-intuit-title`, `result-intuit`, `result-intuit-detail`
- `personio`, `personio-title`, `result-personio-detail`

The parsed built page has no duplicate IDs. The existing `result-personio-detail` anchor now targets the Renewals detail block; the systems content has a new `result-personio-systems-detail` target. The retained Personio anchor lands at the first Personio card in the merged Results section.

`page-navigation.js` is byte-for-byte unchanged. Executed function checks for the **17 supported legacy hashes** (`#proof`, `#personio`, and the 15 existing `#result-*` targets) confirmed both `/services/` link mapping and legacy home-to-Services redirection, with query string and hash retained. The target for each checked hash exists once in the built page. The two title-only IDs remain available as same-page anchors; this review does not claim a newly introduced root-route mapping for them.

## Restored Services preservation

The brief identifies published v43 as the restored v40 Services baseline. Against that exact v43 commit:

- `services.js` is byte-for-byte unchanged.
- `content.js`, including all Services canonical copy, is byte-for-byte unchanged.
- The parsed `#services` subtree in `dist/services/index.html` is exactly unchanged.
- `dist/services-editorial.css` is byte-for-byte unchanged.
- Shared `section-headings.js` is byte-for-byte unchanged.

The current `build.mjs` change replaces the adjacent Results/Personio rendering calls with one combined Results rendering call and continues to render Services before it. The root coordinator owns the broader final scope gate.

## Verification boundaries

Completed: native content preservation, exact claim mapping, scoped Personio qualifications, six-card source containment, heading markup preservation, legacy target presence, route-function behavior, built Results parity with current native renderer, and targeted Services preservation.

Not performed by this reviewer: visual rendering, geometry, contrast, font loading, responsive-device tests, keyboard navigation, independent fact verification, React parity, build execution, or publication. No statement in this review should be treated as completion of those separate gates.

**Required content fixes: none in the reviewed state.** Recheck this mapping if later edits alter `content.js`, `results.js`, heading/navigation source, or the rendered Services page.
