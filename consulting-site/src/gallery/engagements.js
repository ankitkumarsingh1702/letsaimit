import { sectionTitle } from './section-headings.js';
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function engagementsContents(items) {
  return `<header class="section-heading">${sectionTitle('engage')}</header><div class="engagement-board">${renderEngagementBrief()}<div class="engagement-workspace">${renderEngagementToolbar()}<div class="engagement-options">${items.map((item, index) => renderEngagementOption(item, index)).join('')}</div></div></div>`;
}
export const engagementsSection = items => `<section class="section reading engagement-section" id="engage" aria-labelledby="engage-title">${engagementsContents(items)}</section>`;

function renderEngagementBrief() {
  return `<div class="engagement-brief">
    <p class="engagement-intro"><strong>Scope, length and fees</strong> are set per project once we've talked through the problem.</p>
    <div class="engagement-contact"><a class="engagement-cta" href="https://calendar.app.google/U41uRb5JkxNTtpQ98" target="_blank" rel="noopener noreferrer">Book a call</a></div>
  </div>`;
}

function renderEngagementToolbar() {
  return `<div class="engagement-toolbar"><p class="engagement-overview">Six ways to engage. Select one for timing and deliverables.</p><div class="engagement-swatches" aria-hidden="true"><span data-engagement-tone="plum"></span><span data-engagement-tone="coral"></span><span data-engagement-tone="violet"></span><span data-engagement-tone="honey"></span></div></div>`;
}

function renderEngagementOption(item, index) {
  const tones = ['plum', 'coral', 'violet', 'honey'];
  const tone = tones[index % tones.length];
  const titleId = `engagement-option-${index + 1}-title`;
  return `<details class="engagement-option" data-engagement-tone="${tone}">
    <summary class="engagement-summary"><h3 class="engagement-summary-heading"><span class="engagement-option-title" id="${titleId}">${esc(item.title)}</span> <span class="engagement-ribbon"><span class="engagement-description">${esc(item.description)}</span></span></h3></summary>
    <div class="engagement-detail"><dl class="engagement-timing"><dt>Timing</dt><dd>${esc(item.timing)}</dd></dl><div class="engagement-deliverables"><p class="engagement-detail-label">Deliverables</p><ul>${item.deliverables.map(deliverable => `<li>${esc(deliverable)}</li>`).join('')}</ul></div></div>
  </details>`;
}
