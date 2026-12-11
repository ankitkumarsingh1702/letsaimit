import * as React from 'react';
import useDialogBackdrop from '../../hooks/useDialogBackdrop.js';
import { createEnquiryAttempt, enquiryFollowUp, canonicalEnquiryPatch, ENQUIRY_STATUSES } from './adminEnquiryData.js';
import '../admin/request-detail.css';

const label=value=>value[0].toUpperCase()+value.slice(1);
const draftOf=row=>({revision:row.revision,baseline:enquiryFollowUp(row),values:enquiryFollowUp(row)});
function dirty(edit){try{return JSON.stringify(canonicalEnquiryPatch(edit.values))!==JSON.stringify(edit.baseline);}catch{return true;}}
export default function EnquiryDetail({row,onClose,onSave,onLoadLatest,onSaved,assignees=[]}) {
  const dialog=React.useRef(null),title=React.useRef(null),errorRef=React.useRef(null),alive=React.useRef(false),sequence=React.useRef(0),lock=React.useRef(false),attempt=React.useRef(null);
  const [edit,setEdit]=React.useState(()=>draftOf(row)),[phase,setPhase]=React.useState('idle'),[error,setError]=React.useState(''),[latest,setLatest]=React.useState(null),[reviewed,setReviewed]=React.useState('');
  const editRef=React.useRef(edit);editRef.current=edit;
  const prefix=React.useId();const busy=phase==='saving'||phase==='loading_latest';const uncertain=phase==='uncertain';const changed=dirty(edit);
  function close(){if(!lock.current)onClose();}
  const backdrop=useDialogBackdrop(close);
  React.useEffect(()=>{
    alive.current=true;const opener=document.activeElement;const element=dialog.current;const oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';element.showModal();
    const frame=requestAnimationFrame(()=>title.current?.focus({preventScroll:true}));
    return()=>{alive.current=false;++sequence.current;cancelAnimationFrame(frame);if(element.open)element.close();document.body.style.overflow=oldOverflow;if(opener?.isConnected)opener.focus({preventScroll:true});};
  },[]);
  React.useEffect(()=>{if(error&&!busy)errorRef.current?.focus();},[error,busy]);
  React.useEffect(()=>{
    const current=editRef.current;
    if(row.revision<=current.revision||attempt.current||lock.current)return;
    if(dirty(current)){setLatest(row);setPhase('conflict');setError('This enquiry changed. Your draft is still here.');}
    else setEdit(draftOf(row));
  },[row.id,row.revision,phase]);
  function change(field,value){if(lock.current||uncertain||latest)return;setEdit(previous=>({...previous,values:{...previous.values,[field]:value}}));attempt.current=null;setPhase('idle');setError('');setReviewed('');}
  async function save(event){
    event.preventDefault();if(lock.current||latest||!changed&&!attempt.current)return;
    try{attempt.current ||= createEnquiryAttempt({id:row.id,revision:editRef.current.revision},editRef.current.values,crypto.randomUUID());}
    catch(cause){setError(cause.message);setPhase('error');return;}
    const ticket=++sequence.current;lock.current=true;setPhase('saving');setError('');setReviewed('');
    try{
      const result=await onSave(attempt.current);
      if(!alive.current||sequence.current!==ticket)return;
      if(result?.ok===true){attempt.current=null;setEdit(draftOf(result.row));if(dialog.current?.open)dialog.current.close();onSaved(result.row);return;}
      setError(result?.error || 'The save could not be confirmed. Your draft is still here.');
      if(result?.code==='conflict'){setLatest(result.latest || null);setPhase('conflict');}
      else if(result?.code==='uncertain')setPhase('uncertain');
      else{attempt.current=null;setPhase('error');}
    }catch{if(alive.current&&sequence.current===ticket){setError('The save could not be confirmed. Retry the same save or review the latest version.');setPhase('uncertain');}}
    finally{lock.current=false;if(alive.current&&sequence.current===ticket)setPhase(previous=>previous==='saving'?'error':previous);}
  }
  async function reviewLatest(keepDraft){
    if(lock.current)return;const ticket=++sequence.current;lock.current=true;setPhase('loading_latest');setError('');
    try{
      const saved=await onLoadLatest(row.id);if(!alive.current||sequence.current!==ticket)return;
      const values=keepDraft?{...editRef.current.values}:enquiryFollowUp(saved);
      setEdit({revision:saved.revision,baseline:enquiryFollowUp(saved),values});attempt.current=null;setLatest(null);setPhase('idle');setReviewed(keepDraft?'Latest saved version reviewed. Your draft is kept.':'Latest saved version loaded.');
    }catch(cause){if(alive.current&&sequence.current===ticket){setError(cause.message || 'The latest enquiry could not load. Your draft is still here.');setPhase(attempt.current?'uncertain':'error');}}
    finally{lock.current=false;}
  }
  const disabled=busy||uncertain||Boolean(latest);
  const fact=(name,value)=><div className="adm-detail-fact" key={name}><dt>{name}</dt><dd>{value || 'Not provided'}</dd></div>;
  return <dialog ref={dialog} className="adm-drawer enquiry-detail" aria-labelledby={`${prefix}-title`} aria-busy={busy || undefined} {...backdrop} onCancel={event=>{event.preventDefault();close();}}>
    <header className="adm-detail-header"><div><p className="adm-detail-eyebrow">{row.formType==='school'?'School':'Society'} enquiry</p><h2 id={`${prefix}-title`} ref={title} tabIndex={-1}>Enquiry details</h2><p className="adm-detail-submitted">{row.organizationName}</p></div><button className="adm-detail-close" type="button" aria-label="Close enquiry details" disabled={busy} onClick={close}>×</button></header>
    <div className="adm-detail-body">
      <section className="adm-detail-section"><div className="adm-detail-section-heading"><h3>Contact and organisation</h3></div><dl className="adm-detail-facts">{fact('Organisation',row.organizationName)}{fact('Contact',row.contactName)}{fact('Phone',row.phone)}{fact('Location',row.locality)}{fact('Role',row.data.role)}{row.formType==='society'&&fact('Interested children',row.data.childrenCount)}{row.formType==='society'&&fact('Available space',row.data.space)}</dl><div className="adm-detail-parent-note"><h3>{row.formType==='school'?'School needs':'Enquiry message'}</h3><p>{row.formType==='school'?row.data.needs || 'Not provided':row.data.message || 'Not provided'}</p></div></section>
      <section className="adm-detail-section adm-detail-follow-up"><div className="adm-detail-section-heading"><h3>Follow-up</h3><span className="adm-detail-edit-state">Revision {edit.revision}</span></div>
        <form id={`${prefix}-form`} onSubmit={save} noValidate><fieldset disabled={disabled}><div className="adm-detail-fields"><label htmlFor={`${prefix}-status`}>Follow-up status<select id={`${prefix}-status`} value={edit.values.status} onChange={event=>change('status',event.target.value)}>{ENQUIRY_STATUSES.map(value=><option key={value} value={value}>{label(value)}</option>)}</select></label><label htmlFor={`${prefix}-assignee`}>Assigned to<input id={`${prefix}-assignee`} value={edit.values.assignee} list={`${prefix}-assignees`} maxLength={254} placeholder="Name or team email" onChange={event=>change('assignee',event.target.value)} /><datalist id={`${prefix}-assignees`}>{[...new Set(assignees)].map(value=><option key={value} value={value}/>)}</datalist></label></div><label className="adm-detail-note-label" htmlFor={`${prefix}-notes`}>Follow-up notes<textarea id={`${prefix}-notes`} value={edit.values.notes} maxLength={2000} rows={5} onChange={event=>change('notes',event.target.value)} /></label></fieldset></form>
      </section>
      {(uncertain||latest||phase==='conflict')&&<section className="adm-detail-conflict" aria-label="Review latest enquiry"><p>{uncertain?'Your original save is kept unchanged for a safe retry.':'Review the latest saved version before continuing.'}</p>{latest&&<dl><dt>Status</dt><dd>{label(latest.status)}</dd><dt>Assigned</dt><dd>{latest.assignee || 'Unassigned'}</dd><dt>Notes</dt><dd>{latest.notes || 'None'}</dd></dl>}<div className="adm-detail-footer-actions"><button type="button" className="adm-detail-button adm-detail-button--quiet" disabled={busy} onClick={()=>reviewLatest(false)}>Load latest</button><button type="button" className="adm-detail-button adm-detail-button--quiet" disabled={busy} onClick={()=>reviewLatest(true)}>Keep draft</button></div></section>}
      {reviewed&&<p className="adm-review-note" role="status">{reviewed}</p>}
    </div>
    <footer className="adm-detail-footer">{error&&<p ref={errorRef} tabIndex={-1} className="adm-detail-error" role="alert">{error}</p>}<div className="adm-detail-footer-actions"><button type="button" className="adm-detail-button adm-detail-button--quiet" disabled={busy} onClick={close}>Cancel</button><button type="submit" form={`${prefix}-form`} className="adm-detail-button adm-detail-button--primary" disabled={busy||Boolean(latest)||phase==='conflict'||!changed&&!attempt.current}>{busy?phase==='loading_latest'?'Checking latest…':'Saving…':uncertain?'Retry same save':'Save follow-up'}</button></div></footer>
  </dialog>;
}
