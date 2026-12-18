BEGIN;

CREATE OR REPLACE FUNCTION public.aurum_get_economy_state()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_wallet public.aurum_wallets%ROWTYPE;
  v_progress public.aurum_player_progress%ROWTYPE;
  v_owned jsonb;
  v_catalog jsonb;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='28000'; END IF;
  INSERT INTO public.aurum_wallets(user_id,cash,locked_cash) VALUES(v_uid,25000,0) ON CONFLICT(user_id) DO NOTHING;
  INSERT INTO public.aurum_player_progress(user_id) VALUES(v_uid) ON CONFLICT(user_id) DO NOTHING;
  SELECT * INTO v_wallet FROM public.aurum_wallets WHERE user_id=v_uid;
  SELECT * INTO v_progress FROM public.aurum_player_progress WHERE user_id=v_uid;
  SELECT coalesce(jsonb_agg(to_jsonb(a) ORDER BY a.asset_type,a.asset_id),'[]'::jsonb)
    INTO v_owned FROM public.aurum_owned_assets a WHERE a.user_id=v_uid;
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'asset_type',c.asset_type,'asset_id',c.asset_id,'base_price',c.base_price,
    'required_level',c.required_level,'catalog_data',c.catalog_data
  ) ORDER BY c.asset_type,c.asset_id),'[]'::jsonb)
    INTO v_catalog FROM public.aurum_game_catalog c WHERE c.active=true;
  RETURN jsonb_build_object(
    'ok',true,
    'wallet',jsonb_build_object('cash',v_wallet.cash,'locked_cash',v_wallet.locked_cash),
    'progress',jsonb_build_object('level',v_progress.level,'xp',v_progress.xp,'prestige',v_progress.prestige),
    'owned_assets',v_owned,'catalog',v_catalog,'server_time',now()
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.aurum_sell_asset(p_asset_type text,p_asset_id text,p_request_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $function$
DECLARE
  v_uid uuid:=auth.uid();
  v_owned public.aurum_owned_assets%ROWTYPE;
  v_item public.aurum_game_catalog%ROWTYPE;
  v_wallet public.aurum_wallets%ROWTYPE;
  v_previous public.aurum_wallet_ledger%ROWTYPE;
  v_proceeds numeric(28,10);
  v_resale_base numeric;
  v_receipt jsonb;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='28000'; END IF;
  IF p_request_id IS NULL OR p_asset_type NOT IN ('real_estate','property') OR p_asset_id IS NULL OR length(p_asset_id)>64 THEN
    RAISE EXCEPTION 'Invalid sale request' USING ERRCODE='22023';
  END IF;
  INSERT INTO public.aurum_player_progress(user_id) VALUES(v_uid) ON CONFLICT(user_id) DO NOTHING;
  PERFORM 1 FROM public.aurum_player_progress WHERE user_id=v_uid FOR UPDATE;
  SELECT * INTO v_previous FROM public.aurum_wallet_ledger WHERE user_id=v_uid AND request_id=p_request_id;
  IF FOUND THEN
    IF v_previous.entry_type<>'asset_sale' OR v_previous.asset_type<>p_asset_type OR v_previous.asset_id<>p_asset_id THEN
      RAISE EXCEPTION 'Idempotency key already used for another operation' USING ERRCODE='23505';
    END IF;
    RETURN coalesce(v_previous.metadata->'receipt','{}'::jsonb)||jsonb_build_object('already_processed',true);
  END IF;
  SELECT * INTO v_owned FROM public.aurum_owned_assets
    WHERE user_id=v_uid AND asset_type=p_asset_type AND asset_id=p_asset_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Asset is not owned by this player' USING ERRCODE='P0002'; END IF;
  SELECT * INTO v_item FROM public.aurum_game_catalog
    WHERE asset_type=p_asset_type AND asset_id=p_asset_id AND active=true FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Asset catalog entry is unavailable' USING ERRCODE='P0002'; END IF;
  IF p_asset_type='real_estate' THEN
    -- Interim valuation uses the server catalog base price; market index is not ported yet.
    v_proceeds:=round(v_item.base_price*(1+v_owned.renovation_level*0.22)*0.94,2);
  ELSE
    v_resale_base:=coalesce((v_item.catalog_data->>'resaleBase')::numeric,0.80);
    v_proceeds:=round(v_item.base_price*v_resale_base*v_owned.value_multiplier,2);
  END IF;
  INSERT INTO public.aurum_wallets(user_id,cash,locked_cash) VALUES(v_uid,25000,0) ON CONFLICT(user_id) DO NOTHING;
  SELECT * INTO v_wallet FROM public.aurum_wallets WHERE user_id=v_uid FOR UPDATE;
  UPDATE public.aurum_wallets SET cash=cash+v_proceeds,updated_at=now()
    WHERE user_id=v_uid RETURNING * INTO v_wallet;
  DELETE FROM public.aurum_owned_assets WHERE user_id=v_uid AND asset_type=p_asset_type AND asset_id=p_asset_id;
  v_receipt:=jsonb_build_object('ok',true,'asset_type',p_asset_type,'asset_id',p_asset_id,
    'proceeds',v_proceeds,'cash',v_wallet.cash,'already_processed',false);
  INSERT INTO public.aurum_wallet_ledger(user_id,request_id,entry_type,amount_delta,balance_after,asset_type,asset_id,metadata)
    VALUES(v_uid,p_request_id,'asset_sale',v_proceeds,v_wallet.cash,p_asset_type,p_asset_id,jsonb_build_object('receipt',v_receipt));
  RETURN v_receipt;
END;
$function$;

CREATE OR REPLACE FUNCTION public.aurum_renovate_asset(p_asset_id text,p_request_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $function$
DECLARE
  v_uid uuid:=auth.uid();
  v_owned public.aurum_owned_assets%ROWTYPE;
  v_item public.aurum_game_catalog%ROWTYPE;
  v_wallet public.aurum_wallets%ROWTYPE;
  v_previous public.aurum_wallet_ledger%ROWTYPE;
  v_cost numeric(28,10);
  v_next_level integer;
  v_xp integer;
  v_receipt jsonb;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='28000'; END IF;
  IF p_request_id IS NULL OR p_asset_id IS NULL OR length(p_asset_id)>64 THEN
    RAISE EXCEPTION 'Invalid renovation request' USING ERRCODE='22023';
  END IF;
  INSERT INTO public.aurum_player_progress(user_id) VALUES(v_uid) ON CONFLICT(user_id) DO NOTHING;
  PERFORM 1 FROM public.aurum_player_progress WHERE user_id=v_uid FOR UPDATE;
  SELECT * INTO v_previous FROM public.aurum_wallet_ledger WHERE user_id=v_uid AND request_id=p_request_id;
  IF FOUND THEN
    IF v_previous.entry_type<>'asset_renovation' OR v_previous.asset_type<>'real_estate' OR v_previous.asset_id<>p_asset_id THEN
      RAISE EXCEPTION 'Idempotency key already used for another operation' USING ERRCODE='23505';
    END IF;
    RETURN coalesce(v_previous.metadata->'receipt','{}'::jsonb)||jsonb_build_object('already_processed',true);
  END IF;
  SELECT * INTO v_owned FROM public.aurum_owned_assets
    WHERE user_id=v_uid AND asset_type='real_estate' AND asset_id=p_asset_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Real estate is not owned by this player' USING ERRCODE='P0002'; END IF;
  IF v_owned.renovation_level>=5 THEN RAISE EXCEPTION 'Maximum renovation level reached' USING ERRCODE='22023'; END IF;
  SELECT * INTO v_item FROM public.aurum_game_catalog
    WHERE asset_type='real_estate' AND asset_id=p_asset_id AND active=true FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Real estate catalog entry is unavailable' USING ERRCODE='P0002'; END IF;
  v_cost:=round(v_item.base_price*0.45*power(1.75,v_owned.renovation_level),2);
  v_next_level:=v_owned.renovation_level+1;
  v_xp:=120+v_next_level*60;
  INSERT INTO public.aurum_wallets(user_id,cash,locked_cash) VALUES(v_uid,25000,0) ON CONFLICT(user_id) DO NOTHING;
  SELECT * INTO v_wallet FROM public.aurum_wallets WHERE user_id=v_uid FOR UPDATE;
  IF v_wallet.cash<v_cost THEN
    RAISE EXCEPTION 'Insufficient funds' USING ERRCODE='P0001',
      DETAIL=jsonb_build_object('required',v_cost,'available',v_wallet.cash)::text;
  END IF;
  UPDATE public.aurum_wallets SET cash=cash-v_cost,updated_at=now()
    WHERE user_id=v_uid RETURNING * INTO v_wallet;
  UPDATE public.aurum_owned_assets SET renovation_level=v_next_level,
    acquisition_price=acquisition_price+v_cost,updated_at=now()
    WHERE user_id=v_uid AND asset_type='real_estate' AND asset_id=p_asset_id;
  UPDATE public.aurum_player_progress SET xp=xp+v_xp,updated_at=now() WHERE user_id=v_uid;
  v_receipt:=jsonb_build_object('ok',true,'asset_type','real_estate','asset_id',p_asset_id,
    'renovation_level',v_next_level,'cost',v_cost,'xp_awarded',v_xp,'cash',v_wallet.cash,'already_processed',false);
  INSERT INTO public.aurum_wallet_ledger(user_id,request_id,entry_type,amount_delta,balance_after,asset_type,asset_id,metadata)
    VALUES(v_uid,p_request_id,'asset_renovation',-v_cost,v_wallet.cash,'real_estate',p_asset_id,jsonb_build_object('receipt',v_receipt));
  RETURN v_receipt;
END;
$function$;

CREATE OR REPLACE FUNCTION public.aurum_set_residence(p_asset_id text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $function$
DECLARE
  v_uid uuid:=auth.uid();
  v_item public.aurum_game_catalog%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='28000'; END IF;
  INSERT INTO public.aurum_player_progress(user_id) VALUES(v_uid) ON CONFLICT(user_id) DO NOTHING;
  PERFORM 1 FROM public.aurum_player_progress WHERE user_id=v_uid FOR UPDATE;
  IF p_asset_id IS NULL THEN
    UPDATE public.aurum_owned_assets SET is_residence=false,updated_at=now()
      WHERE user_id=v_uid AND asset_type='real_estate' AND is_residence=true;
    RETURN jsonb_build_object('ok',true,'residence_id',null);
  END IF;
  SELECT c.* INTO v_item FROM public.aurum_game_catalog c
    JOIN public.aurum_owned_assets a ON a.asset_type=c.asset_type AND a.asset_id=c.asset_id
    WHERE a.user_id=v_uid AND c.asset_type='real_estate' AND c.asset_id=p_asset_id
      AND c.active=true AND c.catalog_data->>'type'='res'
    FOR SHARE OF c;
  IF NOT FOUND THEN RAISE EXCEPTION 'Owned residential asset not found' USING ERRCODE='P0002'; END IF;
  UPDATE public.aurum_owned_assets SET is_residence=false,updated_at=now()
    WHERE user_id=v_uid AND asset_type='real_estate' AND is_residence=true;
  UPDATE public.aurum_owned_assets SET is_residence=true,updated_at=now()
    WHERE user_id=v_uid AND asset_type='real_estate' AND asset_id=p_asset_id;
  RETURN jsonb_build_object('ok',true,'residence_id',p_asset_id);
END;
$function$;

REVOKE ALL ON FUNCTION public.aurum_get_economy_state() FROM PUBLIC,anon;
REVOKE ALL ON FUNCTION public.aurum_sell_asset(text,text,uuid) FROM PUBLIC,anon;
REVOKE ALL ON FUNCTION public.aurum_renovate_asset(text,uuid) FROM PUBLIC,anon;
REVOKE ALL ON FUNCTION public.aurum_set_residence(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.aurum_get_economy_state() TO authenticated;
GRANT EXECUTE ON FUNCTION public.aurum_sell_asset(text,text,uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.aurum_renovate_asset(text,uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.aurum_set_residence(text) TO authenticated;

COMMIT;
