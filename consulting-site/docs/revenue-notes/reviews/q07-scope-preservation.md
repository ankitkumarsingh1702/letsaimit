# Q07 — Revenue-only scope preservation

## Result

PASS for the inspected working tree. The user's latest scope is **only `#leaks`**. Work Experience is unchanged.

## Evidence

- Compared all 25 files listed in `baseline-v21/hashes.json` with the current native source.
- **23 files are byte-identical.** The only expected changed tracked files are `build.mjs` and `dist/index.html`.
- All Work Experience data, renderer, artwork dispatcher, career artwork modules, and both experience stylesheets remain byte-identical.
- Shared `style.css`, `editorial.css`, `app.js`, `collage.js`, and `content.js` remain byte-identical.
- The **entire HTML document is byte-identical** after replacing the old/new `#leaks` section with the same placeholder and removing the newly added `/revenue-notes.css` stylesheet link from the current document.
- Work Experience was separately extracted with balanced HTML section nesting: **82,777 bytes, 11 entries before and after, exact byte match**. SHA-256: `0279ff3cca1aa75680a3c8dca9cd420ea59ea71002a6ec146834f10e834060db`.
- All **59 qualified selector branches** in the new stylesheet include the `#leaks` scope. Theme rules only set variables within `#leaks`; responsive and reduced-motion rules do not target other sections.
- `build.mjs` adds the revenue renderer import, removes the old local revenue data, adds one stylesheet link, and replaces only the revenue section template.

## Release condition

`dist/review-internal.html` is currently present as an untracked local QA page. **Remove it from the publishing artifact and source ZIP before release.** It is not a scope violation in the local development checkout, but should not ship.

## Limits

This is a source and exact-HTML comparison, not a claim of browser pixel equality. The parent is performing browser layout checks separately. The parent may still refine the fifth revenue title, typography weights, wrapping and badge sizing; those edits remain within the same authorized section. Repeat the exact scope check against the final generated HTML before publishing.

Machine-readable evidence: `../scope-proof.json`.
