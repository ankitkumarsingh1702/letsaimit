// The reference-inspired header retains the site's own type, palette and destinations.
export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-bar">
        <a className="header-wordmark" href="#top" aria-label="Dhiraj Mishra — home"><span>Dhiraj</span>{" "}<span>Mishra</span></a>
        <div className="header-controls">
          <a className="header-ribbon" href="#contact" aria-label="Talk to Dhiraj"><span>Talk</span><span className="ribbon-joining-word">to</span><span>Dhiraj</span></a>
          <details className="header-menu">
            <summary className="menu-toggle" aria-label="Navigation menu" aria-controls="header-menu-panel"><span className="menu-lines" aria-hidden="true"><span></span><span></span><span></span></span></summary>
            <nav className="header-menu-panel" id="header-menu-panel" aria-label="Main navigation">
              <div className="header-menu-links"><a href="#services">Services</a><a href="#proof">Results</a><a href="#experience">Experience</a><a href="#contact">Contact</a></div>
              <div className="header-menu-tools"><a className="header-linkedin" href="https://www.linkedin.com/in/dhiraj-mishra-20274717"><img src="/assets/brands/linkedin.svg" alt="" width="18" height="18" />LinkedIn</a><button className="theme-toggle header-theme" aria-label="Switch to dark appearance" title="Change appearance" type="button"><span className="sun-icon"><svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.5"></circle><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5l1.5 1.5M5 19l1.5-1.5M17.5 6.5l1.5-1.5"></path></svg></span><span className="moon-icon"><svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.4 14.1A8.5 8.5 0 0 1 9.9 3.6a8.5 8.5 0 1 0 10.5 10.5Z"></path></svg></span><span>Appearance</span></button></div>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
