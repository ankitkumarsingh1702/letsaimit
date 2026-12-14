import { sectionTitle } from './section-headings.js';

const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const roleCopy = value => esc(String(value).replace(/\s*·\s*/g, ', '));
// The marks describe the existing work context. The people, not their employers,
// are the authors of these recommendations. No synthetic portraits are used.
const contexts = [
  { mark: 'pebl.png', tone: 'honey' },
  { mark: 'salesforce-original.svg', tone: 'orchid' },
  { mark: 'salesforce-original.svg', tone: 'blush' },
  { mark: 'docusign.svg', dark: 'docusign-white.svg', wordmark: 'docusign', tone: 'honey' },
  { initials: 'DB', tone: 'orchid' },
  { mark: 'intuit.svg', wordmark: 'intuit', tone: 'blush' },
];
const icon = path => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${path}</svg>`;
const previous = icon('<path d="m14 6-6 6 6 6"/>');
const next = icon('<path d="M5 12h14m-6-6 6 6-6 6"/>');
const quotation = icon('<path d="M9 6H4v6h5v-6ZM4 18c3 0 5-2 5-6M20 6h-5v6h5v-6Zm-5 12c3 0 5-2 5-6"/>');

function selector(person, index) {
  const context = contexts[index];
  const visual = context.mark
    ? `<img${context.wordmark?` class="rec-wordmark${context.dark?' brand-variant-light':''}"`:''} src="/assets/brands/${context.mark}" alt="" width="${context.wordmark==='intuit'?266:context.wordmark?70:52}" height="${context.wordmark==='intuit'?84:context.wordmark?15:52}" decoding="async">${context.dark?`<img class="rec-wordmark brand-variant-dark" src="/assets/brands/${context.dark}" alt="" width="70" height="15" decoding="async">`:''}`
    : `<span class="rec-initials" aria-hidden="true">${context.initials}</span>`;
  return `<button class="rec-selector rec-selector--${context.tone}${context.wordmark?` rec-selector--${context.wordmark}`:''}" type="button" data-rec-index="${index}" aria-controls="recommendation-${index + 1}" aria-pressed="false" aria-label="Read recommendation from ${esc(person.name)}"><span class="rec-tile">${visual}</span><span class="rec-selector-name">${esc(person.name)}</span></button>`;
}

function recommendation(person, index) {
  return `<figure class="rec-quote" id="recommendation-${index + 1}" aria-labelledby="recommendation-author-${index + 1}"><blockquote><p>“${esc(person.quote)}”</p></blockquote><figcaption class="rec-attribution"><strong id="recommendation-author-${index + 1}">${esc(person.name)}</strong><span class="rec-role">${roleCopy(person.role)}</span></figcaption></figure>`;
}

export function recommendationsContents(testimonials, href, linkText) {
  return `<header class="section-heading">${sectionTitle('recommendations')}<p>Recommendations from colleagues in finance, product and program leadership.</p></header>
<div class="rec-composer" data-recommendation-reader>
  <div class="rec-content">
    <div class="rec-topline"><span class="rec-emblem" aria-hidden="true">${quotation}</span><span class="rec-source">From LinkedIn</span></div>
    <div class="rec-selectors" data-rec-selectors role="group" aria-label="Choose a colleague" hidden>${testimonials.map(selector).join('')}</div>
    <div class="rec-stage" data-rec-stage>${testimonials.map(recommendation).join('')}</div>
  </div>
  <div class="rec-toolbar">
    <button class="rec-control rec-previous" data-rec-previous type="button" aria-label="Previous recommendation" title="Previous recommendation" hidden>${previous}</button>
    <span class="rec-position" data-rec-position aria-label="Recommendation 1 of ${testimonials.length}" hidden>1 of ${testimonials.length}</span>
    <a class="rec-link" href="${esc(href)}">${esc(linkText)}</a>
    <button class="rec-control rec-next" data-rec-next type="button" aria-label="Next recommendation" title="Next recommendation" hidden>${next}</button>
  </div>
</div>`;
}

export const recommendationsSection = (testimonials, href, linkText) => `<section class="section reading recommendations-editorial" id="recommendations" aria-labelledby="recommendations-title">${recommendationsContents(testimonials, href, linkText)}</section>`;
