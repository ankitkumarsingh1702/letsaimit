# Independent logo scope and cascade review

Reviewed 13 December 2026 against native v37 HEAD `eedbd0e8779efe553a7c19d206c592139b028858`.

**Verdict: source review passes. No blocking code/cascade defect found in the requested logo changes.** Production files were not changed by this reviewer. Browser rendering and builds were not rerun; root owns those checks.

## Scope preservation

- `build.mjs` diff changes only brand asset mapping/helper markup and dimensions. No hero markup, typography, copy, CTAs, or behavior changed there.
- Generated home hero section is byte-for-byte identical to v37. Generated home header is also byte-for-byte identical to v37.
- `page-chrome.js` changes only the footer LinkedIn image pair. Home/Services navigation, destinations, and header behavior remain untouched.
- Generated Services `<main>` is byte-for-byte identical to v37, preserving service names, open details, results, Personio claims and working-method content.
- `experience-gallery-data.js` changes only DocuSign/Intuit logo URLs and intended dimensions. Career data and employer claims remain unchanged.
- `recommendations.js` changes only logo sources, wordmark/theme classes and image dimensions. Authors, quotation text, selection indices, accessibility labels, controls and recommendation behavior are preserved.
- The three CSS diffs concern logo geometry, theme variants, brand-tile presentation and the narrow recommendation selector fallback. No section-title or general typography changes were found.

## Theme and cascade checks

1. The default `#main .brand-variant-dark` / footer equivalent hides reversed images. Dark-root selectors then hide the light image and display the reversed image. No inspected later rule overrides these display values.
2. `editorial.css` loads after `style.css`. The new footer LinkedIn `filter:none` rule has equal specificity to the old dark social-image filter and wins through later source order. The official white asset is therefore not grayscale-inverted again.
3. Work-strip DocuSign and Salesforce overrides are more specific than old generic `.brand-chip img` / compact-media dimensions. The new later background/padding reset also wins over the old dark brand-chip styling.
4. Recommendation wordmark rules override the square-image sizing rule: `height:auto`, controlled width and `object-fit:contain` preserve actual logo proportions. The later Intuit width rule is intentionally more specific.
5. Intuit keeps the same authentic lowercase blue asset across themes; its recommendation tile has an explicit light blush surface. No older uppercase variant is mixed in.
6. Career Intuit and DocuSign use explicit widths with automatic height; Bristlecone gains a larger 60cqi cap. The generic contain/max-height behavior is retained. No reviewed wide wordmark is stretched into a square in an existing rendered placement.
7. At the existing `rec-selectors` container threshold of 14rem, selector tiles grow from 44px to 72px. This is a deliberate logo-legibility presentation adjustment affecting the narrow/text-zoom fallback. The existing full-row layout and name wrapping remain intact. Root should include that narrow layout in visual checks; this source review does not claim measured viewport results.

## Paths and native/React alignment

All 15 distinct logo asset paths referenced by generated Home HTML exist. All 2 logo asset paths referenced by Services HTML exist.

The following native/React pairs were checked and are byte-identical:

- Career gallery data.
- Shared page chrome and recommendations renderer.
- `editorial.css`, `experience-gallery.css`, `recommendations-editorial.css`.
- New Intuit SVG, DocuSign SVG, DocuSign white SVG, LinkedIn white PNG.

The React WorkStrip uses the same DocuSign theme pair and Salesforce dimensions as native. Actual React recommendations import the reviewed shared recommendation renderer. `git diff --check` reports no whitespace errors.

## Release cleanup note

At review time, `dist/__logo-audit38.html` remains an untracked temporary audit page. Root should remove/exclude it before final publication. This is the only concrete cleanup item identified; it is not a logo implementation defect.
