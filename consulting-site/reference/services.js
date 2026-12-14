import { sectionTitle } from './section-headings.js';

const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

const serviceStoryIds = ['strategy', 'systems', 'transformation'];

export function serviceStory(group, index, pageHeading = false) {
  const storyId = serviceStoryIds[index];
  const id = 'service-' + storyId;
  const categoryTag = pageHeading ? 'h2' : 'h3';
  const paragraphs = group.services.map(service =>
    '<p class="service-paragraph"><span class="service-name">' + esc(service.title) + '</span>. ' +
      esc(service.paragraph) + '</p>'
  );
  return '<article class="service-story service-story--' + storyId + '" aria-labelledby="' + id + '-title">' +
    '<div class="service-prose" id="' + id + '-detail">' +
      '<div class="service-opening">' +
        '<' + categoryTag + ' class="category-title" id="' + id + '-title">' + esc(group.name) + '</' + categoryTag + '> ' +
        '<span class="category-separator" aria-hidden="true">·</span> ' + paragraphs[0] +
      '</div>' +
      paragraphs.slice(1).join('') +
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
