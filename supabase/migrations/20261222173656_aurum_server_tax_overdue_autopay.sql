alter table private.aurum_game_tax_clocks add column if not exists auto_pay boolean not null default false;

CREATE OR REPLACE FUNCTION public.aurum_get_cashflow_preview()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_uid uuid := auth.uid();
  v_wallet public.aurum_wallets%rowtype;
  v_company_income_base numeric(28,8) := 0;
  v_company_multiplier numeric(28,8) := 1;
  v_global_multiplier numeric(28,8) := 1;
  v_rent_base numeric(28,8) := 0;
  v_rent_multiplier numeric(28,8) := 1;
  v_real_estate_upkeep numeric(28,8) := 0;
  v_property_upkeep numeric(28,8) := 0;
  v_property_company_bonus numeric(28,8) := 0;
  v_property_rent_bonus numeric(28,8) := 0;
  v_corp_infra integer := 0;
  v_algo_route integer := 0;
  v_estate_mgmt integer := 0;
  v_staff_train integer := 0;
  v_edu_company_mult numeric(28,8) := 0;
  v_edu_staff_mult numeric(28,8) := 0;
  v_edu_passive_mult numeric(28,8) := 0;
  v_edu_rent_mult numeric(28,8) := 0;
  v_staff jsonb := '{}'::jsonb;
  v_staff_count integer := 0;
  v_staff_payroll numeric(28,8) := 0;
  v_staff_direct_income numeric(28,8) := 0;
  v_staff_company_mult numeric(28,8) := 0;
  v_staff_rent_mult numeric(28,8) := 0;
  v_staff_multiplier numeric(28,8) := 1;
  v_companies_income numeric(28,8) := 0;
  v_staff_income numeric(28,8) := 0;
  v_rent_income numeric(28,8) := 0;
  v_gross_income numeric(28,8) := 0;
  v_total_upkeep numeric(28,8) := 0;
  v_net numeric(28,8) := 0;
  v_overdue_multiplier numeric(8,4) := 1;
  v_tax_penalties numeric(28,2) := 0;
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode='28000';
  end if;

  select * into v_wallet
  from public.aurum_wallets
  where user_id = v_uid;
  if not found then
    raise exception 'AURUM wallet not found' using errcode='P0002';
  end if;

  select
    coalesce(sum(b.quantity * coalesce(nullif(c.catalog_data->>'income','')::numeric,0)),0)
  into v_company_income_base
  from public.aurum_player_business_items b
  join public.aurum_business_catalog c
    on c.item_type=b.item_type and c.item_id=b.item_id
  where b.user_id=v_uid and b.item_type='company' and c.active=true;

  select
    coalesce(sum(coalesce(nullif(c.catalog_data->'bonus'->>'companyMult','')::numeric,0)),0),
    coalesce(sum(coalesce(nullif(c.catalog_data->'bonus'->>'rentMult','')::numeric,0)),0),
    coalesce(sum(coalesce(nullif(c.catalog_data->>'upkeep','')::numeric,0)),0)
  into v_property_company_bonus,v_property_rent_bonus,v_property_upkeep
  from public.aurum_owned_assets a
  join public.aurum_game_catalog c on c.asset_type=a.asset_type and c.asset_id=a.asset_id
  where a.user_id=v_uid and a.asset_type='property' and c.active=true;

  select
    coalesce(sum(case when a.is_residence then 0
      else coalesce(nullif(c.catalog_data->>'rent','')::numeric,0)*(1+a.renovation_level*0.28) end),0),
    coalesce(sum(coalesce(nullif(c.catalog_data->>'upkeep','')::numeric,0)*(1+a.renovation_level*0.12)),0)
  into v_rent_base,v_real_estate_upkeep
  from public.aurum_owned_assets a
  join public.aurum_game_catalog c on c.asset_type=a.asset_type and c.asset_id=a.asset_id
  where a.user_id=v_uid and a.asset_type='real_estate' and c.active=true;

  select
    coalesce(max(quantity) filter (where item_type='upgrade' and item_id='corp_infra'),0),
    coalesce(max(quantity) filter (where item_type='upgrade' and item_id='algo_route'),0),
    coalesce(max(quantity) filter (where item_type='upgrade' and item_id='estate_mgmt'),0),
    coalesce(max(quantity) filter (where item_type='upgrade' and item_id='staff_train'),0)
  into v_corp_infra,v_algo_route,v_estate_mgmt,v_staff_train
  from public.aurum_player_business_items where user_id=v_uid;

  select
    coalesce(sum(case course_id
      when 'fin_mgmt' then 0.10
      when 'cfa' then 0.12
      when 'mba' then 0.22
      when 'aurum_acad' then 0.30
      else 0 end),0),
    coalesce(sum(case course_id
      when 'fin_mgmt' then 0.06
      when 'mba' then 0.18
      else 0 end),0),
    coalesce(sum(case course_id
      when 'blockchain' then 0.08
      when 'ai_quant' then 0.15
      when 'phd_quant' then 0.20
      else 0 end),0),
    coalesce(sum(case course_id
      when 're_dev' then 0.22
      when 'aurum_acad' then 0.25
      else 0 end),0)
  into v_edu_company_mult,v_edu_staff_mult,v_edu_passive_mult,v_edu_rent_mult
  from public.aurum_player_education where user_id=v_uid;

  v_staff := private.aurum_staff_economy_totals(v_uid);
  v_staff_count := coalesce((v_staff->>'staff_count')::integer,0);
  v_staff_payroll := coalesce((v_staff->>'payroll')::numeric,0);
  v_staff_direct_income := coalesce((v_staff->>'direct_income')::numeric,0);
  v_staff_company_mult := coalesce((v_staff->>'company_mult')::numeric,0);
  v_staff_rent_mult := coalesce((v_staff->>'rent_mult')::numeric,0);
  v_staff_multiplier := 1 + v_staff_train*0.15 + v_edu_staff_mult;

  v_company_multiplier := (1+v_corp_infra*0.15)
    * (1+v_staff_company_mult*v_staff_multiplier+v_edu_company_mult+v_property_company_bonus);
  v_global_multiplier := 1+v_algo_route*0.12+v_edu_passive_mult;
  v_rent_multiplier := 1+v_estate_mgmt*0.14+v_staff_rent_mult+v_edu_rent_mult+v_property_rent_bonus;

  v_companies_income := v_company_income_base*v_company_multiplier*v_global_multiplier;
  v_staff_income := v_staff_direct_income*v_staff_multiplier*v_global_multiplier;
  v_rent_income := v_rent_base*v_rent_multiplier;
  select coalesce(penalties,0) into v_tax_penalties from private.aurum_tax_accounts where user_id=v_uid;
  if coalesce(v_tax_penalties,0)>0 then
    v_overdue_multiplier:=0.82;
    v_companies_income:=v_companies_income*v_overdue_multiplier;
    v_staff_income:=v_staff_income*v_overdue_multiplier;
    v_rent_income:=v_rent_income*v_overdue_multiplier;
  end if;
  v_gross_income:=v_companies_income+v_staff_income+v_rent_income;
  v_total_upkeep:=v_staff_payroll+v_real_estate_upkeep+v_property_upkeep;
  v_net := v_gross_income-v_total_upkeep;

  return jsonb_build_object(
    'ok',true,
    'scope','server_staff_education_v2',
    'server_time',clock_timestamp(),
    'wallet',jsonb_build_object('cash',v_wallet.cash,'locked_cash',v_wallet.locked_cash),
    'per_second',jsonb_build_object(
      'company_income_base',round(v_company_income_base,2),
      'company_multiplier',round(v_company_multiplier,6),
      'global_multiplier',round(v_global_multiplier,6),
      'companies_income',round(v_companies_income,2),
      'staff_count',v_staff_count,
      'staff_direct_income_base',round(v_staff_direct_income,2),
      'staff_multiplier',round(v_staff_multiplier,6),
      'staff_income',round(v_staff_income,2),
      'staff_payroll',round(v_staff_payroll,2),
      'rent_base',round(v_rent_base,2),
      'rent_multiplier',round(v_rent_multiplier,6),
      'rent_income',round(v_rent_income,2),
      'real_estate_upkeep',round(v_real_estate_upkeep,2),
      'property_upkeep',round(v_property_upkeep,2),
      'gross_income',round(v_gross_income,2),
      'total_upkeep',round(v_total_upkeep,2),
      'net_before_tax',round(v_net,2), 'overdue_efficiency_multiplier',v_overdue_multiplier, 'tax_penalties',coalesce(v_tax_penalties,0)
    ),
    'included_domains',jsonb_build_array(
      'server_owned_company_quantities','server_catalog_company_income',
      'server_owned_real_estate_rent_and_upkeep','server_owned_property_upkeep_and_company_rent_bonuses',
      'corp_infra_upgrade','algo_route_upgrade','estate_mgmt_upgrade',
      'server_staff_direct_income_and_payroll','staff_training_upgrade',
      'completed_server_education_company_staff_passive_and_rent_modifiers'
    ),
    'excluded_domains',jsonb_build_array(
      'family_income_upkeep_and_modifiers','investor_equity_and_company_modifiers',
      'temporary_buffs_and_events','prestige_income_bonus',
      'taxes_and_tax_arrears','negative_cashflow_settlement'
    )
  );
