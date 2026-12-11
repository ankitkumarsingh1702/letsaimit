# q18 — Reduced motion and forced colors

Source-only review; no OS preference, browser, or rendered-mode testing.

**Verdict:** No functional blocker found in current Services/section-header source.

- **Motion:** `dist/services-editorial.css` disables the actual summary color/border transitions and chevron transform transition under `prefers-reduced-motion: reduce`. `dist/style.css` additionally disables all transitions/animations with `!important` and smooth scrolling. Disclosure content uses native `<details>` visibility, with no timed reveal, opacity gate, or motion dependency. Header decoration is static.
- **Disclosure:** `services.js` keeps native summaries with View/Hide details labels, category-specific accessible text, and a decorative `currentColor` SVG chevron. Shared `name="service-category"` supplies native exclusive opening; there is no JavaScript exclusivity fallback. `dist/app.js` mirrors open state into `aria-expanded` on toggle. Reduced motion preserves the final chevron orientation and label state.
- **Forced colors:** Services removes gradient/texture pseudo-elements, sets artwork surfaces/borders/text to system colors, gives summaries a `ButtonText` border, and uses `Highlight` for the 3px focus outline. The chevron inherits summary text color. `dist/section-headings.css` removes decorative highlight corners and retains a `CanvasText` outline. Supporting/control text stays `.875rem`.
- **Limited coverage:** Decorative `.artifact-page-lines` gradient strokes and newly added `.record-match` internals lack dedicated forced-color rules. Their visual detail is not source-guaranteed; their containing artwork is `aria-hidden`, while service copy and controls remain independent.

Files changed during review. React still has older artwork/layout markup and CSS; its disclosure and reduced-motion/forced-color rules match the reviewed behavior.
