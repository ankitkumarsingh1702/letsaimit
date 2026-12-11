-- Follow-up belongs to the saved adult enquiry. Intake, consent and the public
-- submission receipt remain unchanged; no registration or delivery work starts.
alter table public.enquiries
  add column status text not null default 'new' check (status in ('new','contacted','confirmed','closed')),
  add column notes text not null default '' check (char_length(notes)<=2000 and regexp_replace(notes,E'[\n\r\t]','','g') !~ '[[:cntrl:]]'),
  add column assignee text not null default '' check (char_length(assignee)<=254 and assignee !~ '[[:cntrl:]]'),
  add column revision bigint not null default 1 check (revision between 1 and 9007199254740991),
  add column updated_at timestamptz,
  add column updated_by text not null default '' check (char_length(updated_by)<=254 and updated_by !~ '[[:cntrl:]]'),
  add column last_follow_up_request_id uuid,
  add column last_follow_up_actor_id uuid;
update public.enquiries set updated_at=created_at;
alter table public.enquiries alter column updated_at set not null;
alter table public.enquiries alter column updated_at set default clock_timestamp();
alter table public.enquiries add constraint enquiries_follow_up_receipt_check check (
  (last_follow_up_request_id is null)=(last_follow_up_actor_id is null)
  and (revision=1)=(last_follow_up_request_id is null)
  and ((revision=1 and updated_by='') or (revision>1 and updated_by<>''))
);
create index enquiries_status_created_idx on public.enquiries(status,created_at desc,id);

-- Table SELECT is restricted to the admin presentation contract. The existing
-- RLS predicate still verifies current Google membership, Auth and tombstones.
revoke all on public.enquiries from public,anon,authenticated;
grant select (id,submission_id,form_type,organization_name,locality,contact_name,phone,data,
  consent_version,consent_recorded_at,created_at,status,notes,assignee,revision,updated_at,updated_by)
  on public.enquiries to authenticated;

create function private.guard_enquiry_follow_up()
returns trigger language plpgsql security definer set search_path='' as $$
declare actor uuid;
begin
  if tg_op='INSERT' then
    -- Anonymous adult intake has no Google requirement. Its initial follow-up
    -- cannot be supplied or approved by the public submitter.
    new.status:='new';new.notes:='';new.assignee:='';new.revision:=1;
    new.updated_at:=new.created_at;new.updated_by:='';
    new.last_follow_up_request_id:=null;new.last_follow_up_actor_id:=null;
    return new;
  end if;
  -- Same ordering as membership changes and account deletion, never user first.
  perform pg_advisory_xact_lock(hashtext('letsaimit.allowed_admins'));
  actor:=private.lock_google_registration_user();
  if not private.is_allowed_admin() then
    raise exception using errcode='42501',message='Admin access is required.';
  end if;
  if row(new.id,new.submission_id,new.form_type,new.organization_name,new.locality,new.contact_name,new.phone,
      new.data,new.consent_version,new.consent_recorded_at,new.payload_fingerprint,new.created_at)
    is distinct from row(old.id,old.submission_id,old.form_type,old.organization_name,old.locality,old.contact_name,old.phone,
      old.data,old.consent_version,old.consent_recorded_at,old.payload_fingerprint,old.created_at) then
    raise exception using errcode='42501',message='Enquiry intake cannot be changed.';
  end if;
  if new.revision<>old.revision+1 or new.last_follow_up_request_id is null
    or new.last_follow_up_actor_id is distinct from actor then
    raise exception using errcode='42501',message='Use the enquiry follow-up save action.';
  end if;
  new.updated_at:=greatest(clock_timestamp(),old.updated_at);
  new.updated_by:=lower(btrim(auth.jwt()->>'email'));
  return new;
end;
$$;
revoke all on function private.guard_enquiry_follow_up() from public,anon,authenticated,service_role;
create trigger guard_enquiry_follow_up before insert or update on public.enquiries
  for each row execute function private.guard_enquiry_follow_up();

