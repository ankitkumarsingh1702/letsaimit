// Preserved from the published portfolio. Class names and DOM structure are intentional.
export default function WorkStrip() {
  return (
    <div className={"work-strip"} role={"region"} aria-label={"Concept artwork illustrating selected advisory work"} tabIndex={"0"}>
      <div className={"work-track"}>
        {"\n"}
        <a className={"strip-frame"} href={"#result-docusign"} aria-label={"DocuSign partner orders, from 3 days to under 1 hour"}>
          <div className={"work-media partners compact-media"}>
            <img className={"work-art"} src={"/assets/v3/quote-art.webp"} alt={""} width={"1536"} height={"1024"} loading={"lazy"} />
            <div className={"work-art-copy"}>
              <div className={"work-brands"}>
                <span className={"brand-chip "}>
                  <img src={"/assets/brands/docusign.png"} alt={""} width={"20"} height={"20"} loading={"lazy"} />
                  <span>
                    {"DocuSign"}
                  </span>
                </span>
              </div>
              <p>
                {"From days to minutes"}
              </p>
              <strong>
                {"3 days → <1 hr"}
              </strong>
            </div>
          </div>
          <span>
            {"DocuSign partner orders"}
          </span>
        </a>
        {"\n"}
        <a className={"strip-frame"} href={"#result-salesforce"} aria-label={"Salesforce and Slack migration, $1.7 billion of invoice contracts migrated"}>
          <div className={"work-media migration compact-media"}>
            <img className={"work-art"} src={"/assets/v3/migration-art.webp"} alt={""} width={"1536"} height={"1024"} loading={"lazy"} />
            <div className={"work-art-copy"}>
              <div className={"work-brands"}>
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
              </div>
              <p>
                {"One billing platform"}
              </p>
              <strong>
                {"$1.7B migrated"}
              </strong>
            </div>
          </div>
          <span>
            {"Salesforce and Slack migration"}
          </span>
        </a>
        {"\n"}
        <a className={"strip-frame"} href={"#result-pebl"} aria-label={"Pebl instant quoting, 50% faster time-to-quote"}>
          <div className={"work-media quoting compact-media"}>
            <img className={"work-art"} src={"/assets/v3/quote-art.webp"} alt={""} width={"1536"} height={"1024"} loading={"lazy"} />
            <div className={"work-art-copy"}>
              <div className={"work-brands"}>
                <span className={"brand-chip "}>
                  <img src={"/assets/brands/pebl.png"} alt={""} width={"20"} height={"20"} loading={"lazy"} />
                  <span>
                    {"Pebl"}
                  </span>
                </span>
              </div>
              <p>
                {"Faster quoting"}
              </p>
              <strong>
                {"50% faster"}
              </strong>
            </div>
          </div>
          <span>
            {"Pebl instant quoting"}
          </span>
        </a>
        {"\n"}
      </div>
    </div>
  );
}
