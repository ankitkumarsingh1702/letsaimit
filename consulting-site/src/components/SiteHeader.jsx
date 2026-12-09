// Preserved from the published portfolio. Class names and DOM structure are intentional.
export default function SiteHeader() {
  return (
    <header className={"site-header"}>
      <nav className={"top-nav"} aria-label={"Main navigation"}>
        {"\n"}
        <a className={"nav-icon"} href={"#top"} aria-label={"Home"} title={"Home"}>
          <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
            <path d={"m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"}>
            </path>
          </svg>
        </a>
        {"\n"}
        <a className={"nav-icon"} href={"#proof"} aria-label={"Selected work"} title={"Selected work"}>
          <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
            <rect x={"3"} y={"7"} width={"18"} height={"14"} rx={"2"}>
            </rect>
            <path d={"M8 7V4h8v3M3 12c6 3 12 3 18 0M10 13h4"}>
            </path>
          </svg>
        </a>
        {"\n"}
        <a className={"nav-icon"} href={"https://www.linkedin.com/in/dhiraj-mishra-20274717"} aria-label={"Dhiraj Mishra on LinkedIn"} title={"LinkedIn"}>
          <img src={"/assets/brands/linkedin.svg"} alt={""} width={"19"} height={"19"} />
        </a>
        {"\n"}
        <button className={"theme-toggle nav-icon"} aria-label={"Switch to dark appearance"} title={"Change appearance"} type={"button"}>
          <span className={"sun-icon"}>
            <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
              <circle cx={"12"} cy={"12"} r={"3.5"}>
              </circle>
              <path d={"M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5l1.5 1.5M5 19l1.5-1.5M17.5 6.5l1.5-1.5"}>
              </path>
            </svg>
          </span>
          <span className={"moon-icon"}>
            <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
              <path d={"M20.4 14.1A8.5 8.5 0 0 1 9.9 3.6a8.5 8.5 0 1 0 10.5 10.5Z"}>
              </path>
            </svg>
          </span>
        </button>
        {"\n"}
        <a className={"button nav-cta"} href={"#contact"}>
          {"Let’s talk"}
        </a>
        {"\n"}
      </nav>
    </header>
  );
}
