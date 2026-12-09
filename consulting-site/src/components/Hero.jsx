// Preserved from the published portfolio. Class names and DOM structure are intentional.
export default function Hero() {
  return (
    <section className={"hero reading"} aria-labelledby={"hero-title"}>
      {"\n"}
      <img className={"hero-portrait"} src={"/assets/v3/dhiraj-portrait.webp"} alt={"Dhiraj Mishra"} width={"80"} height={"80"} fetchPriority={"high"} />
      {"\n"}
      <h1 id={"hero-title"}>
        {"Hi, I’m Dhiraj"}
        <br />
        {"Lead-to-Cash advisor"}
      </h1>
      {"\n"}
      <p className={"hero-description"}>
        {"I help SaaS teams make pricing, quoting and billing work together."}
      </p>
      {"\n"}
      <div className={"hero-actions"}>
        <a className={"button"} href={"#contact"}>
          {"Let’s talk"}
        </a>
        <span className={"location-note"}>
          {"Based in Bengaluru"}
        </span>
      </div>
      {"\n"}
    </section>
  );
}
