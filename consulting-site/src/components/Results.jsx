// Preserved from the published portfolio. Class names and DOM structure are intentional.
export default function Results() {
  return (
    <section className={"section reading"} id={"proof"} aria-labelledby={"proof-title"}>
      {"\n"}
      <header className={"section-heading"}>
        <h2 id={"proof-title"}>
          {"Results"}
        </h2>
      </header>
      {"\n"}
      <div className={"outcomes"}>
        <article className={"outcome"} id={"result-salesforce"}>
          <header>
            <span className={"meta"}>
              {"Salesforce"}
            </span>
            <h3>
              {"$1.7B"}
            </h3>
          </header>
          <p>
            {"of Slack invoice contracts migrated onto Salesforce Billing: 99.99% of eligible contracts, 99.99% financial accuracy, 100% of data-quality issues resolved."}
          </p>
        </article>
        <article className={"outcome"} id={"result-docusign"}>
          <header>
            <span className={"meta"}>
              {"DocuSign"}
            </span>
            <h3>
              {"3 days → <1 hr"}
            </h3>
          </header>
          <p>
            {"average partner order cycle, after introducing partner price books, business rules and a discount matrix."}
          </p>
        </article>
        <article className={"outcome"} id={"result-pebl"}>
          <header>
            <span className={"meta"}>
              {"Pebl"}
            </span>
            <h3>
              {"50% faster"}
            </h3>
          </header>
          <p>
            {"time-to-quote with AE-driven instant quoting; 70% AE adoption in 30 days and CSAT of 4/5 or higher."}
          </p>
        </article>
      </div>
      {"\n"}
      <details className={"full-detail more-results"}>
        <summary>
          <span className={"when-closed"}>
            {"More results"}
          </span>
          <span className={"when-open"}>
            {"Show fewer results"}
          </span>
          <span className={"detail-mark"} aria-hidden={"true"}>
            <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
              <path d={"M12 5v14M5 12h14"}>
              </path>
            </svg>
          </span>
        </summary>
        <div className={"outcomes"}>
          <article className={"outcome"} id={"result-pebl-self-serve"}>
            <header>
              <span className={"meta"}>
                {"Pebl"}
              </span>
              <h3>
                {"+40%"}
              </h3>
            </header>
            <p>
              {"signed MSAs from SMB self-serve quoting with e-signature, and 25% less drop-off from quote to signature."}
            </p>
          </article>
          <article className={"outcome"} id={"result-salesforce-automation"}>
            <header>
              <span className={"meta"}>
                {"Salesforce"}
              </span>
              <h3>
                {"$4.2B AOV"}
              </h3>
            </header>
            <p>
              {"of highly customised enterprise deals automated across provisioning, commissions and revenue recognition, reducing SOX risk."}
            </p>
          </article>
          <article className={"outcome"} id={"result-intuit"}>
            <header>
              <span className={"meta"}>
                {"Intuit"}
              </span>
              <h3>
                {"240 hrs / qtr"}
              </h3>
            </header>
            <p>
              {"of finance time saved by redesigning cash reconciliation across 4M+ gateway and billing transactions."}
            </p>
          </article>
        </div>
      </details>
      {"\n"}
    </section>
  );
}
