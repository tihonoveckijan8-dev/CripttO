create or replace function public.aurum_get_crypto_aggregates()
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_result jsonb;
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  select pg_catalog.jsonb_build_object(
    'scope', 'lifetime',
    'trade_count', count(*),
    'buy_count', count(*) filter (where side = 'buy'),
    'sell_count', count(*) filter (where side = 'sell'),
    'gross_volume', coalesce(sum(gross_amount), 0),
    'buy_volume', coalesce(sum(gross_amount) filter (where side = 'buy'), 0),
    'sell_volume', coalesce(sum(gross_amount) filter (where side = 'sell'), 0),
    'total_fees', coalesce(sum(fee_amount), 0),
    'realized_pnl', coalesce(sum(realized_pnl) filter (where side = 'sell'), 0),
    'winning_sells', count(*) filter (where side = 'sell' and realized_pnl > 0),
    'losing_sells', count(*) filter (where side = 'sell' and realized_pnl < 0),
    'breakeven_sells', count(*) filter (where side = 'sell' and coalesce(realized_pnl, 0) = 0),
    'first_trade_at', min(created_at),
    'last_trade_at', max(created_at)
  )
  into v_result
  from public.aurum_crypto_trades
  where user_id = v_uid;

  return v_result;
end;
$function$;

revoke all on function public.aurum_get_crypto_aggregates() from public, anon;
grant execute on function public.aurum_get_crypto_aggregates() to authenticated;
