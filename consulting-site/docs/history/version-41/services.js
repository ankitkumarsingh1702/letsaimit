import { sectionTitle } from './section-headings.js';

const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

const serviceStoryIds = ['strategy', 'systems', 'transformation'];
const serviceTones = ['honey', 'orchid', 'blush'];
const serviceNotePositions = ['one', 'two', 'three'];

// These small process drawings repeat capabilities described in the prose.
// Their shapes are schematic: no axes, measurements, or implied results.
const schematicFill = d => '<path class="service-schematic-fill" fill="var(--service-tone)" stroke="none" d="' + d + '"/>';
const schematicLine = d => '<path class="service-schematic-line" vector-effect="non-scaling-stroke" d="' + d + '"/>';

const serviceSchematics = {
  strategy: [
    // Customer segments branch into three distinct routes to market.
    schematicFill('M8 19H44V45H8Z M135 4H208V20H135Z M135 24H208V40H135Z M135 44H208V60H135Z') +
    schematicLine('M9 20H43V44H9Z M17 26H35 M17 32H30 M17 38H35 M44 32H78 M78 12V52 M78 12H151 M78 32H151 M78 52H151 M146 8L151 12L146 16 M146 28L151 32L146 36 M146 48L151 52L146 56 M163 8H199 M163 12H190 M163 16H195 M163 28H194 M163 32H199 M163 36H190 M163 48H199 M163 52H190 M163 56H195'),
    // A single price tag, a recurring cycle, and usage units.
    schematicFill('M8 16L27 7H59V46H27L8 36Z M89 30A22 22 0 1 0 133 30A22 22 0 1 0 89 30Z M169 15H209V25H169Z M169 30H199V40H169Z M169 45H188V55H169Z') +
    schematicLine('M10 17L28 9H57V44H28L10 35Z M19 26A3 3 0 1 0 25 26A3 3 0 1 0 19 26 M34 22H47 M34 30H47 M94 24A18 18 0 0 1 126 18 M126 11V18H119 M128 36A18 18 0 0 1 96 42 M96 49V42H103 M107 24H115V36H107Z M169 16H209V24H169Z M169 31H199V39H169Z M169 46H188V54H169Z M176 12V57'),
    // A shared partner hub connects different partner groups.
    schematicFill('M8 17A15 15 0 1 0 38 17A15 15 0 1 0 8 17Z M23 48A12 12 0 1 0 47 48A12 12 0 1 0 23 48Z M84 31A24 24 0 1 0 132 31A24 24 0 1 0 84 31Z M177 27A19 19 0 1 0 215 27A19 19 0 1 0 177 27Z') +
    schematicLine('M38 20L85 28 M47 46L85 35 M132 30L177 28 M13 17A10 10 0 1 0 33 17A10 10 0 1 0 13 17 M28 48A7 7 0 1 0 42 48A7 7 0 1 0 28 48 M91 31A17 17 0 1 0 125 31A17 17 0 1 0 91 31 M184 27A12 12 0 1 0 208 27A12 12 0 1 0 184 27 M102 27H114V35H102Z M18 17H28 M196 22V32 M191 27H201'),
  ],
  systems: [
    // An opportunity moves through approval into an order.
    schematicFill('M8 32L30 10L52 32L30 54Z M88 32A22 22 0 1 0 132 32A22 22 0 1 0 88 32Z M174 8H199L213 22V56H174Z') +
    schematicLine('M11 32L30 13L49 32L30 51Z M23 32H37 M30 25V39 M52 32H82 M77 28L82 32L77 36 M94 32A16 16 0 1 0 126 32A16 16 0 1 0 94 32 M102 32L108 38L119 26 M138 32H168 M163 28L168 32L163 36 M177 10H198L210 22V53H177Z M198 10V22H210 M184 31H202 M184 38H202 M184 45H197'),
    // Quote preparation, an approval decision, and a contract, with revision.
    schematicFill('M7 16H40V53H7Z M15 9H48V46H15Z M85 32L110 7L135 32L110 57Z M176 15H210V55H176Z') +
    schematicLine('M9 18V51H39 M16 11H46V45H16Z M23 20H38 M23 27H38 M23 34H32 M52 32H81 M76 28L81 32L76 36 M89 32L110 11L131 32L110 53Z M103 32L108 37L118 26 M139 32H170 M165 28L170 32L165 36 M178 17H208V53H178Z M185 25H201 M185 32H201 M185 41L190 45L201 38 M193 11V4H31V7 M27 4L31 7L35 4'),
    // Invoice records and received cash meet at a reconciliation check.
    schematicFill('M10 7H51V53L46 57L41 53L36 57L31 53L26 57L21 53L16 57L10 53Z M89 32A21 21 0 1 0 131 32A21 21 0 1 0 89 32Z M167 17C167 8 211 8 211 17V46C211 57 167 57 167 46Z') +
    schematicLine('M13 10H48V51L43 54L38 51L33 54L28 51L23 54L18 51L13 54Z M21 19H40 M21 27H40 M21 35H33 M57 32H83 M78 28L83 32L78 36 M96 32A14 14 0 1 0 124 32A14 14 0 1 0 96 32 M103 32L108 37L118 26 M163 32H137 M142 28L137 32L142 36 M169 17C169 9 209 9 209 17C209 25 169 25 169 17Z M169 17V46C169 54 209 54 209 46V17 M169 27C169 35 209 35 209 27 M169 37C169 45 209 45 209 37'),
  ],
  transformation: [
    // Records migrate together and pass a quality check before storage.
    schematicFill('M7 17H37V55H7Z M16 11H46V49H16Z M25 5H55V43H25Z M89 13H100V24H89Z M105 27H116V38H105Z M89 41H100V52H89Z M165 16C165 5 213 5 213 16V48C213 59 165 59 165 48Z') +
    schematicLine('M9 20V53H35 M18 14V47H44 M27 8H53V41H27Z M33 17H46 M33 24H46 M33 31H42 M60 32H79 M74 28L79 32L74 36 M91 15H98V22H91Z M107 29H114V36H107Z M91 43H98V50H91Z M123 32H157 M152 28L157 32L152 36 M131 45L136 50L145 40 M168 16C168 8 210 8 210 16C210 24 168 24 168 16Z M168 16V47C168 55 210 55 210 47V16 M168 30C168 38 210 38 210 30'),
    // Two entity structures merge into one parent system.
    schematicFill('M8 5H57V25H8Z M8 36H57V56H8Z M87 14H104L127 31L104 48H87L110 31Z M168 6H211V56H168Z') +
    schematicLine('M11 8H54V22H11Z M18 13H27 M18 17H40 M11 39H54V53H11Z M18 44H27 M18 48H40 M59 15H77L100 31 M59 46H77L100 31 M100 31H158 M153 27L158 31L153 35 M171 9H208V53H171Z M179 17H200 M179 25H200 M179 33H200 M179 41H194 M186 48H200'),
    // Four systems exchange information; a lower branch feeds a data store.
    schematicFill('M5 22A17 17 0 1 0 39 22A17 17 0 1 0 5 22Z M61 5H93V39H61Z M116 22L134 4L152 22L134 40Z M177 7H213V37H177Z M125 48C125 41 164 41 164 48V55C164 62 125 62 125 55Z') +
    schematicLine('M10 22A12 12 0 1 0 34 22A12 12 0 1 0 10 22 M65 9H89V35H65Z M71 16H83 M71 23H83 M121 22L134 9L147 22L134 35Z M181 11H209V33H181Z M187 17H203 M187 25H198 M41 17H57 M53 13L57 17L53 21 M57 28H41 M45 24L41 28L45 32 M97 17H113 M109 13L113 17L109 21 M113 28H97 M101 24L97 28L101 32 M155 17H173 M169 13L173 17L169 21 M173 28H155 M159 24L155 28L159 32 M77 41V51H119 M115 47L119 51L115 55 M128 48C128 43 161 43 161 48C161 53 128 53 128 48Z M128 48V54C128 59 161 59 161 54V48'),
  ],
};

function serviceNote(service, storyId, index) {
  return '<figure class="service-note service-note--' + serviceNotePositions[index] + '" data-service-tone="' + serviceTones[index] + '">' +
    '<svg class="service-schematic" viewBox="0 0 220 64" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      serviceSchematics[storyId][index] +
      '<path class="service-schematic-baseline" d="M4 62H216" vector-effect="non-scaling-stroke"/>' +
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
