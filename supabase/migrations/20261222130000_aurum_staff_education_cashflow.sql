-- Phase 8C.1: include server-owned staff payroll/direct income and education modifiers
-- in the authoritative cashflow preview used by aurum_claim_cashflow.

create or replace function private.aurum_staff_economy_totals(p_user_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $function$
  with staff_rows as (
    select
      m.salary,
      m.employee_data,
      m.role_id,
      greatest(0, least(5, coalesce(nullif(m.employee_data->>'trainLevel','')::integer, m.training_level, 0))) as train_level,
      coalesce(nullif(m.employee_data->'skills'->>'analytics','')::numeric,55) as analytics,
      coalesce(nullif(m.employee_data->'skills'->>'management','')::numeric,55) as management,
      coalesce(nullif(m.employee_data->'skills'->>'execution','')::numeric,55) as execution,
      case m.employee_data->>'eduId'
        when 'courses' then 0.86
        when 'bachelor' then 1.00
        when 'master' then 1.16
        when 'cfa' then 1.30
        when 'mba' then 1.45
        when 'phd' then 1.62
        else 1.00
      end as edu_mult,
      case m.employee_data->>'traitId'
        when 'workaholic' then 1.12
        when 'visionary' then 1.18
        when 'precise' then 1.10
        when 'ambitious' then 1.15
        else 1.00
      end as trait_out_mult,
      coalesce((
        select sum(case k.value
          when 'python' then 0.06
          when 'token' then 0.05
          when 'hft' then 0.08
          else 0 end)
        from jsonb_array_elements_text(coalesce(m.employee_data->'knowledge','[]'::jsonb)) k(value)
      ),0) as knowledge_income_mult,
      coalesce((
        select sum(case k.value
          when 'risk' then 0.01
          when 'ma' then 0.015
          when 'negot' then 0.01
          else 0 end)
        from jsonb_array_elements_text(coalesce(m.employee_data->'knowledge','[]'::jsonb)) k(value)
      ),0) as knowledge_company_mult,
      coalesce((
        select sum(case k.value
          when 'reit' then 0.02
          when 'propdev' then 0.025
          else 0 end)
        from jsonb_array_elements_text(coalesce(m.employee_data->'knowledge','[]'::jsonb)) k(value)
      ),0) as knowledge_rent_mult
    from public.aurum_staff_members m
    where m.user_id = p_user_id
  ),
  derived as (
    select
      salary,
      train_level,
      (0.62 + (analytics / 100) * 0.72) as analytics_factor,
      (0.62 + (management / 100) * 0.72) as management_factor,
      (0.70 + (execution / 100) * 0.56) as execution_factor,
      edu_mult * (1 + jsonb_array_length(coalesce(employee_data->'knowledge','[]'::jsonb)) * 0.025)
        * trait_out_mult * (1 + train_level * 0.12) as output_mult,
      knowledge_income_mult, knowledge_company_mult, knowledge_rent_mult,
      case role_id
        when 'jr_analyst' then 12
        when 'ops_manager' then 6
        when 'quant_dev' then 115
        when 'pr_director' then 40
        when 'cso' then 620
        else 0
      end as role_direct_income,
      case role_id
        when 'ops_manager' then 0.08
        when 'quant_dev' then 0.04
        when 'pr_director' then 0.06
        when 'cso' then 0.12
        else 0
      end as role_company_mult,
      case role_id when 'estate_dir' then 0.10 else 0 end as role_rent_mult
    from staff_rows
  ),
  totals as (
    select
      count(*)::integer as staff_count,
      coalesce(sum(salary),0) as payroll,
      coalesce(sum(
        case when role_direct_income > 0
          then role_direct_income * output_mult
            * (analytics_factor * 0.6 + execution_factor * 0.4)
            * (1 + knowledge_income_mult)
          else 0 end
      ),0) as direct_income,
      coalesce(sum(
        role_company_mult * output_mult
          * (management_factor * 0.65 + execution_factor * 0.35)
          + knowledge_company_mult * (0.7 + train_level * 0.08)
      ),0) as company_mult,
      coalesce(sum(
        role_rent_mult * output_mult
          * (management_factor * 0.6 + analytics_factor * 0.4)
          + knowledge_rent_mult
      ),0) as rent_mult
    from derived
  )
  select jsonb_build_object(
    'staff_count',staff_count,
    'payroll',round(payroll,2),
    'direct_income',round(direct_income,6),
    'company_mult',round(company_mult,6),
    'rent_mult',round(rent_mult,6)
  )
  from totals;
$function$;

revoke all on function private.aurum_staff_economy_totals(uuid) from public, anon, authenticated;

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
  v_gross_income := v_companies_income+v_staff_income+v_rent_income;
  v_total_upkeep := v_staff_payroll+v_real_estate_upkeep+v_property_upkeep;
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
      'net_before_tax',round(v_net,2)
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
$function$;

revoke all on function public.aurum_get_cashflow_preview() from public, anon;
grant execute on function public.aurum_get_cashflow_preview() to authenticated;
