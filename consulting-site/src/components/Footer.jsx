// Preserved from the published portfolio. Class names and DOM structure are intentional.
export default function Footer() {
  return (
    <footer className={"site-footer reading"}>
      <a className={"footer-brand"} href={"https://letsaimit.com/"}>
        <img src={"/assets/letsaimit-favicon.svg"} width={"22"} height={"22"} alt={""} />
        {"LetsAimIt"}
      </a>
      <nav className={"footer-nav"} aria-label={"Footer navigation"}>
        <a href={"#services"} aria-label={"Services — See what I cover"}>
          {"Services"}
        </a>
        <a href={"#proof"}>
          {"Results"}
        </a>
        <a href={"#engage"}>
          {"How I work"}
        </a>
        <a href={"#about"}>
          {"About"}
        </a>
      </nav>
      <div className={"social-row"}>
        <a className={"nav-icon"} href={"https://www.linkedin.com/in/dhiraj-mishra-20274717"} aria-label={"Dhiraj Mishra on LinkedIn"}>
          <img src={"/assets/brands/linkedin.svg"} alt={""} width={"18"} height={"18"} />
        </a>
        <a className={"nav-icon"} href={"mailto:dhirajkmishra184@gmail.com"} aria-label={"Email Dhiraj Mishra"}>
          <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
            <rect x={"3"} y={"5"} width={"18"} height={"14"} rx={"2"}>
            </rect>
            <path d={"m4 7 8 6 8-6"}>
            </path>
          </svg>
        </a>
        <a className={"nav-icon"} href={"#top"} aria-label={"Back to top"}>
          <svg className={"icon"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
            <path d={"m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"}>
            </path>
          </svg>
        </a>
      </div>
      <div className={"legal-row"}>
        <p>
          {"© 2026 Dhiraj Mishra"}
          <br />
          {"LetsAimIt Private Limited"}
          <br />
          {"Bengaluru, India"}
        </p>
        <button type={"button"} className={"privacy-button"}>
          {"Privacy"}
        </button>
      </div>
    </footer>
  );
}
