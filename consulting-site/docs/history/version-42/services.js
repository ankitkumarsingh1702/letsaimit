import { sectionTitle } from './section-headings.js';
import { serviceIllustrations } from './service-illustrations.js';

const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

const serviceStoryIds = ['strategy', 'systems', 'transformation'];
const serviceTones = ['honey', 'orchid', 'blush'];
const serviceNotePositions = ['one', 'two', 'three'];

function serviceNote(service, storyId, index) {
  return '<figure class="service-note service-note--' + serviceNotePositions[index] + '" data-service-tone="' + serviceTones[index] + '">' +
    '<svg class="service-schematic service-artwork" viewBox="0 0 240 100" aria-hidden="true" focusable="false">' +
      serviceIllustrations[storyId][index] +
    '</svg>' +
    '<figcaption class="service-note-label">' + esc(service.title) + '</figcaption>' +
  '</figure>';
}

export function serviceStory(group, index, pageHeading = false) {
  const storyId = serviceStoryIds[index];
  const id = 'service-' + storyId;
  const categoryTag = pageHeading ? 'h2' : 'h3';
  const paragraphs = group.services.map((service, serviceIndex) =>
    '<p class="service-paragraph"><span class="service-name" data-service-tone="' + serviceTones[serviceIndex] + '">' + esc(service.title) + '</span>. ' +
      esc(service.paragraph) + '</p>'
  );
  return '<article class="service-story service-story--' + storyId + '" aria-labelledby="' + id + '-title">' +
    '<' + categoryTag + ' class="category-title" id="' + id + '-title">' + esc(group.name) + '</' + categoryTag + '>' +
    '<div class="service-composition">' +
      '<div class="service-notes-top" aria-hidden="true">' +
        serviceNote(group.services[0], storyId, 0) + serviceNote(group.services[1], storyId, 1) +
      '</div>' +
      '<div class="service-quote-opening" aria-hidden="true">' +
        '<svg class="service-connectors service-connectors--top" viewBox="0 0 1000 44" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">' +
          '<path d="M200 0 H270 V42" vector-effect="non-scaling-stroke"/>' +
          '<path d="M800 0 H730 V42" vector-effect="non-scaling-stroke"/>' +
        '</svg><span class="service-quote">“</span>' +
      '</div>' +
      '<div class="service-prose" id="' + id + '-detail">' + paragraphs.join('') + '</div>' +
      '<div class="service-quote-ending" aria-hidden="true">' +
        '<span class="service-quote">”</span>' +
        '<svg class="service-connectors service-connectors--bottom" viewBox="0 0 1000 44" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">' +
          '<path d="M730 0 V42 H800" vector-effect="non-scaling-stroke"/>' +
        '</svg>' +
      '</div>' +
      '<div class="service-notes-bottom" aria-hidden="true">' + serviceNote(group.services[2], storyId, 2) + '</div>' +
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
