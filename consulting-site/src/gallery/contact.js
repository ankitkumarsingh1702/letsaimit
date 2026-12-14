import { sectionTitle } from './section-headings.js';
import { contactProcessingNoticeMarkup } from '../data/contact-policy.js';

const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const mailIcon = '<svg class="contact-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
const copyIcon = '<svg class="contact-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/></svg>';

export function contactContents(contact) {
  return `<header class="section-heading">${sectionTitle('contact')}</header>
<div class="contact-surface">
  <form id="contact-form" method="post" aria-labelledby="contact-title" aria-describedby="contact-privacy-note">
    <fieldset disabled>
      <div class="form-two">
        <label class="contact-field" for="contact-name">Name<input id="contact-name" name="name" type="text" autocomplete="name" required maxlength="100"></label>
        <label class="contact-field" for="contact-company">Company<input id="contact-company" name="company" type="text" autocomplete="organization" maxlength="140"></label>
      </div>
      <label class="contact-field" for="contact-email">Work email<input id="contact-email" name="email" type="email" autocomplete="email" required maxlength="200"></label>
      <label class="contact-field" for="contact-message">How can I help?<textarea id="contact-message" name="message" rows="4" required maxlength="5000"></textarea></label>
      ${contactProcessingNoticeMarkup}
      <div class="contact-form-actions">
        <button class="button form-submit" type="submit">Send message</button>
        <p class="form-status" id="form-status" role="status" aria-live="polite" aria-atomic="true"></p>
      </div>
    </fieldset>
  </form>
</div>
<div class="contact-direct">
  <a class="contact-direct-link" href="${esc(contact.linkedin)}" rel="me" aria-label="Dhiraj Mishra on LinkedIn"><img class="brand-variant-light" src="/assets/brands/linkedin.svg" alt="" width="18" height="18"><img class="brand-variant-dark" src="/assets/brands/linkedin-white.png" alt="" width="18" height="18"><span>LinkedIn</span></a>
  <a class="contact-direct-link" href="mailto:${esc(contact.email)}" aria-label="Email Dhiraj Mishra: ${esc(contact.email)}">${mailIcon}<span>Email</span></a>
  <button class="copy-email" data-email="${esc(contact.email)}" type="button" aria-label="Copy email address">${copyIcon}</button>
</div>`;
}

export const contactSection = contact => `<section class="section reading contact-section contact-editorial" id="contact" aria-labelledby="contact-title">${contactContents(contact)}</section>`;
