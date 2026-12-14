import { serviceHref } from './page-navigation.js';
import { galleryArtwork } from './experience-gallery-art.js';
const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
export const galleryNotchPath = 'M.049 0H.951Q1 0 1 .061V.67Q1 .731 .951 .731H.926C.852 .731 .786 .806 .786 .901V.939Q.786 1 .737 1H.049Q0 1 0 .939V.061Q0 0 .049 0Z';
export const galleryDefinitions = `<svg class="career-gallery-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs><clipPath id="career-gallery-notch" clipPathUnits="objectBoundingBox"><path d="${galleryNotchPath}"/></clipPath></defs></svg>`;
export const galleryArrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 18 18 6M7.5 6H18v10.5"/></svg>';
export const galleryPlus = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg>';
export function galleryMedia(record) {
  // Fixed, locally authored artwork and approved local logo paths only.
  const logos = record.logos.map(logo => {
    const src = record.id === 'webex' && logo.dark ? logo.dark : logo.src;
    return `<img class="career-gallery-mark career-logo--${esc(logo.key)}" src="${esc(src)}" alt="" width="${logo.width}" height="${logo.height}" loading="lazy" decoding="async">`;
  }).join('');
  return `${galleryArtwork(record.artKind, `career-art-${record.id}`)}<div class="career-gallery-logo" aria-hidden="true">${logos}</div>`;
}
const paragraphs = values => (values || []).map(value => `<p>${esc(value)}</p>`).join('');
const skills = values => values?.length ? `<p class="career-gallery-skills">Skills: ${esc(values.join(', '))}</p>` : '';
export function galleryDetails(record) {
  const fullRole = record.role && record.role !== record.summary ? `<h4 class="career-gallery-detail-role">${esc(record.role)}</h4>` : '';
  const employment = record.employment ? `<p class="career-gallery-meta">${esc(record.employment)}</p>` : '';
  const place = [record.location, record.workMode].filter(Boolean).join(' — ');
  const location = place ? `<p class="career-gallery-meta">${esc(place)}</p>` : '';
  const groups = (record.groups || []).map(group => `<div class="career-gallery-detail-group"><h4>${esc(group.heading)}</h4>${paragraphs(group.items)}</div>`).join('');
  const positions = (record.positions || []).map(position => `<section class="career-gallery-position"><h4>${esc(position.role)}</h4><p class="career-gallery-position-period">${esc(position.period)}</p>${paragraphs(position.details)}${skills(position.skills)}</section>`).join('');
  return `${fullRole}${employment}${location}${paragraphs(record.priorApprovedContext)}${paragraphs(record.details)}${groups}${positions}${skills(record.skills)}`;
}
export function galleryEntry(record) {
  const titleId = `career-gallery-${record.id}-title`;
  const detailId = `career-gallery-${record.id}-detail`;
  const accessibleAction = record.primary.label === 'Company site' ? `Visit the ${record.company} website` : `See work at ${record.company}`;
  return `<li class="career-gallery-item" data-accent="${esc(record.accentKey)}"><article class="career-gallery-card" aria-labelledby="${titleId}"><div class="career-gallery-media" aria-hidden="true">${galleryMedia(record)}</div><p class="career-gallery-period">${esc(record.period)}</p><h3 class="career-gallery-title" id="${titleId}">${esc(record.company)}</h3><p class="career-gallery-summary">${esc(record.summary)}</p><div class="career-gallery-actions"><a class="career-gallery-launch" href="${esc(serviceHref(record.primary.href))}" aria-label="${esc(accessibleAction)}"><span class="career-gallery-circle" aria-hidden="true">${galleryArrow}</span><span class="career-gallery-label">${esc(record.primary.label)}</span></a><details class="career-gallery-disclosure"><summary class="career-gallery-more" aria-label="More about ${esc(record.company)}" aria-controls="${detailId}"><span>More about</span>${galleryPlus}</summary><div class="career-gallery-detail" id="${detailId}">${galleryDetails(record)}</div></details></div></article></li>`;
}
