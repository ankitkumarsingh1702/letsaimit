import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { newSubmissionId, saveRegistration } from "../../lib/leadCapture.js";
import { parseRegistration, REGISTRATION_AGES, REGISTRATION_COMMUNITIES, REGISTRATION_SPORTS } from "../../lib/registrationSchema.js";
import { createRegistrationDraft, nationalPhoneLimit, sanitizePhoneInput } from "./registrationDraft.js";
import { firstInvalidRegistrationField, parentRegistrationResolver } from "./registrationResolver.js";
import CountryCombobox from "./CountryCombobox.jsx";
import { useAdminAuth } from "../../context/AdminAuth.jsx";
import { storeRegistrationDraft, readRegistrationDraft, storeRegistrationRetry, matchingRegistrationRetryId, storeTrialSubmissionIntent, readTrialSubmissionIntent, clearTrialSubmissionIntent, clearRegistrationDraft, clearRegistrationDrafts, shouldClearBoundRegistration, canConfirmRegistrationReceipt } from "./registrationDraft.js";
import { fetchBillingTerms } from "../billing/billingData.js";
import { acquisitionForSubmission, readConsentedAcquisition } from "../../lib/parentAcquisition.js";
import { blogAttributionForSubmission, readConsentedBlogAttribution } from "../../lib/blogAttribution.js";
import "./registration.css";

export function QuotedBillingPolicy() {
  return <><h4>Monthly coaching</h4><p>Fee confirmed on approval. First payment due then.</p><p>Next months: pay 1–5 in advance. No automatic debit.</p></>;
}

export function RegistrationResumeNotice() {
  return <p className="fm-handoff-note" role="status">Not sent yet. Confirm consent, then send.</p>;
}

/** A committed save notifies readers even if its form closed; another account never does. */
export function notifyVerifiedRegistrationSave({ receipt, submittedUserId, verifiedUser, target = typeof window === "undefined" ? null : window }) {
  if (!target || !submittedUserId || verifiedUser?.isGoogle !== true || verifiedUser.id !== submittedUserId
    || receipt?.ok !== true || typeof receipt.id !== "string" || !receipt.id || typeof receipt.duplicate !== "boolean"
    || !Number.isFinite(Date.parse(receipt.savedAt))) return false;
  target.dispatchEvent(new CustomEvent("letsaimit:registration-saved", { detail: { userId: submittedUserId, requestId: receipt.id } }));
  return true;
}

/** Notify list readers for a committed save; finish only the current parent's form. */
export function completeVerifiedRegistrationSave({ receipt, submittedUserId, verifiedUser, generation, currentGeneration, active, onComplete, target = typeof window === "undefined" ? null : window }) {
  if (!notifyVerifiedRegistrationSave({ receipt, submittedUserId, verifiedUser, target })) return false;
  if (!canConfirmRegistrationReceipt({ submittedUserId, verifiedUser, generation, currentGeneration, active })) return false;
  onComplete();
  return true;
}