end;
$function$
;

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
      v_penalty:=pg_catalog.round(v_tax.accrued_tax*0.15,2);
      if v_penalty>=0.01 then
        v_tax.accrued_tax:=v_tax.accrued_tax+v_penalty;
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
          pg_catalog.jsonb_build_object('period_count',v_clock.period_count,'penalty_rate',0.15,'taxable_base',v_tax.accrued_tax-v_penalty),v_now)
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

CREATE OR REPLACE FUNCTION public.aurum_set_tax_auto_pay(p_enabled boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_uid uuid:=auth.uid(); v_clock private.aurum_game_tax_clocks%rowtype;
begin
 if v_uid is null then raise exception 'Authentication required' using errcode='28000'; end if;
 if p_enabled is null then raise exception 'Invalid auto-pay setting' using errcode='22023'; end if;
 insert into private.aurum_game_tax_clocks(user_id) values(v_uid) on conflict(user_id) do nothing;
 update private.aurum_game_tax_clocks set auto_pay=p_enabled,updated_at=pg_catalog.clock_timestamp()
 where user_id=v_uid returning * into v_clock;
 return pg_catalog.jsonb_build_object('ok',true,'auto_pay',v_clock.auto_pay);
end;
$function$
;

revoke all on function public.aurum_set_tax_auto_pay(boolean) from public,anon;
grant execute on function public.aurum_set_tax_auto_pay(boolean) to authenticated;
revoke all on function public.aurum_advance_tax_clock(numeric,boolean) from public,anon;
grant execute on function public.aurum_advance_tax_clock(numeric,boolean) to authenticated;
revoke all on function public.aurum_get_cashflow_preview() from public,anon;
grant execute on function public.aurum_get_cashflow_preview() to authenticated;