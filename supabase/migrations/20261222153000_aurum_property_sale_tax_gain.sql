create or replace function public.aurum_sell_asset(p_asset_type text,p_asset_id text,p_request_id uuid)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare
  v_uid uuid:=auth.uid();
  v_owned public.aurum_owned_assets%rowtype;
  v_item public.aurum_game_catalog%rowtype;
  v_wallet public.aurum_wallets%rowtype;
  v_previous public.aurum_wallet_ledger%rowtype;
  v_proceeds numeric(28,10);
  v_resale_base numeric;
  v_taxable_gain numeric(28,2);
  v_tax_result jsonb;
  v_receipt jsonb;
begin
  if v_uid is null then raise exception 'Authentication required' using errcode='28000'; end if;
  if p_request_id is null or p_asset_type not in ('real_estate','property') or p_asset_id is null or length(p_asset_id)>64 then
    raise exception 'Invalid sale request' using errcode='22023';
  end if;
  insert into public.aurum_player_progress(user_id) values(v_uid) on conflict(user_id) do nothing;
  perform 1 from public.aurum_player_progress where user_id=v_uid for update;
  select * into v_previous from public.aurum_wallet_ledger where user_id=v_uid and request_id=p_request_id;
  if found then
    if v_previous.entry_type<>'asset_sale' or v_previous.asset_type<>p_asset_type or v_previous.asset_id<>p_asset_id then
      raise exception 'Idempotency key already used for another operation' using errcode='23505';
    end if;
    return coalesce(v_previous.metadata->'receipt','{}'::jsonb)||jsonb_build_object('already_processed',true);
  end if;
  select * into v_owned from public.aurum_owned_assets where user_id=v_uid and asset_type=p_asset_type and asset_id=p_asset_id for update;
  if not found then raise exception 'Asset is not owned by this player' using errcode='P0002'; end if;
  select * into v_item from public.aurum_game_catalog where asset_type=p_asset_type and asset_id=p_asset_id and active=true for share;
  if not found then raise exception 'Asset catalog entry is unavailable' using errcode='P0002'; end if;
  if p_asset_type='real_estate' then
    v_proceeds:=round(v_item.base_price*(1+v_owned.renovation_level*0.22)*0.94,2);
  else
    v_resale_base:=case when jsonb_typeof(v_item.catalog_data->'resaleBase')='number'
      then (v_item.catalog_data->>'resaleBase')::numeric else 0.80 end;
    v_proceeds:=round(v_item.base_price*v_resale_base*v_owned.value_multiplier,2);
  end if;
  v_taxable_gain:=greatest(0,round(v_proceeds-coalesce(v_owned.acquisition_price,0),2));
  insert into public.aurum_wallets(user_id,cash,locked_cash) values(v_uid,25000,0) on conflict(user_id) do nothing;
  select * into v_wallet from public.aurum_wallets where user_id=v_uid for update;
  update public.aurum_wallets set cash=cash+v_proceeds,updated_at=now() where user_id=v_uid returning * into v_wallet;
  delete from public.aurum_owned_assets where user_id=v_uid and asset_type=p_asset_type and asset_id=p_asset_id;
  v_tax_result:=private.aurum_tax_accrue_source(v_uid,p_request_id,v_taxable_gain,'property_sale_gain',p_asset_type||':'||p_asset_id);
  select * into v_wallet from public.aurum_wallets where user_id=v_uid;
  v_receipt:=jsonb_build_object('ok',true,'asset_type',p_asset_type,'asset_id',p_asset_id,
    'proceeds',v_proceeds,'acquisition_basis',v_owned.acquisition_price,'taxable_gain',v_taxable_gain,
    'tax_accrual',v_tax_result,'cash',v_wallet.cash,'already_processed',false);
  insert into public.aurum_wallet_ledger(user_id,request_id,entry_type,amount_delta,balance_after,asset_type,asset_id,metadata)
    values(v_uid,p_request_id,'asset_sale',v_proceeds,v_wallet.cash,p_asset_type,p_asset_id,jsonb_build_object('receipt',v_receipt));
  return v_receipt;
end;
$function$;
revoke all on function public.aurum_sell_asset(text,text,uuid) from public,anon;
grant execute on function public.aurum_sell_asset(text,text,uuid) to authenticated;

create or replace function private.aurum_tax_accrue_source(p_user_id uuid,p_source_request_id uuid,p_taxable_base numeric,p_source_type text,p_source_id text)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare v_rate jsonb; v_effective numeric(8,6); v_tax numeric(28,2); v_hash text; v_tax_request_id uuid;
begin
  if p_user_id is null or p_source_request_id is null then raise exception 'User and source request IDs are required' using errcode='22023'; end if;
  if p_taxable_base is null or p_taxable_base<=0 then return pg_catalog.jsonb_build_object('ok',true,'skipped',true,'reason','non_positive_taxable_base'); end if;
  if p_source_type not in ('crypto_realized_gain','passive_cashflow','property_sale_gain') then
    raise exception 'Unsupported tax source' using errcode='22023';
  end if;
  v_rate:=private.aurum_tax_rate(p_user_id);
  v_effective:=(v_rate->>'effective_rate')::numeric;
  v_tax:=pg_catalog.round(p_taxable_base*v_effective,2);
  if v_tax<0.01 then return pg_catalog.jsonb_build_object('ok',true,'skipped',true,'reason','tax_below_cent'); end if;
  v_hash:=pg_catalog.md5(p_source_request_id::text||':'||p_source_type);
  v_tax_request_id:=(substr(v_hash,1,8)||'-'||substr(v_hash,9,4)||'-'||substr(v_hash,13,4)||'-'||substr(v_hash,17,4)||'-'||substr(v_hash,21,12))::uuid;
  return private.aurum_post_tax_entry(p_user_id,v_tax_request_id,'tax_accrual',v_tax,p_taxable_base,v_effective,
    p_source_type,p_source_id,pg_catalog.jsonb_build_object('rate_context',v_rate,'source_request_id',p_source_request_id));
end;
$function$;
revoke all on function private.aurum_tax_accrue_source(uuid,uuid,numeric,text,text) from public,anon,authenticated;
