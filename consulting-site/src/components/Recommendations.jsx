import { recommendationsContents } from '../gallery/recommendations.js';
import { testimonials, recommendationsHref, recommendationsLabel } from '../data/recommendations-data.js';

export default function Recommendations() {
  return <section className="section reading recommendations-editorial" id="recommendations" aria-labelledby="recommendations-title" dangerouslySetInnerHTML={{ __html: recommendationsContents(testimonials, recommendationsHref, recommendationsLabel) }} />;
}
