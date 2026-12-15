import { sectionTitle } from './section-headings.js';
import { serviceIllustration } from './service-illustrations.js';

const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

const serviceStoryIds = ['strategy', 'systems', 'transformation'];

export function serviceStory(group, index, pageHeading = false, firstCardIndex = 0) {
  const storyId = serviceStoryIds[index];
  const id = 'service-' + storyId;
  const categoryTag = pageHeading ? 'h2' : 'h3';
  const cardHeadingTag = pageHeading ? 'h3' : 'h4';
  const cards = group.services.map((service, serviceIndex) => {
    const isLead = serviceIndex === 0;
    const titleId = id + '-' + (serviceIndex + 1) + '-title';
    const category = isLead
      ? '<' + categoryTag + ' class="service-card-category" id="' + id + '-title">' + esc(group.name) + '</' + categoryTag + '>'
      : '<p class="service-card-category" aria-hidden="true">' + esc(group.name) + '</p>';
    const title = '<' + cardHeadingTag + ' class="service-card-title" id="' + titleId + '">' + esc(service.title) + '</' + cardHeadingTag + '>';
    const cardHead = '<div class="service-card-visual">' + serviceIllustration(service.illustration) + category + title + '</div>';

    return '<article class="service-card' + (isLead ? ' service-card--lead' : '') + '"' +
      (isLead ? ' id="' + id + '-detail"' : '') +
      ' data-service-group="' + storyId + '" data-service-index="' + (firstCardIndex + serviceIndex) + '" aria-labelledby="' + titleId + '">' +
        '<div class="service-card-head">' + cardHead + '</div>' +
        '<div class="service-card-copy"><p class="service-paragraph">' + esc(service.paragraph) + '</p>' +
          '<p class="service-audience"><span>For</span> ' + esc(service.audience) + '</p></div>' +
        '<div class="service-card-footer">' +
          '<a class="service-card-contact" href="/#contact" aria-label="Discuss ' + esc(service.title) + '">' +
            '<span class="service-contact-arrow" aria-hidden="true"></span>' +
          '</a>' +
        '</div>' +
      '</article>';
  });

  return '<div class="service-story service-story--' + storyId + '" role="group" aria-labelledby="' + id + '-title" data-service-category="' + storyId + '">' +
    cards.join('') +
  '</div>';
}

export function servicesContents(groups, pageHeading = false) {
  const categories = groups.map((group, index) => {
    const storyId = serviceStoryIds[index];
    return '<a class="services-category-link" data-service-jump="' + storyId + '" href="#service-' + storyId + '-detail" aria-current="' + (index === 0 ? 'true' : 'false') + '">' +
      esc(group.name) +
    '</a>';
  }).join('');
  const pagination = groups.map((group, index) => {
    const storyId = serviceStoryIds[index];
    return '<a data-service-jump="' + storyId + '" href="#service-' + storyId + '-detail" aria-label="View ' + esc(group.name) + ' services" aria-current="' + (index === 0 ? 'true' : 'false') + '">' +
      '<span class="services-page-line" aria-hidden="true"></span>' +
    '</a>';
  }).join('');

  return '<header class="section-heading">' + sectionTitle('services', pageHeading ? 'h1' : 'h2') + '</header>' +
    '<div class="services-composition" data-service-carousel data-active-group="strategy">' +
      '<nav class="services-index" aria-label="Service categories">' + categories + '</nav>' +
      '<div class="services-stage">' +
        '<div class="services-orbit" aria-hidden="true"></div>' +
        '<div class="services-track" id="services-track" role="region" aria-roledescription="carousel" aria-label="Advisory services" tabindex="0">' +
          groups.map((group, index) => serviceStory(group, index, pageHeading, groups.slice(0, index).reduce((total, previous) => total + previous.services.length, 0))).join('') +
        '</div>' +
        '<div class="services-navigation">' +
          '<div class="services-arrows" hidden>' +
            '<button class="services-arrow" type="button" data-service-prev aria-controls="services-track" aria-label="Previous service" disabled>' +
              '<span class="services-arrow-glyph" aria-hidden="true"></span>' +
            '</button>' +
            '<button class="services-arrow" type="button" data-service-next aria-controls="services-track" aria-label="Next service">' +
              '<span class="services-arrow-glyph" aria-hidden="true"></span>' +
            '</button>' +
            '<button class="services-rotation" type="button" data-service-rotation aria-controls="services-track">Pause autoplay</button>' +
          '</div>' +
          '<div class="services-pagination">' + pagination + '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
}

export function servicesSection(groups, pageHeading = false) {
  return '<section class="section reading service-editorial" id="services" aria-labelledby="services-title">' +
    servicesContents(groups, pageHeading) + '</section>';
}
