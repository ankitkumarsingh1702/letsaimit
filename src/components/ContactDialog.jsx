import ParentRegistration from "../features/registration/ParentRegistration.jsx";
import LeadConsent from "./LeadConsent.jsx";
import { saveLead, newSubmissionId } from "../lib/leadCapture.js";
import { clearEnquiryDraft, createEnquiryMemoryStorage, freshestEnquiryDraft, matchingEnquirySubmissionId, storeEnquiryDraft } from "../features/enquiries/enquiryDraft.js";
import * as React from "react";
import { createInitialDrafts } from "../lib/formLogic.js";
import { visibleFieldNames } from "../lib/formLogic.js";
import { validateForm } from "../lib/formLogic.js";
import { createWhatsAppUrl } from "../lib/formLogic.js";
function FormArrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 12h15M13 5l7 7-7 7"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m6 6 12 12M18 6 6 18"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}
function TextField({
  mode,
  name,
  label,
  value,
  onChange,
  inputRef,
  error,
  type = "text",
  placeholder = "",
  autoComplete,
  full = false,
  optional = false,
  max = 100,
}) {
  let inputId = `fm-${mode}-${name}`;
  return (
    <div className={`fm-field${full ? " fm-full" : ""}`}>
      <label htmlFor={inputId}>
        {label}
        {optional && (
          <>
            {" "}
            <span className="fm-optional">(optional)</span>
          </>
        )}
      </label>
      <input
        ref={inputRef}
        id={inputId}
        name={name}
        data-field={name}
        type={type}
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={type === "tel" ? "tel" : void 0}
        maxLength={max}
        required={!optional}
        aria-describedby={`${inputId}-error`}
        aria-invalid={error ? "true" : void 0}
      />
      <span id={`${inputId}-error`} className="fm-error">
        {error || ""}
      </span>
    </div>
  );
}
function FormSidebar({ mode, societyStep }) {
  let content = {
    trial: {
      title: "Try a free session",
      footer: (
        <>
          Nambiar Ellegenza
          <br />
          Nambiar Bellezea
          <br />
          Bengaluru
        </>
      ),
    },
    society: {
      title: (
        <>
          Bring the
          <br />
          {" game home."}
        </>
      ),
      copy: (
        <>
          Your space.
          <br />
          {" Our coaching."}
        </>
      ),
      label: "For your society",
      footer: "Let’s make room for play.",
    },
  }[mode];
  return (
    <aside className="fm-aside">
      {content.label && <p className="fm-aside-label">{content.label}</p>}
      <h2 id="fm-dialog-title" className="fm-title">
        {content.title}
      </h2>
      {content.copy && <p className="fm-aside-copy">{content.copy}</p>}
      {mode === "society" && (
        <ol className="fm-step-list" aria-label="Enquiry steps">
          <li aria-current={societyStep === 1 ? "step" : void 0}>
            <span>{societyStep > 1 ? "✓" : "1"}</span>Your society
          </li>
          <li aria-current={societyStep === 2 ? "step" : void 0}>
            <span>2</span>Your details
          </li>
        </ol>
      )}
      <p className="fm-aside-footer">{content.footer}</p>
    </aside>
  );
}
function HandoffResult({ url }) {
  return (
    <div className="fm-handoff-result" role="status" hidden={!url}>
      {url && (
        <>
          <span>Your message is ready. Review and send it in WhatsApp.</span>
          <a href={url} target="_blank" rel="noopener noreferrer">
            Open WhatsApp
          </a>
        </>
      )}
    </div>
  );
}
function completeSocietySubmission({ saved, handoffUrl, onReset, onClose, onNotify }) {
  onReset?.();
  onClose?.();
  onNotify?.({ mode: "society", saved: Boolean(saved), handoffUrl: handoffUrl || "" });
  return true;
}

