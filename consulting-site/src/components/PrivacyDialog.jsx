// Preserved from the published portfolio. Class names and DOM structure are intentional.
export default function PrivacyDialog() {
  return (
    <dialog id={"privacy-dialog"} aria-labelledby={"privacy-title"}>
      <button className={"dialog-close nav-icon"} type={"button"} aria-label={"Close privacy information"}>
        <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
          <path d={"m6 6 12 12M6 18 18 6"}>
          </path>
        </svg>
      </button>
      <h2 id={"privacy-title"}>
        {"Privacy"}
      </h2>
      <p>
        {"This portfolio adds no advertising trackers or analytics. Your appearance choice is saved in your browser."}
      </p>
      <p>
        {"The contact form prepares an email draft in your email app. Your message is not submitted to this site. You choose when to send it."}
      </p>
      <p>
        {"LinkedIn and your email provider have their own privacy policies."}
      </p>
    </dialog>
  );
}
