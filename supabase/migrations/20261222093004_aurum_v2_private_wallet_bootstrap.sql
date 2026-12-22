create or replace function private.aurum_get_wallet(p_initial_cash numeric)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_wallet public.aurum_wallets%rowtype;
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if p_initial_cash is null or p_initial_cash < 0 then
    raise exception 'Invalid initial balance' using errcode = '22023';
  end if;

  insert into public.aurum_wallets(user_id, cash, locked_cash)
  values (v_uid, p_initial_cash, 0)
  on conflict (user_id) do nothing;

  select * into v_wallet
  from public.aurum_wallets
  where user_id = v_uid;

  return jsonb_build_object(
    'cash', v_wallet.cash,
    'locked_cash', v_wallet.locked_cash
  );
end;
$function$;

revoke all on function private.aurum_get_wallet(numeric) from public, anon, authenticated;