function ContactDialog({ kind, initialSport, onClose, onRegistrationSaved }) {
  const dialogRef = React.useRef(null);
  const headingRef = React.useRef(null);
  const fieldRefs = React.useRef({});
  const submissionIds = React.useRef({});
  const requestGeneration = React.useRef(0);
  const parentBusyRef = React.useRef(false);
  const societyBusyRef = React.useRef(false);
  const [parentBusy, setParentBusy] = React.useState(false);
  const [drafts, setDrafts] = React.useState(createInitialDrafts);
  const draftsRef = React.useRef(drafts);
  draftsRef.current = drafts;
  const societyMemory = React.useMemo(createEnquiryMemoryStorage, []);
  function rememberSocietyDraft(values, options) {
    storeEnquiryDraft("society", values, options, societyMemory);
    storeEnquiryDraft("society", values, options);
  }
  const [consent, setConsent] = React.useState(false);
  const [societyStep, setSocietyStep] = React.useState(1);
  const [errors, setErrors] = React.useState({});
  const [societyRestored, setSocietyRestored] = React.useState(false);
  const [status, setStatus] = React.useState("idle");
  const [saveError, setSaveError] = React.useState("");
  const saveErrorRef = React.useRef(null);
  const mode = kind || "trial";
  const finalStep = societyStep === 2;
  const isParent = mode !== "society";
  const busy = parentBusy || status === "saving";
  const reportParentBusy = React.useCallback(value => {
    parentBusyRef.current = value;
    setParentBusy(value);
  }, []);
  function requestClose() {
    if (!parentBusyRef.current && !societyBusyRef.current) onClose();
  }

  React.useLayoutEffect(() => {
    requestGeneration.current += 1;
    const dialog = dialogRef.current;
    if (!kind) {
      if (dialog.open) dialog.close();
      document.body.classList.remove("form-open");
      return;
    }
    setErrors({}); setSaveError(""); setStatus("idle");
    if (kind === "society") {
      const kept = freshestEnquiryDraft("society", societyMemory);
      if (kept) storeEnquiryDraft("society", kept.values, { submissionId: kept.submissionId, step: kept.step }, societyMemory, kept.savedAt);
      const next = { ...draftsRef.current, society: kept?.values || createInitialDrafts().society };
      draftsRef.current = next;
      setDrafts(next);
      submissionIds.current.society = kept?.submissionId || null;
      setSocietyStep(kept?.step || 1);
      setConsent(false);
      setSocietyRestored(Boolean(kept));
    }
    document.body.classList.add("form-open");
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    const frame = requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
    return () => { cancelAnimationFrame(frame); requestGeneration.current += 1; };
  }, [kind]);
  React.useEffect(() => {
    if (dialogRef.current?.open) dialogRef.current.scrollTop = 0;
    headingRef.current?.focus({ preventScroll: true });
  }, [societyStep]);
  React.useEffect(() => () => document.body.classList.remove("form-open"), []);
  React.useEffect(() => { if (saveError) saveErrorRef.current?.focus(); }, [saveError]);
  function closeImmediately() {
    if (dialogRef.current?.open) dialogRef.current.close();
    document.body.classList.remove("form-open");
    onClose();
  }
  function resetSocietyForm() {
    setDrafts(previous => ({ ...previous, society: createInitialDrafts().society }));
    setConsent(false);
    setSocietyStep(1);
    setErrors({});
    setSaveError("");
    setStatus("idle");
    setSocietyRestored(false);
    delete submissionIds.current.society;
    clearEnquiryDraft("society");
    clearEnquiryDraft("society", societyMemory);
  }
  function completeParentRegistration(savedMode, userId) {
    if (savedMode === "trial" && window.location.pathname === "/parent/" && new URLSearchParams(window.location.search).get("resume") === "trial") {
      window.history.replaceState(window.history.state, "", "/parent/");
    }
    closeImmediately();
    onRegistrationSaved?.({ mode: savedMode, userId });
  }

  function handleChange(name, value) {
    const next = { ...draftsRef.current[mode], [name]: value };
    draftsRef.current = { ...draftsRef.current, [mode]: next };
    setDrafts(draftsRef.current);
    if (mode === "society") rememberSocietyDraft(next, { step: societyStep });
    setErrors(previous => ({ ...previous, [name]: "" }));
    setSaveError(""); setStatus("idle");
    delete submissionIds.current[mode];
  }
  function changeConsent(value) {
    setConsent(value);
    setErrors(previous => ({ ...previous, consent: "" }));
    setStatus("idle"); setSaveError("");
    rememberSocietyDraft(drafts.society, { step: societyStep, submissionId: submissionIds.current.society || null });
  }
  function focusError(nextErrors) {
    const field = Object.keys(nextErrors).find(name => nextErrors[name]);
    if (field && mode === "society" && finalStep && visibleFieldNames("society", 1).includes(field)) {
      setSocietyStep(1);
      requestAnimationFrame(() => fieldRefs.current[field]?.focus());
    } else if (field) fieldRefs.current[field]?.focus();
    return Boolean(field);
  }
  async function handleSubmit(event) {
    event.preventDefault();
    if (societyBusyRef.current || status === "saving") return;
    const nextErrors = { ...(finalStep ? validateForm(mode, drafts[mode], 1) : {}), ...validateForm(mode, drafts[mode], societyStep) };
    if (finalStep && !consent) nextErrors.consent = "Please agree before continuing.";
    setErrors(nextErrors);
    if (focusError(nextErrors)) return;
    if (!finalStep) { setSocietyStep(2); rememberSocietyDraft(drafts.society, { step: 2, submissionId: submissionIds.current.society || null }); return; }
    const url = createWhatsAppUrl(mode, drafts[mode]);
    setSaveError("");
    setStatus("saving");
    societyBusyRef.current = true;
    const generation = requestGeneration.current;
    try {
      const id = submissionIds.current[mode] ||= matchingEnquirySubmissionId("society", drafts.society) || newSubmissionId();
      rememberSocietyDraft(drafts.society, { submissionId: id, step: societyStep });
      await saveLead("society", drafts.society, { agreed: true }, id);
      if (requestGeneration.current === generation) {
        completeSocietySubmission({
          saved: true,
          handoffUrl: url,
          onReset: resetSocietyForm,
          onClose: closeImmediately,
          onNotify: onRegistrationSaved,
        });
      }
    } catch (error) { if (requestGeneration.current === generation) { setSaveError(error.message); setStatus("error"); } }
    finally { societyBusyRef.current = false; }
  }
  function fieldProps(name) {
    return { mode, name, value: drafts[mode][name], onChange: handleChange, error: errors[name], inputRef: element => { fieldRefs.current[name] = element; } };
  }
  function result() {
    if (saveError) return <div className="fm-save-error" role="alert" tabIndex={-1} ref={saveErrorRef}><p>{saveError}</p></div>;
    return null;
  }

  return <dialog ref={dialogRef} id="contact-dialog" className="contact-dialog" aria-labelledby="fm-dialog-title" data-mode={mode}
    aria-busy={busy || undefined}
    onCancel={event => { event.preventDefault(); requestClose(); }}
    onClose={() => { document.body.classList.remove("form-open"); if (kind && !dialogRef.current?.open) onClose(); }}
    onClick={event => { if (event.target !== event.currentTarget) return; const r = event.currentTarget.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) requestClose(); }}>
    <div className="fm-shell">
      <button className="fm-close" type="button" aria-label="Close enquiry panel" disabled={busy} onClick={requestClose}><CloseIcon /></button>
      <FormSidebar mode={mode} societyStep={societyStep} />
      <div className="fm-content">
        <div className="fm-content-top">
          {mode === "society" && <p className="fm-mobile-step">Step {societyStep} of 2</p>}
          <h3 ref={headingRef} className="fm-main-heading" tabIndex={-1}>{mode === "society" ? (societyStep === 1 ? "Your society" : "Your contact details") : "Session details"}</h3>
          {isParent && <p className="fm-intro">We’ll contact you to confirm a time.</p>}
        </div>
        <ParentRegistration mode="trial" initialSport={initialSport} active={kind === "trial"} onSaved={completeParentRegistration} onBusyChange={reportParentBusy} Arrow={FormArrow} />
        {!isParent &&<form className="fm-form" data-form-mode={mode} noValidate onSubmit={handleSubmit}>
          <fieldset className="fm-fieldset" disabled={status === "saving"}>
            <div className="fm-fields">
              {societyStep === 1 ? <>
                <TextField {...fieldProps("societyName")} label="Society name" full max={120} />
                <TextField {...fieldProps("locality")} label="Locality and city" full max={120} />
                <TextField {...fieldProps("childrenCount")} label="Interested children" placeholder="Estimate, or Not sure" max={20} />
                <TextField {...fieldProps("space")} label="Available space" placeholder="Court, ground or Not sure" max={120} />
              </> : <>
                <TextField {...fieldProps("contactName")} label="Your name" autoComplete="name" max={80} />
                <TextField {...fieldProps("phone")} label="Phone number" type="tel" autoComplete="tel" max={24} />
                <TextField {...fieldProps("role")} label="Your role" placeholder="Committee, resident or manager" full max={80} />
                <div className="fm-field fm-full"><label htmlFor="fm-society-message">Anything to add? <span className="fm-optional">(optional)</span></label><textarea id="fm-society-message" name="message" value={drafts.society.message} onChange={event => handleChange("message", event.target.value)} maxLength={500} rows={3} /><span className="fm-error">{errors.message || ""}</span></div>
              </>}
            </div>
            <div className="fm-form-footer">
              {finalStep && <LeadConsent id="fm-society-consent" checked={consent} onChange={changeConsent} error={errors.consent} inputRef={element => { fieldRefs.current.consent = element; }} />}
              {status !== "saved" && <>
                {finalStep && <p className="fm-handoff-note">{"Send your enquiry to LetsAimIt. WhatsApp is optional after it’s saved."}</p>}
                <div className="fm-actions">
                  {mode === "society" && societyStep === 2 && <button className="fm-back" type="button" onClick={() => { setSocietyStep(1); setErrors({}); rememberSocietyDraft(drafts.society, { step: 1, submissionId: submissionIds.current.society || null }); }}>Back</button>}
                  <button className="fm-primary" type="submit" disabled={status === "saving"}><span>{!finalStep ? "Next" : status === "saving" ? "Saving…" : saveError || submissionIds.current.society ? "Retry save" : "Send enquiry"}</span><FormArrow /></button>
                </div>
              </>}
              {societyRestored && <p className="fm-handoff-note" role="status">Your enquiry details are restored. Confirm consent to send or safely retry.</p>}
              {result()}
            </div>
          </fieldset>
        </form>}
      </div>
    </div>
  </dialog>;
}
export { FormArrow, CloseIcon, TextField, FormSidebar, HandoffResult, completeSocietySubmission, ContactDialog };
export default ContactDialog;
