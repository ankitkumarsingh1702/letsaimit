-- Read-only acceptance checks AFTER all migrations and the separate owner bootstrap.
-- SET letsaimit.production_ref = '<production ref from release-targets.json>';
-- SET letsaimit.uat_ref = '<uat ref from release-targets.json>';
-- SET letsaimit.approved_owner_email = '<separately approved owner Google Gmail>';
-- SET letsaimit.approved_coach_email = '<separately verified coach Google email>';
-- Never run an existing database through fresh bootstrap or empty it to pass these checks.
begin read only;
do $verify$
declare production_ref text:=current_setting('letsaimit.production_ref',true);
  uat_ref text:=current_setting('letsaimit.uat_ref',true);
  owner_email text:=lower(btrim(current_setting('letsaimit.approved_owner_email',true)));
  coach_email text:=lower(btrim(current_setting('letsaimit.approved_coach_email',true)));
  name text;column_name text;relation regclass;routine regprocedure;
  rls boolean;n bigint;valid boolean;intake record;acquisition_probe jsonb;normalized_probe jsonb;
  tables text[]:=array['public.allowed_admins','public.registrations','public.enquiries','public.consulting_enquiries',
    'private.notification_settings','private.notification_digest_windows','private.notification_activity','private.admin_notification_outbox','private.enquiry_notification_recipients',
    'private.billing_settings','private.billing_accounts','private.billing_invoices','private.billing_ledger','private.billing_jobs',
    'private.billing_webhook_events','private.billing_approval_quotes','private.billing_price_changes','private.billing_month_summaries',
    'private.account_deletions','private.account_deletion_registrations',
    'private.coaching_assignments','private.coaching_attendance','private.coaching_feedback','private.coaching_settings','private.coaching_email_tickets',
    'private.coaching_practice','private.parent_attendance_email_outbox','private.billing_admin_invoice_changes',
    'private.analytics_monitor_settings','private.analytics_monitor_runs','private.analytics_monitor_snapshots','private.analytics_monitor_reports',
    'private.blog_index_monitor_settings','private.blog_index_monitor_runs','private.blog_index_monitor_snapshots','private.blog_index_monitor_reports',
    'private.blog_growth_monitor_settings','private.blog_growth_monitor_runs','private.blog_growth_monitor_snapshots',
    'private.parent_profile_settings','private.parent_profile_families','private.parent_profile_children','private.parent_profile_allowlist','private.parent_profile_invitations'];
  service_rpcs text[]:=array['public.enqueue_admin_notification_digests()','public.claim_admin_notification()',
    'public.prepare_admin_notification(uuid,uuid)','public.begin_admin_notification_send(uuid,uuid)','public.finish_admin_notification(uuid,uuid,text,text)',
    'public.enqueue_billing_work()','public.claim_billing_job()','public.prepare_billing_job(uuid,uuid)',
    'public.begin_billing_email_send(uuid,uuid)','public.finish_billing_job(uuid,uuid,text,text)','public.save_billing_provider_snapshot(uuid,jsonb)',
    'public.ingest_billing_webhook(text,text,text,text,text)',
    'public.ingest_owned_billing_webhook(text,text,text,text,text,uuid)',
    'public.prepare_account_deletion(uuid,text,boolean)','public.claim_account_deletions(uuid,integer)',
    'public.finish_account_deletion(uuid,uuid,boolean,text)','public.get_account_deletion_status(uuid)',
    'public.enqueue_coaching_attendance()','public.claim_coaching_email()','public.claim_coaching_email_for_modes(text[])','public.prepare_coaching_email(uuid,uuid)',
    'public.set_coaching_email_token(uuid,uuid,text)','public.begin_coaching_email_send(uuid,uuid)','public.finish_coaching_email(uuid,uuid,text,text)',
    'public.read_coaching_email_attendance(uuid,text)','public.save_coaching_email_attendance(uuid,text,jsonb)',
    'public.claim_parent_attendance_email()','public.finish_parent_attendance_email(uuid,uuid,text)',
    'public.claim_analytics_monitor()','public.finish_analytics_monitor(uuid,uuid,jsonb,jsonb,text)',
    'public.claim_analytics_monitor_report()','public.prepare_analytics_monitor_report(uuid,uuid)',
    'public.begin_analytics_monitor_report_send(uuid,uuid)','public.finish_analytics_monitor_report(uuid,uuid,text,text)',
    'public.claim_blog_index_monitor()','public.finish_blog_index_monitor(uuid,uuid,jsonb,jsonb,jsonb,text)',
    'public.claim_blog_index_monitor_report()','public.prepare_blog_index_monitor_report(uuid,uuid)',
    'public.begin_blog_index_monitor_report_send(uuid,uuid)','public.finish_blog_index_monitor_report(uuid,uuid,text,text)',
    'public.claim_blog_growth_monitor()','public.finish_blog_growth_monitor(uuid,uuid,jsonb,jsonb,text)',
    'public.get_blog_growth_enquiry_metrics(timestamptz,timestamptz)',
    'public.stage_parent_profile_family(jsonb)','public.set_parent_profile_dispatch(boolean)','public.claim_parent_claim_email()',
    'public.prepare_parent_claim_email(uuid,uuid)','public.set_parent_claim_email_token(uuid,uuid,text)',
    'public.begin_parent_claim_email_send(uuid,uuid,text)','public.finish_parent_claim_email(uuid,uuid,text,text)',
    'public.begin_parent_claim_email_send_cc(uuid,uuid,text,text[])','public.finish_parent_claim_email_cc(uuid,uuid,jsonb,text)'];
  authenticated_rpcs text[]:=array['public.is_admin()','public.submit_registration(jsonb)','public.list_my_registrations()',
    'public.save_enquiry_follow_up(uuid,text,text,text,bigint,uuid)',
    'public.review_registration(uuid,text,bigint)','public.review_registration(uuid,text,bigint,integer)',
    'public.set_monthly_coaching_fee(uuid,integer,bigint)','public.cancel_billing_account(uuid,bigint)',
    'public.list_my_billing()','public.list_admin_billing()',
    'public.list_my_tracker()','public.list_staff_tracker(date)','public.list_staff_tracker(date,text)','public.has_coaching_assignments()',
    'public.set_coaching_assignment(uuid,text,integer[],date,bigint)',
    'public.save_coaching_attendance(date,jsonb)','public.save_coaching_feedback(uuid,date,text,text,bigint)',
    'public.get_coaching_attendance_email_status()','public.send_coaching_attendance_now()',
    'public.list_coaching_students(date,text)','public.list_coaching_student_profile(uuid,text)',
    'public.save_coaching_practice(uuid,uuid,text,integer,integer,integer)',
    'public.list_coaching_practice(uuid,text,date,date,timestamptz,uuid)',
    'public.create_student_payment_invoice(uuid,integer,date,text,uuid)',
    'public.adjust_student_payment_invoice(uuid,uuid,integer,integer,text,uuid)',
    'public.list_analytics_monitor_reports()',
    'public.preview_parent_profile_claim(text)','public.confirm_parent_profile_claim(text,bigint,jsonb,jsonb)',
    'public.list_my_parent_profiles()','public.save_my_parent_profile(uuid,bigint,jsonb)',
    'public.list_parent_profile_onboarding()','public.create_parent_profile_invitation(uuid,bigint,timestamptz)','public.cancel_parent_profile_invitation(uuid,bigint)'];
