import { useEffect } from 'react';
import { initializePortfolio } from './behavior/portfolio.js';
import SiteHeader from './components/SiteHeader.jsx';
import Footer from './components/Footer.jsx';
import Hero from './components/Hero.jsx';
import Credibility from './components/Credibility.jsx';
import Experience from './components/Experience.jsx';
import RevenueLeaks from './components/RevenueLeaks.jsx';
import Services from './components/Services.jsx';
import Results from './components/Results.jsx';
import Engagements from './components/Engagements.jsx';
import Recommendations from './components/Recommendations.jsx';
import Contact from './components/Contact.jsx';
import PrivacyDialog from './components/PrivacyDialog.jsx';

export default function App({ page = 'home' }) {
  useEffect(() => initializePortfolio(), []);
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <div className="paper" id="top">
      <SiteHeader page={page} />
      {page === 'home' && <noscript><p className="route-fallback">Explore the full <a href="/services/">work experience</a>.</p></noscript>}
      <main id="main" tabIndex="-1">
        {page === 'services'
          ? <Experience pageHeading />
          : <><Hero /><Credibility /><RevenueLeaks /><Services /><Results /><Engagements /><Recommendations /><Contact /></>}
      </main>
      <Footer />
    </div>
    <PrivacyDialog />
    <div className="toast" id="toast" role="status"></div>
  </>;
}
