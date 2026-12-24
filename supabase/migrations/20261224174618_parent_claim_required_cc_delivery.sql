-- Forward-only required CC and durable recipient evidence for parent claims.
-- Existing invitation history remains non-CC with no invented recipient receipt.
do $$begin
 if (select dispatch_enabled from private.parent_profile_settings where id) then raise exception 'Pause parent invitation delivery before upgrading its receipt contract.';end if;
 if exists(select 1 from private.parent_profile_invitations where state in ('pending','processing','sending'))then raise exception 'Review existing unsent parent invitations before upgrading the CC contract.';end if;
end;$$;
alter table private.parent_profile_invitations add column cc_required boolean not null default false,
 add column cc_recipients text[],add column delivery_receipt jsonb;
alter table private.parent_profile_invitations alter column cc_required set default true;
alter table private.parent_profile_invitations add constraint parent_claim_cc_snapshot_shape check(cc_recipients is null or array_ndims(cc_recipients)=1 and cardinality(cc_recipients)=2),
 add constraint parent_claim_delivery_receipt_bounded check(delivery_receipt is null or octet_length(delivery_receipt::text)<=1024);

create function private.parent_claim_cc_addresses(p_values text[])
returns text[] language plpgsql immutable set search_path='' as $$
declare value text;result text[];
begin
 if p_values is null or array_ndims(p_values)<>1 or cardinality(p_values)<2 or cardinality(p_values)>4 then raise exception using errcode='22023',message='Two configured CC recipients are required.';end if;
 foreach value in array p_values loop
  if value is null or value<>btrim(value) or length(value)>254 or split_part(value,'@',1)='' or length(split_part(value,'@',1))>64
   or value !~ '^[a-zA-Z0-9.!#$%&''*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$'
   or split_part(value,'@',1)~'^\.|\.$|\.\.' or split_part(value,'@',2)~'(^|\.)-|-(\.|$)'then raise exception using errcode='22023',message='Check the configured CC recipients.';end if;
 end loop;
 select array_agg(address order by address)into result from(select distinct lower(v)address from unnest(p_values)v)x;
 if cardinality(result)<>2 then raise exception using errcode='22023',message='Two distinct configured CC recipients are required.';end if;
 return result;
end;$$;

