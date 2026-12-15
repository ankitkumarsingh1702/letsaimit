// The advisory introduction uses the existing architectural hero composition.
export default function Hero() {
  return (
    <section className="hero reading" aria-labelledby="hero-title">
    {"\n"}
    <img className="hero-portrait" src="/assets/dhiraj-profile-476b6bb5.jpg" alt="Dhiraj Mishra" width="80" height="80" fetchPriority="high" />
    {"\n"}
    <div className="hero-poster">
    {"\n"}
    <div className="hero-blueprint-copy">
    {"\n"}
    <h1 id="hero-title" className="hero-blueprint-title"><span className="hero-title-context">Transforming how SaaS companies</span>{' '}<span className="hero-title-outcome">sell, quote, bill and grow.</span></h1>
    {"\n"}
    <p className="hero-role">Independent Lead-to-Cash Advisor &amp; Fractional Product Leader</p>
    {"\n"}
    <p className="hero-description">19 years of enterprise technology and product experience. Helping businesses simplify revenue operations, accelerate growth and scale their monetization platforms.</p>
    {"\n"}
    <div className="hero-actions">
    {"\n"}
    <div className="hero-action-links">
    {"\n"}
    <a className="hero-cta poster-action poster-action--primary" href="https://calendar.app.google/U41uRb5JkxNTtpQ98" target="_blank" rel="noopener noreferrer">Book Call</a>
    {"\n"}
    <a className="hero-services-link poster-action poster-action--secondary" href="#services">Explore services</a>
    {"\n"}
    </div>
    {"\n"}
    </div>
    {"\n"}
    </div>
    {"\n"}
    </div>
    {"\n"}
    <div className="hero-scene" aria-hidden="true"><img src="/assets/hero/city-handshake.png" alt="" width="540" height="360" decoding="async" /></div>
    {"\n"}
    </section>
  );
}
