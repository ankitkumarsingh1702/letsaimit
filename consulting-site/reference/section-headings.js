// One compact paper-band treatment for all main section titles.
const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export const sectionTitleParts = {
  experience: ['Work ', 'experience', ''],
  leaks: ['Where ', 'revenue', ' gets stuck'],
  services: ['', 'Services', ' I offer'],
  proof: ['', 'Results', ''],
  personio: ['Recent work with ', 'Personio', ''],
  engage: ['How I ', 'work', ''],
  recommendations: ['What ', 'colleagues', ' say'],
  contact: ['Get ', 'in touch', ''],
};

export function sectionTitleMarkup(id) {
  const parts = sectionTitleParts[id];
  if (!parts) throw new Error(`Unknown section title: ${id}`);
  const tones = { experience: 'honey', leaks: 'lavender', services: 'lavender', proof: 'honey', personio: 'rose', engage: 'lavender', recommendations: 'rose', contact: 'honey' };
  return `<span class="editorial-title-band" data-title-tone="${tones[id]}">${esc(parts.join(''))}</span>`;
}

export const sectionTitle = (id, level = 'h2') => `<${level} id="${esc(id)}-title">${sectionTitleMarkup(id)}</${level}>`;
