# Plain Services revision

The latest instruction replaces the illustrated Services layout with ordinary editorial text sections. This revision starts from published version 30, commit `fcabbddb9b2cbcdf6312a9d6a5bf3053df2ea323`, and changes only `#services` on `/services/`.

## What changed

Strategy, Systems and Transformation retain their original introductions, nine service titles and 27 deliverables. Every deliverable renders directly. The price-book, quote-to-invoice and data-migration UI illustrations and their layout wrappers are removed. Normal title/list rows use the same 760px rail as the surrounding sections and stack into a single reading column on phones.

The section uses the existing warm paper/grain and shared Plus Jakarta Sans. Main titles remain 24px desktop / 22px phone; category and service titles are 16px; supporting copy is 14px. Small category underlines and section rules provide separation without card surfaces, shadows, added illustrations or fixed-height gaps.

## Runtime source

- `services.js`: open semantic category and service markup.
- `dist/services-editorial.css`: scoped typography, text-row layout and responsive flow.
- `dist/pages.css`: adds Services to the existing shared 760px reading-rail rule.
- `dist/services/index.html`: generated from the current native source.

The React export mirrors the renderer and styles. Its scope gate compares all Home body markup and all Services-page content outside `#services` with version 30, and checks service copy, anchors and the 46 unchanged assets/styles. Its preservation gate separately compares the native and React output for both routes and all 48 shared assets/styles.

## Evidence

- [Build verification](build-verification.json): both builds, 15 existing behavior tests and native/React preservation.
- [Browser verification](browser-verification.json): six measured cases at 320, 390, 768 and 1280px, including dark mode, enlarged text and script-disabled reading.
- [Reference synthesis](reference-summary.md): 24 individual image-reference reviews.
- [Design synthesis](design/design-summary.md): 14 font, texture, alignment and restrained-design reviews.
- [Clarity synthesis](clarity/clarity-summary.md): eight first-visitor and spacing reviews.
- [Combined review roster](review-summary.json): actual agents, evidence limits and counts.
- [Release gate](release-gate.md): independent integration review before publication.

The viewport harness is retained under `viewport-harness/` as test provenance and is excluded from production output. Browser geometry is not a physical-device, screenshot or complete accessibility certification. Local screenshot capture timed out; the matching React export records the separate public-site check and release identity after publication.
