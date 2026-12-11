// Revenue-only editorial notes. Live text and native disclosures remain usable
// without JavaScript; the paper artwork never contains generated text.
import { sectionTitle } from './section-headings.js';
const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export const revenueIssues = [
  { id: 'quotes', title: 'Quotes take too long', description: 'Sales teams wait for approvals, and buyers wait for quotes.', icon: 'quote' },
  { id: 'pricing', title: 'Pricing is hard to change', description: 'Every price or package change needs help from engineering.', icon: 'price' },
  { id: 'partners', title: 'Partners order by email', description: 'Partners use separate emails and spreadsheets to place orders.', icon: 'mail' },
  { id: 'invoices', title: 'Invoices do not match contracts', description: 'Contract changes do not reach billing. Finance fixes the differences by hand.', icon: 'invoice' },
  { id: 'migration', title: 'System changes lose data', description: 'Contract history, customer value and tax data can go missing when systems change.', icon: 'data' },
  { id: 'mergers', title: 'A merger leaves systems separate', description: 'Teams still use different systems, prices and customer records after a merger.', icon: 'systems' },
];

export const revenueIntro = 'Six problems I help software teams fix.';
export const revenueNotchPath = 'M.04 0H.96Q1 0 1 .03V.79Q1 .83 .95 .83H.85Q.8 .83 .8 .88V.97Q.8 1 .76 1H.04Q0 1 0 .97V.03Q0 0 .04 0Z';
export const revenueDefinitions = `<svg class="revenue-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs><clipPath id="revenue-paper-notch" clipPathUnits="objectBoundingBox"><path d="${revenueNotchPath}"/></clipPath></defs></svg>`;

const iconPaths = {
  quote: '<path d="M8 3H4v18h13v-5M8 3v4h9V3H8Z"/><path d="M7 11h6M7 15h3"/><circle cx="17" cy="13" r="4"/><path d="M17 11v2l1.5 1"/>',
  price: '<path d="M3 4h8l10 10-7 7L3 10V4Z"/><circle cx="7.5" cy="7.5" r="1"/><path d="m12 12 4 4M12 16l4-4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6M3 17l6-5M21 17l-6-5"/>',
  invoice: '<path d="M4 3h11v18l-2-1.5L11 21l-2-1.5L7 21l-3-1V3Z"/><path d="M7 7h5M7 11h4M7 15h4M18 5h3v13h-3M18 10h3M18 14h3"/>',
  data: '<ellipse cx="9" cy="5" rx="6" ry="2.5"/><path d="M3 5v10c0 1.4 2.7 2.5 6 2.5M15 5v5M3 10c0 1.4 2.7 2.5 6 2.5"/><path d="M13 17h8m-3-3 3 3-3 3"/>',
  systems: '<rect x="2" y="4" width="7" height="7" rx="1.5"/><rect x="15" y="13" width="7" height="7" rx="1.5"/><path d="M5.5 11v5.5H11M18.5 13V7.5H13M10 5l2 5M10 14l2 5"/>',
};

export function revenueIcon(kind) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${iconPaths[kind]}</svg>`;
}

function connector(index) {
  if (index === revenueIssues.length - 1) return '';
  const path = index % 2 ? 'M8 57C21 32 42 18 76 13M65 8l11 5-7 9' : 'M8 10C21 34 43 48 76 53M65 58l11-5-7-9';
  return `<svg class="revenue-connector" viewBox="0 0 84 68" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${path}"/></svg>`;
}

export function revenueNote(issue, index) {
  const titleId = `revenue-${issue.id}-title`;
  const bodyId = `revenue-${issue.id}-description`;
  return `<li class="revenue-note-slot" data-tone="${esc(issue.id)}"><details class="revenue-note" open><summary class="revenue-summary" aria-controls="${bodyId}"><h3 class="revenue-note-heading" id="${titleId}"><span class="revenue-index" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span><span class="revenue-title-text">${esc(issue.title)}</span><span class="revenue-note-icon" aria-hidden="true">${revenueIcon(issue.icon)}</span></h3></summary><p class="revenue-description" id="${bodyId}">${esc(issue.description)}</p></details>${connector(index)}</li>`;
}

export function revenueSection() {
  return `<section class="section reading revenue-story" id="leaks" aria-labelledby="leaks-title"><header class="section-heading">${sectionTitle('leaks')}<p class="revenue-intro">${revenueIntro}</p></header>${revenueDefinitions}<ol class="revenue-notes" role="list">${revenueIssues.map(revenueNote).join('')}</ol></section>`;
}
