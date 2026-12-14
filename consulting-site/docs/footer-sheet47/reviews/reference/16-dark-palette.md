# 16 — Dark palette

**Reader:** `/root/footer47_reference_orchestrator/reference16_dark_palette`

**Personal evidence:** I personally called `view_image` on `upload/image(20261213-225731).png` and inspected the displayed reference. I read the complete `footer47/BRIEF.md`, native `page-chrome.js` footer functions, actual `dist/editorial.css` palette declarations, and the supplied guideline typography section. I also calculated the contrast pairs below from the supplied hex values; no browser checks or production changes were performed.

The reference separates its overlapping sheet strongly from the dark stage. In dark mode, preserve the geometry with a fixed `#221C24` stage and opaque `var(--editorial-card)` sheet (`#2E272D`). Their calculated surface contrast is only 1.15:1, so use the existing subtle rose border (`rgb(234 201 215 / .18)`) around the sheet/cap and retain clear dark gutters. A restrained top-edge highlight can clarify the shallow notch. Do not brighten the entire sheet to imitate the reference's white.

Use current palette tokens locally: primary ink `#FFF8F5` (13.85:1 on the sheet), muted support `#D6C9D1` (9.09:1), accent/focus `#F2B6C5` (8.50:1). Existing footer muted `#B7AAB3` also passes at 6.52:1. Keep essential text opaque. Fine rules can use `--editorial-footer-border`; endpoint crosses should remain subdued decoration. Large dotted LetsAimIt can use faint blush at roughly 15–18% opacity over the stage, isolated behind the opaque sheet and `aria-hidden`.

Keep the authentic 24px brand row, Home/Services at 16px, and company/location, LinkedIn/Email, Privacy/Back to top, and copyright at 14px. Preserve `/assets/brands/linkedin-white.png` and the existing theme-variant classes. Resolve colors through the current `data-theme` tokens so manual choice and OS initialization continue unchanged. No new global palette, color-scheme rules, category headings, or extra footer claims are needed.
