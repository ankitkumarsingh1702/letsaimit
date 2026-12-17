import { useState } from 'react';
import { useSiteActions } from '../context/SiteActions.jsx';
import { ACTIVITY_PLANNER_AGE_BANDS, ACTIVITY_PLANNER_FAQS } from '../data/toolPagesData.js';
import '../styles/tools.css';

const SPORTS = [
  { id: 'both', label: 'Football & Basketball' },
  { id: 'football', label: 'Football' },
  { id: 'basketball', label: 'Basketball' },
];

const HOURS_OPTIONS = [
  { id: '1', label: '0–1 hrs/week', minutes: 60 },
  { id: '2.5', label: '2–3 hrs/week', minutes: 150 },
  { id: '4.5', label: '4–5 hrs/week', minutes: 270 },
  { id: '7', label: '6–7+ hrs/week', minutes: 420 },
];

export function KidsActivityPlanner() {
  const { openForm } = useSiteActions();
  const [ageId, setAgeId] = useState('7-8');
  const [sportId, setSportId] = useState('both');
  const [hoursId, setHoursId] = useState('2.5');

  const band = ACTIVITY_PLANNER_AGE_BANDS.find(item => item.id === ageId) ?? ACTIVITY_PLANNER_AGE_BANDS[1];
  const hours = HOURS_OPTIONS.find(item => item.id === hoursId) ?? HOURS_OPTIONS[1];
  const whoTarget = 420; // WHO guideline: 60 min/day × 7 days
  const gapMinutes = Math.max(0, whoTarget - hours.minutes);
  const progressPct = Math.min(100, Math.round((hours.minutes / whoTarget) * 100));

  return (
    <div className="tool-surface">
      <div className="tool-page wrap">
        <nav className="blog-breadcrumbs tool-no-print" aria-label="Breadcrumb">
          <ol>
            <li><a href="/">Home</a></li>
            <li aria-current="page">Kids’ Ball Size &amp; Activity Planner</li>
          </ol>
        </nav>

        <header className="tool-hero">
          <p className="tool-eyebrow">Free Parent &amp; School PE Tool · Ages 5–14 · Bengaluru</p>
          <h1>Kids’ Ball Size, Format &amp; WHO 60-Min Activity Planner</h1>
          <p className="tool-intro">
            Pick your child’s age band, sport interest and current weekly outdoor play below to check the official youth football and basketball ball size, U.S. Soccer small-sided format, and a realistic weekly schedule aligned with World Health Organization (WHO) youth physical activity guidelines.
          </p>
          <div className="tool-hero-actions tool-no-print">
            <button type="button" className="btn btn-lime" data-action="trial" onClick={e => openForm('trial', e.currentTarget)}>
              Book a free first session
            </button>
            <button type="button" className="btn btn-ghost" data-action="print" onClick={() => window.print()}>
              Print / Save plan
            </button>
            <a className="btn btn-ghost" href="/resources/kids-sports-safety-checklist/">
              Safety &amp; warm-up checklist
            </a>
          </div>
        </header>

        <section className="tool-card" aria-labelledby="planner-controls-heading">
          <h2 id="planner-controls-heading">Personalise your child’s plan (ages 5–14)</h2>
          <div className="tool-controls tool-no-print">
            <div className="tool-control-group">
              <fieldset>
                <legend>1. Select child’s age band</legend>
                <div className="tool-pill-row">
                  {ACTIVITY_PLANNER_AGE_BANDS.map(option => (
                    <button
                      key={option.id}
                      type="button"
                      className="tool-pill"
                      aria-pressed={ageId === option.id}
                      onClick={() => setAgeId(option.id)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="tool-control-group">
              <fieldset>
                <legend>2. Choose sport focus</legend>
                <div className="tool-pill-row">
                  {SPORTS.map(option => (
                    <button
                      key={option.id}
                      type="button"
                      className="tool-pill"
                      aria-pressed={sportId === option.id}
                      onClick={() => setSportId(option.id)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="tool-control-group">
              <fieldset>
                <legend>3. Current weekly outdoor active play</legend>
                <div className="tool-pill-row">
                  {HOURS_OPTIONS.map(option => (
                    <button
                      key={option.id}
                      type="button"
                      className="tool-pill"
                      aria-pressed={hoursId === option.id}
                      onClick={() => setHoursId(option.id)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          </div>

          <div className="tool-output-grid" aria-live="polite">
            {(sportId === 'both' || sportId === 'football') && (
              <div className="tool-stat-box">
                <p className="tool-stat-label">Football · {band.label}</p>
                <p className="tool-stat-value">{band.footballBall}</p>
                <p className="tool-stat-note"><strong>Recommended format:</strong> {band.footballFormat}</p>
              </div>
            )}

            {(sportId === 'both' || sportId === 'basketball') && (
              <div className="tool-stat-box">
                <p className="tool-stat-label">Basketball · {band.label}</p>
                <p className="tool-stat-value">{band.basketballBall}</p>
                <p className="tool-stat-note"><strong>Beginner focus:</strong> {band.basketballFormat}</p>
              </div>
            )}

            <div className="tool-stat-box">
              <p className="tool-stat-label">WHO 60-Min/Day Benchmark</p>
              <p className="tool-stat-value">{hours.minutes} / {whoTarget} min per week ({progressPct}%)</p>
              <div className="tool-meter-track" aria-hidden="true">
                <div className="tool-meter-fill" style={{ width: `${progressPct}%` }} />
              </div>
              <p className="tool-stat-note">
                {gapMinutes === 0
                  ? 'Great routine—keep mixing aerobic play with muscle- and bone-strengthening movement and rest days.'
                  : `About ${gapMinutes} active minutes/week remaining to average 60 min/day. Two structured 45–60 min sessions cover ~105–120 minutes immediately.`}
              </p>
            </div>
          </div>

          <p><strong>Movement &amp; athletic focus ({band.label}):</strong> {band.weeklyFocus}.</p>
          <p><strong>Sample Bangalore weekly routine:</strong> {band.sampleWeek}. Note that founder <a href="/coach/">Coach Dhiraj Mishra</a>’s displayed U.S. Soccer licences cover football coaching specifically—families exploring basketball batches can confirm the batch instructor directly when requesting a free trial.</p>
        </section>

        <section className="tool-card" aria-labelledby="reference-table-heading">
          <h2 id="reference-table-heading">Complete youth ball-size &amp; small-sided format chart (ages 5–14)</h2>
          <p>Parents, school PE coordinators and residential society committees in Bengaluru can bookmark or cite this quick reference table alongside our <a href="/resources/kids-sports-safety-checklist/">printable kids’ sports safety &amp; warm-up checklist</a>.</p>
          <div className="tool-table-wrap" role="region" aria-label="Youth ball sizes and formats by age" tabIndex={0}>
            <table className="tool-table">
              <caption>Official youth football &amp; basketball sizes and small-sided formats (ages 5–14)</caption>
              <thead>
                <tr>
                  <th scope="col">Age band</th>
                  <th scope="col">Football ball &amp; format</th>
                  <th scope="col">Basketball ball size</th>
                  <th scope="col">Core weekly focus</th>
                </tr>
              </thead>
              <tbody>
                {ACTIVITY_PLANNER_AGE_BANDS.map(row => (
                  <tr key={row.id}>
                    <th scope="row">{row.label}</th>
                    <td>{row.footballBall} · {row.footballFormat}</td>
                    <td>{row.basketballBall}</td>
                    <td>{row.weeklyFocus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>Ready to try a structured twice-weekly outdoor routine close to home at Nambiar Ellegenza (off Sarjapur Road) or Nambiar Bellezea (near Chandapura, Bengaluru 560099)? <a href="/programme/">Explore the LetsAimIt programme</a> or call/WhatsApp <a href="https://wa.me/918868886074" target="_blank" rel="noopener noreferrer">+91 88688 86074</a>.</p>
        </section>

        <section className="tool-card tool-faq" aria-labelledby="planner-faq-heading">
          <h2 id="planner-faq-heading">Common parent &amp; PE questions</h2>
          {ACTIVITY_PLANNER_FAQS.map(item => (
            <details id={item.id} key={item.id}>
              <summary>{item.question}<span aria-hidden="true">+</span></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </section>

        <section className="tool-card" aria-labelledby="planner-sources-heading">
          <h2 id="planner-sources-heading">Sources &amp; related LetsAimIt guides</h2>
          <ul className="tool-links-list">
            <li><a href="/resources/kids-sports-safety-checklist/">Printable Bengaluru kids’ sports safety, heat &amp; warm-up checklist</a></li>
            <li><a href="/blogs/kids-fitness-programmes-bangalore/">Kids’ fitness &amp; physical fitness programs in Bangalore (5–14)</a></li>
            <li><a href="/blogs/healthy-weight-stamina-and-athletic-training-for-kids-bangalore/">Healthy weight, stamina &amp; athletic training for kids in Bangalore</a></li>
            <li><a href="/blogs/how-to-learn-basketball-for-beginners-and-kids-bangalore/">How to learn basketball for beginners &amp; kids in Bangalore</a></li>
            <li><a href="/blogs/how-to-play-football-basic-rules-for-beginners-and-kids/">How to play football: 10 basic rules &amp; skills for beginners</a></li>
            <li><a href="https://www.who.int/news-room/fact-sheets/detail/physical-activity" target="_blank" rel="noopener noreferrer">World Health Organization: Physical activity guidelines for children and adolescents</a></li>
            <li><a href="https://www.ussoccer.com/stories/2017/08/five-things-to-know-about-the-player-development-initiatives" target="_blank" rel="noopener noreferrer">U.S. Soccer: Player Development Initiatives &amp; Grassroots pathway</a></li>
          </ul>
        </section>

        <p className="tool-print-footer">
          LetsAimIt · Sport, close to home · https://letsaimit.com/tools/kids-activity-planner/ · Enquiries: +91 88688 86074
        </p>
      </div>
    </div>
  );
}

export default KidsActivityPlanner;
