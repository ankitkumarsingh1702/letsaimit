# Q17 — Focus, keyboard and disclosure

**Source review: no blocking defect found. Browser checks remain unverified.**

- `services.js` and built HTML use native `details`/`summary`. No click or keyboard interception changes Enter/Space activation. The visible “View details” / “Hide details” labels gain category-specific accessible names from `.sr-only` text; shared CSS removes the inactive label with `display:none`. `aria-controls` matches each content ID. The chevron is decorative, unfocusable, and rotates from `[open]`; no arbitrary plus remains.
- All three disclosures share `name="service-category"`, supplying native one-open grouping. Both `dist/app.js` and React `portfolio.js` mirror `detail.open` into `aria-expanded` on `toggle`, including native group closures. Initial markup omits explicit `aria-expanded`; native disclosure semantics supply the initial state, so this is not a defect.
- The scoped summary rule overrides older shared dimensions with `min-height:44px`, readable 14px/600 labels, and a 3px focus outline offset by 4px. No clipping overflow is applied to the summary or its Services ancestors; forced-colors uses `Highlight`. Actual target rectangles and visible focus at responsive widths require a browser.
- Artwork consists of nonfocusable spans with `aria-hidden="true"`; it has no handlers, link/button roles, pointer cursor, or hover behavior. Whether the raised “Partner pricing” ornament visually resembles a control requires rendered review.
- React renders the same disclosure structure and state logic. Built Services retains nine service headings and 27 bullets.

**Browser-dependent:** verify Tab order, Enter/Space, single-open behavior, state announcements, and focus visibility in the supported browser/assistive-technology combinations. No speculative fallback or added keyboard behavior is requested.
