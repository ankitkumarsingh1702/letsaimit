# Reference 18 — Whitespace with visible content

## Observed reference

The inspected Mia portfolio image uses a centered reading rail, modest gaps between headings and prose, and thin rules to separate topics. Artwork supplies local visual weight; it does not require every neighboring text block to match a large fixed height. Preserve these relationships rather than the reference's white canvas or exact display sizes.

## Source snapshot

Services already removes the original disclosure reserve and forced artwork height. Its useful controls are the 24px heading gap, 20px capability-row gap, 24px overview gutter, and 6px bullet spacing. Its outer spacing is 72px/40px on desktop and 48px/32px on phone.

Results still contains disclosure markup in the inspected snapshot. Its heading reserves a 44px minimum height and 10em on the right for the control. Results and restored Engage still inherit the generic 128px margin plus 80px padding before their headings. The build references `pages.css`, but that stylesheet was not present at inspection time.

## Recommendation

On the dedicated route, remove the first section's inter-section margin and apply one compact section rhythm. When Results becomes fully visible, remove obsolete control padding, minimum height and underline rules along with the disclosure. Let narratives determine height; retain small gaps and thin separators instead of expanding panels to fill space. Keep all essential descriptions visible and the existing 24/22–16–14px type roles.

This is an image/source review of an in-progress snapshot, not browser verification.
