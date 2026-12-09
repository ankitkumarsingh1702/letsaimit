// Preserved from the published portfolio. Class names and DOM structure are intentional.
export default function Experience() {
  return (
    <section className={"section reading career"} id={"experience"} aria-labelledby={"experience-title"}>
      {"\n"}
      <header className={"section-heading"}>
        <h2 id={"experience-title"}>
          {"Work experience"}
        </h2>
      </header>
      {"\n"}
      <ol className={"career-list"} role={"list"}>
        <li>
          <span className={"career-period"}>
            {"Jul–Dec 2026"}
          </span>
          <div>
            <p className={"career-role"}>
              {"Lead-to-Cash Consultant, LetsAimIt, Personio"}
            </p>
            <p className={"career-detail"}>
              {"Salesforce CPQ, Chargebee, Workato, renewal pricing"}
            </p>
          </div>
        </li>
        <li>
          <span className={"career-period"}>
            {"Nov 2024–Jun 2026"}
          </span>
          <div>
            <p className={"career-role"}>
              {"Principal Product Manager, Pebl"}
            </p>
            <p className={"career-detail"}>
              {"Quote-to-Cash, pricing, AI growth analytics"}
            </p>
          </div>
        </li>
        <li>
          <span className={"career-period"}>
            {"2021–2024"}
          </span>
          <div>
            <p className={"career-role"}>
              {"Product Manager, Salesforce"}
            </p>
            <p className={"career-detail"}>
              {"Billing & CPQ platform, Slack migration"}
            </p>
          </div>
        </li>
      </ol>
      <details className={"full-detail"}>
        <summary>
          <span className={"when-closed"}>
            {"Earlier roles, 2007–2021"}
          </span>
          <span className={"when-open"}>
            {"Hide earlier roles"}
          </span>
          <span className={"detail-mark"} aria-hidden={"true"}>
            <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
              <path d={"M12 5v14M5 12h14"}>
              </path>
            </svg>
          </span>
        </summary>
        <ol className={"career-list"} role={"list"}>
          <li>
            <span className={"career-period"}>
              {"2019–2021"}
            </span>
            <div>
              <p className={"career-role"}>
                {"Lead Product Owner, DocuSign"}
              </p>
              <p className={"career-detail"}>
                {"Partner ecosystem and reseller marketplace"}
              </p>
            </div>
          </li>
          <li>
            <span className={"career-period"}>
              {"2017–2019"}
            </span>
            <div>
              <p className={"career-role"}>
                {"Senior Technical PM, Intuit"}
              </p>
              <p className={"career-detail"}>
                {"Partner channel, O2C, cash reconciliation"}
              </p>
            </div>
          </li>
          <li>
            <span className={"career-period"}>
              {"2013–2017"}
            </span>
            <div>
              <p className={"career-role"}>
                {"Cisco Webex, GoTransverse/Rackspace"}
              </p>
              <p className={"career-detail"}>
                {"SaaS billing architecture and pricing catalogs"}
              </p>
            </div>
          </li>
          <li>
            <span className={"career-period"}>
              {"2007–2013"}
            </span>
            <div>
              <p className={"career-role"}>
                {"Wipro, Bristlecone, Korea Telecom"}
              </p>
              <p className={"career-detail"}>
                {"Order lifecycle and billing integration"}
              </p>
            </div>
          </li>
        </ol>
      </details>
      {"\n"}
    </section>
  );
}