create or replace function public.prepare_parent_claim_email(p_id uuid,p_lease_token uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare i private.parent_profile_invitations%rowtype;f private.parent_profile_families%rowtype;target uuid;
begin
 select family_id into target from private.parent_profile_invitations where id=p_id;
 select * into f from private.parent_profile_families where id=target for update;
 select * into i from private.parent_profile_invitations where id=p_id and state='processing' and lease_token=p_lease_token and lease_until>now()for update;
 if not found then return null;end if;
 if not(select dispatch_enabled from private.parent_profile_settings where id)or not private.parent_profile_available(f.id)
  or i.recipient_email<>f.email or i.expires_at<=now()or i.revoked_at is not null or i.consumed_at is not null then
  update private.parent_profile_invitations set state='cancelled',failure_code='recipient_revoked',revoked_at=now(),token_hash=null,lease_token=null,lease_until=null where id=i.id;return null;
 end if;
 return jsonb_build_object('id',i.id,'recipientEmail',i.recipient_email,'ccRequired',i.cc_required,'invitation',jsonb_build_object('parentName',f.parent_name,'expiresAt',i.expires_at));
end;$$;

-- Legacy callers cannot cross/finalize the required-CC send boundary.
create or replace function public.begin_parent_claim_email_send(p_id uuid,p_lease_token uuid,p_expected_recipient_email text)
returns boolean language plpgsql security definer set search_path='' as $$
declare prepared jsonb;
begin
 if exists(select 1 from private.parent_profile_invitations where id=p_id and cc_required)then return false;end if;
 prepared:=public.prepare_parent_claim_email(p_id,p_lease_token);
 if prepared is null or prepared->>'recipientEmail'is distinct from p_expected_recipient_email then return false;end if;
 update private.parent_profile_invitations set state='sending',send_started_at=now()where id=p_id and lease_token=p_lease_token and state='processing'and not cc_required and token_hash is not null and lease_until>now();return found;
end;$$;

create function public.begin_parent_claim_email_send_cc(p_id uuid,p_lease_token uuid,p_expected_recipient_email text,p_cc_recipients text[])
returns jsonb language plpgsql security definer set search_path='' as $$
declare prepared jsonb;copies text[];address text;
begin
 copies:=private.parent_claim_cc_addresses(p_cc_recipients);
 prepared:=public.prepare_parent_claim_email(p_id,p_lease_token);
 if prepared is null or prepared->>'recipientEmail'is distinct from p_expected_recipient_email or prepared->'ccRequired'is distinct from 'true'::jsonb then return null;end if;
 -- Current membership is checked immediately before SMTP; receiving a copy requires no Auth signup.
 perform email from public.allowed_admins where email=any(copies)order by email for key share;
 foreach address in array copies loop
  if not exists(select 1 from public.allowed_admins a where a.email=address)then return null;end if;
 end loop;
 update private.parent_profile_invitations set state='sending',send_started_at=now(),cc_recipients=copies,delivery_receipt=null
  where id=p_id and lease_token=p_lease_token and state='processing'and cc_required and token_hash is not null and lease_until>now();
 if not found then return null;end if;
 return jsonb_build_object('ok',true,'ccEmails',copies,'ccHeaderEmails',array_remove(copies,p_expected_recipient_email),'uniqueEnvelopeCount',1+cardinality(array_remove(copies,p_expected_recipient_email)));
end;$$;

create function public.finish_parent_claim_email_cc(p_id uuid,p_lease_token uuid,p_receipt jsonb,p_failure_code text default '')
returns boolean language plpgsql security definer set search_path='' as $$
declare i private.parent_profile_invitations%rowtype;outcome text;phase text;parent_state text;states jsonb;unique_count integer;position integer;stored jsonb;
begin
 if p_receipt is null or jsonb_typeof(p_receipt)<>'object'or(select count(*)from jsonb_object_keys(p_receipt))<>4
  or exists(select 1 from jsonb_object_keys(p_receipt)k where k not in('phase','parent','cc','uniqueEnvelopeCount'))
  or p_failure_code is null or p_failure_code not in('','transport_failure','configuration_error','delivery_unconfirmed')then raise exception using errcode='22023',message='Check the bounded recipient receipt.';end if;
 phase:=p_receipt->>'phase';parent_state:=p_receipt->>'parent';states:=p_receipt->'cc';
 if jsonb_typeof(states)<>'array'or jsonb_array_length(states)<>2 or phase is null or phase not in('not_attempted','smtp')or parent_state is null then raise exception using errcode='22023',message='Check the bounded recipient receipt.';end if;
 select * into i from private.parent_profile_invitations where id=p_id and state in('processing','sending')and lease_token=p_lease_token and lease_until>now()for update;
 if not found or not i.cc_required then return false;end if;
 if phase='not_attempted'then
  if parent_state<>'not_attempted'or states<>'["not_attempted","not_attempted"]'::jsonb then raise exception using errcode='22023',message='No attempted delivery may be inferred.';end if;outcome:='not_sent';
 else
  if i.state<>'sending'or cardinality(i.cc_recipients)is distinct from 2 or parent_state not in('accepted','rejected','unknown')
   or exists(select 1 from jsonb_array_elements(states)v where jsonb_typeof(v)<>'string'or v#>>'{}'not in('accepted','rejected','unknown'))then raise exception using errcode='22023',message='Cross the current CC send boundary before recording delivery.';end if;
  for position in 1..2 loop if i.cc_recipients[position]=i.recipient_email and states->>(position-1)is distinct from parent_state then raise exception using errcode='22023',message='One mailbox must have one consistent SMTP result.';end if;end loop;
  outcome:=case when parent_state='accepted'then 'sent'when parent_state='rejected'and states='["rejected","rejected"]'::jsonb then 'not_sent'else 'unconfirmed'end;
 end if;
 unique_count:=case when i.cc_recipients is null then null else 1+cardinality(array_remove(i.cc_recipients,i.recipient_email))end;
 if phase='not_attempted'then
  if p_receipt->'uniqueEnvelopeCount'is distinct from 'null'::jsonb then raise exception using errcode='22023',message='No attempted envelope count may be inferred.';end if;
  unique_count:=null;
 elsif p_receipt->'uniqueEnvelopeCount'is distinct from to_jsonb(unique_count)then raise exception using errcode='22023',message='The recipient count must match the saved envelope.';end if;
 stored:=p_receipt||jsonb_build_object('version',1,'attempt',i.attempts,'uniqueEnvelopeCount',unique_count);
 update private.parent_profile_invitations set
  state=case when outcome='sent'then 'sent'when outcome='unconfirmed'then 'unconfirmed'when attempts>=5 then 'failed'else 'pending'end,
  delivery_receipt=stored,token_hash=case when outcome='not_sent'then null else token_hash end,
  send_started_at=case when outcome='not_sent'then null else send_started_at end,sent_at=case when outcome='sent'then now()else sent_at end,
  failure_code=case when outcome='unconfirmed'or outcome='sent'and states<>'["accepted","accepted"]'::jsonb then 'delivery_unconfirmed'else p_failure_code end,
  next_attempt_at=case when outcome='not_sent'then now()+make_interval(secs=>least(7200,30*power(4,greatest(attempts-1,0)))::integer)else next_attempt_at end,
  lease_token=null,lease_until=null where id=i.id;
 return true;
end;$$;

create or replace function public.finish_parent_claim_email(p_id uuid,p_lease_token uuid,p_outcome text,p_failure_code text default '')
returns boolean language plpgsql security definer set search_path='' as $$
declare i private.parent_profile_invitations%rowtype;
begin
 if p_outcome is null or p_outcome not in('sent','not_sent','unconfirmed')or p_failure_code is null or p_failure_code not in('','transport_failure','configuration_error','delivery_unconfirmed')then raise exception using errcode='22023',message='Invalid invitation delivery result.';end if;
 select * into i from private.parent_profile_invitations where id=p_id and state in('processing','sending')and lease_token=p_lease_token and lease_until>now()for update;
 if not found or i.cc_required then return false;end if;
 if p_outcome='sent'and i.state<>'sending'then raise exception using errcode='22023',message='The invitation send boundary was not crossed.';end if;
 update private.parent_profile_invitations set state=case when p_outcome='sent'then 'sent'when p_outcome='unconfirmed'then 'unconfirmed'when attempts>=5 then 'failed'else 'pending'end,
  token_hash=case when p_outcome='not_sent'then null else token_hash end,send_started_at=case when p_outcome='not_sent'then null else send_started_at end,
  sent_at=case when p_outcome='sent'then now()else sent_at end,failure_code=case when p_outcome='unconfirmed'then 'delivery_unconfirmed'else p_failure_code end,
  next_attempt_at=case when p_outcome='not_sent'then now()+make_interval(secs=>least(7200,30*power(4,greatest(attempts-1,0)))::integer)else next_attempt_at end,
  lease_token=null,lease_until=null where id=i.id;return true;
end;$$;

create or replace function private.parent_profile_invitation_projection(p_id uuid)
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('id',i.id,'state',i.state,'expiresAt',i.expires_at,'sentAt',i.sent_at,'attempts',i.attempts,'failureCode',i.failure_code,
  'ccRequired',i.cc_required,'ccRecipients',i.cc_recipients,'deliveryReceipt',i.delivery_receipt)from private.parent_profile_invitations i where i.id=p_id;
$$;

revoke all on function private.parent_claim_cc_addresses(text[])from public,anon,authenticated,service_role;
revoke all on function public.begin_parent_claim_email_send_cc(uuid,uuid,text,text[]),public.finish_parent_claim_email_cc(uuid,uuid,jsonb,text)from public,anon,authenticated,service_role;
grant execute on function public.begin_parent_claim_email_send_cc(uuid,uuid,text,text[]),public.finish_parent_claim_email_cc(uuid,uuid,jsonb,text)to service_role;
