// Preserved from the published portfolio. Class names and DOM structure are intentional.
export default function CompanyHistory() {
  return (
    <div className={"reading built-at"}>
      <p className={"eyebrow"}>
        {"Built and shipped at"}
      </p>
      <div>
        <span className={"brand-chip "}>
          <img src={"/assets/brands/salesforce-original.svg"} alt={""} width={"20"} height={"20"} loading={"lazy"} />
          <span>
            {"Salesforce"}
          </span>
        </span>
        <span className={"brand-chip "}>
          <img src={"/assets/brands/slack-original.svg"} alt={""} width={"20"} height={"20"} loading={"lazy"} />
          <span>
            {"Slack"}
          </span>
        </span>
        <span className={"brand-chip "}>
          <img src={"/assets/brands/docusign.png"} alt={""} width={"20"} height={"20"} loading={"lazy"} />
          <span>
            {"DocuSign"}
          </span>
        </span>
        <span className={"brand-chip "}>
          <img src={"/assets/brands/intuit.png"} alt={""} width={"20"} height={"20"} loading={"lazy"} />
          <span>
            {"Intuit"}
          </span>
        </span>
        <span className={"brand-chip "}>
          <img src={"/assets/brands/pebl.png"} alt={""} width={"20"} height={"20"} loading={"lazy"} />
          <span>
            {"Pebl"}
          </span>
        </span>
      </div>
      <div className={"other-companies"}>
        <span>
          {"Personio"}
        </span>
        <span>
          {"Cisco Webex"}
        </span>
        <span>
          {"Rackspace"}
        </span>
        <span>
          {"Korea Telecom"}
        </span>
      </div>
    </div>
  );
}
