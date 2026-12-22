
create or replace function public.aurum_get_cashflow_preview()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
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
  v_companies_income numeric(28,8) := 0;
  v_rent_income numeric(28,8) := 0;
  v_gross_income numeric(28,8) := 0;
  v_total_upkeep numeric(28,8) := 0;
  v_net numeric(28,8) := 0;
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

  select coalesce(sum(b.quantity * coalesce(nullif(c.catalog_data->>'income','')::numeric,0)),0)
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
  join public.aurum_game_catalog c
    on c.asset_type=a.asset_type and c.asset_id=a.asset_id
  where a.user_id=v_uid and a.asset_type='property' and c.active=true;

  select
    coalesce(sum(case when a.is_residence then 0
      else coalesce(nullif(c.catalog_data->>'rent','')::numeric,0)
           * (1 + a.renovation_level * 0.28) end),0),
    coalesce(sum(coalesce(nullif(c.catalog_data->>'upkeep','')::numeric,0)
      * (1 + a.renovation_level * 0.12)),0)
  into v_rent_base,v_real_estate_upkeep
  from public.aurum_owned_assets a
  join public.aurum_game_catalog c
    on c.asset_type=a.asset_type and c.asset_id=a.asset_id
  where a.user_id=v_uid and a.asset_type='real_estate' and c.active=true;

  select
    coalesce(max(quantity) filter (where item_type='upgrade' and item_id='corp_infra'),0),
    coalesce(max(quantity) filter (where item_type='upgrade' and item_id='algo_route'),0),
    coalesce(max(quantity) filter (where item_type='upgrade' and item_id='estate_mgmt'),0)
  into v_corp_infra,v_algo_route,v_estate_mgmt
  from public.aurum_player_business_items where user_id=v_uid;

  v_company_multiplier := (1 + v_corp_infra * 0.15) * (1 + v_property_company_bonus);
  v_global_multiplier := 1 + v_algo_route * 0.12;
  v_rent_multiplier := 1 + v_estate_mgmt * 0.14 + v_property_rent_bonus;
  v_companies_income := v_company_income_base * v_company_multiplier * v_global_multiplier;
  v_rent_income := v_rent_base * v_rent_multiplier;
  v_gross_income := v_companies_income + v_rent_income;
  v_total_upkeep := v_real_estate_upkeep + v_property_upkeep;
  v_net := v_gross_income - v_total_upkeep;

  return jsonb_build_object(
    'ok',true,'scope','limited_server_authoritative_v1',
    'server_time',clock_timestamp(),
    'wallet',jsonb_build_object('cash',v_wallet.cash,'locked_cash',v_wallet.locked_cash),
    'per_second',jsonb_build_object(
      'company_income_base',round(v_company_income_base,2),
      'company_multiplier',round(v_company_multiplier,6),
      'global_multiplier',round(v_global_multiplier,6),
      'companies_income',round(v_companies_income,2),
      'rent_base',round(v_rent_base,2),
      'rent_multiplier',round(v_rent_multiplier,6),
      'rent_income',round(v_rent_income,2),
      'real_estate_upkeep',round(v_real_estate_upkeep,2),
      'property_upkeep',round(v_property_upkeep,2),
      'gross_income',round(v_gross_income,2),
      'total_upkeep',round(v_total_upkeep,2),
      'net_before_tax',round(v_net,2)
    ),
    'included_domains',jsonb_build_array(
      'server_owned_company_quantities','server_catalog_company_income',
      'server_owned_real_estate_rent_and_upkeep',
      'server_owned_property_upkeep_and_company_rent_bonuses',
      'corp_infra_upgrade','algo_route_upgrade','estate_mgmt_upgrade'
    ),
    'excluded_domains',jsonb_build_array(
      'staff_direct_income_and_payroll','education_income_modifiers',
      'family_income_upkeep_and_modifiers','investor_equity_and_company_modifiers',
      'temporary_buffs_and_events','prestige_income_bonus',
      'taxes_and_tax_arrears','negative_cashflow_settlement'
    )
  );
end;
$function$;

revoke all on function public.aurum_get_cashflow_preview() from public, anon;
grant execute on function public.aurum_get_cashflow_preview() to authenticated;
