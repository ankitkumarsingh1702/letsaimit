import { sectionTitle } from './section-headings.js';

const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const chevron = '<svg class="result-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const groups = [
  { id: 'salesforce', name: 'Salesforce', entries: [
    { index: 0, id: 'result-salesforce', label: 'Slack invoice contracts migrated' },
    { index: 4, id: 'result-salesforce-automation', label: 'Enterprise deals automated' },
  ] },
  { id: 'docusign', name: 'DocuSign', entries: [
    { index: 1, id: 'result-docusign', label: 'Average partner order time' },
  ] },
  { id: 'pebl', name: 'Pebl', entries: [
    { index: 2, id: 'result-pebl', label: 'Time to quote' },
    { index: 3, id: 'result-pebl-self-serve', label: 'Signed master service agreements' },
  ] },
  { id: 'intuit', name: 'Intuit', entries: [
    { index: 5, id: 'result-intuit', label: 'Finance time saved' },
  ] },
];

function disclosure(id, name, contents) {
  return `<details class="result-detail" name="result-detail"><summary aria-controls="result-${id}-detail"><span class="when-closed">View details<span class="sr-only"> for ${esc(name)}</span></span><span class="when-open">Hide details<span class="sr-only"> for ${esc(name)}</span></span>${chevron}</summary><div class="result-detail-copy" id="result-${id}-detail">${contents}</div></details>`;
}

function companyRow(group, results) {
  const metrics = group.entries.map(entry => `<div class="result-metric" id="${entry.id}"><dt>${esc(results[entry.index].metric)}</dt><dd>${esc(entry.label)}</dd></div>`).join('');
  const narratives = group.entries.map(entry => `<p><strong>${esc(results[entry.index].metric)}</strong> ${esc(results[entry.index].description)}</p>`).join('');
  return `<article class="result-company result-company--${group.id}" aria-labelledby="result-company-${group.id}-title"><header class="result-company-heading"><h3 id="result-company-${group.id}-title">${esc(group.name)}</h3></header><dl class="result-metrics">${metrics}</dl>${disclosure(group.id, group.name, narratives)}</article>`;
}

function personioRow(personio) {
  const labels = ['Annual recurring revenue at stake', '2027 renewals in the uplift pricing program'];
  const metrics = personio.metrics.map((metric, index) => `<div class="result-metric"><dt>${esc(metric.value)}</dt><dd>${esc(labels[index])}</dd></div>`).join('');
  const details = `<p>In 2026, I helped connect self-serve and sales-led subscriptions across Salesforce CPQ, Chargebee and Workato.</p><dl class="result-context">${personio.metrics.map(metric => `<div><dt>${esc(metric.value)}</dt><dd>${esc(metric.label)}</dd></div>`).join('')}</dl><ul class="result-work-notes" role="list">${personio.bullets.map(bullet => `<li>${esc(bullet)}</li>`).join('')}</ul>`;
  return `<article class="result-company result-company--personio" id="personio" aria-labelledby="personio-title"><header class="result-company-heading"><h3 id="personio-title">Personio</h3></header><p class="result-engagement">Consulting engagement, 2026</p><dl class="result-metrics">${metrics}</dl>${disclosure('personio', 'Personio', details)}</article>`;
}

export function resultsContents(results, personio) {
  return `<header class="section-heading">${sectionTitle('proof')}</header><div class="result-companies">${groups.map(group => companyRow(group, results)).join('')}${personioRow(personio)}</div>`;
}

export const resultsSection = (results, personio) => `<section class="section reading results-editorial" id="proof" aria-labelledby="proof-title">${resultsContents(results, personio)}</section>`;
