# Reference 14 — Tablet transition and enlarged text

## Observed reference

The Mia portfolio image pairs a broad desktop composition with a narrow, continuous mobile reading column. Its useful relationship is the change in arrangement while preserving a clear heading/body hierarchy; the smaller screenshot does not justify shrinking this portfolio’s text.

## Current source

`services-editorial.css` switches at a **44rem Services-container width**. The overview’s flexible text/300px diagram columns become a single flow: introduction and all capabilities first, decorative artwork last. Because the threshold uses `rem`, increasing root text size also triggers stacking. `minmax(0, 1fr)`, `min-width: 0` and natural bullet wrapping protect useful reading width.

The existing item/body roles remain **1rem / .875rem**. No tablet-specific font reduction or fixed content height is needed. Artwork has its own narrow-container recomposition for the document flow.

`page-chrome.js` now contains ordinary Home and Services links with an active-page indication. Responsive rules for this new navigation were not yet present in the inspected stylesheet snapshot, so its reflow is still an implementation/QA item.

## Recommendation

Retain the 44rem content breakpoint. Let navigation wrap or acquire its own compact row when space or enlarged text requires it; do not force `nowrap` or shrink labels. Check tablet widths on both sides of the content threshold and 200% root text with the finished page chrome.

This is image/source review only. No browser, device or rendered-overflow test was performed.
