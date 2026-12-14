# 19 — Tablet reflow

**Reader:** `/root/footer47_reference_orchestrator/reference19_tablet`

**Personal evidence:** I personally called `view_image` on `upload/image(20261213-225731).png` and inspected the returned reference. I read the full `footer47/BRIEF.md`, updated `IMPLEMENTATION-CONTRACT.md`, native `page-chrome.js` footer functions, actual `dist/editorial.css` palette, guideline §3 typography, and relevant `dist/style.css`/`dist/pages.css` container rules. No browser testing or production edits.

The reference’s four-column alignment should become a calm two-by-two grid at medium widths. Keep the compact 24px LetsAimIt row above it; source order remains Home/Services, company/location, LinkedIn/Email, Privacy/Back to top. This places navigation and company details across the first row, actions across the second. Retain copyright below the horizontal rule, without extra headings or repeated copy.

Use available footer width rather than viewport labels. The inherited `.reading` and `.paper` constraints otherwise produce narrower content than a nominal tablet viewport; reset those only on the footer as contracted. Keep each group `min-width:0`, allow natural company-name wrapping, and use approximately 20–28px row gaps. Remove desktop vertical rules/crosses in this two-column arrangement. Preserve rem-based 24/16/14 roles and minimum 44px targets.

Maintain an inset sheet around 88–92% of the stage at medium widths, modest decorative headroom around 7–9rem, and the shallow 6–8px notch. The sheet height follows content. The giant dotted LetsAimIt remains separately clipped decoration.

**Threshold concern:** The named query container is the outer footer, not the usable grid. At a 16rem/256px footer, a 92% sheet minus 16px padding per side leaves about 203px; a 16px gap gives roughly 94px per column. Thus the 16rem threshold is provisional, especially for icon-plus-label Back to top. Preserve action wrapping or raise that breakpoint after actual measurement. The 54rem four-column threshold is suitably conservative for tablet widths; do not force four columns merely because the viewport exceeds 768px.
