import { sectionTitle } from './section-headings.js';

const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const balancedCopy = value => esc(value).replace(/(service agreements|sales-led one\.)$/, '<span class="result-phrase">$1</span>');
const groups = [
  { id: 'salesforce', name: 'Salesforce', tone: 'orchid', logo: 'salesforce-original.svg', entries: [
    { index: 0, id: 'result-salesforce', label: 'Slack invoice contracts migrated' },
    { index: 4, id: 'result-salesforce-automation', label: 'Enterprise deals automated' },
  ] },
  { id: 'docusign', name: 'DocuSign', tone: 'blush', logo: 'docusign.svg', entries: [
    { index: 1, id: 'result-docusign', label: 'Average partner order time' },
  ] },
  { id: 'pebl', name: 'Pebl', tone: 'honey', logo: 'pebl.png', entries: [
    { index: 2, id: 'result-pebl', label: 'Time to quote' },
    { index: 3, id: 'result-pebl-self-serve', label: 'Signed master service agreements' },
  ] },
  { id: 'intuit', name: 'Intuit', tone: 'coral', logo: 'intuit.svg', entries: [
    { index: 5, id: 'result-intuit', label: 'Finance time saved' },
  ] },
];

const pin = '<span class="result-pin" aria-hidden="true"><i class="result-pin-foot"></i><i class="result-pin-neck"></i><i class="result-pin-cap"></i></span>';
const logo = (file, company) => `<span class="result-logo-tile" data-brand="${esc(company)}" aria-hidden="true"><img src="/assets/brands/${esc(file)}" alt="" width="80" height="44" loading="lazy" decoding="async"></span>`;
function metricValue(value) {
  if (value === '3 days → <1 hr') return '<span>3 days</span> <span>→ &lt;1 hr</span>';
  if (value === '240 hrs / qtr') return '<span>240 hrs</span> <span>/ qtr</span>';
  if (value === '$4.2B AOV') return '<span>$4.2B</span> <span>AOV</span>';
  return esc(value);
}
const metric = (value, label, id = '') => `<div class="result-metric"${id ? ` id="${esc(id)}"` : ''}><dt>${metricValue(value)}</dt><dd>${balancedCopy(label)}</dd></div>`;
function cardHeader({ id, name, logoFile, value, label, metricId, subtitle = '' }) {
  return `<header class="result-company-heading"><h3 id="${esc(id)}">${esc(name)}${subtitle ? ` <span class="result-card-subtitle">${esc(subtitle)}</span>` : ''}</h3>${logo(logoFile, name)}<dl class="result-lead-metric">${metric(value, label, metricId)}</dl></header>`;
}
function companyCard(group, results) {
  const first = group.entries[0], entry = results[first.index];
  const headingId = `result-company-${group.id}-title`;
  const remaining = group.entries.slice(1).map(item => {
    const row = results[item.index];
    return `<div class="result-evidence-block"><dl class="result-metrics">${metric(row.metric, item.label, item.id)}</dl><p><strong>${esc(row.metric)}</strong> ${esc(row.description)}</p></div>`;
  }).join('');
  return `<article class="result-company result-company--${group.id}" data-result-tone="${group.tone}" aria-labelledby="${headingId}">${pin}<div class="result-note-sheet">${cardHeader({ id: headingId, name: group.name, logoFile: group.logo, value: entry.metric, label: first.label, metricId: first.id })}<div class="result-detail-copy" id="result-${group.id}-detail"><p><strong>${esc(entry.metric)}</strong> ${esc(entry.description)}</p>${remaining}</div></div></article>`;
}
function personioCards(personio) {
  const notes = indices => `<ul class="result-work-notes" role="list">${indices.map(index => `<li data-personio-note="${index}">${balancedCopy(personio.bullets[index])}</li>`).join('')}</ul>`;
  const renewal = `<article class="result-company result-company--personio-renewals" data-result-tone="blush" id="personio" aria-labelledby="personio-title">${pin}<div class="result-note-sheet">${cardHeader({ id: 'personio-title', name: 'Personio', subtitle: 'Renewals', logoFile: 'personio.svg', value: personio.metrics[0].value, label: personio.metrics[0].label, metricId: 'result-personio-arr' })}<div class="result-detail-copy" id="result-personio-detail"><p class="result-engagement">Consulting engagement, 2026</p><p class="result-intro">${esc(personio.intro)}</p><div class="result-evidence-block"><dl class="result-metrics">${metric(personio.metrics[1].value, personio.metrics[1].label, 'result-personio-renewals')}</dl></div>${notes([2,3])}</div></div></article>`;
  const systems = `<article class="result-company result-company--personio-systems" data-result-tone="orchid" id="personio-systems" aria-labelledby="personio-systems-title">${pin}<div class="result-note-sheet">${cardHeader({ id: 'personio-systems-title', name: 'Personio', subtitle: 'Systems and data', logoFile: 'personio.svg', value: '1,950', label: 'Fields inventoried', metricId: 'result-personio-fields' })}<div class="result-detail-copy" id="result-personio-systems-detail"><p>In 2026, I helped connect self-serve and sales-led subscriptions across Salesforce CPQ, Chargebee and Workato.</p>${notes([0,1,4])}</div></div></article>`;
  return renewal + systems;
}

const boardBackground = '<div class="result-board-background" aria-hidden="true"><svg viewBox="0 0 1152 1000" preserveAspectRatio="none" focusable="false"><path d="M-40 100C180 35 280 82 420 165S760 175 890 135S1060 120 1192 185M-40 590C160 510 260 540 455 720S785 870 920 790S1080 715 1192 780"/></svg></div>';
export function resultsContents(results, personio) {
  return `<header class="section-heading">${sectionTitle('proof')}</header><div class="result-board">${boardBackground}<div class="result-companies">${groups.map(group => companyCard(group, results)).join('')}${personioCards(personio)}</div></div>`;
}
export const resultsSection = (results, personio) => `<section class="section reading results-editorial" id="proof" aria-labelledby="proof-title">${resultsContents(results, personio)}</section>`;
