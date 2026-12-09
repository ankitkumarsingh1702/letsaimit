// Preserved from the published portfolio. Class names and DOM structure are intentional.
export default function Engagements() {
  return (
    <section className={"section reading"} id={"engage"} aria-labelledby={"engage-title"}>
      {"\n"}
      <header className={"section-heading"}>
        <h2 id={"engage-title"}>
          {"How we can work together"}
        </h2>
        <p>
          {"We agree the scope, timing and fee for each project."}
        </p>
      </header>
      {"\n"}
      <div className={"engagement-list"}>
        <article>
          <h3>
            {"Review and roadmap"}
          </h3>
          <p>
            {"I review your process from lead to payment. You get a clear list of problems and a 90-day plan."}
          </p>
        </article>
        <article>
          <h3>
            {"Implementation support"}
          </h3>
          <p>
            {"I work with your team to build quoting, billing or integrations, from requirements to launch."}
          </p>
        </article>
        <article>
          <h3>
            {"Migration and merger support"}
          </h3>
          <p>
            {"I plan system moves, check the data and help your team switch over with accurate financial records."}
          </p>
        </article>
        <article>
          <h3>
            {"Ongoing leadership"}
          </h3>
          <p>
            {"I help set priorities, manage vendors and guide revenue operations alongside your sales and finance leaders."}
          </p>
        </article>
      </div>
      {"\n"}
    </section>
  );
}
