# 06 — Balanced paragraph lines

Read `IMPLEMENTATION.md`, inspected the supplied desktop screenshot, and reviewed the recorded layout cases. The screenshot visibly leaves Billing’s “reconciliation.” alone. The JSON also records single-word endings for Salesforce and Billing at 320px, GTM/Partner/M&A at 390px, and Billing at 767px and 1280px with the default font size.

Added one shared `text-wrap: balance` rule to the whole `.service-opening` line container and the two direct paragraph blocks in each article. This lets the browser balance the category, separator, and first paragraph together. Both assigned CSS copies remain byte-identical. Existing `pretty` declarations remain available when balancing is unsupported; all type sizes, measures, spacing, content, markup, and highlight styling are unchanged. No nowrap, manual break, fixed height, or clipping was introduced.

Source inspection and CSS parity were verified. No build or browser was run, per ownership protocol. Balanced wrapping is a layout preference, so improved endings are pending the root’s responsive remeasurement; no visual success is claimed yet.
