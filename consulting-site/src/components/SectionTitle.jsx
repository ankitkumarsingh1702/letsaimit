import { sectionTitleMarkup } from '../gallery/section-headings.js';

export default function SectionTitle({ id }) {
  return <h2 id={`${id}-title`} dangerouslySetInnerHTML={{ __html: sectionTitleMarkup(id) }} />;
}
