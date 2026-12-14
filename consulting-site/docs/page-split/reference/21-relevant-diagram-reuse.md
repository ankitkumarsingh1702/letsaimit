# Reference review 21 — Relevant diagram reuse

## Reference observed

Inspected `docs/services/references/connections-reference.png`: a compact icon rail feeds a layered interface through a fine vertical connector. The useful qualities are clear relationships, restrained depth and a contained focal composition. Its unrelated model logos and pale product shell should not transfer to this advisory portfolio.

## Current source findings

`services.js` already translates these relationships into relevant subject matter: a price book with subscription and partner pricing; Sales / Quotes / Billing above Quote → Order → Invoice; and Source → Target migration of contracts, invoices and subscriptions. Labels are live HTML, not baked into images. Each complete illustration is `aria-hidden="true"`; visible service headings and capability lists carry the meaning for assistive technology. `dist/services-editorial.css` uses the same `.875rem` copy role for diagram labels and descriptions.

Current `results.js` renders outcome narratives and standalone Personio notes openly. `engagements.js` renders each engagement title and description directly. Neither requires additional decorative screens to explain the offer.

## Recommendation

Reuse the existing three diagrams unchanged on `/services/`, retaining their CSS layers, precise connectors and approved plum, honey and coral palette. Keep all nine capabilities and 27 bullets visible at 14px. Preserve informative qualifications in Results and Personio rather than translating them into invented charts or implied revenue claims. Engagement descriptions need no new illustration. Avoid app logos, fake controls, raster replacement art and large diagram typography.

Source and reference review only; no runtime or browser verification performed.
