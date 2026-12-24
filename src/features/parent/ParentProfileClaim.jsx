import React from "react";
import { useAdminAuth } from "../../context/AdminAuth.jsx";
import { mediaProps } from "../../lib/media.js";
import { PUBLIC_BRAND } from "../../lib/publicBrand.js";
import { captureParentClaimIntent, clearParentClaimIntent, PARENT_CLAIM_PATH } from "../../lib/parentClaimIntent.js";
import { previewParentProfileClaim, confirmParentProfileClaim, parentProfileDraft } from "./parentProfiles.js";
import ParentProfileFields from "./ParentProfileFields.jsx";
import "./parent-profiles.css";

const pendingPhase = phase => ["checking", "signing_in", "signing_out"].includes(phase);

export function ParentClaimReview({ auth, token, onComplete }) {
  const [preview, setPreview] = React.useState(null);
  const [draft, setDraft] = React.useState(null);
  const [guardian, setGuardian] = React.useState(false);
  const [terms, setTerms] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [retry, setRetry] = React.useState(0);
  const attempt = React.useRef(null);
  const alive = React.useRef(false);
  const sequence = React.useRef(0);
  const alert = React.useRef(null);
  const userId = auth.user.id;
  React.useEffect(() => {
    alive.current = true;
    const request = ++sequence.current;
    setLoading(true); setPreview(null); setDraft(null); setGuardian(false); setTerms(false); setError(null); attempt.current = null;
    previewParentProfileClaim({ client: auth.client, verifyGoogleUser: auth.verifyGoogleUser, userId, token }).then(saved => {
      if (!alive.current || sequence.current !== request) return;
      setPreview(saved); setDraft(parentProfileDraft(saved.family));
    }).catch(cause => { if (alive.current && sequence.current === request) setError(cause); })
      .finally(() => { if (alive.current && sequence.current === request) setLoading(false); });
    return () => { alive.current = false; ++sequence.current; };
  }, [auth.client, auth.verifyGoogleUser, userId, token, retry]);
  React.useEffect(() => { if (error) alert.current?.focus(); }, [error]);
  async function submit(event) {
    event.preventDefault();
    if (busy || !preview || !draft) return;
    if (!attempt.current && (!guardian || !terms)) {
      setError(Object.assign(new Error("Confirm that you are the parent or guardian and accept the terms to claim your profile."), { code: "consent_required" }));
      return;
    }
    const request = sequence.current;
    const payload = attempt.current || { profile: structuredClone(draft), revision: preview.family.revision, consent: { guardianConsent: guardian, termsAccepted: terms } };
    setBusy(true); setError(null);
    try {
      const receipt = await confirmParentProfileClaim({ client: auth.client, verifyGoogleUser: auth.verifyGoogleUser, userId, token, familyId: preview.family.id, ...payload });
      if (!alive.current || sequence.current !== request) return;
      clearParentClaimIntent(); attempt.current = null;
      setDraft(null); setPreview(null); setGuardian(false); setTerms(false);
      onComplete(receipt, userId);
    } catch (cause) {
      if (!alive.current || sequence.current !== request) return;
      attempt.current = cause.mayHaveSaved ? payload : null;
      setError(cause);
    } finally { if (alive.current && sequence.current === request) setBusy(false); }
  }
  const frozen = busy || Boolean(attempt.current);
  return <>
    <p className="parent-profile-signed-in">Signed in as <strong>{auth.user.email}</strong></p>
    {loading && <p role="status">Checking your invitation…</p>}
    {error && <div className="parent-profile-alert" role="alert" tabIndex={-1} ref={alert}>{error.message || "Your invitation could not load. Please retry."}</div>}
    {!loading && !preview && <div className="parent-profile-actions"><button className="parent-profile-secondary" type="button" onClick={() => setRetry(value => value + 1)}>Try again</button><button className="parent-profile-secondary" type="button" onClick={() => { void auth.signIn(PARENT_CLAIM_PATH).catch(() => {}); }}>Use another Google account</button><a className="parent-profile-secondary" href="/parent/?view=profile">Open my profile</a></div>}
    {preview && draft && <form onSubmit={submit} noValidate>
      <p>Review the details from your existing LetsAimIt record. Update anything that has changed. You can add details later from your profile.</p>
      <ParentProfileFields value={draft} onChange={setDraft} disabled={frozen} />
      <fieldset className="parent-profile-consents" disabled={frozen}><legend>Confirm your profile</legend>
        <label><input type="checkbox" checked={guardian} onChange={event => setGuardian(event.target.checked)} /><span>I am the parent or legal guardian of the child or children shown, and confirm these details.</span></label>
        <label><input type="checkbox" checked={terms} onChange={event => setTerms(event.target.checked)} /><span>I accept the <a href={PUBLIC_BRAND.termsUrl} target="_blank" rel="noopener noreferrer">Terms</a> and have read the <a href={PUBLIC_BRAND.privacyUrl} target="_blank" rel="noopener noreferrer">Privacy Policy</a> for managing this parent profile.</span></label>
      </fieldset>
      <div className="parent-profile-actions"><button className="parent-profile-primary" type="submit" disabled={busy}>{busy ? "Confirming…" : attempt.current ? "Retry same claim" : "Confirm and claim profile"}</button>
        {error?.code === "conflict" && <button className="parent-profile-secondary" type="button" onClick={() => setRetry(value => value + 1)}>Load latest details</button>}
      </div>
      <p className="parent-profile-caption">Claiming your profile does not start a new payment or change your coaching agreement.</p>
    </form>}
  </>;
}

