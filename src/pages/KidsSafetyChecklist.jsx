import { useSiteActions } from '../context/SiteActions.jsx';
import { SAFETY_CHECKLIST_FAQS, SAFETY_CHECKLIST_WARMUP } from '../data/toolPagesData.js';
import '../styles/tools.css';

export function KidsSafetyChecklist() {
  const { openForm } = useSiteActions();

  return (
    <div className="tool-surface">
      <div className="tool-page wrap">
        <nav className="blog-breadcrumbs tool-no-print" aria-label="Breadcrumb">
          <ol>
            <li><a href="/">Home</a></li>
            <li aria-current="page">Kids’ Sports Safety &amp; Warm-Up Checklist</li>
          </ol>
        </nav>

        <header className="tool-hero">
          <p className="tool-eyebrow">Printable Handout · Bengaluru Parents, Schools &amp; RWAs · Ages 5–14</p>
          <h1>Bengaluru Kids’ Sports Safety, Heat &amp; Warm-Up Checklist</h1>
          <p className="tool-intro">
            A practical, print-ready field checklist for parents, school PE coordinators and residential society committees in Bengaluru (Bangalore)—covering an 8-minute dynamic warm-up, summer heat and monsoon court footwear checks, and 5 essential questions to ask before hiring any kids’ sports coach.
          </p>
          <div className="tool-hero-actions tool-no-print">
            <button type="button" className="btn btn-lime" data-action="print" onClick={() => window.print()}>
              Print / Save PDF checklist
            </button>
            <button type="button" className="btn btn-ghost" data-action="trial" onClick={e => openForm('trial', e.currentTarget)}>
              Book a free first session
            </button>
            <a className="btn btn-ghost" href="/tools/kids-activity-planner/">
              Ball size &amp; activity planner
            </a>
          </div>
        </header>

        <section className="tool-card" aria-labelledby="warmup-table-heading">
          <h2 id="warmup-table-heading">1. The 8-minute dynamic warm-up sequence (ages 5–14)</h2>
          <p>
            Before high-energy football, basketball or running games, replace adult-style static stretching with 8 minutes of playful dynamic movement. This raises muscle temperature, improves landing balance and gets beginners smiling right from minute one.
          </p>
          <div className="tool-table-wrap" role="region" aria-label="8-minute dynamic warm-up sequence" tabIndex={0}>
            <table className="tool-table">
              <caption>Kid-safe 8-minute dynamic warm-up sequence before outdoor sport</caption>
              <thead>
                <tr>
                  <th scope="col">Stage</th>
                  <th scope="col">Time</th>
                  <th scope="col">Suggested activities</th>
                  <th scope="col">Why it helps ages 5–14</th>
                </tr>
              </thead>
              <tbody>
                {SAFETY_CHECKLIST_WARMUP.map(([stage, time, activity, reason]) => (
                  <tr key={stage}>
                    <th scope="row">{stage}</th>
                    <td>{time}</td>
                    <td>{activity}</td>
                    <td>{reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="tool-card" aria-labelledby="weather-kit-heading">
          <h2 id="weather-kit-heading">2. Bengaluru heat, monsoon &amp; kit safety checklist</h2>
          <p>Use this 60-second check before leaving home for evening or weekend community sessions in Bengaluru:</p>
          <ul className="tool-checklist">
            <li><strong>Hydration ready:</strong> Clearly named water bottle filled with plain water; confirm scheduled water breaks during warmer March–May afternoons.</li>
            <li><strong>Surface-matched footwear:</strong> Non-marking athletic trainers for concrete/basketball courts; confirm turf shoes vs. studs with the coach before buying football boots (avoid long studs on hard or slippery monsoon surfaces).</li>
            <li><strong>Football shin guards:</strong> Properly sized shin guards tucked cleanly under long football socks before every pitch session.</li>
            <li><strong>Breathable kit &amp; weather layer:</strong> Light, sweat-wicking clothes, tied shoelaces, and a light layer or cap during early mornings or sunny stretches.</li>
            <li><strong>Right-sized, properly inflated ball:</strong> Use our <a href="/tools/kids-activity-planner/">Kids’ Ball Size &amp; Activity Planner</a> (Size 3/4 football for ages 5–12; Size 4/5/6 youth basketball) so children do not strain wrists or ankles with adult-weight balls.</li>
            <li><strong>Confirmed arrival &amp; pickup plan:</strong> Agree on exact meeting point, community gate access, toilet-break routine and adult collection before arriving.</li>
          </ul>
        </section>

        <section className="tool-card" aria-labelledby="vetting-coach-heading">
          <h2 id="vetting-coach-heading">3. Five questions every Bengaluru parent, school &amp; RWA should ask a kids’ coach</h2>
          <p>
            Consistent with U.S. Center for SafeSport and Safe Soccer principles, transparent communication and verifiable qualifications matter more than flashy academy claims:
          </p>
          <ul className="tool-checklist">
            <li><strong>Who actually leads my child’s batch—and can we inspect real credentials?</strong> At LetsAimIt, founder <a href="/coach/">Coach Dhiraj Mishra</a> (former Head Coach, Frisco Soccer Association, Texas) publishes all four U.S. Soccer certificates—Grassroots 4v4, 9v9, 11v11 and Safe Soccer Cleared (valid through 1 May 2027)—openly online. Because those licences cover football specifically, families exploring basketball should ask directly about their community’s basketball instructor.</li>
            <li><strong>How are age groups and complete beginners supported?</strong> Verify that 5–6 year olds are not crowded into older competitive drills and that girls and shy beginners receive equal ball touches.</li>
            <li><strong>How does the coach handle mistakes and discipline?</strong> Watch a confirmed free trial first: calm demonstrations and clear cues build lasting confidence; shouting drives children away from sport.</li>
            <li><strong>What is the plan for water breaks, rain, injuries and safeguarding?</strong> Confirm who a child approaches if uncomfortable, how weather changes are communicated, and clear adult supervision boundaries.</li>
            <li><strong>Are fees, cancellations and trial terms written down?</strong> Review clear written policies (<a href="/terms/">Terms</a> and <a href="/refunds/">Refunds</a>) and observe a confirmed free first trial before paying any monthly fee.</li>
          </ul>
        </section>

        <section className="tool-card" aria-labelledby="schools-rwas-heading">
          <h2 id="schools-rwas-heading">4. For Bengaluru schools &amp; gated-community committees</h2>
          <p>
            LetsAimIt currently runs twice-weekly 45–60 minute football, basketball and integrated fitness sessions for ages 5–14 at Nambiar Ellegenza (Muthanallur Road, Gopasandra, off Sarjapur Road) and Nambiar Bellezea (Narayanaghatta, Chandapura–Dommasandra Road, Bengaluru 560099). We also support <a href="/schools/">Bengaluru schools</a> on PE curriculum, kids’ fitness assessments and school football programmes, and partner with <a href="/societies/">gated communities</a> across Bengaluru.
          </p>
          <p>
            Schools and RWAs are welcome to print this handout or link to it in parent circulars. Questions or clinic enquiries: call/WhatsApp <a href="https://wa.me/918868886074" target="_blank" rel="noopener noreferrer">+91 88688 86074</a> (daily, 9 am–9 pm IST).
          </p>
        </section>

        <section className="tool-card tool-faq" aria-labelledby="safety-faq-heading">
          <h2 id="safety-faq-heading">Common safety &amp; preparation questions</h2>
          {SAFETY_CHECKLIST_FAQS.map(item => (
            <details id={item.id} key={item.id}>
              <summary>{item.question}<span aria-hidden="true">+</span></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </section>

        <section className="tool-card" aria-labelledby="safety-sources-heading">
          <h2 id="safety-sources-heading">Authoritative references &amp; related guides</h2>
          <ul className="tool-links-list">
            <li><a href="/tools/kids-activity-planner/">Interactive kids’ ball-size, format &amp; WHO 60-min activity planner</a></li>
            <li><a href="/blogs/warm-up-and-injury-prevention-kids-football-bangalore/">Warm-up &amp; injury prevention for kids’ football in Bangalore</a></li>
            <li><a href="/blogs/kids-football-kit-and-boots-guide-bangalore/">Kids’ football boots, shin guards &amp; kit guide</a></li>
            <li><a href="/blogs/society-sports-coaching-checklist/">Football coaching in gated communities Bangalore: checklist</a></li>
            <li><a href="/coach/">Meet Coach Dhiraj Mishra &amp; view all 4 U.S. Soccer certificates</a></li>
            <li><a href="https://uscenterforsafesport.org/parents/" target="_blank" rel="noopener noreferrer">U.S. Center for SafeSport: Resources for parents and caregivers</a></li>
            <li><a href="https://www.who.int/news-room/fact-sheets/detail/physical-activity" target="_blank" rel="noopener noreferrer">World Health Organization: Physical activity guidelines for children and adolescents</a></li>
          </ul>
        </section>

        <p className="tool-print-footer">
          LetsAimIt · Sport, close to home · https://letsaimit.com/resources/kids-sports-safety-checklist/ · Enquiries: +91 88688 86074
        </p>
      </div>
    </div>
  );
}

export default KidsSafetyChecklist;
