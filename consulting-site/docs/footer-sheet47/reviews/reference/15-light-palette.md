# 15 — Light palette

**Reader:** `/root/footer47_reference_orchestrator/reference15_light_palette`

**Personal evidence:** I personally called `view_image` on `upload/image(20261213-225731).png` and inspected the displayed reference. I read the complete `footer47/BRIEF.md`, native `page-chrome.js` footer functions, actual light/dark palette in `dist/editorial.css`, and supplied guideline §3 typography. The brief’s 24/16/14px roles override the older scale.

The reference’s identity comes from a near-black inset stage around a bright opaque sheet, with low-contrast lettering behind it. Preserve this tonal relationship using the portfolio’s plum and warm paper rather than copying black, pure white, or the gray presentation surround.

Use footer-local stage `#221C24`, sheet `var(--editorial-card)` (`#FFFAF4`), and retain the surrounding page’s existing `--editorial-paper` (`#FAF6F0`). Keep the sheet opaque, including its shallow notched cap. Use `--editorial-ink` (`#231E20`) for the authentic 24px brand and 16px Home/Services; use `--editorial-muted` (`#574F53`) for 14px company/location, actions, and copyright. Use `--editorial-accent` (`#66254F`) for hover/underline/focus, with the existing 3px focus outline. These choices require no global token changes.

I calculated sRGB contrast against `#FFFAF4`: ink **15.83:1**, muted **7.64:1**, accent **10.42:1**. The existing footer-muted `#70656D` also passes at **5.36:1**, but the stronger core muted token gives small legal text more margin. Never apply opacity to real text or to the sheet as a whole.

Keep faint blush dots confined to the decorative `aria-hidden` LetsAimIt glyphs on the dark stage; they need not meet text contrast. Fine rules can use `--editorial-footer-border`; restrained violet endpoint crosses remain decorative. Keep the candidate brand row, four unheaded groups, and copyright strip in these three semantic sizes. LinkedIn retains its genuine light-theme asset. Avoid honey-filled actions or extra accent blocks: the notch, layering, and restrained rules already supply the reference’s craft without adding new content.
