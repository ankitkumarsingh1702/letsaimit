# Q08 — React and native revenue parity

**Scope:** `#leaks` only. Source inspection and deterministic file/markup comparison; no additional browser run or repeated test suite.

**Result: PASS. No implementation blocker found.**

## Evidence

- Native `revenue-notes.js`, React `src/gallery/revenue-notes.js`, and exported `reference/revenue-notes.js` are byte-identical.
- Native `dist/revenue-notes.css`, React `public/revenue-notes.css`, and the React production build's `dist/revenue-notes.css` are byte-identical.
- Exported `reference/current-published/index.html` matches the current native build exactly.
- An independent parsed comparison of native and React production `#leaks` elements matches tag order, attributes, classes, IDs and text, ignoring formatting whitespace and framework comments only.
- Both builds load styles in the same order: `style.css` → `editorial.css` → `experience-editorial.css` → `experience-gallery.css` → `revenue-notes.css`.
- `docs/preservation-report.json` records full-body markup equivalence, **42 exact asset/stylesheet checks**, zero added layout wrappers, and a complete prerendered page.

## Hydration and behavior

`RevenueLeaks.jsx` uses the shared content, note renderer and notch path. The server and client therefore use the same six notes, escaped title/body strings, SVG paths and initial `open` state. The component adds no effect, state, event handler or extra layout wrapper.

Existing `hydrateRoot(document.body, <App />)` and the page's initialization effect remain in use. Native and React behavior code both synchronize each summary's expanded state on its native `toggle` event. Before JavaScript, native `<details open>` still exposes all explanations and remains operable.

The parent already completed the production build, preservation verifier and eight behavior/hydration tests successfully. This review inspected their current report and integration rather than rerunning the same gates.

## Release note

Null publication identifiers in the current manifest are explicitly temporary until the new release is published. Update them with the exact successful release identifiers before the final ZIP is delivered.

No implementation or Work Experience files were changed by this review.
