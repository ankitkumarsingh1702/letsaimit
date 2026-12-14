import { sectionTitle } from './section-headings.js';

const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const envelope = '<svg viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false"><rect x="11" y="17" width="42" height="31" rx="5" fill="currentColor" fill-opacity=".13"/><path d="M14 21 29 33a5 5 0 0 0 6 0l15-12M12 45l15-13m25 13L37 32" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><rect x="11" y="17" width="42" height="31" rx="5" stroke="currentColor" stroke-width="2.1"/></svg>';
const chevron = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"/></svg>';

export function contactContents(contact) {
  return `<header class="section-heading">${sectionTitle('contact')}<p>Tell me about your systems and what you need help with. I reply personally.</p></header>
<div class="contact-scene">
  <div class="contact-fold-art" aria-hidden="true"><svg viewBox="0 0 900 140" fill="none" focusable="false"><path d="M32-40 390 118a145 145 0 0 0 120 0L868-40M0 140 260 20m640 120L640 20" stroke="currentColor" stroke-width="2"/><path d="M0 122h900M60 140V-20m780 160V-20" stroke="currentColor" stroke-width="1"/></svg></div>
  <div class="contact-grid">
    <div class="contact-brand-panel">
      <div class="contact-identity"><h3>Dhiraj Mishra</h3><p>Independent advisor</p></div>
      <div class="contact-brand-bottom"><p>I help software companies connect pricing, sales quotes and billing.</p><a class="contact-parent" href="https://letsaimit.com/"><img src="/assets/letsaimit-favicon.svg" alt="" width="24" height="24">LetsAimIt</a></div>
    </div>
    <div class="contact-utility-panel">
      <span class="contact-mail-badge" aria-hidden="true">${envelope}</span>
      <div class="contact-utility-top">
        <nav class="contact-explore" aria-label="Explore Dhiraj’s work"><p class="contact-mini-title">Explore</p><a href="/services/">Services</a><a href="/services/#proof">Results</a><a href="#experience">Work experience</a></nav>
        <div class="contact-connect"><p class="contact-mini-title">Connect</p><a href="${esc(contact.linkedin)}">LinkedIn</a><button class="copy-email text-link" data-email="${esc(contact.email)}" type="button">Copy email</button></div>
      </div>
      <div class="contact-write-area">
        <a class="email-address" href="mailto:${esc(contact.email)}">${esc(contact.email)}</a>
        <noscript><p>Please use the email address above to write to Dhiraj.</p></noscript>
        <details class="full-detail contact-compose"><summary><span>Write a note</span><span class="contact-chevron" aria-hidden="true">${chevron}</span></summary><form id="contact-form"><fieldset disabled><div class="form-two"><label>Name<input name="name" autocomplete="name" required maxlength="100" placeholder="Your name"></label><label>Company<input name="company" autocomplete="organization" maxlength="140" placeholder="Company name"></label></div><label>Work email<input name="email" autocomplete="email" type="email" required maxlength="200" placeholder="you@company.com"></label><label>How can I help?<textarea name="message" rows="4" required maxlength="5000" placeholder="Tell me about the problem"></textarea></label><button class="button form-submit" type="submit">Prepare email</button><p class="form-explainer">Opens a draft in your email app. You review it and press send.</p><p class="form-status" id="form-status" role="status"></p><button class="text-link copy-message" type="button" hidden>Copy the full message</button></fieldset></form></details>
      </div>
    </div>
  </div>
</div>`;
}

export const contactSection = contact => `<section class="section reading contact-section contact-editorial" id="contact" aria-labelledby="contact-title">${contactContents(contact)}</section>`;
