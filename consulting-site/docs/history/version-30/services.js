import { sectionTitle } from './section-headings.js';

const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

const arrow = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true" focusable="false"><path d="M5 12h14m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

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

export function serviceStory(group, index, pageHeading = false) {
  const story = serviceStories[index];
  const name = esc(group.name);
  const id = 'service-' + story.id;
  const categoryTag = pageHeading ? 'h2' : 'h3';
  const scopeTag = pageHeading ? 'h3' : 'h4';
  const scopes = group.services.map(service =>
    '<div class="service-scope"><' + scopeTag + '>' + esc(service.title) + '</' + scopeTag + '><ul role="list">' +
    service.bullets.map(bullet => '<li>' + esc(bullet) + '</li>').join('') +
    '</ul></div>'
  );
  return '<article class="service-story service-story--' + story.id + '" aria-labelledby="' + id + '-title">' +
    '<div class="service-layout" id="' + id + '-detail">' +
      '<div class="service-overview">' +
        '<div class="service-copy">' +
          '<header class="service-row-heading"><' + categoryTag + ' class="category-title" id="' + id + '-title">' + name + '</' + categoryTag + '></header>' +
          '<p class="category-description">' + esc(story.description) + '</p>' +
          scopes[0] +
        '</div>' +
        story.art +
      '</div>' +
      scopes.slice(1).join('') +
    '</div>' +
  '</article>';
}

export function servicesContents(groups, pageHeading = false) {
  return '<header class="section-heading">' + sectionTitle('services', pageHeading ? 'h1' : 'h2') + '</header>' +
    '<div class="service-categories">' + groups.map((group, index) => serviceStory(group, index, pageHeading)).join('') + '</div>';
}

export function servicesSection(groups, pageHeading = false) {
  return '<section class="section reading service-editorial" id="services" aria-labelledby="services-title">' +
    servicesContents(groups, pageHeading) + '</section>';
}
