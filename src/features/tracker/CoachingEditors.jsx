import React from 'react';
import { saveWeeklyFeedback, saveCoachAssignment, todayIST } from './trackerData.js';
import './staff-tracker.css';

const weekdays = [1, 2, 3, 4, 5, 6, 7];
const mutationOptions = auth => ({ client: auth.client, userId: auth.user.id, verifyGoogleUser: auth.verifyGoogleUser, checkAccess: auth.checkAccess });
export const mayLeaveTrackerEditor = ({ dirty, busy }, confirmDiscard) => !busy && (!dirty || confirmDiscard());

export function FeedbackEditor({ child, weekStart, saved, auth, onSaved, onLoadLatest, onDraftState }) {
  // This revision belongs to the displayed draft; silent refresh never replaces it.
  const [draft, setDraft] = React.useState(() => ({ summary: saved?.summary || '', nextStep: saved?.nextStep || '', revision: saved?.revision || 0 }));
  const [busy, setBusy] = React.useState(false), [error, setError] = React.useState('');
  const [reloading, setReloading] = React.useState(false);
  const baseline = React.useRef(draft), lock = React.useRef(false);
  const mounted = React.useRef(false);
  const dirty = draft.summary !== baseline.current.summary || draft.nextStep !== baseline.current.nextStep;
  React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; onDraftState?.({ dirty: false, busy: false }); }; }, [onDraftState]);
  function changeDraft(patch) {
    const next = { ...draft, ...patch }; setDraft(next);
    onDraftState?.({ dirty: next.summary !== baseline.current.summary || next.nextStep !== baseline.current.nextStep, busy: false });
  }
  async function loadLatest() {
    if (lock.current) return;
    lock.current = true; setBusy(true); setReloading(true); setError('');
    onDraftState?.({ dirty, busy: true });
    let loaded = false;
    try {
      if (!onLoadLatest) throw new Error('Latest feedback could not load. Reopen the student and retry.');
      const fresh = await onLoadLatest();
      if (!mounted.current) return;
      const next = { summary: fresh?.summary || '', nextStep: fresh?.nextStep || '', revision: fresh?.revision || 0 };
      baseline.current = next; setDraft(next); loaded = true;
    } catch (cause) { if (mounted.current) setError(cause.message || 'Latest feedback could not load. Your draft is kept.'); }
    finally {
      lock.current = false;
      if (mounted.current) { setBusy(false); setReloading(false); onDraftState?.({ dirty: loaded ? false : dirty, busy: false }); }
    }
  }
  async function submit(event) {
    event.preventDefault(); if (lock.current) return;
    lock.current = true; setBusy(true); setError(''); onDraftState?.({ dirty, busy: true });
    let saved = false;
    try {
      const result = await saveWeeklyFeedback({ ...mutationOptions(auth), registrationId: child.registrationId, weekStart, summary: draft.summary, nextStep: draft.nextStep, expectedRevision: draft.revision });
      saved = true;
      if (mounted.current) { const next = { summary: result.summary, nextStep: result.nextStep, revision: result.revision }; baseline.current = next; setDraft(next); onSaved(); }
    } catch (cause) { if (mounted.current) setError(cause.message); }
    finally { lock.current = false; if (mounted.current) { setBusy(false); onDraftState?.({ dirty: saved ? false : dirty, busy: false }); } }
  }
  return <form className="coaching-editor" onSubmit={submit}>
    <label>Weekly update<textarea aria-label="Weekly update" required maxLength={1500} rows={3} value={draft.summary} onChange={event => changeDraft({ summary: event.target.value })} disabled={busy} /></label>
    <label>Next step<textarea aria-label="Next step" maxLength={500} rows={2} value={draft.nextStep} onChange={event => changeDraft({ nextStep: event.target.value })} disabled={busy} /></label>
    {dirty && <p className="coaching-draft">Unsaved changes</p>}
    {error && <p className="coaching-error" role="alert">{error}</p>}
    <div className="coaching-actions"><button className="adm-button adm-button-dark" disabled={busy || !draft.summary.trim()}>{busy && !reloading ? 'Saving…' : 'Publish feedback'}</button><button type="button" className="adm-button adm-button-outline" disabled={busy} onClick={loadLatest}>{reloading ? 'Loading latest…' : 'Load latest'}</button></div>
  </form>;
}

