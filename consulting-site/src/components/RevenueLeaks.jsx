// Preserved from the published portfolio. Class names and DOM structure are intentional.
export default function RevenueLeaks() {
  return (
    <section className={"section reading"} id={"leaks"} aria-labelledby={"leaks-title"}>
      {"\n"}
      <header className={"section-heading"}>
        <h2 id={"leaks-title"}>
          {"Where revenue gets stuck"}
        </h2>
      </header>
      {"\n"}
      <div className={"leak-list"}>
        <details>
          <summary>
            <span>
              {"Quotes take too long"}
            </span>
            <span className={"detail-mark"} aria-hidden={"true"}>
              <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
                <path d={"M12 5v14M5 12h14"}>
                </path>
              </svg>
            </span>
          </summary>
          <p>
            {"Sales teams wait for approvals, and buyers wait for quotes."}
          </p>
        </details>
        <details>
          <summary>
            <span>
              {"Pricing is hard to change"}
            </span>
            <span className={"detail-mark"} aria-hidden={"true"}>
              <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
                <path d={"M12 5v14M5 12h14"}>
                </path>
              </svg>
            </span>
          </summary>
          <p>
            {"Every price or package change needs help from engineering."}
          </p>
        </details>
        <details>
          <summary>
            <span>
              {"Partners order by email"}
            </span>
            <span className={"detail-mark"} aria-hidden={"true"}>
              <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
                <path d={"M12 5v14M5 12h14"}>
                </path>
              </svg>
            </span>
          </summary>
          <p>
            {"Partners use separate emails and spreadsheets to place orders."}
          </p>
        </details>
        <details>
          <summary>
            <span>
              {"Invoices do not match contracts"}
            </span>
            <span className={"detail-mark"} aria-hidden={"true"}>
              <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
                <path d={"M12 5v14M5 12h14"}>
                </path>
              </svg>
            </span>
          </summary>
          <p>
            {"Contract changes do not reach billing. Finance fixes the differences by hand."}
          </p>
        </details>
        <details>
          <summary>
            <span>
              {"Data gets lost during a move"}
            </span>
            <span className={"detail-mark"} aria-hidden={"true"}>
              <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
                <path d={"M12 5v14M5 12h14"}>
                </path>
              </svg>
            </span>
          </summary>
          <p>
            {"Contract history, customer value and tax data can go missing when systems change."}
          </p>
        </details>
        <details>
          <summary>
            <span>
              {"A merger leaves systems separate"}
            </span>
            <span className={"detail-mark"} aria-hidden={"true"}>
              <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
                <path d={"M12 5v14M5 12h14"}>
                </path>
              </svg>
            </span>
          </summary>
          <p>
            {"Teams still use different systems, prices and customer records after a merger."}
          </p>
        </details>
      </div>
      {"\n"}
    </section>
  );
}
