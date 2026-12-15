import SectionTitle from './SectionTitle.jsx';
import { serviceHref } from '../gallery/page-navigation.js';
import records from '../data/experience-gallery-data.js';
import { galleryNotchPath, galleryMedia, galleryDetails } from '../gallery/experience-gallery-render.js';

function Arrow() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M6 18 18 6M7.5 6H18v10.5" /></svg>;
}
function Plus() {
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14" /></svg>;
}

export default function Experience({ pageHeading = false }) {
  return (
    <section className="section reading career" id="experience" aria-labelledby="experience-title">
      <header className="section-heading"><SectionTitle id="experience" level={pageHeading ? 'h1' : 'h2'} /></header>
      <svg className="career-gallery-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs><clipPath id="career-gallery-notch" clipPathUnits="objectBoundingBox"><path d={galleryNotchPath} /></clipPath></defs></svg>
      <ol className="career-gallery-grid" role="list">
        {records.map(record => {
          const titleId = `career-gallery-${record.id}-title`;
          const detailId = `career-gallery-${record.id}-detail`;
          const accessibleAction = record.primary.label === 'Company site' ? `Visit the ${record.company} website` : `See work at ${record.company}`;
          return (
            <li className="career-gallery-item" data-accent={record.accentKey} key={record.id}>
              <article className="career-gallery-card" aria-labelledby={titleId}>
                <div className="career-gallery-media" aria-hidden="true" dangerouslySetInnerHTML={{ __html: galleryMedia(record) }} />
                <p className="career-gallery-period">{record.period}</p>
                <h3 className="career-gallery-title" id={titleId}>{record.company}</h3>
                <p className="career-gallery-summary">{record.summary}</p>
                <div className="career-gallery-actions">
                  <a className="career-gallery-launch" href={serviceHref(record.primary.href)} aria-label={accessibleAction}><span className="career-gallery-circle" aria-hidden="true"><Arrow /></span><span className="career-gallery-label">{record.primary.label}</span></a>
                  <details className="career-gallery-disclosure">
                    <summary className="career-gallery-more" aria-label={`More about ${record.company}`} aria-controls={detailId}><span>More about</span><Plus /></summary>
                    <div className="career-gallery-detail" id={detailId} dangerouslySetInnerHTML={{ __html: galleryDetails(record) }} />
                  </details>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
