// Preserved from the published portfolio. Class names and DOM structure are intentional.
export default function Recommendations() {
  return (
    <section className={"section reading"} id={"recommendations"} aria-labelledby={"recommendations-title"}>
      {"\n"}
      <header className={"section-heading"}>
        <h2 id={"recommendations-title"}>
          {"What colleagues say"}
        </h2>
        <p>
          {"Recommendations from colleagues in finance, product and program leadership."}
        </p>
      </header>
      {"\n"}
      <div className={"featured-quote"}>
        <figure className={"quote"}>
          <blockquote>
            <p>
              {"“Dhiraj led the charge on transforming our critical Quote-to-Cash process, delivering measurable improvements in sales efficiency, win rates, and scalability.”"}
            </p>
          </blockquote>
          <figcaption>
            <span>
              <strong>
                {"Louis Lehmann"}
              </strong>
              <span>
                {"Senior Director, Head of Billing & Collections, Pebl"}
              </span>
            </span>
          </figcaption>
        </figure>
      </div>
      {"\n"}
      <details className={"full-detail more-quotes"}>
        <summary>
          <span className={"when-closed"}>
            {"Read five more recommendations"}
          </span>
          <span className={"when-open"}>
            {"Show fewer recommendations"}
          </span>
          <span className={"detail-mark"} aria-hidden={"true"}>
            <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
              <path d={"M12 5v14M5 12h14"}>
              </path>
            </svg>
          </span>
        </summary>
        <div className={"additional-quotes"}>
          <figure className={"quote"}>
            <blockquote>
              <p>
                {"“We recently worked on a complex multi billion dollar M&A Data Migration project wherein Dhiraj single handedly managed the overall Data quality aspects of the project.”"}
              </p>
            </blockquote>
            <figcaption>
              <span>
                <strong>
                  {"Neha Jain"}
                </strong>
                <span>
                  {"Senior Manager, MDM Architect, worked together at Salesforce"}
                </span>
              </span>
            </figcaption>
          </figure>
          <figure className={"quote"}>
            <blockquote>
              <p>
                {"“He drove and led the User Acceptance Testing and Data Quality Issues efforts to closeout… NO defects were found upon deployment to production.”"}
              </p>
            </blockquote>
            <figcaption>
              <span>
                <strong>
                  {"Jeff Pasek"}
                </strong>
                <span>
                  {"Slack Data Migration program, 19 workstreams, Salesforce"}
                </span>
              </span>
            </figcaption>
          </figure>
          <figure className={"quote"}>
            <blockquote>
              <p>
                {"“He is also very good at connecting the dots from strategic needs to technical requirements.”"}
              </p>
            </blockquote>
            <figcaption>
              <span>
                <strong>
                  {"Vijay Sarad"}
                </strong>
                <span>
                  {"Product Leader, worked together at DocuSign"}
                </span>
              </span>
            </figcaption>
          </figure>
          <figure className={"quote"}>
            <blockquote>
              <p>
                {"“Dhiraj was the first technical member of a critical new Enterprise Apps team that supported my business… We’re in a better position today due to his initiatives.”"}
              </p>
            </blockquote>
            <figcaption>
              <span>
                <strong>
                  {"Darren Bibby"}
                </strong>
                <span>
                  {"Partner Strategy & Programs, built programs at DocuSign & Shopify"}
                </span>
              </span>
            </figcaption>
          </figure>
          <figure className={"quote"}>
            <blockquote>
              <p>
                {"“He has been instrumental in helping my team in our vendor selection and implementation process.”"}
              </p>
            </blockquote>
            <figcaption>
              <span>
                <strong>
                  {"Matthew Coates, CAMS"}
                </strong>
                <span>
                  {"Fintech & Payments Compliance leader, client at Intuit"}
                </span>
              </span>
            </figcaption>
          </figure>
        </div>
      </details>
      {"\n"}
      <a className={"text-link recommendations-link"} href={"https://www.linkedin.com/in/dhiraj-mishra-20274717/details/recommendations/"}>
        {"Read all 11 recommendations on LinkedIn"}
      </a>
      {"\n"}
    </section>
  );
}
