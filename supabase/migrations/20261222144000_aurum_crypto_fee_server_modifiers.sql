do $migration$
declare
  v_definition text;
  v_original text;
begin
  select pg_get_functiondef(
    'public.aurum_execute_crypto_trade(text,text,numeric,uuid)'::regprocedure
  ) into v_definition;
  v_original := v_definition;

  v_definition := replace(
    v_definition,
    '  v_fee_rate numeric(12,8);',
    '  v_fee_rate numeric(12,8);' || E'\n' ||
    '  v_upgrade_fee_red numeric := 0;' || E'\n' ||
    '  v_staff_fee_red numeric := 0;' || E'\n' ||
    '  v_property_fee_red numeric := 0;'
  );

  v_definition := replace(
    v_definition,
    E'  select coalesce(max(quantity),0) into v_new_qty\n' ||
    E'  from public.aurum_player_business_items\n' ||
    E'  where user_id=v_uid and item_type=''upgrade'' and item_id=''order_opt'';\n' ||
    E'  v_fee_rate := greatest(0.0004::numeric,\n' ||
    E'    0.0035::numeric * greatest(0.14::numeric,1-(v_new_qty::numeric*0.07)));',
    E'  select coalesce(max(quantity),0)::numeric * 0.07 into v_upgrade_fee_red\n' ||
    E'  from public.aurum_player_business_items\n' ||
    E'  where user_id=v_uid and item_type=''upgrade'' and item_id=''order_opt'';\n' ||
    E'\n' ||
    E'  select count(*)::numeric * 0.09 into v_staff_fee_red\n' ||
    E'  from public.aurum_staff_members\n' ||
    E'  where user_id=v_uid and role_id=''compliance'';\n' ||
    E'\n' ||
    E'  select coalesce(sum(\n' ||
    E'    case when coalesce(c.catalog_data->''bonus''->>''feeRed'','''') ~ ''^[0-9]+(\\\\.[0-9]+)?$''\n' ||
    E'      then (c.catalog_data->''bonus''->>''feeRed'')::numeric else 0 end\n' ||
    E'  ),0) into v_property_fee_red\n' ||
    E'  from public.aurum_owned_assets o\n' ||
    E'  join public.aurum_game_catalog c\n' ||
    E'    on c.asset_type=o.asset_type and c.asset_id=o.asset_id\n' ||
    E'  where o.user_id=v_uid and o.asset_type=''property'';\n' ||
    E'\n' ||
    E'  v_fee_rate := greatest(0.0004::numeric,\n' ||
    E'    0.0035::numeric * greatest(0.14::numeric,\n' ||
    E'      1 - v_upgrade_fee_red - v_staff_fee_red - v_property_fee_red));'
  );

  if v_definition = v_original or position('v_property_fee_red' in v_definition) = 0 then
    raise exception 'Expected fee calculation block was not found; migration aborted';
  end if;
  execute v_definition;
end
$migration$;
