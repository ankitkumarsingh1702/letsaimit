import { engagementsContents } from '../gallery/engagements.js';
import engagements from '../data/engagements-data.js';

export default function Engagements() {
  return <section className="section reading engagement-section" id="engage" aria-labelledby="engage-title" dangerouslySetInnerHTML={{ __html: engagementsContents(engagements) }} />;
}
