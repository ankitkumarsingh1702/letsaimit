# 08 — Column distribution

**Reader:** `/root/footer47_reference_orchestrator/reference08_columns`

**Personal evidence:** I personally called `view_image` on `upload/image(20261213-225731).png` and inspected the returned reference. I read the complete `footer47/BRIEF.md`, native `page-chrome.js` footer functions, actual `dist/editorial.css` palette, and the supplied guideline typography section. The brief’s 24/16/14px roles govern this footer.

The reference uses a small upper-left brand, four aligned columns, narrow vertical rules, and a slim lower row. The columns feel orderly because their first lines share a baseline and their internal rhythm is consistent; their many category labels are not essential to that structure.

The candidate maps well: a compact authentic logo + 24px LetsAimIt row, then four **unheaded** groups: Home/Services at 16px; LetsAimIt Private Limited/Bengaluru, India at 14px; LinkedIn/Email at 14px; Privacy/Back to top at 14px. Keep © 2026 Dhiraj Mishra in the bottom strip. Do not add navigation category names or repeat How I work language.

Start desktop tracks around `1fr 1.35fr 1fr 1fr`, with 20–28px gaps and top alignment. The longer company name deserves more width. Give interactive rows a 44px minimum height; company/location can retain a normal 1.5 line-height instead of artificial button spacing. Align fine rules to the column boundaries and keep them subordinate to text. A 44px brand row followed by 12–20px spacing preserves the reference’s hierarchy without becoming a separate hero.

An integrated brand/company first column would be shorter, but would shift the reference’s brand-above-columns relationship; prefer the candidate when the sheet is wide enough. At tablet widths use a two-by-two grid in source order. On phones retain two columns only while actual words fit comfortably; enlarged text may require one column. Use `min-width:0`, natural wrapping, and content-driven rows, never fixed heights or clipped text. Keep DOM, visual, and keyboard order aligned.
