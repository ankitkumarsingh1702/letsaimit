// Preserved from the published portfolio. Class names and DOM structure are intentional.
export default function Hero() {
  return (
    <section className={"hero reading"} aria-labelledby={"hero-title"}>
      {"\n"}
      <img className={"hero-portrait"} src={"/assets/dhiraj-profile-476b6bb5.jpg"} alt={"Dhiraj Mishra"} width={"80"} height={"80"} fetchPriority={"high"} />
      {"\n"}
      <h1 id={"hero-title"}>
        <span className="hero-title-label">Independent advisor</span>
        {"\n"}
        <span className="hero-title-line">From first lead</span>
        {"\n"}
        <span className="hero-title-line">to <span className="hero-title-highlight">paid invoice.</span></span>
      </h1>
      {"\n"}
      <p className={"hero-description"}>
        {"I’m Dhiraj. I help software companies connect pricing, sales quotes "}
        <span className="hero-copy-ending">and billing.</span>
      </p>
      {"\n"}
      <div className={"hero-actions"}>
        {"\n"}
        <div className="hero-action-links">
          <a className="button hero-cta hero-action hero-action--primary" href="#contact"><span className="hero-action-label">Let’s talk</span><span className="hero-action-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" focusable="false"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></span></a>
          <a className="hero-services-link hero-action hero-action--secondary" href="#services"><span className="hero-action-label">Services</span><span className="hero-action-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" focusable="false"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></span></a>
        </div>
        {"\n"}
      </div>
      {"\n"}
    </section>
  );
}