const assignmentDraft = child => ({ email: child.coachEmail, startsOn: child.startsOn || todayIST(), revision: child.assignmentRevision,
  weekdays: child.weekdays.length ? [...child.weekdays] : [...weekdays] });

export function AssignmentEditor({ child, auth, onSaved, onLoadLatest, onDraftState }) {
  const [draft, setDraft] = React.useState(() => assignmentDraft(child));
  const [busy, setBusy] = React.useState(false), [error, setError] = React.useState('');
  const [reloading, setReloading] = React.useState(false);
  const baseline = React.useRef(draft), lock = React.useRef(false);
  const mounted = React.useRef(false);
  const dirty = draft.email !== baseline.current.email || draft.startsOn !== baseline.current.startsOn;
  React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; onDraftState?.({ dirty: false, busy: false }); }; }, [onDraftState]);
  function changeDraft(patch) {
    const next = { ...draft, ...patch }; setDraft(next);
    onDraftState?.({ dirty: next.email !== baseline.current.email || next.startsOn !== baseline.current.startsOn, busy: false });
  }
  async function loadLatest() {
    if (lock.current) return;
    lock.current = true; setBusy(true); setReloading(true); setError('');
    onDraftState?.({ dirty, busy: true });
    let loaded = false;
    try {
      if (!onLoadLatest) throw new Error('Latest assignment could not load. Reopen the student and retry.');
      const fresh = await onLoadLatest();
      if (!mounted.current) return;
      const next = assignmentDraft(fresh);
      baseline.current = next; setDraft(next); loaded = true;
    } catch (cause) { if (mounted.current) setError(cause.message || 'Latest assignment could not load. Your draft is kept.'); }
    finally {
      lock.current = false;
      if (mounted.current) { setBusy(false); setReloading(false); onDraftState?.({ dirty: loaded ? false : dirty, busy: false }); }
    }
  }
  async function submit(event) {
    event.preventDefault(); if (lock.current) return;
    lock.current = true; setBusy(true); setError(''); onDraftState?.({ dirty, busy: true });
    let confirmed = false;
    try {
      const saved = await saveCoachAssignment({ ...mutationOptions(auth), registrationId: child.registrationId, coachEmail: draft.email, weekdays: draft.weekdays, startsOn: draft.startsOn, expectedRevision: draft.revision });
      confirmed = true;
      if (mounted.current) { const next = assignmentDraft(saved); baseline.current = next; setDraft(next); onSaved(); }
    } catch (cause) { if (mounted.current) setError(cause.message); }
    finally { lock.current = false; if (mounted.current) { setBusy(false); onDraftState?.({ dirty: confirmed ? false : dirty, busy: false }); } }
  }
  return <form className="coaching-editor" onSubmit={submit}><h2>Coach assignment</h2>
    <label>Coach Google email<input type="email" maxLength={254} value={draft.email} onChange={event => changeDraft({ email: event.target.value })} disabled={busy} /></label>
    <label>Starts on<input type="date" required value={draft.startsOn} onChange={event => changeDraft({ startsOn: event.target.value })} disabled={busy} /></label>
    {dirty && <p className="coaching-draft">Unsaved changes</p>}
    <p>Leave the email empty to remove coach access.</p>{error && <p className="coaching-error" role="alert">{error}</p>}
    <div className="coaching-actions"><button className="adm-button adm-button-dark" disabled={busy}>{busy && !reloading ? 'Saving…' : 'Save coach'}</button><button type="button" className="adm-button adm-button-outline" disabled={busy} onClick={loadLatest}>{reloading ? 'Loading latest…' : 'Load latest'}</button></div>
  </form>;
}