export default function ParentProfileClaim() {
  const auth = useAdminAuth();
  const [token, setToken] = React.useState(null);
  const [ready, setReady] = React.useState(false);
  const [receipt, setReceipt] = React.useState(null);
  React.useEffect(() => {
    const read = () => { setToken(captureParentClaimIntent()); setReady(true); };
    read(); window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  React.useEffect(() => { setReceipt(current => current?.userId === auth.user?.id ? current : null); }, [auth.user?.id]);
  const signedIn = Boolean(auth.user?.isGoogle && !pendingPhase(auth.phase));
  const claimed = Boolean(receipt && auth.user?.id && receipt.userId === auth.user.id);
  const complete = (saved, userId) => { setToken(null); setReceipt({ ...saved, userId }); };
  return <section className="parent-claim-page" aria-labelledby="parent-claim-heading">
    <div className="parent-claim-wrap"><a className="parent-claim-brand" href="/" aria-label="LetsAimIt home"><img {...mediaProps("logo.png", "112px")} alt="LetsAimIt" /></a>
      <div className="parent-profile-card parent-claim-card">
        <p className="parent-profile-eyebrow">Parent Portal</p>
        <h1 id="parent-claim-heading">{claimed ? "Your parent profile is ready" : "Review and claim your profile"}</h1>
        {!ready || pendingPhase(auth.phase) ? <p role="status">{auth.phase === "signing_in" ? "Opening Google…" : "Checking your invitation…"}</p>
          : claimed ? <><p role="status">Your profile was claimed successfully. Your family’s details are saved in your private parent dashboard.</p><a className="parent-profile-primary" href="/parent/?view=profile">Open my profile</a></>
          : !token ? <><p>This invitation is unavailable or its browser session has expired. Open the invitation from your email again, or contact LetsAimIt for a fresh link.</p><a className="parent-profile-secondary" href="/parent/">Parent sign in</a></>
          : !signedIn ? <><p>Sign in with the Google account associated with the email that received this invitation. Your family’s details will appear after your account is verified.</p>
            {auth.error && <p className="parent-profile-alert" role="alert">{auth.error}</p>}
            <button className="parent-profile-primary" type="button" disabled={auth.phase === "not_configured"} onClick={() => { void auth.signIn(PARENT_CLAIM_PATH).catch(() => {}); }}>Continue with Google</button>
          </> : <ParentClaimReview key={`${auth.user.id}:${token}`} auth={auth} token={token} onComplete={complete} />}
      </div>
      <p className="parent-claim-policies"><a href={PUBLIC_BRAND.privacyUrl}>Privacy</a><span aria-hidden="true">·</span><a href={PUBLIC_BRAND.termsUrl}>Terms</a></p>
    </div>
  </section>;
}
