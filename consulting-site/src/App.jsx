import { useEffect } from 'react';
import { initializePortfolio } from './behavior/portfolio.js';
import SiteHeader from './components/SiteHeader.jsx';
import Footer from './components/Footer.jsx';
import Hero from './components/Hero.jsx';
import WorkStrip from './components/WorkStrip.jsx';
import CompanyHistory from './components/CompanyHistory.jsx';
import About from './components/About.jsx';
import Experience from './components/Experience.jsx';
import RevenueLeaks from './components/RevenueLeaks.jsx';
import Services from './components/Services.jsx';
import Results from './components/Results.jsx';
import Personio from './components/Personio.jsx';
import Engagements from './components/Engagements.jsx';
import Recommendations from './components/Recommendations.jsx';
import Contact from './components/Contact.jsx';
import PrivacyDialog from './components/PrivacyDialog.jsx';

export default function App() {
  useEffect(() => initializePortfolio(), []);
  return (
    <>
      <a className={"skip-link"} href={"#main"}>
        {"Skip to content"}
      </a>
      {"\n"}
      <div className={"paper"} id={"top"}>
        {"\n"}
        <SiteHeader />
        {"\n"}
        <main id={"main"} tabIndex={"-1"}>
          {"\n"}
          <Hero />
          {"\n"}
          <WorkStrip />
          {"\n"}
          <CompanyHistory />
          {"\n"}
          <About />
          {"\n"}
          <Experience />
          {"\n"}
          <RevenueLeaks />
          {"\n"}
          <Services />
          {"\n"}
          <Results />
          {"\n"}
          <Personio />
          {"\n"}
          <Engagements />
          {"\n"}
          <Recommendations />
          {"\n"}
          <Contact />
          {"\n"}
        </main>
        {"\n"}
        <Footer />
        {"\n"}
      </div>
      {"\n"}
      <PrivacyDialog />
      {"\n"}
      <div className={"toast"} id={"toast"} role={"status"}>
      </div>
      {"\n"}
    </>
  );
}
