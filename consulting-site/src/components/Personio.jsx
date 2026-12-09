// Preserved from the published portfolio. Class names and DOM structure are intentional.
export default function Personio() {
  return (
    <section className={"section reading"} id={"personio"} aria-labelledby={"personio-title"}>
      {"\n"}
      <header className={"section-heading"}>
        <h2 id={"personio-title"}>
          {"Recent work with Personio"}
        </h2>
        <p>
          {"In 2026, I helped connect self-serve and sales-led subscriptions across Salesforce CPQ, Chargebee and Workato."}
        </p>
      </header>
      {"\n"}
      <dl className={"case-metrics"}>
        <div>
          <dt>
            {"EUR 646K"}
          </dt>
          <dd>
            {"ARR a year at stake, surfaced in the renewal-quote business case"}
          </dd>
        </div>
        <div>
          <dt>
            {"12,200"}
          </dt>
          <dd>
            {"2027 renewals in the uplift pricing program"}
          </dd>
        </div>
      </dl>
      {"\n"}
      <details className={"full-detail"}>
        <summary>
          {"Work details"}
          <span className={"detail-mark"} aria-hidden={"true"}>
            <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
              <path d={"M12 5v14M5 12h14"}>
              </path>
            </svg>
          </span>
        </summary>
        <ul className={"case-notes"} role={"list"}>
          <li>
            {"Designed the PLG refactor of the Chargebee → Workato → Salesforce CPQ pipeline, so a self-serve seat change produces the same Opportunity, Quote, Order, Contract and Subscription as a sales-led one."}
          </li>
          <li>
            {"Quantified the data gap with live Salesforce checks: 15.4% of 63,540 PLG sessions never completed, and 32.4% of active subscriptions had no Chargebee ID."}
          </li>
          <li>
            {"Built the case for refreshing renewal quotes before auto-closure: about 1 in 10 renewals change after T-120, with around 1,233 rework hours a year."}
          </li>
          <li>
            {"Supported renewal uplift pricing toward 80%+ automation, against 62.5% manual today: tracker, user stories, test pack, and a Workato, HubSpot and Salesforce notification design."}
          </li>
          <li>
            {"Led an SFDC clean-up: 1,950 fields inventoried, 19 validation rules phased in from report to warn to block, and a role-based CPQ Smart Approval redesign."}
          </li>
        </ul>
      </details>
      {"\n"}
    </section>
  );
}
