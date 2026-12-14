export function engagementsContents(items) {
  return `<header class="section-heading">${sectionTitle('engage')}</header><div class="engagement-board">${renderEngagementBrief()}<div class="engagement-workspace">${renderEngagementToolbar()}<div class="engagement-options">${items.map((item, index) => renderEngagementOption(item, index)).join('')}</div></div></div>`;
}
export const engagementsSection = items => `<section class="section reading engagement-section" id="engage" aria-labelledby="engage-title">${engagementsContents(items)}</section>`;