export default function ParentRegistration({ mode, active, initialSport, onSaved, onStageChange, onBusyChange, Arrow }) {
  const auth = useAdminAuth();
  const isEnrol = mode === "enroll";
  const googleUserId = auth.user?.isGoogle ? auth.user.id : null;
  const [review, setReview] = useState(false);
  const reviewing = isEnrol && review && Boolean(googleUserId);
  const resumeEnrol = isEnrol && typeof window !== "undefined" && new URLSearchParams(window.location.search).get("resume") === "enrol";
  const [billingTerms, setBillingTerms] = useState(null);
  const [billingError, setBillingError] = useState("");
  const [billingRetry, setBillingRetry] = useState(0);
  const { register, control, handleSubmit, getValues, reset, setValue, setError, setFocus, clearErrors, getFieldState, formState: { errors } } = useForm({
    defaultValues: createRegistrationDraft(), mode: "onTouched", reValidateMode: "onChange",
    resolver: parentRegistrationResolver(mode, { billingRequired: billingTerms?.enabled === true, requireConsent: !isEnrol || reviewing }), shouldFocusError: false,
  });
  const phoneCountry = useWatch({ control, name: "phoneCountry" });
  const community = useWatch({ control, name: "community" });
  const [status, setStatus] = useState("idle");
  const [saveError, setSaveError] = useState("");
  const saveErrorRef = useRef(null);
  const [restored, setRestored] = useState(false);
  const [acquisitionContext, setAcquisitionContext] = useState(null);
  const acquisitionContextRef = useRef(null);
  const [blogContext, setBlogContext] = useState(null);
  const blogContextRef = useRef(null);
  const submissionId = useRef(null);
  const submissionUserId = useRef(null);
  const pending = useRef(false);
  const attemptedIntent = useRef(null);
  const requestGeneration = useRef(0);
  const activeRef = useRef(active);
  const boundAccount = useRef(googleUserId);
  useEffect(() => { if (active && saveError) saveErrorRef.current?.focus(); }, [active, saveError]);
  useEffect(() => {
    if (!active || !isEnrol || !googleUserId) return;
    let current = true;
    setBillingTerms(null); setBillingError(""); setValue("billingConsent", false); setValue("billingTermsVersion", "");
    fetchBillingTerms(auth.client).then(terms => {
      if (!current) return;
      setBillingTerms(terms); setValue("billingTermsVersion", terms.version);
    }).catch(error => { if (current) setBillingError(error.message); });
    return () => { current = false; };
  }, [active, isEnrol, auth.client, googleUserId, billingRetry, setValue]);
  useLayoutEffect(() => {
    activeRef.current = active;
    requestGeneration.current += 1;
    if (active) {
      const kept = !isEnrol || resumeEnrol || googleUserId
        ? readRegistrationDraft(mode, undefined, undefined, googleUserId)
        : null;
      if (kept) {
        reset(kept);
        setRestored(true);
        setReview(isEnrol);
        submissionId.current = null;
        submissionUserId.current = null;
      } else if (!isEnrol && !getValues("sport") && REGISTRATION_SPORTS.includes(initialSport)) {
        setValue("sport", initialSport);
      }
      setValue("acquisitionConsent", false);
      setStatus(pending.current ? "saving" : "idle");
      setSaveError("");
    }
    return () => { activeRef.current = false; requestGeneration.current += 1; };
  }, [active, isEnrol, mode, reset, resumeEnrol, googleUserId, initialSport, getValues, setValue]);
  useLayoutEffect(() => {
    if (shouldClearBoundRegistration(boundAccount.current, googleUserId)) {
      reset(createRegistrationDraft()); clearRegistrationDrafts(); setRestored(false); setReview(false);
    }
    boundAccount.current = googleUserId;
    requestGeneration.current += 1;
    submissionId.current = null; submissionUserId.current = null;
    setStatus("idle"); setSaveError("");
    setValue("consent", false); setValue("terms", false); setValue("billingConsent", false); setValue("acquisitionConsent", false);
  }, [googleUserId, reset, setValue]);
  useEffect(() => {
    if (!active) { acquisitionContextRef.current = null; setAcquisitionContext(null); blogContextRef.current = null; setBlogContext(null); return; }
    function refreshAcquisition() {
      const next = readConsentedAcquisition();
      const nextBlog = readConsentedBlogAttribution();
      if (JSON.stringify(next) === JSON.stringify(acquisitionContextRef.current) && JSON.stringify(nextBlog) === JSON.stringify(blogContextRef.current)) return;
      acquisitionContextRef.current = next;
      setAcquisitionContext(next);
      blogContextRef.current = nextBlog;
      setBlogContext(nextBlog);
      setValue("acquisitionConsent", false);
    }
    refreshAcquisition();
    // Only an open form checks its short-lived tab label. No provider/GA request.
    const timer = window.setInterval(refreshAcquisition, 1000);
    window.addEventListener("focus", refreshAcquisition);
    window.addEventListener("storage", refreshAcquisition);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", refreshAcquisition); window.removeEventListener("storage", refreshAcquisition); };
  }, [active, googleUserId, setValue]);
  useLayoutEffect(() => {
    if (active && isEnrol) onStageChange?.(reviewing ? "review" : "details");
  }, [active, isEnrol, onStageChange, reviewing]);
  function markEdited() {
    requestGeneration.current += 1;
    submissionId.current = null;
    if (!isEnrol) clearTrialSubmissionIntent();
    if (restored) storeRegistrationDraft(mode, getValues(), undefined, undefined, googleUserId);
    setStatus("idle"); setSaveError("");
  }
  function editDetails() {
    clearErrors();
    setSaveError("");
    setReview(false);
  }
  const fieldId = name => `fm-${mode}-${name}`;
  function errorMessage(name) {
    return <span className="fm-error" id={`${fieldId(name)}-error`} aria-live="polite">{errors[name]?.message || ""}</span>;
  }
  function input(name, label, options = {}) {
    const { multiline, optional, full, ...attributes } = options;
    const shared = { id: fieldId(name), ...register(name), ...attributes, required: !optional,
      "aria-invalid": errors[name] ? true : undefined, "aria-describedby": `${fieldId(name)}-error` };
    return <div className={`fm-field${full ? " fm-full" : ""}`}>
      <label htmlFor={fieldId(name)}>{label}{optional && <span className="fm-optional"> (optional)</span>}</label>
      {multiline ? <textarea {...shared} rows={3} /> : <input {...shared} />}
      {errorMessage(name)}
    </div>;
  }
  function select(name, label, options) {
    return <div className="fm-field"><label htmlFor={fieldId(name)}>{label}</label><div className="fm-select-wrap">
      <select id={fieldId(name)} {...register(name)} required aria-invalid={errors[name] ? true : undefined} aria-describedby={`${fieldId(name)}-error`}>
        <option value="">Choose {name === "age" ? "age" : name}</option>
        {options.map(option => <option key={option.value || option} value={option.value || option}>{option.label || option}</option>)}
      </select><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m7 10 5 5 5-5" stroke="currentColor" strokeWidth="1.6" /></svg>
    </div>{errorMessage(name)}</div>;
  }

  async function submit(values, intentOrEvent = null) {
    // react-hook-form's ordinary second argument is a DOM event. Only the
    // internally verified trial-intent shape may carry OAuth send consent.
    const authorizedIntent = intentOrEvent?.mode === "trial" && typeof intentOrEvent.submissionId === "string" ? intentOrEvent : null;
    if (!active || pending.current) return;
    if (isEnrol && !reviewing && googleUserId) {
      if (restored) storeRegistrationDraft(mode, values, undefined, undefined, googleUserId);
      setReview(true);
      return;
    }
    pending.current = true;
    onBusyChange?.(true);
    setStatus("verifying"); setSaveError("");
    const generation = requestGeneration.current;
    let openingGoogle = false;
    try {
      if (isEnrol && !reviewing) {
        if (!storeRegistrationDraft(mode, values)) throw new Error("This tab can’t keep your answers for sign-in. Check your browser settings and try again.");
        setStatus("signing_in");
        await auth.signIn("/register/?resume=enrol");
        return;
      }
      if (isEnrol && !billingTerms) throw new Error("Payment details could not load. Retry payment details below.");
      if (isEnrol && billingTerms.enabled && (values.billingConsent !== true || values.billingTermsVersion !== billingTerms.version)) {
        throw Object.assign(new Error("Please review the monthly payment details and agree before sending."), { field: "billingConsent" });
      }
      const data = { ...parseRegistration(mode, values), ...(isEnrol ? { billingConsent: billingTerms.enabled && values.billingConsent === true, billingTermsVersion: billingTerms.version, billingPricingMode: "custom_quote" } : {}) };
      const actor = await auth.verifyGoogleUser();
      if (!activeRef.current || requestGeneration.current !== generation) return;
      if (!actor) {
        if (auth.user?.isGoogle) throw new Error("Your Google account changed. Sign in again before sending.");
        if (!storeRegistrationDraft(mode, values)) throw new Error("Your browser could not keep these answers for sign-in. Allow this site's session storage and try again.");
        const intentId = submissionId.current ||= newSubmissionId();
        const acquisition = acquisitionForSubmission(acquisitionContextRef.current, values.acquisitionConsent);
        const blogAttribution = blogAttributionForSubmission(blogContextRef.current, values.acquisitionConsent);
        if (!storeTrialSubmissionIntent(values, intentId, undefined, undefined, { acquisition, blogAttribution })) throw new Error("Your browser could not keep your send confirmation. Please try again.");
        setStatus("signing_in");
        openingGoogle = true;
        await auth.signIn("/parent/?resume=trial", { trialSubmissionId: intentId });
        return;
      }
      if (!auth.user?.isGoogle || auth.user.id !== actor.id) {
        setValue("consent", false); setValue("terms", false); setValue("billingConsent", false); setValue("acquisitionConsent", false);
        setSaveError("Check the Google account shown below and confirm consent again before sending.");
        setStatus("idle");
        return;
      }
      if (authorizedIntent?.submissionId && authorizedIntent.userId !== actor.id) throw new Error("Your Google account changed. Confirm consent again before sending.");
      if (submissionUserId.current !== actor.id) { submissionId.current = null; submissionUserId.current = actor.id; }
      const id = submissionId.current ||= matchingRegistrationRetryId(mode, actor.id, data) || newSubmissionId();
      storeRegistrationRetry(mode, values, { userId: actor.id, submissionId: id, data });
      setStatus("saving");
      const sourceConsent = values.acquisitionConsent === true && (!authorizedIntent || authorizedIntent.acquisitionConsent === true);
      const acquisition = acquisitionForSubmission(authorizedIntent ? authorizedIntent.acquisition : acquisitionContextRef.current, sourceConsent);
      const blogAttribution = blogAttributionForSubmission(authorizedIntent ? authorizedIntent.blogAttribution : blogContextRef.current, sourceConsent);
      const receipt = await saveRegistration(isEnrol ? "enrol" : "trial", data, { agreed: true, guardian: true, terms: isEnrol, acquisition: Boolean(acquisition || blogAttribution) }, id, { acquisition, blogAttribution });
      const currentActor = await auth.verifyGoogleUser();
      if (!currentActor || currentActor.id !== actor.id) throw new Error("Your Google account changed. Check the account and submit again.");
      completeVerifiedRegistrationSave({ receipt, submittedUserId: actor.id, verifiedUser: currentActor, generation, currentGeneration: requestGeneration.current, active: activeRef.current,
        onComplete: () => {
          clearRegistrationDraft(mode);
          reset(createRegistrationDraft());
          submissionId.current = null; submissionUserId.current = null;
          setRestored(false); setReview(false); setSaveError(""); setStatus("idle");
          onSaved(mode, actor.id, receipt);
        },
      });
    } catch (error) {
      if (openingGoogle) clearTrialSubmissionIntent();
      if (!activeRef.current || requestGeneration.current !== generation) return;
      if (error.code === "billing_terms_changed") {
        submissionId.current = null;
        setValue("billingConsent", false); setBillingRetry(value => value + 1);
      }
      if (typeof error.field === "string" && Object.hasOwn(createRegistrationDraft(), error.field)) {
        setError(error.field, { type: "server", message: error.message }, { shouldFocus: true });
      }
      setSaveError(error.message || "We couldn’t confirm a save. Please retry.");
      setStatus("error");
    } finally {
      pending.current = false;
      if (activeRef.current && requestGeneration.current !== generation) setStatus("idle");
    }
  }
  function focusInvalid(nextErrors) {
    const first = firstInvalidRegistrationField(mode, nextErrors);
    if (!first) return;
    if (reviewing && !["consent", "terms", "billingConsent"].includes(first)) {
      setReview(false);
      requestAnimationFrame(() => setFocus(first));
      return;
    }
    setFocus(first);
  }
  const phoneField = register("phone");
  function phoneChange(event) {
    const country = getValues("phoneCountry");
    const correctingOverflow = getValues("phone").replace(/\D/g, "").length > nationalPhoneLimit(country);
    const next = sanitizePhoneInput(event.target.value, country, { preserveOverflow: correctingOverflow });
    event.target.value = next.phone;
    if (next.phoneCountry !== getValues("phoneCountry")) setValue("phoneCountry", next.phoneCountry, { shouldDirty: true, shouldValidate: true });
    phoneField.onChange(event);
  }
  function phonePaste(event) {
    const pasted = event.clipboardData.getData("text");
    event.preventDefault();
    const input = event.currentTarget;
    const replacement = /^(?:\+|00)/.test(pasted.trim()) ? pasted :
      `${input.value.slice(0, input.selectionStart ?? 0)}${pasted}${input.value.slice(input.selectionEnd ?? input.value.length)}`;
    const next = sanitizePhoneInput(replacement, getValues("phoneCountry"), { preserveOverflow: true });
    setValue("phoneCountry", next.phoneCountry, { shouldDirty: true, shouldValidate: true });
    setValue("phone", next.phone, { shouldDirty: true, shouldValidate: getFieldState("phone").isTouched });
    markEdited();
  }

  const ageOptions = REGISTRATION_AGES.map(age => ({ value: age, label: `${age} years` }));
  if (!isEnrol) ageOptions.push({ value: "other", label: "Under 5 or over 14" });
  const communityFields = <>
    {select("community", "Community", REGISTRATION_COMMUNITIES)}
    {community === "Another community" && input("otherCommunity", "Your society or locality", { full: true, maxLength: 120, autoComplete: "address-level3" })}
  </>;
  const contactFields = <>
    {input("parentName", "Parent or guardian name", { maxLength: 80, autoComplete: "name" })}
    {input("email", isEnrol ? "Contact email" : "Email address", { type: "email", inputMode: "email", maxLength: 254, autoComplete: "email" })}
    <div className="fm-field"><label htmlFor={fieldId("phoneCountry")}>Phone country</label>
      <Controller control={control} name="phoneCountry" render={({ field }) => <CountryCombobox id={fieldId("phoneCountry")} value={field.value} inputRef={field.ref} error={errors.phoneCountry} onBlur={field.onBlur}
        onChange={code => { field.onChange(code); setValue("phone", getValues("phone"), { shouldValidate: getFieldState("phone").isTouched }); markEdited(); }} />} />
      {errorMessage("phoneCountry")}
    </div>
    <div className="fm-field"><label htmlFor={fieldId("phone")}>Parent phone number</label>
      <input id={fieldId("phone")} type="tel" inputMode="numeric" autoComplete="tel-national" {...phoneField} onChange={phoneChange} onPaste={phonePaste} required
        maxLength={25} aria-invalid={errors.phone ? true : undefined} aria-describedby={`${fieldId("phone")}-hint ${fieldId("phone")}-error`} />
      <span className="fm-hint registration-phone-hint" id={`${fieldId("phone")}-hint`}>{phoneCountry === "IN" ? "10 digits" : `Up to ${nationalPhoneLimit(phoneCountry)} digits`}</span>
      {errorMessage("phone")}
    </div>
  </>;
  const guardianConsent = <div className="sk-consent"><label className="fm-consent" htmlFor={fieldId("consent")}>
    <input id={fieldId("consent")} type="checkbox" {...register("consent")} required aria-invalid={errors.consent ? true : undefined} aria-describedby={`${fieldId("consent")}-error`} />
    <span>I’m the parent or guardian. I agree LetsAimIt can use these details to handle my request and contact me. <a href="/privacy/" target="_blank" rel="noopener noreferrer">Privacy policy</a></span>
  </label>{errorMessage("consent")}</div>;
  const busy = ["verifying", "saving", "signing_in"].includes(status);
  const authBusy = ["checking", "signing_in", "signing_out"].includes(auth.phase);
  useLayoutEffect(() => { onBusyChange?.(active && busy); }, [active, busy, onBusyChange]);
  useEffect(() => {
    if (!active || isEnrol || !googleUserId || authBusy) return;
    const intent = readTrialSubmissionIntent(googleUserId);
    if (!intent || attemptedIntent.current === intent.submissionId) return;
    // Defer until after the mount effects settle; StrictMode replay cancels its first timer.
    const timer = window.setTimeout(() => {
      const currentIntent = readTrialSubmissionIntent(googleUserId);
      if (pending.current || !currentIntent || currentIntent.submissionId !== intent.submissionId) return;
      attemptedIntent.current = intent.submissionId;
      submissionId.current = intent.submissionId; submissionUserId.current = googleUserId;
      const acquisition = acquisitionForSubmission(currentIntent.acquisition, currentIntent.acquisitionConsent);
      const blogAttribution = blogAttributionForSubmission(currentIntent.blogAttribution, currentIntent.acquisitionConsent);
      const authorizedValues = { ...currentIntent.values, consent: true, acquisitionConsent: Boolean(acquisition || blogAttribution) };
      reset(authorizedValues);
      void submit(authorizedValues, currentIntent);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [active, isEnrol, googleUserId, authBusy]);
  let action = googleUserId ? "Send trial request" : isEnrol ? "Continue with Google" : "Continue with Google and send";
  if (isEnrol && googleUserId) action = reviewing ? "Send registration" : "Review registration";
  if (saveError && googleUserId && (!isEnrol || reviewing)) action = "Try again";
  if (status === "signing_in") action = "Opening Google…";
  else if (busy) action = "Sending…";
  const details = reviewing ? getValues() : null;

  return <form className="fm-form registration-form" data-form-mode={mode} hidden={!active}
    noValidate onSubmit={handleSubmit(submit, focusInvalid)} onChange={event => {
      if (event.target.name === "acquisitionConsent") clearTrialSubmissionIntent();
      else if (event.target.name) markEdited();
    }}>
    <fieldset className="fm-fieldset" disabled={!active || busy || isEnrol && authBusy}>
      {isEnrol ? <div className="registration-detail-groups" hidden={reviewing}>
        <section aria-labelledby={fieldId("child-details")}>
          <h2 id={fieldId("child-details")}>Child details</h2>
          <div className="fm-fields">
            {input("childName", "Child’s name", { maxLength: 80, autoComplete: "off" })}
            {select("age", "Child’s age", ageOptions)}
            {select("sport", "Sport", REGISTRATION_SPORTS)}
            {communityFields}
            {input("address", "Address", { full: true, multiline: true, maxLength: 500, autoComplete: "street-address" })}
            {input("note", "Note for the coach", { full: true, multiline: true, optional: true, maxLength: 500 })}
          </div>
        </section>
        <section aria-labelledby={fieldId("parent-details")}>
          <h2 id={fieldId("parent-details")}>Parent details</h2>
          <div className="fm-fields">{contactFields}</div>
        </section>
      </div> : <div className="fm-fields">
        {contactFields}
        {select("age", "Child’s age", ageOptions)}
        {communityFields}
        {select("sport", "Sport", REGISTRATION_SPORTS)}
      </div>}
      {reviewing && <>
        <div className="registration-review-summary">
          <div><h2>{details.childName}</h2><p>{details.sport} · {details.community === "Another community" ? details.otherCommunity : details.community}</p></div>
          <button type="button" className="fm-text-button" onClick={editDetails}>Edit details</button>
        </div>
        <div className="registration-review-account">
          <p>Signed in as <strong>{auth.user.email}</strong></p>
          {details.email.toLowerCase().trim() !== auth.user.email?.toLowerCase() && <p>Contact email <strong>{details.email}</strong></p>}
        </div>
      </>}
      <div className="fm-form-footer">
        {!isEnrol && <>
          {busy ? <p className="fm-handoff-note" role="status">{status === "signing_in" ? "Opening Google to confirm your account and send your request…" : "Sending your confirmed trial request…"}</p> : restored && <RegistrationResumeNotice />}
          {!restored && !googleUserId && <p className="fm-handoff-note">Confirm consent below. Continuing with Google will sign you in and send this trial request.</p>}
          {googleUserId && <p className="fm-handoff-note">Signed in as <strong>{auth.user.email}</strong></p>}
        </>}
        {(!isEnrol || reviewing) && guardianConsent}
        {(!isEnrol || reviewing) && (acquisitionContext || blogContext) && <div className="sk-consent"><label className="fm-consent" htmlFor={fieldId("acquisitionConsent")}>
          <input id={fieldId("acquisitionConsent")} type="checkbox" {...register("acquisitionConsent")} />
          <span>Optional: save this campaign or guide source privately with my request to help LetsAimIt understand how parents find us. My request details are not sent to Google.</span>
        </label></div>}
        {reviewing && <>
          <div className="registration-terms"><label className="fm-consent" htmlFor={fieldId("terms")}>
            <input id={fieldId("terms")} type="checkbox" {...register("terms")} required aria-invalid={errors.terms ? true : undefined} aria-describedby={`${fieldId("terms")}-error`} />
            <span>I accept the <a href="/terms/" target="_blank" rel="noopener noreferrer">programme terms</a> and <a href="/refunds/" target="_blank" rel="noopener noreferrer">cancellation policy</a>. Paid fees are non-refundable for personal absence or withdrawal.</span>
          </label>{errorMessage("terms")}</div>
          <div className="registration-billing" aria-label="Monthly payment details">
            {!billingTerms ? <div className="registration-billing-loading"><p role={billingError ? "alert" : "status"}>{billingError || "Loading payment details…"}</p>{billingError && <button type="button" className="fm-text-button" onClick={() => setBillingRetry(value => value + 1)}>Retry payment details</button>}</div> : !billingTerms.enabled ? <p className="fm-handoff-note">We’ll share payment details after review.</p> : <>
              <QuotedBillingPolicy />
              <label className="fm-consent" htmlFor={fieldId("billingConsent")}><input id={fieldId("billingConsent")} type="checkbox" {...register("billingConsent")} required aria-invalid={errors.billingConsent ? true : undefined} aria-describedby={`${fieldId("billingConsent")}-error`} /><span>I agree to the quoted monthly fee and due dates.</span></label>
              {errorMessage("billingConsent")}
            </>}
          </div>
        </>}
        {saveError && <div ref={saveErrorRef} className="fm-save-error" role="alert" tabIndex={-1}><p>{saveError}</p></div>}
        <button className="fm-primary" type="submit" disabled={busy || authBusy || reviewing && !billingTerms}>
          <span>{action}</span><Arrow />
        </button>
      </div>
    </fieldset>
  </form>;
}
