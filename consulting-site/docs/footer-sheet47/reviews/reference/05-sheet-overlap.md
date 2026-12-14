# 05 — Sheet overlap

Reader: `/root/footer47_reference_orchestrator/reference05_sheet_overlap`.

## Personal inspection evidence

I personally called `view_image` on `upload/image(20261213-225731).png` and read the full `footer47/BRIEF.md`, native `page-chrome.js` (including `footerContents()` / `siteFooter()`), `dist/editorial.css` palette, and the supplied guideline’s typography section. The current brief’s 24/16/14px roles take precedence over the older seven-step scale.

## Recommendation

The reference sheet sits in front of the lettering, inside the stage, with visible dark side gutters and a very slim dark bottom strip. Its top covers the lettering’s lower portion; it does not float beneath an isolated wordmark. Preserve that physical relationship with an absolutely positioned, noninteractive `aria-hidden` LetsAimIt decoration behind a **normal-flow sheet**. Let roughly the lower quarter of the glyph area continue under the sheet. Avoid absolute positioning or a fixed height on real content.

For a 1152px maximum stage and 960px maximum sheet, the 83% sheet ratio closely matches the reference. Start with 10–11rem exposed decorative headroom, 1–1.5rem below the sheet, and 2rem sheet padding; reduce headroom to 5–6rem and padding to 1–1.25rem on phones. These are starting dimensions for visual verification, not measured requirements.

The candidate 24px brand row followed by four unheaded groups is coherent if the brand row stays compact: 44px minimum target and about 12px before the columns. Home/Services use 16px; company/location, LinkedIn/Email, Privacy/Back to top and copyright use 14px. Keep copyright separated by one fine rule, without adding another large spacing band.

Use warm `#FFFAF4` / dark `#2E272D` for the sheet against `#221C24`. Apply the notch to a decorative sheet edge, so enlarged text and focus outlines remain visible. Clip only atmospheric lettering, never footer content.
