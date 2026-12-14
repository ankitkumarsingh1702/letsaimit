# 20 — Link affordances across Home and Services

## Observed reference

The supplied CTA image gives the action a clear text label, a separate directional area and restrained edge depth. Its oversized display scale and white surface are reference styling, not suitable defaults for this portfolio’s navigation. The useful principle is an obvious, readable action with an intentional hit area.

## Current source

`page-chrome.js` uses ordinary anchors for Home (`/`) and Services (`/services/`) and sets `aria-current="page"` on the active destination. Services-page contact actions correctly return to `/#contact`; local section shortcuts use `#proof`, `#personio` and `#engage`. The footer repeats the two page destinations.

`build.mjs` updates the hero Services action and work-strip result links to their new route. `page-navigation.js` redirects legacy Home fragments for Services, Results, Personio, engagement and result metrics to `/services/`, preserving the hash and query. These are real destinations, not illustration controls.

## Recommendation

Keep visible Home/Services labels at 14px with 44px minimum targets and a clear active-page treatment. Preserve keyboard focus styling and allow navigation to reflow instead of shrinking text. Keep the existing ribbon as the contact action; avoid adding another oversized CTA merely because the reference has one. Confirm every moved experience/result anchor after assembly and verify legacy redirects plus browser Back behavior.

Dedicated page-navigation CSS was still pending in this inspected snapshot. This is a reference/source review; no browser behavior, contrast rendering or responsive placement was verified.
