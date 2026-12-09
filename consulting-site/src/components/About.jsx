// Preserved from the published portfolio. Class names and DOM structure are intentional.
export default function About() {
  return (
    <section className={"section reading about-section"} id={"about"} aria-labelledby={"about-title"}>
      {"\n"}
      <header className={"section-heading"}>
        <h2 id={"about-title"}>
          {"About"}
        </h2>
      </header>
      {"\n"}
      <div className={"about-intro"}>
        <p>
          {"I help SaaS teams connect sales, pricing, quoting and billing. I bring 19 years of experience, including 12 years in the US."}
        </p>
        <p>
          {"I now advise through LetsAimIt from Bengaluru. I work with US, European and Indian teams."}
        </p>
      </div>
      {"\n"}
      <div className={"photo-pair"} aria-label={"Dhiraj coaching through LetsAimIt"}>
        {"\n"}
        <figure className={"photo-print print-one"}>
          <img src={"/assets/v3/dhiraj-coaching.webp"} alt={"Dhiraj talking with a young goalkeeper before a game in Frisco, Texas"} width={"1440"} height={"1080"} loading={"lazy"} />
          <figcaption>
            {"Before the game"}
          </figcaption>
        </figure>
        {"\n"}
        <figure className={"photo-print print-two"}>
          <img src={"/assets/v3/dhiraj-strategy.webp"} alt={"Dhiraj explaining a game to his young players in Frisco, Texas"} width={"1024"} height={"768"} loading={"lazy"} />
          <figcaption>
            {"Planning with the team"}
          </figcaption>
        </figure>
        {"\n"}
      </div>
      {"\n"}
      <p className={"photo-source"}>
        <a href={"https://letsaimit.com/coach/"}>
          {"Coaching with LetsAimIt"}
        </a>
      </p>
      {"\n"}
    </section>
  );
}
