import * as React from "react";
import { Home } from "./pages/Home.jsx";
import { Programme } from "./pages/Programme.jsx";
import { Coach } from "./pages/Coach.jsx";
import { Blogs } from "./pages/Blogs.jsx";
import { BlogArticle } from "./pages/BlogArticle.jsx";
import { articles } from "./features/blog/articles.js";
import { LocalCoaching } from "./features/locations/LocalCoaching.jsx";
import { localPages } from "./features/locations/local-pages.js";
import { Societies } from "./pages/Societies.jsx";
import SchoolsPage from "./features/schools/SchoolsPage.js";
import EventsPage from "./features/events/EventsPage.js";
import KidsActivityPlanner from "./pages/KidsActivityPlanner.jsx";
import KidsSafetyChecklist from "./pages/KidsSafetyChecklist.jsx";
import { useHashRoute } from "./hooks/useHashRoute.js";
import { syncPageMeta } from "./lib/routes.js";
import { trackPageView } from "./lib/analytics.js";
import { Privacy, Terms, Refunds } from "./pages/Legal.jsx";
import NotFound from "./pages/NotFound.jsx";
import Admin from "./pages/Admin.jsx";
import SignIn from "./pages/SignIn.jsx";
import Register from "./pages/Register.jsx";
import ParentRequests from "./features/parent/ParentRequests.jsx";
import ParentProfileClaim from "./features/parent/ParentProfileClaim.jsx";
import StaffTracker from "./features/tracker/StaffTracker.jsx";
import { AdminAuthProvider } from "./context/AdminAuth.jsx";
import AnalyticsConsent from "./components/AnalyticsConsent.jsx";
import { SiteActionsProvider } from "./context/SiteActions.jsx";
import { Header } from "./components/Header.jsx";
import { Footer } from "./components/Footer.jsx";
import { RelatedPages } from "./components/RelatedPages.jsx";
import { ContactDialog } from "./components/ContactDialog.jsx";
import { MediaDialog } from "./components/MediaDialog.jsx";
import RegistrationNotice from "./features/registration/RegistrationNotice.jsx";
const articlesByPage = new Map(articles.map(article => [article.page, article]));
const localPagesByPage = new Map(localPages.map(content => [content.page, content]));
var pages = {
  home: Home,
  programme: Programme,
  coach: Coach,
  blogs: Blogs,
  ...Object.fromEntries(articles.map(article => [article.page, BlogArticle])),
  ...Object.fromEntries(localPages.map(content => [content.page, LocalCoaching])),
  societies: Societies,
  schools: SchoolsPage,
  events: EventsPage,
  "tool-activity-planner": KidsActivityPlanner,
  "resource-safety-checklist": KidsSafetyChecklist,
  privacy: Privacy,
  terms: Terms,
  refunds: Refunds,
  admin: Admin,
  signin: SignIn,
  register: Register,
  parent: ParentRequests,
  parentclaim: ParentProfileClaim,
  coaching: StaffTracker,
  notfound: NotFound,
};
var formKinds = new Set(["trial", "society"]);
function App({ initialPage = "home" } = {}) {
  let page = useHashRoute(initialPage);
  let Page = pages[page];
  const workspace = ["admin", "parent", "parentclaim", "coaching"].includes(page);
  let mainRef = React.useRef(null);
  let formOpenerRef = React.useRef(null);
  let mediaOpenerRef = React.useRef(null);
  let [formKind, setFormKind] = React.useState(null);
  let [formContext, setFormContext] = React.useState(null);
  let [certificate, setCertificate] = React.useState(null);
  let [registrationNotice, setRegistrationNotice] = React.useState(null);
  let openForm = React.useCallback((kind, openerElement, context) => {
    if (formKinds.has(kind)) {
      formOpenerRef.current = openerElement ?? document.activeElement;
      setRegistrationNotice(null);
      setFormContext(kind === "trial" && ["Basketball", "Football", "Not sure"].includes(context?.sport) ? { sport: context.sport } : null);
      setFormKind(kind);
    }
  }, []);
  let openCertificate = React.useCallback((item, openerElement) => {
    if (
      /^(?:cert-(4v4|9v9|11v11)|safe-soccer-cert)\.webp$/.test(item?.src ?? "")
    ) {
      mediaOpenerRef.current = openerElement ?? document.activeElement;
      setCertificate({
        src: item.src,
        title: item.title || "Coach Dhiraj’s coaching certificate",
      });
    }
  }, []);
  let closeForm = React.useCallback(() => { setFormKind(null); setFormContext(null); }, []);
  let dismissRegistrationNotice = React.useCallback(() => setRegistrationNotice(null), []);
  let closeCertificate = React.useCallback(() => setCertificate(null), []);
  let actions = React.useMemo(
    () => ({
      openForm,
      openCertificate,
    }),
    [openForm, openCertificate],
  );
  React.useLayoutEffect(() => {
    formOpenerRef.current = null;
    mediaOpenerRef.current = null;
    setFormKind(null);
    setFormContext(null);
    setCertificate(null);
    setRegistrationNotice(null);
    syncPageMeta(page);
    document.body.dataset.page = page;
    trackPageView(page);
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
    let main = mainRef.current;
    main.classList.remove("page-enter");
    let frame = window.requestAnimationFrame(() => {
      main.classList.add("page-enter");
      main.focus({
        preventScroll: true,
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [page]);
  React.useEffect(() => {
    if (formKind || !formOpenerRef.current) return;
    let opener = formOpenerRef.current;
    formOpenerRef.current = null;
    let frame = window.requestAnimationFrame(() => {
      if (opener.isConnected) {
        opener.focus({
          preventScroll: true,
        });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [formKind]);
  React.useEffect(() => {
    if (certificate || !mediaOpenerRef.current) return;
    let opener = mediaOpenerRef.current;
    mediaOpenerRef.current = null;
    let frame = window.requestAnimationFrame(() => {
      if (opener.isConnected) {
        opener.focus({
          preventScroll: true,
        });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [certificate]);
  function skipToContent() {
    let main = mainRef.current;
    main.focus({
      preventScroll: true,
    });
    main.scrollIntoView({
      block: "start",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <AdminAuthProvider>
    <SiteActionsProvider value={actions}>
      {!workspace && <Header page={page} onSkipToContent={skipToContent} />}
      <main id="main" ref={mainRef} tabIndex={-1}>
        <Page article={articlesByPage.get(page)} content={localPagesByPage.get(page)} />
        <RelatedPages page={page} />
      </main>
      {!workspace && page !== "register" && <Footer />}
      {page !== "admin" && page !== "parentclaim" && <>
      {page !== "register" && <ContactDialog
        kind={formKind}
        initialSport={formContext?.sport}
        onClose={closeForm}
        onRegistrationSaved={setRegistrationNotice}
      />}
      <RegistrationNotice notice={registrationNotice} onDismiss={dismissRegistrationNotice} />
      <MediaDialog certificate={certificate} onClose={closeCertificate} />
      {!workspace && page !== "signin" && <AnalyticsConsent key={page} inline={page === "register" || page === "privacy"} manage={page === "privacy"} />}</>}
    </SiteActionsProvider>
    </AdminAuthProvider>
  );
}
export { pages, formKinds, App };
export default App;
