# Q04 — Revenue disclosure semantics

Scope: `#leaks` only. Source review; no browser actions and no implementation changes. Work Experience was not inspected or edited.

## Result

No source-level accessibility or disclosure blocker found. Keep the native structure and verify one keyboard toggle in the final browser pass.

| Check | Evidence and assessment |
| --- | --- |
| Initial visibility | `revenueNote()` emits `<details ... open>` for all six notes. Each explanation is readable on first load without a click or JavaScript. |
| Structure | The section is named by `leaks-title` (`h2`). Each summary contains a single `h3`; explanation text follows the summary inside the same disclosure. No nested links or buttons compete with the summary. |
| Keyboard/state | Native `summary` retains keyboard interaction; there is no tabindex override, click interception, custom keyboard handler or prevented default. The existing `app.js` toggle listener mirrors `detail.open` into `aria-expanded` after a change. Initial state remains native rather than an incorrect hard-coded ARIA value. |
| Relationship | Each `aria-controls` resolves to its own unique explanation ID (`revenue-<issue>-description`). |
| Icon semantics | Corner icons, connectors, the clip-path SVG and decorative badges are hidden from assistive technology. SVGs are explicitly non-focusable. The title supplies the control name; icons create no additional tab stops. |
| Numbering/order | Six `li` elements remain in the supplied content order inside an `ol` with explicit list role. Visual numbers are generated as 01–06. Grid staggering changes position, not DOM order. No duplicate 05 from the reference is reproduced. |
| Target size | The summary has a 44px minimum block height. Its icon descendant occupies 44×44px and activates that same native summary; it is not a second unnamed button. |
| Focus | A scoped 3px visible outline with 7px offset is present, and `:focus-within` raises the note above nearby decoration. The note does not clip its summary outline. |
| Reduced motion | The scoped reduced-motion rule disables transitions and animations. Paper rotations and grain are static; there is no auto-scroll or animated path. |
| Forced colors | Colored paper pseudo-elements and connectors disappear; the note and index retain a system-color border and text. |

## Final live check still needed

Tab to a note, press Enter or Space, confirm only its paragraph collapses, then activate again and confirm it reopens. Check that focus remains visible and the exposed expanded state follows the native `open` attribute. Static source review cannot establish screen-reader behavior across browsers.

The static corner icon does not advertise an expand/collapse action visually. This is a minor discoverability limitation, not a blocker: all six explanations are open by default and the reference deliberately avoids extra action labels. Adding more visible text solely to advertise collapse would work against the approved minimal design.

## Sources inspected

- `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/revenue-notes.js`
- `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/dist/revenue-notes.css`
- `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/dist/app.js`
- `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/dist/style.css`
- `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/dist/editorial.css`
- `/workspace/scratch/6d3c6cdd8a31/cta-react-export/dhiraj-portfolio-react/src/components/RevenueLeaks.jsx`
