import { useSiteActions } from "../context/SiteActions.jsx";
function Arrow({ up = false }) {
  return (
    <svg
      className="arrow-icon"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path d={up ? "M6 18 18 6M6 6h12v12" : "M5 12h14m-6-6 6 6-6 6"} />
    </svg>
  );
}
function TrialButton({
  className = "btn-lime",
  children = "Request a free trial",
  sport,
  context,
}) {
  let { openForm } = useSiteActions();
  return (
    <button
      type="button"
      className={`btn ${className}`}
      data-action="trial"
      data-cta-context={["local-hero", "local-footer", "fitness-article"].includes(context) ? context : undefined}
      onClick={(event) => openForm("trial", event.currentTarget, { sport })}
    >
      {children}
      <Arrow />
    </button>
  );
}
function RegisterLink({ className = "btn-lime" }) {
  return <a className={`btn ${className}`} data-action="enrol" href="/register/">Register your child<Arrow /></a>;
}
function SocietyButton({
  className = "btn-lime",
  children = "Enquire for your society",
}) {
  let { openForm } = useSiteActions();
  return (
    <button
      type="button"
      className={`btn ${className}`}
      data-action="society"
      onClick={(event) => openForm("society", event.currentTarget)}
    >
      {children}
      <Arrow />
    </button>
  );
}
function ArrowLink({ href, className = "", children }) {
  return (
    <a className={`text-link ${className}`.trim()} href={href}>
      {children}
      <Arrow />
    </a>
  );
}
export { Arrow, RegisterLink, SocietyButton, TrialButton, ArrowLink };
