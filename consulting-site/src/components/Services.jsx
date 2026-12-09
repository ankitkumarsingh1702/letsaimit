// Preserved from the published portfolio. Class names and DOM structure are intentional.
export default function Services() {
  return (
    <section className={"section reading"} id={"services"} aria-labelledby={"services-title"}>
      {"\n"}
      <header className={"section-heading"}>
        <h2 id={"services-title"}>
          {"Services"}
        </h2>
        <p>
          {"Help with pricing, quoting, billing and the systems that connect them."}
        </p>
      </header>
      {"\n"}
      <div className={"service-categories"}>
        <details className={"service-category"} name={"service-category"}>
          <summary>
            <span>
              <span className={"category-title"}>
                {"Strategy"}
              </span>
              <span className={"category-description"}>
                {"Pricing, go-to-market and partners"}
              </span>
            </span>
            <span className={"detail-mark"} aria-hidden={"true"}>
              <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
                <path d={"M12 5v14M5 12h14"}>
                </path>
              </svg>
            </span>
          </summary>
          <div className={"category-content"}>
            <div className={"service-scope"}>
              <h3>
                {"GTM Strategy"}
              </h3>
              <ul role={"list"}>
                <li>
                  {"Segment-to-motion design: sales-led, self-serve, partner"}
                </li>
                <li>
                  {"Quote-to-signature funnel and conversion"}
                </li>
                <li>
                  {"Unified growth metrics across RevOps, Finance and FP&A"}
                </li>
              </ul>
            </div>
            <div className={"service-scope"}>
              <h3>
                {"Product & Pricing Strategy"}
              </h3>
              <ul role={"list"}>
                <li>
                  {"Packaging and price-book design"}
                </li>
                <li>
                  {"One-time, subscription and usage-based models"}
                </li>
                <li>
                  {"Pricing experimentation without engineering queues"}
                </li>
              </ul>
            </div>
            <div className={"service-scope"}>
              <h3>
                {"Partner Ecosystem"}
              </h3>
              <ul role={"list"}>
                <li>
                  {"Tiered partner programs for SIs, ISVs and resellers"}
                </li>
                <li>
                  {"Partner price books, rules and discount matrices"}
                </li>
                <li>
                  {"Marketplace, commissions and payout automation"}
                </li>
              </ul>
            </div>
          </div>
        </details>
        <details className={"service-category"} name={"service-category"}>
          <summary>
            <span>
              <span className={"category-title"}>
                {"Systems"}
              </span>
              <span className={"category-description"}>
                {"CRM, quoting and billing"}
              </span>
            </span>
            <span className={"detail-mark"} aria-hidden={"true"}>
              <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
                <path d={"M12 5v14M5 12h14"}>
                </path>
              </svg>
            </span>
          </summary>
          <div className={"category-content"}>
            <div className={"service-scope"}>
              <h3>
                {"Salesforce CRM"}
              </h3>
              <ul role={"list"}>
                <li>
                  {"Opportunity-to-order design and approvals"}
                </li>
                <li>
                  {"Data foundations for forecasting and health scoring"}
                </li>
                <li>
                  {"AI on CRM data, including Claude via Salesforce MCP"}
                </li>
              </ul>
            </div>
            <div className={"service-scope"}>
              <h3>
                {"CPQ & Revenue Cloud"}
              </h3>
              <ul role={"list"}>
                <li>
                  {"Salesforce CPQ, Revenue Cloud, Apttus"}
                </li>
                <li>
                  {"Ramp deals, renewal uplift, amendments"}
                </li>
                <li>
                  {"Instant quoting and approval workflows"}
                </li>
              </ul>
            </div>
            <div className={"service-scope"}>
              <h3>
                {"Billing Systems"}
              </h3>
              <ul role={"list"}>
                <li>
                  {"Salesforce Billing, Chargebee, Zuora, GoTransverse"}
                </li>
                <li>
                  {"Global indirect tax and invoice compliance"}
                </li>
                <li>
                  {"Revenue recognition and cash reconciliation"}
                </li>
              </ul>
            </div>
          </div>
        </details>
        <details className={"service-category"} name={"service-category"}>
          <summary>
            <span>
              <span className={"category-title"}>
                {"Transformation"}
              </span>
              <span className={"category-description"}>
                {"Migration, mergers and integrations"}
              </span>
            </span>
            <span className={"detail-mark"} aria-hidden={"true"}>
              <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
                <path d={"M12 5v14M5 12h14"}>
                </path>
              </svg>
            </span>
          </summary>
          <div className={"category-content"}>
            <div className={"service-scope"}>
              <h3>
                {"Data Migration"}
              </h3>
              <ul role={"list"}>
                <li>
                  {"Contract, invoice and subscription migrations"}
                </li>
                <li>
                  {"LTV and financial-accuracy reconciliation"}
                </li>
                <li>
                  {"Data-quality rules that hold after go-live"}
                </li>
              </ul>
            </div>
            <div className={"service-scope"}>
              <h3>
                {"M&A Integration"}
              </h3>
              <ul role={"list"}>
                <li>
                  {"Moving an acquired company's L2C onto the parent stack"}
                </li>
                <li>
                  {"New legal entities: O2C, P2P and GL setup"}
                </li>
                <li>
                  {"Tool consolidation and SOX-ready controls"}
                </li>
              </ul>
            </div>
            <div className={"service-scope"}>
              <h3>
                {"Middleware & Integration"}
              </h3>
              <ul role={"list"}>
                <li>
                  {"CRM ↔ CPQ ↔ Billing ↔ ERP (NetSuite, Oracle, SAP)"}
                </li>
                <li>
                  {"Workato, Oracle SOA, SAP PI, API-led architecture"}
                </li>
                <li>
                  {"Snowflake and Fivetran data pipelines"}
                </li>
              </ul>
            </div>
          </div>
        </details>
      </div>
      {"\n"}
    </section>
  );
}
