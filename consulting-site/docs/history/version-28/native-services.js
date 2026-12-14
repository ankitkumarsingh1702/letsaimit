import { sectionTitle } from './section-headings.js';

const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

const arrow = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true" focusable="false"><path d="M5 12h14m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const chevron = '<svg class="service-chevron" viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true" focusable="false"><path d="m7 9 5 5 5-5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const serviceStories = [
  {
    id: 'strategy',
    description: 'I help you choose how to sell, set prices and build partner programs.',
    art: '<span class="service-art service-art--strategy" aria-hidden="true">' +
      '<span class="pricebook-layers"><span class="pricebook-back-layer"></span>' +
      '<span class="service-sheet pricebook-sheet">' +
        '<span class="artifact-heading"><span>Price book</span></span>' +
        '<span class="pricebook-row"><span>One-time</span><span class="pricebook-rule"></span></span>' +
        '<span class="pricebook-row pricebook-row--highlight"><span>Subscription</span><span class="pricebook-rule"></span></span>' +
        '<span class="pricebook-row"><span>Usage-based</span><span class="pricebook-rule"></span></span>' +
      '</span></span>' +
      '<span class="service-float pricing-float"><span>Partner pricing</span></span>' +
    '</span>',
  },
  {
    id: 'systems',
    description: 'I set up and connect sales, quoting and billing systems.',
    art: '<span class="service-art service-art--systems" aria-hidden="true">' +
      '<span class="system-rail"><span>Sales</span><i></i><span class="system-rail-highlight">Quotes</span><i></i><span>Billing</span></span>' +
      '<span class="system-link"></span>' +
      '<span class="system-layers"><span class="system-back-layer"></span><span class="service-sheet system-sheet">' +
        '<span class="artifact-heading"><span>Quote to invoice</span></span>' +
        '<span class="document-flow">' +
          '<span class="flow-document"><span class="document-glyph"></span><span>Quote</span></span>' +
          '<span class="flow-document"><span class="document-glyph"></span><span>Order</span></span>' +
          '<span class="flow-document"><span class="document-glyph"></span><span>Invoice</span></span>' +
        '</span>' +
      '</span></span>' +
    '</span>',
  },
  {
    id: 'transformation',
    description: 'I move revenue data and connect systems when platforms change or companies merge.',
    art: '<span class="service-art service-art--transformation" aria-hidden="true">' +
      '<span class="migration-layers"><span class="migration-back-layer"></span>' +
      '<span class="service-sheet migration-sheet">' +
        '<span class="artifact-heading"><span>Data migration</span></span>' +
        '<span class="migration-columns"><span>Source</span>' + arrow + '<span>Target</span></span>' +
        '<span class="migration-record"><span>Contracts</span><span class="record-match"></span></span>' +
        '<span class="migration-record"><span>Invoices</span><span class="record-match"></span></span>' +
        '<span class="migration-record"><span>Subscriptions</span><span class="record-match"></span></span>' +
      '</span></span>' +
    '</span>',
  },
];

export function serviceStory(group, index) {
  const story = serviceStories[index];
  const name = esc(group.name);
  const id = 'service-' + story.id;
  const scopes = group.services.map(service =>
    '<div class="service-scope"><h4>' + esc(service.title) + '</h4><ul role="list">' +
    service.bullets.map(bullet => '<li>' + esc(bullet) + '</li>').join('') +
    '</ul></div>'
  ).join('');
  return '<article class="service-story service-story--' + story.id + '" aria-labelledby="' + id + '-title">' +
    '<header class="service-row-heading"><h3 class="category-title" id="' + id + '-title">' + name + '</h3></header>' +
    '<div class="service-preview">' +
      '<p class="category-description">' + esc(story.description) + '</p>' +
      story.art +
    '</div>' +
    '<details class="service-category" name="service-category">' +
      '<summary aria-controls="' + id + '-detail">' +
        '<span class="when-closed">View details<span class="sr-only"> about ' + name + '</span></span>' +
        '<span class="when-open">Hide details<span class="sr-only"> about ' + name + '</span></span>' +
        chevron +
      '</summary>' +
      '<div class="category-content" id="' + id + '-detail">' + scopes + '</div>' +
    '</details>' +
  '</article>';
}

export function servicesContents(groups) {
  return '<header class="section-heading">' + sectionTitle('services') + '</header>' +
    '<div class="service-categories">' + groups.map(serviceStory).join('') + '</div>';
}

export function servicesSection(groups) {
  return '<section class="section reading service-editorial" id="services" aria-labelledby="services-title">' +
    servicesContents(groups) + '</section>';
}
