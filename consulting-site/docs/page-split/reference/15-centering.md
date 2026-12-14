# Reference 15 — Centering and visual weight

## Observed reference

The Mia portfolio reference centers a narrow page composition within a larger canvas. Its navigation and project imagery balance around that central rail, while the introduction, About copy and experience entries retain a left reading edge. The mobile view preserves this distinction: centered composition does not require centered paragraphs.

## Current source

Services already uses an 880px rail with automatic inline margins. The overview balances a flexible text column against a 300px diagram with a 24px gap and vertical centering. Service stories and capability copy remain left aligned. Shared section headings are centered, with the highlight included in their normal text flow.

The new `page-chrome.js` provides ordinary Home and Services links and marks the active page with `aria-current="page"`. Route-specific section links remain separate in the navigation menu. At inspection time, dedicated `.page-nav` styling was not yet present in the emitted CSS, so final header centering remains an implementation check.

## Recommendation

Center Home/Services within the shared header rail, accounting for the unequal wordmark and right controls. Use normal-flow grid or wrapping instead of absolute offsets. On narrow screens, allow the page links a centered row if necessary; preserve 14px labels. Keep service prose left aligned and the route heading on the same centered 24/22px title contract. Reuse the current palette and paper texture.

This is an image/source review, not browser or device verification.
