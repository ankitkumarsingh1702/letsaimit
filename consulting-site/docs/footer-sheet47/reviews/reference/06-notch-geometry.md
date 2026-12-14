# Reader 06 — Notch geometry

**Personal inspection evidence:** I called `view_image` on `upload/image(20261213-225731).png` and personally read the full `footer47/BRIEF.md`, native `page-chrome.js` (including `footerContents()` and `siteFooter()`), `dist/editorial.css` light/dark palette declarations, and guideline §3 typography. No browser or production changes.

The reference notch is a broad, shallow central depression, not a cut-out tab. The sheet spans approximately x106–629; its outer top is y553 and central top y560. Each outer shoulder stays level for roughly 26% of sheet width; a short diagonal descends over another 4%; the central 40% stays lower. This understated geometry helps the dark stage and oversized lettering remain visually continuous behind the sheet.

**Concrete mapping:** Give the portfolio sheet a 6–12px deep notch, with top-edge coordinates near `0,0 → 26%,0 → 30%,depth → 70%,depth → 74%,0 → 100%,0`. Keep this depth small even on a 960px sheet; a deep V or curved scoop would change the reference. At 320px, use about 6px depth and retain the same percentages.

Implement the shaped upper edge as an empty, absolutely positioned `::before` cap above an ordinary rectangular content box. Clip only this decorative cap. Keep the real sheet and its focus outlines unclipped, with ordinary padding and auto height; reserve at least 24px between the recessed edge and the brand’s target.

Use the same warm card fill (`#FFFAF4` light; `#2E272D` dark) for cap and sheet over the `#221C24` stage. The 24px authentic LetsAimIt brand row can precede four unheaded groups: Home/Services at 16px; company/location, LinkedIn/Email, Privacy/Back to top at 14px; copyright remains 14px below. The notch must not force extra headings, copy, or fixed-height content. Huge dotted LetsAimIt stays behind the cap and sheet as `aria-hidden` decoration.
