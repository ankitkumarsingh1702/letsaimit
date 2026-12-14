import { sectionTitle } from './section-headings.js';

const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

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

function companyRow(group, results) {
  const metrics = group.entries.map(entry => `<div class="result-metric" id="${entry.id}"><dt>${esc(results[entry.index].metric)}</dt><dd>${esc(entry.label)}</dd></div>`).join('');
  const narratives = group.entries.map(entry => `<p><strong>${esc(results[entry.index].metric)}</strong> ${esc(results[entry.index].description)}</p>`).join('');
  return `<article class="result-company result-company--${group.id}" aria-labelledby="result-company-${group.id}-title"><header class="result-company-heading"><h3 id="result-company-${group.id}-title">${esc(group.name)}</h3></header><dl class="result-metrics">${metrics}</dl><div class="result-detail-copy" id="result-${group.id}-detail">${narratives}</div></article>`;
}

export function personioContents(personio) {
  const metrics = personio.metrics.map(metric => `<div class="result-metric"><dt>${esc(metric.value)}</dt><dd>${esc(metric.label)}</dd></div>`).join('');
  return `<header class="section-heading">${sectionTitle('personio')}</header><div class="result-company result-company--personio"><p class="result-engagement">Consulting engagement, 2026</p><p class="result-intro">${esc(personio.intro)}</p><dl class="result-metrics">${metrics}</dl><div class="result-detail-copy" id="result-personio-detail"><p>In 2026, I helped connect self-serve and sales-led subscriptions across Salesforce CPQ, Chargebee and Workato.</p><ul class="result-work-notes" role="list">${personio.bullets.map(bullet => `<li>${esc(bullet)}</li>`).join('')}</ul></div></div>`;
}

export function resultsContents(results) {
  return `<header class="section-heading">${sectionTitle('proof')}</header><div class="result-companies">${groups.map(group => companyRow(group, results)).join('')}</div>`;
}

export const resultsSection = results => `<section class="section reading results-editorial" id="proof" aria-labelledby="proof-title">${resultsContents(results)}</section>`;
export const personioSection = personio => `<section class="section reading results-editorial personio-editorial" id="personio" aria-labelledby="personio-title">${personioContents(personio)}</section>`;
