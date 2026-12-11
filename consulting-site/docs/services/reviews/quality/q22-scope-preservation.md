# q22 — Source scope preservation

Compared the native checkout with `baseline-v23`; no browser or React-mirror assessment.

**Existing page preservation:** Removing the complete `#services` section and the newly added `/services-editorial.css` link makes baseline and current `dist/index.html` byte-identical. This covers all other section markup, navigation, media references, contact controls, footer, and inline theme setup. Outside Services, ordered references match exactly: 43 `href` values and 23 `src` values.

**Shared implementation:** Recursive comparison finds only three changed existing files: `build.mjs`, `section-headings.js`, and `dist/index.html`. Existing assets, `dist/app.js`, content data, global CSS, and `dist/section-headings.css` are unchanged. The heading-module diff changes only the Services title. Build changes replace Services rendering and load its stylesheet. All selectors in the new stylesheet are constrained to `#services`, including theme and responsive rules.

**Service copy:** The rendered output preserves all nine original service titles and all 27 bullets verbatim and in order. Titles move from `h3` to `h4` under category `h3` headings. Category descriptions and artwork are revised within Services.

**Additional output to review:** `dist/__services-component.html` and `dist/__services-qa.html` are new standalone review pages. They are outside the main-page replacement, and `build.mjs` does not remove them; they could ship with a complete `dist` deployment unless excluded.

**Limits:** This establishes source/build preservation at the inspected snapshot. It does not establish runtime navigation, layout, or accessibility behavior.
