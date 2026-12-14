function footerColumns(contact) {
  return `${footerNavigation()}
<div class="footer-company footer-column"><p class="footer-company-name">LetsAimIt Private Limited</p><p class="footer-location">Bengaluru, India</p></div>
<div class="social-row footer-column">
<a class="footer-action-link footer-action-link--primary" href="mailto:${esc(contact.email)}" aria-label="Email Dhiraj Mishra">${icon('mail')}<span class="footer-action-label">Email</span></a>
<a class="footer-action-link footer-action-link--secondary" href="${esc(contact.linkedin)}" aria-label="Dhiraj Mishra on LinkedIn"><img class="brand-variant-light" src="/assets/brands/linkedin.svg" alt="" width="18" height="18"><img class="brand-variant-dark" src="/assets/brands/linkedin-white.png" alt="" width="18" height="18"><span class="footer-action-label">LinkedIn</span></a>
</div>
<div class="footer-utility footer-column"><button type="button" class="privacy-button">Privacy</button><a class="footer-back-to-top" href="#top" aria-label="Back to top">${icon('home')}<span>Back to top</span></a></div>`;
}
