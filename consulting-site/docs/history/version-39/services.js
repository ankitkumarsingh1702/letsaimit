import { sectionTitle } from './section-headings.js';

const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

const serviceStories = [
  {
    id: 'strategy',
    description: 'I help you choose how to sell, set prices and build partner programs.',
  },
  {
    id: 'systems',
    description: 'I set up and connect sales, quoting and billing systems.',
  },
  {
    id: 'transformation',
    description: 'I move revenue data and connect systems when platforms change or companies merge.',
  },
];

export function serviceStory(group, index, pageHeading = false) {
  const story = serviceStories[index];
  const id = 'service-' + story.id;
  const categoryTag = pageHeading ? 'h2' : 'h3';
  const scopeTag = pageHeading ? 'h3' : 'h4';
  const scopes = group.services.map(service =>
    '<div class="service-scope"><' + scopeTag + '>' + esc(service.title) + '</' + scopeTag + '><ul role="list">' +
    service.bullets.map(bullet => '<li>' + esc(bullet) + '</li>').join('') +
    '</ul></div>'
  );
  return '<article class="service-story service-story--' + story.id + '" aria-labelledby="' + id + '-title">' +
    '<header class="service-row-heading">' +
      '<' + categoryTag + ' class="category-title" id="' + id + '-title">' + esc(group.name) + '</' + categoryTag + '>' +
      '<p class="category-description">' + esc(story.description) + '</p>' +
    '</header>' +
    '<div class="service-layout" id="' + id + '-detail">' + scopes.join('') + '</div>' +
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
