CREATE OR REPLACE FUNCTION public.aurum_advance_tax_clock(p_speed numeric, p_paused boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_uid uuid := auth.uid();
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_clock private.aurum_game_tax_clocks%rowtype;
  v_tax private.aurum_tax_accounts%rowtype;
  v_wallet public.aurum_wallets%rowtype;
  v_due numeric(28,2):=0; v_available numeric(28,2):=0; v_auto_paid numeric(28,2):=0; v_payment_request_id uuid;
  v_elapsed numeric(12,3) := 0;
  v_remaining numeric(12,3);
  v_advanced numeric(12,3) := 0;
  v_penalty numeric(28,2) := 0;
  v_penalties_added numeric(28,2) := 0;
  v_periods integer := 0;
  v_request_id uuid;
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode='28000';
  end if;
  if p_speed is null or p_speed not in (1,2,5,10) or p_paused is null then
    raise exception 'Invalid game clock state' using errcode='22023';
  end if;

  insert into private.aurum_game_tax_clocks(user_id)
  values(v_uid) on conflict(user_id) do nothing;

  select * into v_clock
  from private.aurum_game_tax_clocks
  where user_id=v_uid
  for update;

  -- Credit only the previously accepted server-side speed/pause state.
  -- A heartbeat gap is capped at two wall-clock seconds; idle/offline time
  -- is deliberately not converted into game time.
  v_elapsed := least(
    2::numeric,
    greatest(0::numeric, extract(epoch from (v_now-v_clock.last_heartbeat_at))::numeric)
  );
  if not v_clock.paused then
    v_advanced := v_elapsed * v_clock.speed;
  end if;
  v_remaining := v_clock.remaining_game_seconds - v_advanced;

  insert into public.aurum_wallets(user_id,cash,locked_cash) values(v_uid,25000,0) on conflict(user_id) do nothing;
  select * into v_wallet from public.aurum_wallets where user_id=v_uid for update;
  insert into private.aurum_tax_accounts(user_id) values(v_uid) on conflict(user_id) do nothing;
  select * into v_tax
  from private.aurum_tax_accounts
  where user_id=v_uid
  for update;

  while v_remaining <= 0 and v_periods < 100 loop
    v_remaining := v_remaining + 180;
    v_clock.period_count := v_clock.period_count + 1;
    v_periods := v_periods + 1;

    v_due:=v_tax.accrued_tax+v_tax.penalties;
    v_available:=pg_catalog.round(v_wallet.cash-v_wallet.locked_cash,2);
    if v_clock.auto_pay and v_due>=0.01 and v_available>=v_due then
      v_payment_request_id:=(
        pg_catalog.substr(pg_catalog.md5(v_uid::text||':tax-auto-payment:'||v_clock.period_count::text),1,8)||'-'||
        pg_catalog.substr(pg_catalog.md5(v_uid::text||':tax-auto-payment:'||v_clock.period_count::text),9,4)||'-'||
        pg_catalog.substr(pg_catalog.md5(v_uid::text||':tax-auto-payment:'||v_clock.period_count::text),13,4)||'-'||
        pg_catalog.substr(pg_catalog.md5(v_uid::text||':tax-auto-payment:'||v_clock.period_count::text),17,4)||'-'||
        pg_catalog.substr(pg_catalog.md5(v_uid::text||':tax-auto-payment:'||v_clock.period_count::text),21,12)
      )::uuid;
      update public.aurum_wallets set cash=pg_catalog.round(cash-v_due,2),updated_at=v_now where user_id=v_uid returning * into v_wallet;
      update private.aurum_tax_accounts set accrued_tax=0,penalties=0,updated_at=v_now where user_id=v_uid;
      insert into private.aurum_tax_ledger(user_id,request_id,entry_type,amount_delta,balance_after,metadata,created_at)
      values(v_uid,v_payment_request_id,'payment',-v_due,0,
        pg_catalog.jsonb_build_object('auto_payment',true,'period_count',v_clock.period_count,'amount',v_due),v_now)
      on conflict(user_id,request_id) do nothing;
      insert into public.aurum_wallet_ledger(user_id,request_id,entry_type,amount_delta,balance_after,metadata)
      values(v_uid,v_payment_request_id,'tax_payment',-v_due,v_wallet.cash,
        pg_catalog.jsonb_build_object('tax_paid',v_due,'auto_payment',true,'period_count',v_clock.period_count))
      on conflict(user_id,request_id) do nothing;
      v_auto_paid:=v_auto_paid+v_due; v_tax.accrued_tax:=0; v_tax.penalties:=0;
    elsif v_tax.accrued_tax>=0.01 then
      v_penalty:=pg_catalog.round((v_tax.accrued_tax+v_tax.penalties)*0.15,2);
      if v_penalty>=0.01 then
        v_tax.penalties:=v_tax.penalties+v_penalty;
        v_penalties_added:=v_penalties_added+v_penalty;
        v_request_id:=(
          pg_catalog.substr(pg_catalog.md5(v_uid::text||':tax-period:'||v_clock.period_count::text),1,8)||'-'||
          pg_catalog.substr(pg_catalog.md5(v_uid::text||':tax-period:'||v_clock.period_count::text),9,4)||'-'||
          pg_catalog.substr(pg_catalog.md5(v_uid::text||':tax-period:'||v_clock.period_count::text),13,4)||'-'||
          pg_catalog.substr(pg_catalog.md5(v_uid::text||':tax-period:'||v_clock.period_count::text),17,4)||'-'||
          pg_catalog.substr(pg_catalog.md5(v_uid::text||':tax-period:'||v_clock.period_count::text),21,12)
        )::uuid;
        insert into private.aurum_tax_ledger(user_id,request_id,entry_type,amount_delta,balance_after,source_type,source_id,metadata,created_at)
        values(v_uid,v_request_id,'penalty',v_penalty,v_tax.accrued_tax+v_tax.penalties,'tax_period',v_clock.period_count::text,
          pg_catalog.jsonb_build_object('period_count',v_clock.period_count,'penalty_rate',0.15,'taxable_base',v_tax.accrued_tax+v_tax.penalties-v_penalty),v_now)
        on conflict(user_id,request_id) do nothing;
      end if;
    end if;
  end loop;

  update private.aurum_tax_accounts
  set accrued_tax=v_tax.accrued_tax,
      penalties=v_tax.penalties,
      updated_at=v_now
  where user_id=v_uid;

  update private.aurum_game_tax_clocks
  set remaining_game_seconds=v_remaining,
      last_heartbeat_at=v_now,
      speed=p_speed,
      paused=p_paused,
      period_count=v_clock.period_count,
      updated_at=v_now
  where user_id=v_uid
  returning * into v_clock;

  return pg_catalog.jsonb_build_object(
    'ok',true,
    'remaining_game_seconds',v_clock.remaining_game_seconds,
    'period_count',v_clock.period_count,
    'speed',v_clock.speed,
    'paused',v_clock.paused,
    'elapsed_wall_seconds',v_elapsed,
    'advanced_game_seconds',v_advanced,
    'periods_completed',v_periods,
    'penalties_added',v_penalties_added,
    'auto_paid',v_auto_paid,'auto_pay',v_clock.auto_pay,
    'accrued_tax',v_tax.accrued_tax,
    'penalties',v_tax.penalties,
    'total_due',v_tax.accrued_tax+v_tax.penalties,
    'overdue',v_tax.penalties>0,
    'server_time',v_now
  );
end;
$function$
;
