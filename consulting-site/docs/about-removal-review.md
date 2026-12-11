# About section removal — dependency review

Reviewed 11 December 2026. Read-only source audit of the native portfolio and matching React export. Root owns implementation. The final audit below supersedes the initial removal plan, which remains as review history.

## Final implementation audit — pass

No removal blocker remains. I independently parsed the current native `dist/index.html` and confirmed zero About sections, zero About anchors, zero collage fields and no missing fragment destinations. I compared the complete Work experience section markup with the saved version-12 baseline; it is identical. Work experience now follows the company grid in the source without an empty About wrapper.

Source inspection confirms the native generator no longer renders About, the header and footer About destinations are removed, and `content.navigation` no longer contains the obsolete entry. The active React App no longer imports or renders About. The retired `About.jsx` and `PhotoCollage.jsx` files are in `reference/retired-about/`, outside the active component graph. `content.about.timeline` remains present and is still used by the native career section.

Both retained collage modules still have the safe no-field return. Native and React initialization may continue calling that function; no collage DOM means no collage motion/listener setup. The source scope record also reports unchanged native `app.js`, `collage.js` and all 25 previous runtime assets.

I read every recorded check in `docs/work-relevance-browser-checks.json`: light appearance at requested widths 320, 390, 768 and 1440, plus dark appearance at 390. All five record About absent, zero About links, zero collage fields, no document-level overflow and nine main section titles with one consistent computed typography schema within each viewport. Requested widths and measured client widths are different in that record and have not been conflated.

`docs/work-relevance-scope-check.json` records the same removal findings, unchanged Work experience, company-heading H2 semantics, and unchanged DOM/CSS outside authorized scopes. Root reports that the React build, preservation verification and all six existing tests passed; I did not rerun them. No fresh pixel inspection or browser interaction is claimed by this reviewer.

## Initial removal plan

## Minimal complete removal

1. Delete the complete native `<section id="about">` in `build.mjs`, from its opening tag through its closing tag immediately before `#experience`. This removes the About heading, both introductory paragraphs, all six collage photographs, both collage captions and the coaching-source link. Rebuild `dist/index.html` from the generator.
2. Remove the `About` import and `<About />` render from React `src/App.jsx`. No empty wrapper or replacement spacer is needed.
3. Remove the live About link from the native and React header. The header already contains a separate `Experience` link, so replacing About with another Experience link there would duplicate navigation.
4. Remove the footer's About link in native and React output, or deliberately repoint that one link to `#experience` with label `Experience` if retaining four footer destinations is preferred. Either is complete; do not leave a dead `#about` link.
5. Remove the obsolete About entry in `content.navigation`. It is currently metadata rather than the source of the hard-coded live header/footer, but keeping a dead destination in the content model creates future regeneration risk.

## Important data dependency

**Preserve `content.about.timeline`.** The separate Work experience section uses `content.about.timeline.slice(0,3)` and `.slice(3)`. Deleting the entire `content.about` object would break the career timeline even though the visible About section is being removed. Unused About prose/title metadata can remain archived or be cleaned independently; the timeline is still active data.

## Collage runtime behavior

Both `dist/collage.js` and React `src/behavior/collage.js` begin `initializePhotoCollage()` with `if (!field) return () => {};`. The field defaults to a query for `[data-scroll-collage]`.

The native `dist/app.js` calls that initializer once. React `initializePortfolio()` calls it and stores its returned cleanup, then invokes that cleanup on unmount. With the About collage absent, the guard returns before photo queries, media-query observation, animation setup or scroll/resize listeners. The returned no-op cleanup remains safe.

Therefore, no runtime JavaScript change is necessary to remove the section safely. Keeping the module and guard preserves unrelated behavior and avoids unnecessary scope expansion. Removing the now-unused import/call is optional cleanup, not a correctness requirement.

## Navigation and accessibility

At audit time the live native header and footer contain two `href="#about"` links, mirrored by `SiteHeader.jsx` and `Footer.jsx`. The content model contains a third metadata reference. The deleted section owns its `about-title` and both `coaching-…-caption` IDs; those references are internal to the section and disappear together.

The remaining `#experience` section and its `aria-labelledby="experience-title"` stay intact. Final validation should find no rendered `#about`, `.about-section`, `[data-scroll-collage]`, or link whose target is the removed section.

## Spacing consequence

About is in normal document flow. Its removal does not leave a fixed-height placeholder. Work experience becomes the next section after built-at.

The existing shared `.section` rule gives Work experience a top margin of 128px and top padding of 80px on desktop; at 560px and below these are 88px and 56px. Its separator sits at the section's top edge. This is the same section spacing previously used before About, so no compensating negative margin is required. A final phone/desktop check should confirm the resulting built-at → divider → Work experience sequence feels deliberate.

The built-at heading should adopt the shared section-title typography without adding the full `.section` class merely to obtain a font style; that class also introduces a separate margin, padding and divider.

## Existing tests and parity

- `tests/collage.test.mjs` builds its own isolated collage fixture. It does not require About to be present in the portfolio and may remain as a test of the retained module.
- `tests/portfolio.test.mjs` contains interaction and hydration checks; no About-presence or About-navigation assertion was found. Header navigation testing targets Services.
- `scripts/verify-preservation.mjs` compares the current native body with the React production body and verifies stylesheet/asset hashes. Update the preserved native reference and asset manifest as usual before running it.
- No additional implementation-mirroring test is needed. Use the existing build/parity/test suite plus a focused rendered check for no dead anchors, removed About DOM and correct section-title roles.

## Archival files

Unimported `About.jsx`, `PhotoCollage.jsx`, original collage images and unused collage CSS may remain as archival source without rendering or reserving page space. Keeping them is compatible with removing the entire live section. If retained in the source ZIP, label that status clearly; active-component metadata and the current README should no longer claim that About or its collage is on the live page. Historical version-12 review documents can remain as historical records.

## Limits

I did not alter application files or operate a browser. Final deletion findings come from direct source/DOM inspection and the supplied browser-check records. Visual spacing, image compositing and physical-device behavior remain outside this review. The detailed heading design is separately reviewed by the title-schema reviewer.
