# 23 — Enlarged text and accessibility layout

Observed: the reference uses shallow ribbons, small inset labels and a narrow rail. Literal fixed heights would fail when full engagement paragraphs enlarge.

Adaptation: preserve the 1.5rem/1.375rem heading and 1rem/.875rem item/support roles. Keep titles, complete paragraphs and CTA in normal flow with natural heights, minmax(0, 1fr), min-width: 0 and ordinary wrapping. Reflow the rail into a grouped introduction/action band when enlarged text needs more width; remove desktop offsets before narrowing reading tracks. Bottom-anchor the desktop CTA with flexible spacing, never absolute positioning. Allow its label to wrap, retain the 44px minimum target, and leave room for the existing focus outline. In forced colors, remove hatching, gradients and shadows while retaining semantic text, borders and a visible link.

Risk: clipping overflow can hide enlarged copy or focus. Check 200% text enlargement during implementation; this review did not perform browser testing.

Verified: personally viewed the reference image and read guideline/native sources.
