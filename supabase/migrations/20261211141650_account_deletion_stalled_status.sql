-- A bounded recovery that has stopped must not be presented as active progress.
-- Reads remain service-owned; explicit, policy-confirmed retries still reuse
-- prepare_account_deletion's existing durable intent and eight-attempt budget.
create or replace function public.get_account_deletion_status(p_user_id uuid)
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('status',case
    when status='completed' then 'deleted'
    when status='failed' then 'stalled'
    else 'deleting' end)
  from private.account_deletions where old_auth_user_id=p_user_id;
$$;
revoke all on function public.get_account_deletion_status(uuid) from public,anon,authenticated;
grant execute on function public.get_account_deletion_status(uuid) to service_role;
