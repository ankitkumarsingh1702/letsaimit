# 03 — Watermark form

**Reader:** `/root/footer47_reference_orchestrator/reference03_watermark_form`

**Personal evidence:** I personally called `view_image` on `upload/image(20261213-225731).png` and inspected the returned image. I read the full `footer47/BRIEF.md`, native `page-chrome.js` including `footerContents()`/`siteFooter()`, actual `dist/editorial.css` light/dark palette, and §3 typography in `upload/husshdesignguideline(5).txt`. No browser inspection or production changes were performed.

The reference's oversized, dense, dot-textured forms occupy most of the dark upper stage and continue behind the sheet. Their low contrast and partial occlusion make them atmosphere, while the small sheet logo carries the readable identity.

Use the existing exact **LetsAimIt** spelling as one decorative line in bundled Plus Jakarta Sans, weight 800, tight tracking around −0.065em, line-height about 0.85. Favor approximately 88–94% of stage width on desktop, centered horizontally, with its lower quarter obscured by the sheet. Start with an optical clamp around `clamp(4rem, 20cqw, 11rem)` inside a sized stage; tune after seeing the actual bundled font. On phones, prioritize a recognizable word silhouette above the sheet and reduce decorative headroom, not content sizes.

**Prefer LetsAimIt over DM.** LetsAimIt already appears in the authentic linked footer brand and legal company name. DM would introduce a competing monogram absent from the current footer, and two characters would copy the reference's compact outline at the expense of the site's identity. Do not invent an abbreviated logo, slogan, or second brand.

Set the watermark `aria-hidden="true"`, noninteractive, `pointer-events:none`, and independently clipped only within its decorative layer. Keep the readable logo/brand link intact at 24px. Apply the faint dot texture to the glyph fill rather than a dot field across the entire stage. The watermark must never reduce contrast or conceal the proposed four content groups or copyright row.
