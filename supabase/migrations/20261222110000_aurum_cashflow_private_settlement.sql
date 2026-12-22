-- Keep privileged settlement implementation outside the exposed API schema.
alter function public.aurum_claim_cashflow(uuid) set schema private;
alter function private.aurum_claim_cashflow(uuid) rename to aurum_claim_cashflow_impl;

revoke all on function private.aurum_claim_cashflow_impl(uuid) from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.aurum_claim_cashflow_impl(uuid) to authenticated;

create or replace function public.aurum_claim_cashflow(p_request_id uuid)
returns jsonb
language sql
security invoker
set search_path = ''
as $function$
  select private.aurum_claim_cashflow_impl(p_request_id);
$function$;

revoke all on function public.aurum_claim_cashflow(uuid) from public, anon;
grant execute on function public.aurum_claim_cashflow(uuid) to authenticated;
