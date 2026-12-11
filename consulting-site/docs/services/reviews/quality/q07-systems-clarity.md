# q07 — Systems clarity

Source-only review; no rendered or interaction claims.

**Verdict:** Accurate capability grouping, with two avoidable first-visitor ambiguities.

1. **Medium — unexplained artwork acronyms.** Native `services.js:26–35` and the identical React gallery module describe “CRM, quoting and billing” but label the artwork “CRM / CPQ / Billing.” CPQ is never expanded; visitors must infer that it means quoting. Consider “Sales data, quotes and billing” for the description and “Sales / Quotes / Billing” for the illustration. These remain grounded in the retained Salesforce, quoting and billing capabilities. Preserve the original service titles and bullets, including their technical terminology.

2. **Low — diagram heading exceeds its depicted endpoint.** “Quote to cash” heads `Quote → Order → Invoice`; no cash stage appears. Cash reconciliation is a retained capability, so the service scope is legitimate, but the illustrated sequence is incomplete against its label. “Quote to invoice” would match the displayed relationship without adding services. The dashed connector below the emphasized CPQ chip can also suggest CPQ alone owns the entire sequence; a connector spanning the rail would communicate the combined system relationship more clearly.

**Confirmed from source:** `dist/index.html` contains the same Systems wording and all three Systems titles/nine bullets from React `service-groups.js`. `Services.jsx` consumes the shared markup. `section-headings.js` supplies one section title; CSS specifies inherited typography, 16px titles and 14px supporting/artwork text. The disclosure uses native `details`/`summary` with a chevron. No invented Systems capability was found.
