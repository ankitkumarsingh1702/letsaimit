# 04 — Dotted texture

## Personal evidence

I personally called `view_image` on `upload/image(20261213-225731).png` and inspected the displayed reference. I read the complete `footer47/BRIEF.md`, native `page-chrome.js` including `footerContents()`/`siteFooter()`, `dist/editorial.css` palette declarations, and the supplied guideline’s typography section. The brief’s 24/16/14px roles override that older scale.

## Recommendation

The reference’s dots describe oversized letterforms inside the dark stage; they are not a polka-dot background. Use one existing-identity `LetsAimIt` text span behind the sheet, with `aria-hidden="true"`, `pointer-events: none`, and no link or heading semantics. Keep all real footer content above it on an opaque sheet.

For a crisp, quiet dotted fill, start with `radial-gradient(circle, rgb(242 182 197 / .18) .65px, transparent .8px)` tiled at `3px 3px`, clipped to the text using `background-clip: text` and `-webkit-background-clip: text`. Use bundled Plus Jakarta Sans at weight 800, tight but legible tracking around `-.06em`, and a single line. Scale the decorative word to roughly 86–94% of stage width; allow its lower strokes to disappear behind the sheet. Keep the stage `#221C24` in both themes so dot contrast remains predictable. Adjust opacity after viewing the actual size, without making it compete with the 24px brand link.

Progressively enhance from faint solid lettering (`rgb(242 182 197 / .06)`) so unsupported clipping cannot produce a rectangular dot field. Any fade or clipping belongs to the decorative layer alone. Hide the decoration in forced-colors mode; preserve the real brand link and genuine logo.

The texture adds atmosphere without adding content. Home, Services, LinkedIn, Email, Back to top, Privacy, and the three existing legal lines remain normal, high-contrast, undotted text. No new labels, destinations, or copy are needed.
