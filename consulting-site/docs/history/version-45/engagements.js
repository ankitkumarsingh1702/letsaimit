import { sectionTitle } from './section-headings.js';
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function engagementsContents(items) {
  return `<header class="section-heading">${sectionTitle('engage')}<p>Scope, length and fees are set per project once we've talked through the problem.</p></header><div class="engagement-options">${items.map(item => `<article class="engagement-option"><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p></article>`).join('')}</div><div class="engagement-contact"><a class="engagement-cta" href="/#contact">Start a conversation</a></div>`;
}
export const engagementsSection = items => `<section class="section reading engagement-section" id="engage" aria-labelledby="engage-title">${engagementsContents(items)}</section>`;
