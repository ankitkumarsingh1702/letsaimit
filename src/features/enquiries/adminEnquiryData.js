import { ENQUIRY_FIELDS } from '../../lib/publicEnquiry.js';

export const ADMIN_ENQUIRY_COLUMNS = 'id,submission_id,form_type,organization_name,locality,contact_name,phone,data,consent_version,consent_recorded_at,created_at,status,notes,assignee,revision,updated_at,updated_by';
export const ENQUIRY_PAGE_SIZE = 25;
export const ENQUIRY_STATUSES = Object.freeze(['new','contacted','confirmed','closed']);
const uuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const date = value => typeof value === 'string' && Number.isFinite(Date.parse(value));
const text = (value, maximum) => typeof value === 'string' && value.length <= maximum;
// PostgreSQL char_length counts Unicode codepoints; reads must accept every valid saved row.
const databaseText = (value, maximum) => typeof value === 'string' && Array.from(value).length <= maximum;
const messages = Object.freeze({
  identity_changed:'Your account changed. Reopen enquiries for your current account.',
  access_denied:'Current Google admin access is required.',
  unavailable:'Enquiries could not be confirmed. Check your connection and retry.',
  invalid_response:'The saved enquiry response could not be confirmed. Please retry.',
  validation:'Check the follow-up fields before saving.',
  conflict:'This enquiry changed. Your draft is still here.',
  not_found:'This enquiry is no longer available. Your draft has not been saved.',
  uncertain:'The save could not be confirmed. Your draft is kept. Retry the same save or review the latest version.',
});
export class AdminEnquiryError extends Error {
  constructor(code='unavailable') { super(messages[code] || messages.unavailable);this.name='AdminEnquiryError';this.code=Object.hasOwn(messages,code)?code:'unavailable';this.uncertain=this.code==='uncertain'; }
}
export function toAdminEnquiry(record) {
  if (!record || !uuid(record.id) || !uuid(record.submission_id) || !['school','society'].includes(record.form_type) ||
    !databaseText(record.organization_name,120) || !record.organization_name || !databaseText(record.locality,120) || !databaseText(record.contact_name,80) ||
    typeof record.phone!=='string' || !/^\+?[0-9]{8,15}$/.test(record.phone) || !ENQUIRY_STATUSES.includes(record.status) ||
    !databaseText(record.notes,2000) || !databaseText(record.assignee,254) || !Number.isSafeInteger(Number(record.revision)) || Number(record.revision)<1 ||
    !date(record.created_at) || !date(record.updated_at) || !date(record.consent_recorded_at) || !databaseText(record.updated_by,254) || typeof record.consent_version!=='string') throw new AdminEnquiryError('invalid_response');
  if(!record.data || typeof record.data!=='object' || Array.isArray(record.data))throw new AdminEnquiryError('invalid_response');
  const data={};
  for(const [field,maximum] of Object.entries(ENQUIRY_FIELDS[record.form_type])){
    const value=record.data[field] ?? '';if(!databaseText(value,maximum))throw new AdminEnquiryError('invalid_response');data[field]=value;
  }
  return {id:record.id,submissionId:record.submission_id,formType:record.form_type,organizationName:record.organization_name,
    locality:record.locality,contactName:record.contact_name,phone:record.phone,data,status:record.status,notes:record.notes,assignee:record.assignee,
    revision:Number(record.revision),createdAt:record.created_at,updatedAt:record.updated_at,updatedBy:record.updated_by,
    consentVersion:record.consent_version,consentRecordedAt:record.consent_recorded_at};
}
export function enquiryFollowUp(row) { return {status:row.status,notes:row.notes,assignee:row.assignee}; }
export function canonicalEnquiryPatch(values) {
  if (!values || !ENQUIRY_STATUSES.includes(values.status) || !text(values.notes,2000) || !text(values.assignee,254) ||
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/u.test(values.notes) || /[\u0000-\u001F\u007F-\u009F]/u.test(values.assignee)) throw new AdminEnquiryError('validation');
  return {status:values.status,notes:values.notes.trim(),assignee:values.assignee.trim()};
}
export function createEnquiryAttempt(row, values, requestId) {
  if(!uuid(row?.id)||!Number.isSafeInteger(row.revision)||row.revision<1||!uuid(requestId))throw new AdminEnquiryError('validation');
  return Object.freeze({id:row.id,expectedRevision:row.revision,requestId,patch:Object.freeze(canonicalEnquiryPatch(values))});
}
/** Quote PostgREST values; user commas/quotes cannot inject another filter. */
export function enquirySearchFilter(query) {
  const clean=String(query || '').trim().slice(0,120);if(!clean)return '';
  const literal=clean.replace(/[\\%_]/g,'\\$&').replace(/"/g,'\\"');
  return ['organization_name','contact_name','locality','phone'].map(column=>`${column}.ilike."%${literal}%"`).join(',');
}
export async function verifyEnquiryAdmin(context) {
  const current=()=>context.isCurrent?.()!==false;
  if(!current())throw new AdminEnquiryError('identity_changed');
  const actor=await context.verifyGoogleUser();
  if(!current()||actor?.isGoogle!==true||actor.id!==context.userId)throw new AdminEnquiryError('identity_changed');
  const allowed=await context.checkAccess();
  if(!current())throw new AdminEnquiryError('identity_changed');
  if(allowed!==true)throw new AdminEnquiryError('access_denied');
  return actor;
}
const denied = error => ['42501','PGRST301','PGRST302','PGRST303'].includes(error?.code);
export async function listAdminEnquiries(context, {formType='all',status='all',query='',page=1}={}) {
  try {
    await verifyEnquiryAdmin(context);
    if(!['all','school','society'].includes(formType)||!['all',...ENQUIRY_STATUSES].includes(status)||!Number.isSafeInteger(page)||page<1)throw new AdminEnquiryError('validation');
    let builder=context.client.from('enquiries').select(ADMIN_ENQUIRY_COLUMNS).order('created_at',{ascending:false}).order('id',{ascending:false});
    if(formType!=='all')builder=builder.eq('form_type',formType);
    if(status!=='all')builder=builder.eq('status',status);
    const search=enquirySearchFilter(query);if(search)builder=builder.or(search);
    const {data,error}=await builder.range((page-1)*ENQUIRY_PAGE_SIZE,page*ENQUIRY_PAGE_SIZE);
    await verifyEnquiryAdmin(context);
    if(error)throw new AdminEnquiryError(denied(error)?'access_denied':'unavailable');
    if(!Array.isArray(data)||data.length>ENQUIRY_PAGE_SIZE+1)throw new AdminEnquiryError('invalid_response');
    return {rows:data.slice(0,ENQUIRY_PAGE_SIZE).map(toAdminEnquiry),hasNext:data.length>ENQUIRY_PAGE_SIZE};
  } catch(error){if(error instanceof AdminEnquiryError)throw error;throw new AdminEnquiryError('unavailable');}
}
export async function getAdminEnquiry(context,id) {
  try {
    if(!uuid(id))throw new AdminEnquiryError('validation');
    await verifyEnquiryAdmin(context);
    const {data,error}=await context.client.from('enquiries').select(ADMIN_ENQUIRY_COLUMNS).eq('id',id).maybeSingle();
    await verifyEnquiryAdmin(context);
    if(error)throw new AdminEnquiryError(denied(error)?'access_denied':'unavailable');
    if(!data)throw new AdminEnquiryError('not_found');
    const row=toAdminEnquiry(data);if(row.id!==id)throw new AdminEnquiryError('invalid_response');return row;
  }catch(error){if(error instanceof AdminEnquiryError)throw error;throw new AdminEnquiryError('unavailable');}
}
export async function saveAdminEnquiry(context,attempt) {
  let issued=false;
  try {
    const actor=await verifyEnquiryAdmin(context);
    const valid=createEnquiryAttempt({id:attempt.id,revision:attempt.expectedRevision},attempt.patch,attempt.requestId);
    issued=true;
    const {data,error}=await context.client.rpc('save_enquiry_follow_up',{p_id:valid.id,p_status:valid.patch.status,p_notes:valid.patch.notes,
      p_assignee:valid.patch.assignee,p_expected_revision:valid.expectedRevision,p_request_id:valid.requestId});
    await verifyEnquiryAdmin(context);
    if(error){
      if(error.code==='PT409')return {ok:false,code:'conflict',error:messages.conflict,latest:await getAdminEnquiry(context,valid.id)};
      if(error.code==='P0002')return {ok:false,code:'not_found',error:messages.not_found};
      if(error.code==='22023')return {ok:false,code:'validation',error:messages.validation};
      if(denied(error))throw new AdminEnquiryError('access_denied');
      throw new AdminEnquiryError('uncertain');
    }
    if(data?.ok!==true||data.requestId!==valid.requestId||typeof data.duplicate!=='boolean')throw new AdminEnquiryError('uncertain');
    const row=toAdminEnquiry(data.row);
    if(row.id!==valid.id||row.revision!==valid.expectedRevision+1||row.status!==valid.patch.status||row.notes!==valid.patch.notes||row.assignee!==valid.patch.assignee||row.updatedBy!==actor.email)throw new AdminEnquiryError('uncertain');
    return {ok:true,row,duplicate:data.duplicate,requestId:data.requestId};
  }catch(error){
    const code=error instanceof AdminEnquiryError?error.code:issued?'uncertain':'unavailable';
    if(['identity_changed','access_denied'].includes(code))return {ok:false,code,error:messages[code]};
    return {ok:false,code:issued&&!['validation','not_found','conflict'].includes(code)?'uncertain':code,error:messages[issued&&!['validation','not_found','conflict'].includes(code)?'uncertain':code] || messages.unavailable};
  }
}
