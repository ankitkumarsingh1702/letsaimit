# Q14 — Expanded Services alignment

Source-only review; no rendered measurements.

- **Medium: category baselines are not locked.** `dist/services-editorial.css:123` gives artwork only a 264px minimum height. Systems combines a 42px rail, 28px connector, approximately 154px sheet, and 54px vertical padding: approximately 278px. Strategy/Transformation fit approximately 264px. Thus source geometry predicts Systems’ title, summary, and expanded content starting approximately 14px lower. Use a shared artwork track height or aligned subgrid rows; verify visually before changing.
- **Layout tradeoff:** at desktop, `.category-content` remains inside its article (`services.js:75`); the three-column grid uses `align-items:start` (`services-editorial.css:18`). Expansion preserves neighboring category positions but restricts nine bullets to approximately 230–272px and leaves empty space below the two closed categories. No full-width detail-row treatment exists. Heading/list left edges align, with 26px above content, 12px heading-to-list spacing, and 24px separator spacing.
- **One-open behavior preserved natively:** all three details share `name="service-category"`; labels and chevrons respond to `[open]`. Native/React JavaScript only mirrors `aria-expanded`, so there is no exclusivity fallback where named details are unsupported. On the one-column layout, closing earlier content can move a newly activated later category; no position-preserving logic exists.
- **Mirror discrepancy:** React’s renderer retains older Systems/Transformation descriptions and artwork labels; native/React wrapping should not be assumed identical.

The built native section contains nine service headings and 27 bullets. Required type sizes/weights are present. No source evidence of overlapping detail panels.
