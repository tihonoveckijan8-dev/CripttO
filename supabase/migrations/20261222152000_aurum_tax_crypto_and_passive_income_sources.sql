create or replace function private.aurum_tax_rate(p_user_id uuid)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare
  v_cash numeric(28,2):=0; v_crypto numeric(28,2):=0; v_real_estate numeric(28,2):=0;
  v_property numeric(28,2):=0; v_net_worth numeric(28,2):=0; v_base numeric(8,6):=0.15;
  v_upgrade_red numeric(8,6):=0; v_staff_red numeric(8,6):=0;
  v_education_red numeric(8,6):=0; v_rate numeric(8,6):=0.15;
begin
  if p_user_id is null then raise exception 'User ID is required' using errcode='22023'; end if;
  select coalesce(w.cash,0) into v_cash from public.aurum_wallets w where w.user_id=p_user_id;
  v_cash:=coalesce(v_cash,0);
  select coalesce(sum(p.quantity*m.current_price),0) into v_crypto
  from public.aurum_crypto_positions p join private.aurum_market_assets m on m.ticker=p.ticker
  where p.user_id=p_user_id and m.is_active=true;
  select coalesce(sum(c.base_price*(1+a.renovation_level*0.22)),0) into v_real_estate
  from public.aurum_owned_assets a join public.aurum_game_catalog c on c.asset_type=a.asset_type and c.asset_id=a.asset_id
  where a.user_id=p_user_id and a.asset_type='real_estate' and c.active=true;
  select coalesce(sum(c.base_price*a.value_multiplier*case when jsonb_typeof(c.catalog_data->'resaleBase')='number'
    then (c.catalog_data->>'resaleBase')::numeric else 0.80 end),0) into v_property
  from public.aurum_owned_assets a join public.aurum_game_catalog c on c.asset_type=a.asset_type and c.asset_id=a.asset_id
  where a.user_id=p_user_id and a.asset_type='property' and c.active=true;
  v_net_worth:=greatest(0,coalesce(v_cash,0)+coalesce(v_crypto,0)+coalesce(v_real_estate,0)+coalesce(v_property,0));
  v_base:=case when v_net_worth>=300000000 then 0.33 when v_net_worth>=60000000 then 0.29
    when v_net_worth>=10000000 then 0.25 when v_net_worth>=1500000 then 0.21
    when v_net_worth>=250000 then 0.18 else 0.15 end;
  select coalesce(max(b.quantity),0)*0.01 into v_upgrade_red from public.aurum_player_business_items b
  where b.user_id=p_user_id and b.item_type='upgrade' and b.item_id='tax_struct';
  select count(*)*0.012 into v_staff_red from public.aurum_staff_members s
  where s.user_id=p_user_id and s.role_id='tax_lawyer';
  select coalesce(sum(case e.course_id when 'tax_law' then 0.02 when 'phd_quant' then 0.015 else 0 end),0)
  into v_education_red from public.aurum_player_education e where e.user_id=p_user_id;
  v_rate:=greatest(0.05,least(0.45,v_base-v_upgrade_red-v_staff_red-v_education_red));
  return pg_catalog.jsonb_build_object('net_worth',round(v_net_worth,2),'base_rate',v_base,
    'upgrade_reduction',v_upgrade_red,'staff_reduction',v_staff_red,'education_reduction',v_education_red,
    'effective_rate',v_rate,'excluded_modifiers',pg_catalog.jsonb_build_array('family','investors','temporary_buffs'));
end;
$function$;
revoke all on function private.aurum_tax_rate(uuid) from public, anon, authenticated;

create or replace function private.aurum_tax_accrue_source(p_user_id uuid,p_source_request_id uuid,p_taxable_base numeric,p_source_type text,p_source_id text)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare v_rate jsonb; v_effective numeric(8,6); v_tax numeric(28,2); v_hash text; v_tax_request_id uuid;
begin
  if p_user_id is null or p_source_request_id is null then raise exception 'User and source request IDs are required' using errcode='22023'; end if;
  if p_taxable_base is null or p_taxable_base<=0 then return pg_catalog.jsonb_build_object('ok',true,'skipped',true,'reason','non_positive_taxable_base'); end if;
  if p_source_type not in ('crypto_realized_gain','passive_cashflow') then raise exception 'Unsupported tax source' using errcode='22023'; end if;
  v_rate:=private.aurum_tax_rate(p_user_id); v_effective:=(v_rate->>'effective_rate')::numeric;
  v_tax:=pg_catalog.round(p_taxable_base*v_effective,2);
  if v_tax<0.01 then return pg_catalog.jsonb_build_object('ok',true,'skipped',true,'reason','tax_below_cent'); end if;
  v_hash:=pg_catalog.md5(p_source_request_id::text||':'||p_source_type);
  v_tax_request_id:=(substr(v_hash,1,8)||'-'||substr(v_hash,9,4)||'-'||substr(v_hash,13,4)||'-'||substr(v_hash,17,4)||'-'||substr(v_hash,21,12))::uuid;
  return private.aurum_post_tax_entry(p_user_id,v_tax_request_id,'tax_accrual',v_tax,p_taxable_base,v_effective,
    p_source_type,p_source_id,pg_catalog.jsonb_build_object('rate_context',v_rate,'source_request_id',p_source_request_id));
end;
$function$;
revoke all on function private.aurum_tax_accrue_source(uuid,uuid,numeric,text,text) from public, anon, authenticated;

create or replace function private.aurum_tax_crypto_trade_trigger()
returns trigger language plpgsql security definer set search_path = ''
as $function$
begin
  if new.side='sell' and coalesce(new.realized_pnl,0)>0 then
    perform private.aurum_tax_accrue_source(new.user_id,new.request_id,new.realized_pnl,'crypto_realized_gain',new.request_id::text);
  end if;
  return new;
end;
$function$;
revoke all on function private.aurum_tax_crypto_trade_trigger() from public, anon, authenticated;
drop trigger if exists aurum_tax_crypto_trade_after_insert on public.aurum_crypto_trades;
create trigger aurum_tax_crypto_trade_after_insert after insert on public.aurum_crypto_trades
for each row execute function private.aurum_tax_crypto_trade_trigger();

create or replace function private.aurum_tax_cashflow_ledger_trigger()
returns trigger language plpgsql security definer set search_path = ''
as $function$
begin
  if new.entry_type='cashflow_accrual' and coalesce(new.amount_delta,0)>0 then
    perform private.aurum_tax_accrue_source(new.user_id,new.request_id,new.amount_delta,'passive_cashflow',new.request_id::text);
  end if;
  return new;
end;
$function$;
revoke all on function private.aurum_tax_cashflow_ledger_trigger() from public, anon, authenticated;
drop trigger if exists aurum_tax_cashflow_after_insert on public.aurum_wallet_ledger;
create trigger aurum_tax_cashflow_after_insert after insert on public.aurum_wallet_ledger
for each row execute function private.aurum_tax_cashflow_ledger_trigger();

comment on function private.aurum_tax_rate(uuid) is 'Server-side AURUM tax rate based on server-owned net worth and implemented tax modifiers. Family/investor modifiers are excluded until those domains are server-backed.';
comment on function private.aurum_tax_accrue_source(uuid,uuid,numeric,text,text) is 'Internal atomic tax accrual for supported server-owned taxable sources; deterministic per-source idempotency key.';