create function public.save_enquiry_follow_up(p_id uuid,p_status text,p_notes text,p_assignee text,p_expected_revision bigint,p_request_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  actor uuid;saved public.enquiries%rowtype;normalized_status text;normalized_notes text;normalized_assignee text;
  duplicate boolean:=false;result_row jsonb;
  correlation uuid:=gen_random_uuid();started timestamptz:=clock_timestamp();failure text;
begin
  -- Serialize membership/revocation and deletion before locking the Auth actor.
  perform pg_advisory_xact_lock(hashtext('letsaimit.allowed_admins'));
  actor:=private.lock_google_registration_user();
  if not private.is_allowed_admin() then
    raise exception using errcode='42501',message='Admin access is required.';
  end if;
  if p_id is null then raise exception using errcode='22023',message='Choose a saved enquiry.',detail='id';end if;
  if p_request_id is null then raise exception using errcode='22023',message='Start a new save attempt.',detail='requestId';end if;
  if p_expected_revision is null or p_expected_revision<1 or p_expected_revision>=9007199254740991 then
    raise exception using errcode='22023',message='Reload the enquiry before saving.',detail='revision';
  end if;
  normalized_status:=btrim(p_status);
  if normalized_status is null or normalized_status not in ('new','contacted','confirmed','closed') then
    raise exception using errcode='22023',message='Choose a valid follow-up status.',detail='status';
  end if;
  if p_notes is null then raise exception using errcode='22023',message='Check the follow-up note.',detail='notes';end if;
  if p_assignee is null then raise exception using errcode='22023',message='Check the assignee.',detail='assignee';end if;
  normalized_notes:=private.enquiry_text(jsonb_build_object('notes',p_notes),'notes',2000,false,true);
  normalized_assignee:=private.enquiry_text(jsonb_build_object('assignee',p_assignee),'assignee',254,false);
  select * into saved from public.enquiries where id=p_id for update;
  if not found then raise exception using errcode='P0002',message='This enquiry is no longer available.';end if;
  -- The volatile checks observe the current identity after any lock wait. The
  -- global admin lock prevents concurrent membership/deletion changes meanwhile.
  if private.lock_google_registration_user() is distinct from actor or not private.is_allowed_admin() then
    raise exception using errcode='42501',message='Admin access is required.';
  end if;
  if saved.last_follow_up_request_id=p_request_id then
    if saved.last_follow_up_actor_id is distinct from actor or saved.revision<>p_expected_revision+1
      or row(saved.status,saved.notes,saved.assignee) is distinct from row(normalized_status,normalized_notes,normalized_assignee) then
      raise exception using errcode='PT409',message='This enquiry changed. Load the latest details before saving.',detail='revision';
    end if;
    duplicate:=true;
  else
    if saved.revision<>p_expected_revision then
      raise exception using errcode='PT409',message='This enquiry changed. Load the latest details before saving.',detail='revision';
    end if;
    update public.enquiries set status=normalized_status,notes=normalized_notes,assignee=normalized_assignee,
      revision=revision+1,last_follow_up_request_id=p_request_id,last_follow_up_actor_id=actor
      where id=p_id returning * into saved;
  end if;
  result_row:=jsonb_build_object('id',saved.id,'submission_id',saved.submission_id,'form_type',saved.form_type,
    'organization_name',saved.organization_name,'locality',saved.locality,'contact_name',saved.contact_name,'phone',saved.phone,
    'data',saved.data,'consent_version',saved.consent_version,'consent_recorded_at',saved.consent_recorded_at,'created_at',saved.created_at,
    'status',saved.status,'notes',saved.notes,'assignee',saved.assignee,'revision',saved.revision,'updated_at',saved.updated_at,'updated_by',saved.updated_by);
  raise log '%',jsonb_build_object('stage','admin_enquiry_follow_up','correlation',correlation,
    'outcome',case when duplicate then 'duplicate' else 'saved' end,'count',1,
    'elapsedMs',greatest(0,least(1000000,floor(extract(epoch from clock_timestamp()-started)*1000))));
  return jsonb_build_object('ok',true,'requestId',p_request_id,'duplicate',duplicate,'row',result_row);
exception when others then
  failure:=case sqlstate when '42501' then 'access_denied' when '22023' then 'validation'
    when 'PT409' then 'conflict' when 'P0002' then 'not_found' else 'unavailable' end;
  raise log '%',jsonb_build_object('stage','admin_enquiry_follow_up','correlation',correlation,'outcome','rejected','reason',failure,'count',0,
    'elapsedMs',greatest(0,least(1000000,floor(extract(epoch from clock_timestamp()-started)*1000))));
  raise;
end;
$$;
revoke all on function public.save_enquiry_follow_up(uuid,text,text,text,bigint,uuid) from public,anon,authenticated,service_role;
grant execute on function public.save_enquiry_follow_up(uuid,text,text,text,bigint,uuid) to authenticated;

comment on function public.save_enquiry_follow_up(uuid,text,text,text,bigint,uuid) is 'Current Google admins may save revision-bound enquiry follow-up; current-last-edit receipt retries are idempotent and intake stays immutable.';
