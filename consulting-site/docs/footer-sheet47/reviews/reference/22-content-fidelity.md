# 22 — Content fidelity

**Reader:** `/root/footer47_reference_orchestrator/reference22_content_fidelity`

**Personal evidence:** I personally called `view_image` on `upload/image(20261213-225731).png` and inspected the displayed reference. I read the complete `footer47/BRIEF.md`, current `IMPLEMENTATION-CONTRACT.md`, native `page-chrome.js` footer functions, actual `dist/editorial.css` palette, and supplied guideline §3 typography. I also read the existing Privacy hook in `dist/app.js`. No browser tests or production edits were performed.

The reference supplies the stage, overlapping notched sheet, aligned columns, and lower strip. Its Sitemap/Help/Legal/Connect labels, extra destinations, two CTA labels, logo, and promotional caption supply no content for this portfolio.

The proposed mapping preserves meaning: authentic 22px `/assets/letsaimit-favicon.svg` with 24px **LetsAimIt** linked to `https://letsaimit.com/`; four unheaded groups containing **Home** `/` and **Services** `/services/` at 16px, company/location, LinkedIn/Email, and Privacy/Back to top at 14px. Keep nav `aria-label="Footer navigation"` and Services `aria-label="Services — See what I cover"` exactly.

Preserve escaped `contact.linkedin` and `mailto:${esc(contact.email)}`, plus accessible names **Dhiraj Mishra on LinkedIn** and **Email Dhiraj Mishra**. Retain both genuine LinkedIn image paths and `brand-variant-light`/`brand-variant-dark`; retain the existing mail icon. Visible LinkedIn/Email labels clarify existing actions without adding destinations. **Back to top** must still target `#top`, even though the footer gains `id="footer"`.

Keeping **LetsAimIt Private Limited** and **Bengaluru, India** together in the support column and **© 2026 Dhiraj Mishra** in the slim lower strip preserves all three legal strings exactly once. Privacy remains `button[type="button"].privacy-button`: the existing script selects that class and opens `#privacy-dialog`. Do not turn it into a new policy link or rename its hook.

No material contract conflict. Main hazards are dropping `esc()`, losing theme asset classes, substituting the new footer ID for Back to top, or copying reference taxonomy/CTA text. Decorative LetsAimIt must remain `aria-hidden`. Add no slogans, legal claims, or duplicated scope/length/fees language from How I work.
