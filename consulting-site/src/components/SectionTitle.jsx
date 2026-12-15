import { sectionTitleMarkup } from '../gallery/section-headings.js';

export default function SectionTitle({ id, level = 'h2' }) {
  const Heading = level;
  return <Heading id={`${id}-title`} dangerouslySetInnerHTML={{ __html: sectionTitleMarkup(id) }} />;
}
