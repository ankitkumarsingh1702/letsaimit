import SectionTitle from './SectionTitle.jsx';
import { revenueIssues, revenueIntro, revenueNote, revenueNotchPath } from '../gallery/revenue-notes.js';

export default function RevenueLeaks() {
  return (
    <section className="section reading revenue-story" id="leaks" aria-labelledby="leaks-title">
      <header className="section-heading">
        <SectionTitle id="leaks" />
        <p className="revenue-intro">{revenueIntro}</p>
      </header>
      <svg className="revenue-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs><clipPath id="revenue-paper-notch" clipPathUnits="objectBoundingBox"><path d={revenueNotchPath} /></clipPath></defs>
      </svg>
      <ol className="revenue-notes" role="list" dangerouslySetInnerHTML={{ __html: revenueIssues.map(revenueNote).join('') }} />
    </section>
  );
}
