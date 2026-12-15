const esc=(s='')=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths = {home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>', sun: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5l1.5 1.5M5 19l1.5-1.5M17.5 6.5l1.5-1.5"/>', moon: '<path d="M20.4 14.1A8.5 8.5 0 0 1 9.9 3.6a8.5 8.5 0 1 0 10.5 10.5Z"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>'};
const icon=n=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[n]}</svg>`;

export function headerContents(page, contact) {
  return `<div class="header-bar">
<a class="header-wordmark" href="/" aria-label="Dhiraj Mishra — home"><span>Dhiraj</span> <span>Mishra</span></a>
<nav class="page-nav" aria-label="Pages"><a href="/"${page==='home'?' aria-current="page"':''}>Home</a><a href="/services/"${page==='services'?' aria-current="page"':''}>Experience</a></nav>
<div class="header-controls">
<a class="header-ribbon" href="${page==='services'?'/#contact':'#contact'}" aria-label="Talk to Dhiraj"><span>Talk</span><span class="ribbon-joining-word">to</span><span>Dhiraj</span></a>
<button class="theme-toggle nav-icon" aria-label="Switch to dark appearance" title="Change appearance" type="button"><span class="sun-icon">${icon('sun')}</span><span class="moon-icon">${icon('moon')}</span></button>
</div>
</div>`;
}
export const siteHeader=(page,contact)=>`<header class="site-header">${headerContents(page,contact)}</header>`;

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

function footerBrand() {
  return `<a class="footer-brand" href="https://letsaimit.com/"><img src="/assets/letsaimit-favicon.svg" width="22" height="22" alt=""><span class="footer-brand-name">LetsAimIt</span></a>`;
}

function footerNavigation() {
  return `<nav class="footer-nav footer-column" aria-label="Footer navigation"><a href="/">Home</a><a href="/services/" aria-label="Work experience — See my background">Experience</a></nav>`;
}

function footerColumns(contact) {
  return `${footerNavigation()}
<div class="footer-company footer-column"><p class="footer-company-name">LetsAimIt Private Limited</p><p class="footer-location">Bengaluru, India</p></div>
<div class="social-row footer-column">
<a class="footer-action-link footer-action-link--primary" href="mailto:${esc(contact.email)}" aria-label="Email Dhiraj Mishra">${icon('mail')}<span class="footer-action-label">Email</span></a>
<a class="footer-action-link footer-action-link--secondary" href="${esc(contact.linkedin)}" aria-label="Dhiraj Mishra on LinkedIn"><img class="brand-variant-light" src="/assets/brands/linkedin.svg" alt="" width="18" height="18"><img class="brand-variant-dark" src="/assets/brands/linkedin-white.png" alt="" width="18" height="18"><span class="footer-action-label">LinkedIn</span></a>
</div>
<div class="footer-utility footer-column"><button type="button" class="privacy-button">Privacy</button><a class="footer-back-to-top" href="#top" aria-label="Back to top">${icon('home')}<span>Back to top</span></a></div>`;
}

function footerLegal() {
  return `<div class="legal-row"><p class="footer-copyright">© 2026 Dhiraj Mishra</p></div>`;
}
