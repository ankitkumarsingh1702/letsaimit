// Matches the current native hero; keep both routes' assets and type in sync.
export default function Hero() {
  return (
    <section className="hero reading" aria-labelledby="hero-title">
      {"\n"}
      <img className="hero-portrait" src="/assets/dhiraj-profile-476b6bb5.jpg" alt="Dhiraj Mishra" width="80" height="80" fetchPriority="high" />
      {"\n"}
      <div className="hero-poster">
        {"\n"}
        <p className="hero-role-label">Independent advisor</p>
        {"\n"}
        <div className="hero-blueprint-copy">
        {"\n"}
        <h1 id="hero-title" className="hero-blueprint-title"><span className="hero-draft-line hero-draft-line--lead">From</span>
          {"\n"}
          <span className="hero-draft-line hero-draft-line--bridge">first lead to</span>
          {"\n"}
          <span className="hero-draft-line hero-draft-line--focus">paid</span>
          {"\n"}
          <span className="hero-draft-line hero-draft-line--signoff">invoice.</span></h1>
        {"\n"}
        <p className="hero-description">I’m Dhiraj. I help software companies connect pricing, sales quotes <span className="hero-copy-ending">and billing.</span></p>
        {"\n"}
        </div>
        {"\n"}
      </div>
      {"\n"}
      <div className="hero-actions">
        {"\n"}
        <div className="hero-action-links">
          {"\n"}
          <a className="hero-cta poster-action poster-action--primary" href="#contact">Let’s talk</a>
          {"\n"}
          <a className="hero-services-link poster-action poster-action--secondary" href="/services/">Services</a>
          {"\n"}
        </div>
        {"\n"}
      </div>
      {"\n"}
    </section>
  );
}
