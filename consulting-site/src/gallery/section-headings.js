// Shared editorial title treatment, matching the existing Work Experience title.
const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export const sectionTitleParts = {
  experience: ['Work ', 'experience', ''],
  leaks: ['Where ', 'revenue', ' gets stuck'],
  services: ['', 'Services', ' I offer'],
  proof: ['', 'Results', ''],
  personio: ['Recent work with ', 'Personio', ''],
  recommendations: ['What ', 'colleagues', ' say'],
  contact: ['Get ', 'in touch', ''],
};

export function sectionTitleMarkup(id) {
  const parts = sectionTitleParts[id];
  if (!parts) throw new Error(`Unknown section title: ${id}`);
  return `${esc(parts[0])}<span class="editorial-title-highlight">${esc(parts[1])}</span>${esc(parts[2])}`;
}

export const sectionTitle = id => `<h2 id="${esc(id)}-title">${sectionTitleMarkup(id)}</h2>`;
