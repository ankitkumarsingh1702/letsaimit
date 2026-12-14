const esc=(s='')=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths = {home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>', sun: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5l1.5 1.5M5 19l1.5-1.5M17.5 6.5l1.5-1.5"/>', moon: '<path d="M20.4 14.1A8.5 8.5 0 0 1 9.9 3.6a8.5 8.5 0 1 0 10.5 10.5Z"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>'};
const icon=n=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[n]}</svg>`;

export function headerContents(page, contact) {
  const links=page==='services' ? [['#services','Services'],['#proof','Results'],['#personio','Personio'],['#engage','How I work'],['/#contact','Contact']] : [['#experience','Experience'],['/services/#proof','Results'],['#recommendations','Recommendations'],['#contact','Contact']];
  return `<div class="header-bar">
<a class="header-wordmark" href="/" aria-label="Dhiraj Mishra — home"><span>Dhiraj</span> <span>Mishra</span></a>
<nav class="page-nav" aria-label="Pages"><a href="/"${page==='home'?' aria-current="page"':''}>Home</a><a href="/services/"${page==='services'?' aria-current="page"':''}>Services</a></nav>
<div class="header-controls">
<a class="header-ribbon" href="${page==='services'?'/#contact':'#contact'}" aria-label="Talk to Dhiraj"><span>Talk</span><span class="ribbon-joining-word">to</span><span>Dhiraj</span></a>
<details class="header-menu">
<summary class="menu-toggle" aria-label="Navigation menu" aria-controls="header-menu-panel"><span class="menu-lines" aria-hidden="true"><span></span><span></span><span></span></span></summary>
<nav class="header-menu-panel" id="header-menu-panel" aria-label="Main navigation">
<div class="header-menu-links">${links.map(([href,text])=>`<a href="${href}">${text}</a>`).join('')}</div>
<div class="header-menu-tools"><a class="header-linkedin" href="${esc(contact.linkedin)}"><img src="/assets/brands/linkedin.svg" alt="" width="18" height="18">LinkedIn</a><button class="theme-toggle header-theme" aria-label="Switch to dark appearance" title="Change appearance" type="button"><span class="sun-icon">${icon('sun')}</span><span class="moon-icon">${icon('moon')}</span><span>Appearance</span></button></div>
</nav>
</details>
</div>
</div>`;
}
export const siteHeader=(page,contact)=>`<header class="site-header">${headerContents(page,contact)}</header>`;

export function footerContents(contact) { return `<a class="footer-brand" href="https://letsaimit.com/"><img src="/assets/letsaimit-favicon.svg" width="22" height="22" alt="">LetsAimIt</a><nav class="footer-nav" aria-label="Footer navigation"><a href="/">Home</a><a href="/services/" aria-label="Services — See what I cover">Services</a></nav><div class="social-row"><a class="nav-icon" href="${esc(contact.linkedin)}" aria-label="Dhiraj Mishra on LinkedIn"><img src="/assets/brands/linkedin.svg" alt="" width="18" height="18"></a><a class="nav-icon" href="mailto:${esc(contact.email)}" aria-label="Email Dhiraj Mishra">${icon('mail')}</a><a class="nav-icon" href="#top" aria-label="Back to top">${icon('home')}</a></div><div class="legal-row"><p>© 2026 Dhiraj Mishra<br>LetsAimIt Private Limited<br>Bengaluru, India</p><button type="button" class="privacy-button">Privacy</button></div>`; }
export const siteFooter=contact=>`<footer class="site-footer reading">${footerContents(contact)}</footer>`;
