// Preserved from the published portfolio. Class names and DOM structure are intentional.
export default function Contact() {
  return (
    <section className={"section reading contact-section"} id={"contact"} aria-labelledby={"contact-title"}>
      {"\n"}
      <header className={"section-heading"}>
        <h2 id={"contact-title"}>
          {"Get in touch"}
        </h2>
        <p>
          {"Tell me about your systems and what you need help with. I reply personally."}
        </p>
      </header>
      {"\n"}
      <div className={"contact-links"}>
        <a className={"email-address"} href={"mailto:dhirajkmishra184@gmail.com"}>
          {"dhirajkmishra184@gmail.com"}
        </a>
        <button className={"copy-email text-link"} data-email={"dhirajkmishra184@gmail.com"} type={"button"}>
          {"Copy email"}
        </button>
      </div>
      {"\n"}
      <noscript><p>Please use the email address above to write to Dhiraj.</p></noscript>
      {"\n"}
      <details className={"full-detail contact-compose"}>
        <summary>
          {"Write a note"}
          <span className={"detail-mark"} aria-hidden={"true"}>
            <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
              <path d={"M12 5v14M5 12h14"}>
              </path>
            </svg>
          </span>
        </summary>
        <form id={"contact-form"}>
          <fieldset disabled={true}>
            <div className={"form-two"}>
              <label>
                {"Name"}
                <input name={"name"} autoComplete={"name"} required={true} maxLength={"100"} placeholder={"Your name"} />
              </label>
              <label>
                {"Company"}
                <input name={"company"} autoComplete={"organization"} maxLength={"140"} placeholder={"Company name"} />
              </label>
            </div>
            <label>
              {"Work email"}
              <input name={"email"} autoComplete={"email"} type={"email"} required={true} maxLength={"200"} placeholder={"you@company.com"} />
            </label>
            <label>
              {"How can I help?"}
              <textarea name={"message"} rows={"4"} required={true} maxLength={"5000"} placeholder={"Tell me about the problem"}>
              </textarea>
            </label>
            <button className={"button form-submit"} type={"submit"}>
              {"Prepare email"}
            </button>
            <p className={"form-explainer"}>
              {"Opens a draft in your email app. You review it and press send."}
            </p>
            <p className={"form-status"} id={"form-status"} role={"status"}>
            </p>
            <button className={"text-link copy-message"} type={"button"} hidden={true}>
              {"Copy the full message"}
            </button>
          </fieldset>
        </form>
      </details>
      {"\n"}
    </section>
  );
}
