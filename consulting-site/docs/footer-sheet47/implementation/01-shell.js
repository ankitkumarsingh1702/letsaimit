export function footerContents(contact) {
  return `<div class="footer-stage">
<div class="footer-atmosphere" aria-hidden="true"><span class="footer-watermark">LetsAimIt</span></div>
<div class="footer-sheet">
<div class="footer-brand-row">${footerBrand()}</div>
<div class="footer-columns">${footerColumns(contact)}</div>
${footerLegal()}
</div>
</div>`;
}

export const siteFooter = contact => `<footer class="site-footer reading" id="footer">${footerContents(contact)}</footer>`;
