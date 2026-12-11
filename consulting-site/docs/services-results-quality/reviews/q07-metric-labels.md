# Q07 — Results metric labels

Observed: `results.js` maps Salesforce to `content.results[0,4]`, DocuSign `[1]`, Pebl `[2,3]`, Intuit `[5]`, then Personio metrics `[0,1]`. Built `dist/index.html` contains exactly eight metric pairs outside disclosures, in that company order. Each value and its requested label share one `result-metric` wrapper with adjacent `dt`/`dd` elements. Values retain `content.js` formatting, including “EUR 646K” and “3 days → <1 hr” (HTML-escaped). Personio labels preserve revenue-at-stake and future-program scope without implying earned revenue or completed renewals.

Action: No defect found; no copy changes required.

Limit: Source-only audit of `results.js`, `content.js`, built HTML and the implementation plan; no browser or rendered-layout validation.
