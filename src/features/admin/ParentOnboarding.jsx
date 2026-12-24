import * as React from "react";
import ActionNotice from "../../components/ActionNotice.jsx";
import { formatIST } from "./admin-model.js";
import { fetchParentOnboarding, createParentInvitation, cancelParentInvitation, parentOnboardingLabel, parentInvitationState, canPrepareParentInvitation, parentClaimCopyStatus } from "./parentOnboardingData.js";
import { PARENT_CLAIM_EMAIL_COPY } from "../../../supabase/functions/_shared/parent-claim-email.js";
import "./parent-onboarding.css";

const pending = value => value || "Needs confirmation";
const date = value => value ? `${formatIST(value)} IST` : "Not recorded";

/** Private admin projection only. No Auth creation, gate toggle, token read or implicit dispatch. */
export default function ParentOnboarding({ auth, headingRef, navigationRef }) {
  const identity = `${auth.user?.id || ""}:${auth.user?.email || ""}`;
  const current = React.useRef(identity), serial = React.useRef(0), alive = React.useRef(true);
  current.current = identity;
  const [snapshot, setSnapshot] = React.useState(null), [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(""), [notice, setNotice] = React.useState("");
  const [selected, setSelected] = React.useState(null), [confirmed, setConfirmed] = React.useState(false), [busy, setBusy] = React.useState("");
  React.useEffect(() => { alive.current = true; return () => { alive.current = false; serial.current += 1; }; }, []);
  const isCurrent = React.useCallback(owner => alive.current && current.current === owner, []);
  const refresh = React.useCallback(async () => {
    const owner = identity, request = ++serial.current;
    setLoading(true); setError("");
    try {
      if (!await auth.checkAccess() || !isCurrent(owner)) { if (isCurrent(owner)) setSnapshot(null); return; }
      const data = await fetchParentOnboarding(auth.client);
      if (!await auth.checkAccess() || !isCurrent(owner) || serial.current !== request) { if (isCurrent(owner) && serial.current === request) setSnapshot(null); return; }
      setSnapshot({ owner, ...data });
    } catch { if (isCurrent(owner) && serial.current === request) setError("Parent profiles could not be loaded. Refresh to check the current saved status."); }
    finally { if (isCurrent(owner) && serial.current === request) setLoading(false); }
  }, [identity, auth.client, auth.checkAccess, isCurrent]);
  React.useEffect(() => { setSnapshot(null); setSelected(null); setConfirmed(false); setNotice(""); setBusy(""); void refresh(); }, [identity, refresh]);
  React.useEffect(() => { const onFocus = () => { void refresh(); }; window.addEventListener("focus", onFocus); return () => window.removeEventListener("focus", onFocus); }, [refresh]);
  React.useImperativeHandle(navigationRef, () => ({ refresh }), [refresh]);
  const saved = snapshot?.owner === identity ? snapshot : null;
  const family = saved?.families.find(item => item.id === selected);
  const now = Date.now();
  const canCreate = canPrepareParentInvitation(family, now);
  const canCancel = Boolean(family?.invitation && family.invitation.state === "pending" && !family.claimedAt);
  async function mutate(kind) {
    if (busy || !family || kind === "create" && (!canCreate || !confirmed) || kind === "cancel" && !canCancel) return;
    const owner = identity, target = family;
    setBusy(kind); setError(""); setNotice("");
    try {
      if (!await auth.checkAccess() || !isCurrent(owner)) return;
      if (kind === "create") await createParentInvitation(auth.client, target, new Date(Date.now() + 7 * 86400000 - 60000).toISOString());
      else await cancelParentInvitation(auth.client, target);
      if (!await auth.checkAccess() || !isCurrent(owner)) return;
      setConfirmed(false);
      setNotice(kind === "cancel" ? "Invitation cancelled." : saved.dispatchEnabled ? "Invitation queued. Check its saved delivery status below." : "Invitation prepared. Email delivery is paused.");
      await refresh();
    } catch (failure) {
      if (isCurrent(owner)) setError(failure?.code === "PT409" ? "This profile changed. Your review is kept; refresh the saved profile before trying again." : "The action could not be confirmed. Refresh the saved status before trying again.");
    } finally { if (isCurrent(owner)) setBusy(""); }
  }
  return <section className="parent-onboarding" aria-label="Parent profile onboarding">
    <div className="adm-page-heading"><div><h1 ref={headingRef} tabIndex={-1}>Parent profiles</h1><p className="adm-date">Existing families · private onboarding and claim status</p></div><button type="button" className="adm-button adm-button-white" disabled={Boolean(busy)} onClick={refresh}>Refresh parent profiles</button></div>
    {error && <div className="adm-notice adm-notice-error" role="alert"><p>{error}</p></div>}
    <ActionNotice message={notice} onDismiss={() => setNotice("")} />
    {saved && <div className="adm-notice" role="status"><p><strong>{saved.dispatchEnabled ? "Invitation email delivery is enabled." : "Invitation email delivery is paused."}</strong> {saved.dispatchEnabled ? "Prepared eligible invitations can be sent by the mail worker." : "Preparing an invitation does not send it while delivery is paused."} SMTP acceptance is shown separately from a parent’s completed claim.</p></div>}
    {!saved ? <div className="adm-card adm-empty" role="status"><h2>{loading ? "Loading parent profiles…" : "Parent profiles not loaded"}</h2></div> : <div className="parent-onboarding-grid">
      <div className="adm-card"><div className="adm-card-heading"><div><h2>Imported families</h2><p>{saved.families.length} saved profiles</p></div></div><div className="parent-onboarding-list">{saved.families.length ? saved.families.map(item => <button type="button" key={item.id} className="parent-onboarding-family" aria-pressed={selected === item.id} disabled={Boolean(busy)} onClick={() => { setSelected(item.id); setConfirmed(false); setError(""); setNotice(""); }}><strong>{item.parentName}</strong><span>{item.email}</span><span>{item.children.length} {item.children.length === 1 ? "child" : "children"} · {parentOnboardingLabel(item.claimedAt ? "claimed" : !item.eligible ? "held" : parentInvitationState(item.invitation, now) || item.state)}</span></button>) : <p>No imported parent profiles yet.</p>}</div></div>
      {family ? <div className="parent-onboarding-detail">
        <section className="adm-card" aria-label="Saved family profile"><div className="adm-card-heading"><div><h2>{family.parentName}</h2><p>{parentOnboardingLabel(family.claimedAt ? "claimed" : !family.eligible ? "held" : family.state)}</p></div></div><div className="parent-onboarding-body"><dl><dt>Sign-in email</dt><dd>{family.email}</dd><dt>Phone</dt><dd>{pending(family.phone)}</dd><dt>Community</dt><dd>{pending(family.community)}</dd><dt>Address</dt><dd>{pending(family.address)}</dd><dt>Source</dt><dd>Sheet row {family.source.rowNumber}</dd><dt>Profile review</dt><dd>{family.profileComplete ? "Required profile details supplied" : "Details need confirmation"}</dd><dt>Claimed</dt><dd>{date(family.claimedAt)}</dd></dl>
          {(!family.eligible || family.readinessIssues.length > 0) && <div className="adm-notice"><p><strong>{!family.eligible ? "On hold:" : "Details to review:"}</strong> {family.holdReason || "Confirm the available profile details with the parent. They can complete missing details when reviewing the claim."}</p>{family.readinessIssues.length > 0 && <ul>{family.readinessIssues.map((issue, index) => <li key={index}>{issue.replaceAll("_", " ")}</li>)}</ul>}</div>}
          <div className="parent-onboarding-children">{family.children.map(child => <article key={child.id}><h3>{pending(child.childName)}</h3><dl><dt>Recorded age</dt><dd>{pending(child.age)}</dd><dt>School</dt><dd>{pending(child.school)}</dd><dt>Programme</dt><dd>{pending(child.sport)}</dd><dt>Community</dt><dd>{pending(child.community)}</dd><dt>Existing registration</dt><dd>{child.linkedRegistrationId ? "Reviewed link saved" : "No reviewed link saved"}</dd></dl></article>)}</div>
          <p className="adm-dialog-note">Imported profiles keep their existing-family origin. Preparing or claiming a profile does not create a new admission, charge, invoice or payment record.</p>
        </div></section>
        <section className="adm-card" aria-label="Claim invitation"><div className="adm-card-heading"><div><h2>Claim invitation</h2><p>{family.invitation ? parentOnboardingLabel(parentInvitationState(family.invitation, now)) : "Not prepared"}</p></div></div><div className="parent-onboarding-body">
          {family.invitation && <dl><dt>Expires</dt><dd>{date(family.invitation.expiresAt)}</dd><dt>Guardian SMTP accepted</dt><dd>{date(family.invitation.sentAt)}</dd><dt>Delivery</dt><dd>{family.invitation.state === "sent" ? "Inbox delivery unverified" : parentOnboardingLabel(parentInvitationState(family.invitation, now))}</dd><dt>Admin copies</dt><dd>{parentClaimCopyStatus(family.invitation)}</dd></dl>}
          <details className="parent-onboarding-preview"><summary>Preview invitation email</summary><p><strong>To:</strong> {family.email}</p><p><strong>Subject:</strong> {PARENT_CLAIM_EMAIL_COPY.subject}</p><p>Hi {family.parentName},</p><p>{PARENT_CLAIM_EMAIL_COPY.intro}</p><p><strong>Review and claim my profile</strong></p><p>{PARENT_CLAIM_EMAIL_COPY.instruction}</p><p>{family.invitation ? `Link expires: ${date(family.invitation.expiresAt)}` : "The secure, expiring link is generated when sending begins."}</p><p>{PARENT_CLAIM_EMAIL_COPY.note}</p><p>{PARENT_CLAIM_EMAIL_COPY.support}</p><p>Thank you,<br />Team LetsAimIt</p></details>
          {canCreate && <><label className="parent-onboarding-confirm"><input type="checkbox" checked={confirmed} disabled={Boolean(busy)} onChange={event => setConfirmed(event.target.checked)} /><span>I reviewed this family and the recipient email.{saved.dispatchEnabled ? " I authorize this invitation email." : " Keep email delivery paused."}</span></label><button type="button" className="adm-button adm-button-dark" disabled={!confirmed || Boolean(busy)} onClick={() => mutate("create")}>{busy === "create" ? "Preparing…" : saved.dispatchEnabled ? "Queue invitation email" : "Prepare invitation"}</button></>}
          {canCancel && <button type="button" className="adm-button adm-button-white" disabled={Boolean(busy)} onClick={() => mutate("cancel")}>{busy === "cancel" ? "Cancelling…" : "Cancel invitation"}</button>}
          {family.invitation?.state === "unconfirmed" && <p className="adm-dialog-note">Delivery is uncertain. A second invitation is not sent automatically; review the existing delivery before any resend.</p>}
        </div></section>
      </div> : <div className="adm-card adm-empty"><h2>Select a family</h2><p>Review saved profile details and the invitation preview before preparing an invitation.</p></div>}
    </div>}
  </section>;
}
