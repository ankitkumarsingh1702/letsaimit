# q21 — Native/React parity

**Snapshot: 2026-12-11 09:51 UTC. Source/build inspection only; no rendered parity claim.**

**Parity currently fails.** Native root: `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout`; React root: `/workspace/scratch/6d3c6cdd8a31/cta-react-export/dhiraj-portfolio-react`.

- **Copy mismatch:** native `services.js` says “Sales quotes and billing systems,” “Data moves and system integration,” artwork “Sales / Quotes / Billing” and “Quote to invoice.” React `src/gallery/services.js` still says “CRM, quoting and billing,” “Data moves, mergers and integrations,” “CRM / CPQ / Billing,” and “Quote to cash.”
- **Artwork mismatch:** native adds `.migration-layers` and `.record-match`; React retains duplicated source/target record labels and `<i>` connectors.
- **CSS mismatch:** native `dist/services-editorial.css` uses `18rem` art height, auto-fit Systems/document grids, hidden connecting arrows, revised migration layers/records, and `52rem` container collapse. React `public/services-editorial.css` and its dist copy retain `16.5rem`, flex/fixed grids, visible connectors, old migration positioning, and `47rem` collapse.
- **Preserved:** identical heading modules/heading CSS (“Pricing, quotes & billing”), shared base styles, `1rem` item-title and `.875rem` supporting-copy tokens. Native content and React data match exactly: **9 service titles / 27 bullets**, also preserved in both built HTML sections.
- **Behavior parity:** both have three initially closed, identically named native disclosures, matching controls/labels, CSS open-state labels, and toggle-only `aria-expanded` synchronization. Neither adds a JavaScript exclusivity fallback.
- **Generated output:** each built `#services` section matches its own source exactly; the two builds differ. Synchronize React sources/styles and rebuild after native edits settle.
