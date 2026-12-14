import { sectionTitle } from './section-headings.js';
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function engagementsContents(items) {
  return `<header class="section-heading">${sectionTitle('engage')}</header><div class="engagement-board">${renderEngagementBrief()}<div class="engagement-workspace">${renderEngagementToolbar()}<div class="engagement-options">${items.map((item, index) => renderEngagementOption(item, index)).join('')}</div></div></div>`;
}
export const engagementsSection = items => `<section class="section reading engagement-section" id="engage" aria-labelledby="engage-title">${engagementsContents(items)}</section>`;

function renderEngagementBrief() {
  return `<div class="engagement-brief">
    <p class="engagement-intro"><strong>Scope, length and fees</strong> are set per project once we've talked through the problem.</p>
    <div class="engagement-contact"><a class="engagement-cta" href="/#contact">Start a conversation</a></div>
  </div>`;
}

function renderEngagementToolbar() {
  return `<div class="engagement-toolbar"><p class="engagement-overview">${esc('Four ways to engage.')}</p><div class="engagement-swatches" aria-hidden="true"><span data-engagement-tone="plum"></span><span data-engagement-tone="coral"></span><span data-engagement-tone="violet"></span><span data-engagement-tone="honey"></span></div></div>`;
}

function renderEngagementOption(item, index) {
  const tone = ['plum', 'coral', 'violet', 'honey'][index];
  const titleId = `engagement-option-${index + 1}-title`;
  return `<article class="engagement-option" data-engagement-tone="${tone}" aria-labelledby="${titleId}"><h3 id="${titleId}">${esc(item.title)}</h3><div class="engagement-ribbon"><p>${esc(item.description)}</p></div></article>`;
}
