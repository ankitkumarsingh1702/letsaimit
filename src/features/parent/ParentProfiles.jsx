import React from "react";
import { fetchMyParentProfiles, parentProfileDraft, saveMyParentProfile } from "./parentProfiles.js";
import ParentProfileFields from "./ParentProfileFields.jsx";
import "./parent-profiles.css";

const display = value => value || "We’ll update this soon.";
export function ParentFamilyDetails({ family }) {
  return <><dl className="parent-profile-facts"><dt>Parent or guardian</dt><dd>{display(family.parentName)}</dd><dt>Account email</dt><dd>{family.email}</dd><dt>Phone</dt><dd>{display(family.phone)}</dd><dt>Community</dt><dd>{display(family.community)}</dd><dt>Address</dt><dd>{display(family.address)}</dd></dl>
    {family.children.map(child => <section className="parent-profile-child" key={child.id}><h3>{child.childName || "Child details"}</h3><dl className="parent-profile-facts"><dt>Age</dt><dd>{child.age ? `${child.age} years` : "Not yet added"}</dd><dt>School</dt><dd>{display(child.school)}</dd><dt>Sport or programme</dt><dd>{display(child.sport)}</dd><dt>Coaching community</dt><dd>{display(child.community)}</dd></dl></section>)}
  </>;
}
export function ParentProfileEditor({ family, auth, onSaved, onCancel }) {
  const [current, setCurrent] = React.useState(family);
  const [draft, setDraft] = React.useState(() => parentProfileDraft(family));
  const [error, setError] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const attempt = React.useRef(null);
  const alive = React.useRef(false);
  const alert = React.useRef(null);
  React.useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  React.useEffect(() => { if (error) alert.current?.focus(); }, [error]);
  async function save(event) {
    event.preventDefault(); if (busy) return;
    const payload = attempt.current || { profile: structuredClone(draft), revision: current.revision };
    setBusy(true); setError(null);
    try {
      const saved = await saveMyParentProfile({ client: auth.client, verifyGoogleUser: auth.verifyGoogleUser, userId: auth.user.id, familyId: current.id, ...payload });
      if (alive.current) { attempt.current = null; onSaved(saved); }
    } catch (cause) { if (alive.current) { attempt.current = cause.mayHaveSaved ? payload : null; setError(cause); } }
    finally { if (alive.current) setBusy(false); }
  }
  async function latest() {
    if (busy || attempt.current) return; setBusy(true);
    try {
      const families = await fetchMyParentProfiles({ client: auth.client, verifyGoogleUser: auth.verifyGoogleUser, userId: auth.user.id });
      const next = families.find(item => item.id === current.id);
      if (!next) throw new Error("This profile is no longer available. Close the editor and reload your profiles.");
      if (alive.current) { setCurrent(next); setDraft(parentProfileDraft(next)); setError(null); }
    } catch (cause) { if (alive.current) setError(cause); }
    finally { if (alive.current) setBusy(false); }
  }
  return <form className="parent-profile-editor" onSubmit={save} noValidate>
    <h3>Edit your family details</h3><p className="parent-profile-caption">Your account email stays linked to your verified Google sign-in.</p>
    {error && <div className="parent-profile-alert" role="alert" tabIndex={-1} ref={alert}>{error.message}</div>}
    <ParentProfileFields value={draft} onChange={setDraft} disabled={busy || Boolean(attempt.current)} />
    <div className="parent-profile-actions"><button className="parent-profile-primary" type="submit" disabled={busy}>{busy ? "Saving…" : attempt.current ? "Retry same save" : "Save profile"}</button>
      {!attempt.current && <button className="parent-profile-secondary" type="button" onClick={onCancel} disabled={busy}>Cancel</button>}
      {error?.code === "conflict" && <button className="parent-profile-secondary" type="button" onClick={() => { void latest(); }} disabled={busy}>Load latest profile</button>}
    </div>
  </form>;
}

export default function ParentProfiles({ auth, active = true, renderSummary }) {
  const [families, setFamilies] = React.useState([]);
  const [loaded, setLoaded] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [editing, setEditing] = React.useState(null);
  const [notice, setNotice] = React.useState("");
  const alive = React.useRef(false);
  const sequence = React.useRef(0);
  const load = React.useCallback(async () => {
    const request = ++sequence.current; setLoading(true);
    try {
      const saved = await fetchMyParentProfiles({ client: auth.client, verifyGoogleUser: auth.verifyGoogleUser, userId: auth.user.id });
      if (alive.current && sequence.current === request) { setFamilies(saved); setLoaded(true); setError(""); }
    } catch (cause) {
      if (alive.current && sequence.current === request) {
        if (cause.code === "identity_changed") { setFamilies([]); setLoaded(false); setEditing(null); setNotice(""); }
        setError(cause.message || "Your profile could not load. Please retry.");
      }
    } finally { if (alive.current && sequence.current === request) setLoading(false); }
  }, [auth.client, auth.verifyGoogleUser, auth.user.id]);
  React.useEffect(() => {
    alive.current = true;
    if (active && !editing) void load();
    const focus = () => { if (active && !editing && document.visibilityState === "visible") void load(); };
    window.addEventListener("focus", focus);
    return () => { alive.current = false; ++sequence.current; window.removeEventListener("focus", focus); };
  }, [active, editing, load]);
  const saved = family => { setFamilies(previous => previous.map(item => item.id === family.id ? family : item)); setEditing(null); setNotice("Your profile is saved."); };
  const status = <>
    {error && <div className="parent-profile-alert" role="alert">{error}<button className="parent-profile-secondary" type="button" onClick={() => { void load(); }} disabled={loading}>Try again</button></div>}
    {loading && !loaded && <p role="status">Loading your profile…</p>}
  </>;
  if (renderSummary) {
    if (error || !loaded) return status;
    return renderSummary(families);
  }
  return <section className="parent-profiles" aria-label="Your family profiles" aria-busy={loading}>
    {notice && <div className="parent-profile-notice" role="status"><span>{notice}</span><button className="parent-profile-secondary" type="button" onClick={() => setNotice("")}>Dismiss</button></div>}
    {status}
    {loaded && !families.length && <div className="parent-profile-card"><h2>Your family profile</h2><p>If LetsAimIt has prepared your existing parent profile, open the invitation sent to your email to review and claim it.</p></div>}
    {families.map(family => <article className="parent-profile-card" key={family.id}>
      <div className="parent-profile-card-heading"><div><p className="parent-profile-eyebrow">Family profile</p><h2>{family.parentName || "Your family"}</h2></div>
        {!editing && <button className="parent-profile-secondary" type="button" onClick={() => { setNotice(""); setEditing(family.id); }}>Edit profile</button>}
      </div>
      {editing === family.id ? <ParentProfileEditor key={`${auth.user.id}:${family.id}`} family={family} auth={auth} onSaved={saved} onCancel={() => setEditing(null)} /> : <>
        {!family.profileComplete && <p className="parent-profile-caption">Some details are still pending. You can add or correct them using Edit profile.</p>}
        <ParentFamilyDetails family={family} />
        <p className="parent-profile-caption">We’ll update your programme, batch and fee details soon. Confirmed payment and coaching records appear in Payments and Tracking when available.</p>
      </>}
    </article>)}
  </section>;
}