begin
  if production_ref is null or production_ref!~'^[a-z0-9]{20}$'
    or uat_ref is null or uat_ref!~'^[a-z0-9]{20}$' or production_ref=uat_ref then
    raise exception 'FRESH_BACKEND_TARGET_REQUIRED';
  end if;
  if owner_email is null or owner_email!~'^[^[:space:]@]+@gmail[.]com$'
    or coach_email is null or coach_email!~'^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' then
    raise exception 'FRESH_BACKEND_APPROVED_IDENTITIES_REQUIRED';
  end if;
  foreach name in array tables loop
    relation:=to_regclass(name);
    if relation is null then raise exception 'FRESH_BACKEND_TABLE_MISSING: %',name;end if;
    select relrowsecurity into rls from pg_class where oid=relation;
    if not rls then raise exception 'FRESH_BACKEND_RLS_MISSING: %',name;end if;
    if name like 'private.%' and (
      has_table_privilege('anon',relation,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
      or has_table_privilege('authenticated',relation,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
      or has_any_column_privilege('anon',relation,'SELECT,INSERT,UPDATE,REFERENCES')
      or has_any_column_privilege('authenticated',relation,'SELECT,INSERT,UPDATE,REFERENCES')) then
      raise exception 'FRESH_BACKEND_PRIVATE_GRANT: %',name;
    end if;
    if name<>all(array['public.allowed_admins','private.notification_settings','private.billing_settings','private.coaching_settings','private.analytics_monitor_settings','private.blog_index_monitor_settings','private.blog_growth_monitor_settings','private.parent_profile_settings']) then
      execute format('select count(*) from %s',relation) into n;
      if n<>0 then raise exception 'FRESH_BACKEND_APP_DATA_PRESENT: %',name;end if;
    end if;
  end loop;
  if (select count(*) from private.parent_profile_settings)<>1
    or (select dispatch_enabled from private.parent_profile_settings where id) is distinct from false
    or not exists(select 1 from pg_attribute a join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum
      where a.attrelid='private.parent_profile_settings'::regclass and a.attname='dispatch_enabled' and a.attnotnull
        and pg_get_expr(d.adbin,d.adrelid)='false') then
    raise exception 'FRESH_BACKEND_PARENT_CLAIM_DELIVERY_OFF_REQUIRED';
  end if;
  if not exists(select 1 from pg_attribute a join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum
      where a.attrelid='private.parent_profile_invitations'::regclass and a.attname='cc_required'
        and a.atttypid='boolean'::regtype and a.attnotnull and not a.attisdropped and pg_get_expr(d.adbin,d.adrelid)='true')
    or not exists(select 1 from pg_attribute where attrelid='private.parent_profile_invitations'::regclass
      and attname='cc_recipients' and atttypid='text[]'::regtype and not attnotnull and not attisdropped)
    or not exists(select 1 from pg_attribute where attrelid='private.parent_profile_invitations'::regclass
      and attname='delivery_receipt' and atttypid='jsonb'::regtype and not attnotnull and not attisdropped)
    or has_function_privilege('service_role','private.parent_claim_cc_addresses(text[])','EXECUTE') then
    raise exception 'FRESH_BACKEND_PARENT_CLAIM_CC_CONFIGURATION_REQUIRED';
  end if;
  relation:='private.enquiry_notification_recipients'::regclass;
  if has_table_privilege('service_role',relation,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
    or has_any_column_privilege('service_role',relation,'SELECT,INSERT,UPDATE,REFERENCES') then
    raise exception 'FRESH_BACKEND_ENQUIRY_RECIPIENT_GRANT';
  end if;
  if not exists(select 1 from pg_attribute where attrelid=relation and attname='email'
      and atttypid='text'::regtype and attnotnull and not attisdropped)
    or not exists(select 1 from pg_attribute a join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum
      where a.attrelid=relation and a.attname='enabled' and a.atttypid='boolean'::regtype and a.attnotnull
        and not a.attisdropped and pg_get_expr(d.adbin,d.adrelid)='true')
    or not exists(select 1 from pg_constraint where conrelid=relation and contype='p'
      and conkey=array[(select attnum from pg_attribute where attrelid=relation and attname='email')]::smallint[])
    or not exists(select 1 from pg_constraint where conrelid=relation
      and conname='enquiry_notification_recipient_email_check' and contype='c' and convalidated)
    or exists(select 1 from pg_policy where polrelid=relation) then
    raise exception 'FRESH_BACKEND_ENQUIRY_RECIPIENT_CONFIGURATION_REQUIRED';
  end if;
  if (select count(*) from public.allowed_admins)<>1
    or not exists(select 1 from public.allowed_admins where is_owner and email=owner_email) then
    raise exception 'FRESH_BACKEND_OWNER_REQUIRED';
  end if;
  if not exists(select 1 from private.coaching_settings where id
    and default_coach_email=coach_email and confirmed_students_default_email=coach_email) then
    raise exception 'FRESH_BACKEND_VERIFIED_COACH_REQUIRED';
  end if;
  if (select count(*) from private.notification_settings)<>1
    or (select dispatch_enabled from private.notification_settings where id) is distinct from false
    or (select count(*) from private.billing_settings)<>1
    or (select enabled from private.billing_settings where id) is distinct from false
    or (select count(*) from private.coaching_settings)<>1
    or (select email_enabled from private.coaching_settings where id) is distinct from false
    or (select manual_email_enabled from private.coaching_settings where id) is distinct from false
    or (select parent_attendance_email_enabled from private.coaching_settings where id) is distinct from false
    or (select count(*) from private.analytics_monitor_settings)<>1
    or (select enabled from private.analytics_monitor_settings where id) is distinct from false
    or (select delivery_enabled from private.analytics_monitor_settings where id) is distinct from false
    or (select count(*) from private.blog_index_monitor_settings)<>1
    or (select enabled from private.blog_index_monitor_settings where id) is distinct from false
    or (select delivery_enabled from private.blog_index_monitor_settings where id) is distinct from false
    or (select count(*) from private.blog_growth_monitor_settings)<>1
    or (select enabled from private.blog_growth_monitor_settings where id) is distinct from false then
    raise exception 'FRESH_BACKEND_DISPATCH_MUST_STAY_DISABLED';
  end if;
  foreach column_name in array array['enabled','delivery_enabled'] loop
    if not exists(select 1 from pg_attribute a join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum
      where a.attrelid='private.analytics_monitor_settings'::regclass and a.attname=column_name
        and a.atttypid='boolean'::regtype and a.attnotnull and not a.attisdropped
        and pg_get_expr(d.adbin,d.adrelid)='false') then
      raise exception 'FRESH_BACKEND_ANALYTICS_CONFIGURATION_REQUIRED';
    end if;
  end loop;
  foreach column_name in array array['enabled','delivery_enabled'] loop
    if not exists(select 1 from pg_attribute a join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum
      where a.attrelid='private.blog_index_monitor_settings'::regclass and a.attname=column_name
        and a.atttypid='boolean'::regtype and a.attnotnull and not a.attisdropped
        and pg_get_expr(d.adbin,d.adrelid)='false') then
      raise exception 'FRESH_BACKEND_BLOG_INDEX_CONFIGURATION_REQUIRED';
    end if;
  end loop;
  if not exists(select 1 from private.analytics_monitor_settings where id
    and monitor_start=date '2026-12-19' and monitor_end=date '2027-01-01' and hard_stop=date '2027-01-05') then
    raise exception 'FRESH_BACKEND_ANALYTICS_CONFIGURATION_REQUIRED';
  end if;
  if not exists(select 1 from private.blog_index_monitor_settings where id
    and start_date=date '2026-12-23' and completed_at is null and last_weekly_date is null) then
    raise exception 'FRESH_BACKEND_BLOG_INDEX_CONFIGURATION_REQUIRED';
  end if;
  if not exists(select 1 from private.blog_growth_monitor_settings where id and not enabled
    and start_date=date '2026-12-23' and last_weekly_date is null)
    or not exists(select 1 from pg_attribute a join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum
      where a.attrelid='private.blog_growth_monitor_settings'::regclass and a.attname='enabled'
        and a.atttypid='boolean'::regtype and a.attnotnull and pg_get_expr(d.adbin,d.adrelid)='false') then
    raise exception 'FRESH_BACKEND_BLOG_GROWTH_CONFIGURATION_REQUIRED';
  end if;
  if (select late_fee_paise from private.billing_settings where id) is distinct from 0
    or (select late_fees_enabled from private.billing_settings where id) is distinct from false
    or not exists(select 1 from pg_constraint
      where conrelid='private.billing_settings'::regclass and conname='billing_late_fees_retired' and convalidated) then
    raise exception 'FRESH_BACKEND_LATE_FEES_RETIRED_REQUIRED';
  end if;
  if to_regprocedure('public.queue_students_attendance_email(date,text,uuid)') is not null then
    raise exception 'FRESH_BACKEND_MANUAL_PARENT_ATTENDANCE_RPC_RETIRED_REQUIRED';
  end if;
  if has_any_column_privilege('anon','public.registrations','SELECT,INSERT,UPDATE')
    or has_any_column_privilege('authenticated','public.registrations','INSERT')
    or has_column_privilege('authenticated','public.registrations','parent_user_id','UPDATE')
    or has_column_privilege('authenticated','public.registrations','deleted_at','UPDATE')
    or has_column_privilege('authenticated','public.allowed_admins','is_owner','INSERT,UPDATE') then
    raise exception 'FRESH_BACKEND_PUBLIC_COLUMN_GRANT';
  end if;
  if has_table_privilege('anon','public.enquiries','SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
    or has_any_column_privilege('anon','public.enquiries','SELECT,INSERT,UPDATE,REFERENCES')
    or has_table_privilege('authenticated','public.enquiries','INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
    or has_any_column_privilege('authenticated','public.enquiries','INSERT,UPDATE,REFERENCES') then
    raise exception 'FRESH_BACKEND_ENQUIRY_TABLE_GRANT';
  end if;
  foreach column_name in array array['id','submission_id','form_type','organization_name','locality','contact_name','phone','data',
    'consent_version','consent_recorded_at','created_at','status','notes','assignee','revision','updated_at','updated_by'] loop
    if not has_column_privilege('authenticated','public.enquiries',column_name,'SELECT') then
      raise exception 'FRESH_BACKEND_ENQUIRY_READ_COLUMN_GRANT: %',column_name;
    end if;
  end loop;
  foreach column_name in array array['payload_fingerprint','last_follow_up_request_id','last_follow_up_actor_id'] loop
    if has_column_privilege('authenticated','public.enquiries',column_name,'SELECT') then
      raise exception 'FRESH_BACKEND_ENQUIRY_INTERNAL_COLUMN_GRANT: %',column_name;
    end if;
  end loop;
  routine:=to_regprocedure('private.enqueue_enquiry_notification()');
  if routine is null
    or has_function_privilege('service_role',routine,'EXECUTE')
    or not exists(select 1 from pg_attribute where attrelid='private.admin_notification_outbox'::regclass
      and attname='enquiry_id' and atttypid='uuid'::regtype and not attisdropped)
    or not exists(select 1 from pg_trigger where tgrelid='public.enquiries'::regclass
      and tgname='enqueue_enquiry_notification' and tgfoid=routine::oid and tgenabled='O' and tgtype=5)
    or not exists(select 1 from pg_index i join pg_class c on c.oid=i.indexrelid
      where c.relnamespace='private'::regnamespace and c.relname='notification_new_enquiry_dedupe'
      and i.indisunique and i.indisvalid)
    or not exists(select 1 from pg_constraint where conrelid='private.admin_notification_outbox'::regclass
      and conname='notification_outbox_source_check' and convalidated) then
    raise exception 'FRESH_BACKEND_ENQUIRY_NOTIFICATIONS_REQUIRED';
  end if;
  for intake in select * from (values
    ('private.enqueue_registration_notification()','public.registrations','enqueue_registration_notification','notification_new_request_dedupe','registration_id','(kind = ''new_request''::text)'),
    ('private.enqueue_consulting_enquiry_notification()','public.consulting_enquiries','enqueue_consulting_enquiry_notification','notification_consulting_dedupe','consulting_enquiry_id','(consulting_enquiry_id IS NOT NULL)')
  ) expected(signature,source_table,trigger_name,dedupe_name,source_column,predicate) loop
    routine:=to_regprocedure(intake.signature);
    if routine is null or has_function_privilege('service_role',routine,'EXECUTE')
      or not exists(select 1 from pg_trigger where tgrelid=intake.source_table::regclass
        and tgname=intake.trigger_name and tgfoid=routine::oid and tgenabled='O' and tgtype=5)
      or not exists(select 1 from pg_index i join pg_class c on c.oid=i.indexrelid
        where c.relnamespace='private'::regnamespace and c.relname=intake.dedupe_name
          and i.indrelid='private.admin_notification_outbox'::regclass
          and i.indisunique and i.indisvalid and i.indnkeyatts=2 and i.indnatts=2
          and i.indkey[0]=(select attnum from pg_attribute where attrelid=i.indrelid and attname=intake.source_column)
          and i.indkey[1]=(select attnum from pg_attribute where attrelid=i.indrelid and attname='recipient_email')
          and pg_get_expr(i.indpred,i.indrelid)=intake.predicate) then
      raise exception 'FRESH_BACKEND_FORM_NOTIFICATIONS_REQUIRED: %',intake.source_table;
    end if;
  end loop;
  foreach name in array service_rpcs loop
    routine:=to_regprocedure(name);
    if routine is null or not has_function_privilege('service_role',routine,'EXECUTE')
      or has_function_privilege('anon',routine,'EXECUTE') or has_function_privilege('authenticated',routine,'EXECUTE') then
      raise exception 'FRESH_BACKEND_SERVICE_RPC_GRANT: %',name;
    end if;
  end loop;
  foreach name in array authenticated_rpcs loop
    routine:=to_regprocedure(name);
    if routine is null or not has_function_privilege('authenticated',routine,'EXECUTE')
      or has_function_privilege('anon',routine,'EXECUTE') then raise exception 'FRESH_BACKEND_AUTHENTICATED_RPC_GRANT: %',name;end if;
  end loop;
  routine:=to_regprocedure('public.list_analytics_monitor_reports()');
  if routine is null or has_function_privilege('service_role',routine,'EXECUTE')
    or not exists(select 1 from pg_proc where oid=routine and prosecdef
      and position('private.is_allowed_admin()' in prosrc)>0
      and position('public.allowed_admins' in prosrc)>0
      and position('auth.jwt()' in prosrc)>0 and position('is_owner' in prosrc)>0) then
    raise exception 'FRESH_BACKEND_ANALYTICS_HISTORY_REQUIRED';
  end if;
  foreach name in array array['public.registration_health()','public.get_billing_terms()','public.submit_enquiry(jsonb)','public.submit_consulting_enquiry(jsonb)'] loop
    routine:=to_regprocedure(name);
    if routine is null or not has_function_privilege('anon',routine,'EXECUTE')
      or not has_function_privilege('authenticated',routine,'EXECUTE') then raise exception 'FRESH_BACKEND_PUBLIC_RPC_GRANT: %',name;end if;
  end loop;
  if not has_function_privilege('authenticated','private.is_allowed_admin()','EXECUTE') then raise exception 'FRESH_BACKEND_RLS_LOOKUP_GRANT';end if;
  if exists(select 1 from pg_proc p join pg_namespace ns on ns.oid=p.pronamespace where ns.nspname='private'
    and (has_function_privilege('anon',p.oid,'EXECUTE')
      or (p.proname<>'is_allowed_admin' and has_function_privilege('authenticated',p.oid,'EXECUTE')))) then
    raise exception 'FRESH_BACKEND_PRIVATE_FUNCTION_GRANT';
  end if;
  -- Pure normalization probes verify the optional consent contract without
  -- inserting a customer/test row, sending analytics or creating notifications.
  acquisition_probe:=jsonb_build_object('full_name','Acceptance probe','email','probe@example.invalid','phone','+12025550123',
    'metadata',jsonb_build_object('submissionId','00000000-0000-4000-8000-000000000033','formType','trial',
      'age','9','community','Synthetic community','sport','Basketball','phoneCountry','US',
      'guardianConsent',true,'consentVersion','2026-11-09','acquisitionConsent',true,
      'acquisition',jsonb_build_object('source','whatsapp','medium','social','campaign','basketball-free-trial','consentVersion','2026-12-20')));
  normalized_probe:=private.registration_fields_without_billing(acquisition_probe);
  if normalized_probe->'metadata'->'acquisition' is distinct from acquisition_probe->'metadata'->'acquisition'
    or normalized_probe->'metadata'->'acquisitionConsent' is distinct from 'true'::jsonb then
    raise exception 'FRESH_BACKEND_REGISTRATION_ACQUISITION_REQUIRED';
  end if;
  normalized_probe:=private.registration_fields_without_billing(jsonb_set(acquisition_probe,'{metadata,acquisitionConsent}','false'::jsonb));
  if (normalized_probe->'metadata') ?| array['acquisition','acquisitionConsent'] then
    raise exception 'FRESH_BACKEND_REGISTRATION_ACQUISITION_CONSENT_REQUIRED';
  end if;
  foreach name in array array['private.require_google_user()','public.list_my_registrations()','public.list_my_billing()',
    'public.list_my_tracker()','public.list_staff_tracker(date)','public.list_staff_tracker(date,text)','public.has_coaching_assignments()',
    'public.read_coaching_email_attendance(uuid,text)',
    'public.get_coaching_attendance_email_status()',
    'public.list_coaching_students(date,text)','public.list_coaching_student_profile(uuid,text)',
    'public.list_coaching_practice(uuid,text,date,date,timestamptz,uuid)',
    'public.list_analytics_monitor_reports()', 'public.preview_parent_profile_claim(text)','public.list_my_parent_profiles()',
    'public.list_parent_profile_onboarding()'] loop
    routine:=to_regprocedure(name);
    if routine is null or (select provolatile from pg_proc where oid=routine)<>'s' then raise exception 'FRESH_BACKEND_READ_RPC_VOLATILITY: %',name;end if;
  end loop;
  if (select provolatile from pg_proc where oid=to_regprocedure('private.lock_google_registration_user()')) is distinct from 'v' then
    raise exception 'FRESH_BACKEND_WRITE_IDENTITY_LOCK_MISSING';
  end if;
  foreach name in array array['public.set_coaching_assignment(uuid,text,integer[],date,bigint)',
    'public.save_coaching_attendance(date,jsonb)','public.save_coaching_feedback(uuid,date,text,text,bigint)',
    'public.send_coaching_attendance_now()',
    'public.save_coaching_practice(uuid,uuid,text,integer,integer,integer)',
    'private.lock_student_payment_account(uuid)','public.save_enquiry_follow_up(uuid,text,text,text,bigint,uuid)',
    'public.confirm_parent_profile_claim(text,bigint,jsonb,jsonb)','public.save_my_parent_profile(uuid,bigint,jsonb)'] loop
    routine:=to_regprocedure(name);
    if routine is null or (select position('private.lock_google_registration_user()' in prosrc) from pg_proc where oid=routine)=0 then
      raise exception 'FRESH_BACKEND_WRITE_IDENTITY_LOCK_MISSING: %',name;
    end if;
  end loop;
  foreach name in array array['public.create_student_payment_invoice(uuid,integer,date,text,uuid)',
    'public.adjust_student_payment_invoice(uuid,uuid,integer,integer,text,uuid)'] loop
    routine:=to_regprocedure(name);
    if routine is null or (select position('private.lock_student_payment_account(' in prosrc) from pg_proc where oid=routine)=0 then
      raise exception 'FRESH_BACKEND_PAYMENT_IDENTITY_LOCK_MISSING: %',name;
    end if;
  end loop;
  if to_regclass('cron.job') is null or to_regclass('vault.decrypted_secrets') is null or to_regnamespace('net') is null then
    raise exception 'FRESH_BACKEND_SCHEDULER_EXTENSIONS_MISSING';
  end if;
  foreach name in array array['notification','billing','account_deletion','coaching'] loop
    execute 'select count(*) from cron.job where active and schedule=$1 and command=$2' into n
      using '* * * * *','select private.wake_'||name||'_worker();';
    if n<>1 then raise exception 'FRESH_BACKEND_CRON_MISSING_OR_DUPLICATED: %',name;end if;
  end loop;
  for intake in select * from (values
    ('30 3,5,7 * * *','select private.wake_analytics_monitor_worker();'),
    ('0 4 * * *','select private.prune_analytics_monitor();')
  ) expected(schedule,command) loop
    execute 'select count(*) from cron.job where active and schedule=$1 and command=$2' into n
      using intake.schedule,intake.command;
    if n<>1 then raise exception 'FRESH_BACKEND_ANALYTICS_CRON_MISSING_OR_DUPLICATED';end if;
  end loop;
  foreach name in array array['notification','billing'] loop
    execute 'select count(*)=1 and bool_and(decrypted_secret=$2) from vault.decrypted_secrets where name=$1' into valid
      using 'letsaimit_'||name||'_worker_url','https://'||production_ref||'.supabase.co/functions/v1/'||case when name='notification' then 'admin-notifications' else 'billing-worker' end;
    if valid is distinct from true then raise exception 'FRESH_BACKEND_VAULT_URL_MISMATCH: %',name;end if;
  end loop;
  execute 'select count(*)=1 and bool_and(char_length(decrypted_secret)>=32) from vault.decrypted_secrets where name=$1' into valid
    using 'letsaimit_notification_worker_secret';
  if valid is distinct from true then raise exception 'FRESH_BACKEND_VAULT_WORKER_SECRET_MISSING';end if;
  if not exists(select 1 from pg_publication_rel pr join pg_publication p on p.oid=pr.prpubid
      where p.pubname='supabase_realtime' and pr.prrelid='public.registrations'::regclass) then
    raise exception 'FRESH_BACKEND_REALTIME_REGISTRATION_MISSING';
  end if;
end;
$verify$;
select 'fresh_backend_database_checks_passed' as result,
  current_setting('letsaimit.production_ref') as expected_project_ref,
  'not_verified_by_sql' as function_deployment_oauth_smtp_webhook_or_website_evidence;
-- Hashes describe this database, not proof of equivalence until compared with the source baseline.
select ns.nspname as schema,p.proname,pg_get_function_identity_arguments(p.oid) as arguments,
  p.provolatile,p.prosecdef,encode(sha256(convert_to(pg_get_functiondef(p.oid),'UTF8')),'hex') as definition_sha256
  from pg_proc p join pg_namespace ns on ns.oid=p.pronamespace where ns.nspname='private'
    or (ns.nspname='public' and p.proname in ('is_admin','registration_health','get_billing_terms','submit_registration','list_my_registrations',
      'review_registration','set_monthly_coaching_fee','cancel_billing_account','list_my_billing','list_admin_billing',
      'enqueue_admin_notification_digests','claim_admin_notification','prepare_admin_notification','begin_admin_notification_send','finish_admin_notification',
      'enqueue_billing_work','claim_billing_job','prepare_billing_job','begin_billing_email_send','finish_billing_job','save_billing_provider_snapshot','ingest_billing_webhook','ingest_owned_billing_webhook',
      'prepare_account_deletion','claim_account_deletions','finish_account_deletion','get_account_deletion_status',
      'list_my_tracker','list_staff_tracker','has_coaching_assignments','set_coaching_assignment','save_coaching_attendance','save_coaching_feedback',
      'enqueue_coaching_attendance','claim_coaching_email','claim_coaching_email_for_modes','prepare_coaching_email','set_coaching_email_token','begin_coaching_email_send','finish_coaching_email',
      'read_coaching_email_attendance','save_coaching_email_attendance','get_coaching_attendance_email_status','send_coaching_attendance_now',
      'list_coaching_students','list_coaching_student_profile','save_coaching_practice','list_coaching_practice',
      'claim_parent_attendance_email','finish_parent_attendance_email','create_student_payment_invoice','adjust_student_payment_invoice',
      'claim_analytics_monitor','finish_analytics_monitor','claim_analytics_monitor_report','prepare_analytics_monitor_report',
      'begin_analytics_monitor_report_send','finish_analytics_monitor_report','list_analytics_monitor_reports',
      'claim_blog_index_monitor','finish_blog_index_monitor','claim_blog_index_monitor_report','prepare_blog_index_monitor_report',
      'begin_blog_index_monitor_report_send','finish_blog_index_monitor_report',
      'stage_parent_profile_family','preview_parent_profile_claim','confirm_parent_profile_claim','list_my_parent_profiles',
      'save_my_parent_profile','list_parent_profile_onboarding','create_parent_profile_invitation','cancel_parent_profile_invitation',
      'set_parent_profile_dispatch','claim_parent_claim_email','prepare_parent_claim_email','set_parent_claim_email_token',
      'begin_parent_claim_email_send','finish_parent_claim_email','begin_parent_claim_email_send_cc','finish_parent_claim_email_cc'))
  order by ns.nspname,p.proname,arguments;
select ns.nspname as schema,c.relname,p.polname,p.polcmd,p.polroles,
  encode(sha256(convert_to(coalesce(pg_get_expr(p.polqual,p.polrelid),'')||'|'||coalesce(pg_get_expr(p.polwithcheck,p.polrelid),''),'UTF8')),'hex') as policy_sha256
  from pg_policy p join pg_class c on c.oid=p.polrelid join pg_namespace ns on ns.oid=c.relnamespace
  where ns.nspname in ('public','private') order by ns.nspname,c.relname,p.polname;
commit;
