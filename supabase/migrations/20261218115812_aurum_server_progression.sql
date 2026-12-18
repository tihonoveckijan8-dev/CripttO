BEGIN;
CREATE OR REPLACE FUNCTION private.aurum_apply_progress_xp(p_base_xp integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $function$
DECLARE
  v_uid uuid:=auth.uid();
  v_progress public.aurum_player_progress%ROWTYPE;
  v_total_xp bigint;
  v_levels_gained integer:=0;
  v_level_bonus numeric(28,10):=0;
  v_threshold bigint;
  v_next_level integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='28000'; END IF;
  IF p_base_xp IS NULL OR p_base_xp<1 OR p_base_xp>5000 THEN
    RAISE EXCEPTION 'Invalid XP award' USING ERRCODE='22023';
  END IF;
  INSERT INTO public.aurum_player_progress(user_id) VALUES(v_uid) ON CONFLICT(user_id) DO NOTHING;
  SELECT * INTO v_progress FROM public.aurum_player_progress WHERE user_id=v_uid FOR UPDATE;
  v_total_xp:=v_progress.xp+p_base_xp;
  LOOP
    v_threshold:=round(150*power(1.42::numeric,greatest(0,v_progress.level-1)))::bigint;
    EXIT WHEN v_total_xp<v_threshold;
    v_total_xp:=v_total_xp-v_threshold;
    v_progress.level:=v_progress.level+1;
    v_levels_gained:=v_levels_gained+1;
    v_level_bonus:=v_level_bonus+(600*v_progress.level);
    IF v_progress.level>100 THEN RAISE EXCEPTION 'Progression level cap reached' USING ERRCODE='22023'; END IF;
  END LOOP;
  UPDATE public.aurum_player_progress SET level=v_progress.level,xp=v_total_xp,updated_at=now()
    WHERE user_id=v_uid RETURNING * INTO v_progress;
  IF v_level_bonus>0 THEN
    UPDATE public.aurum_wallets SET cash=cash+v_level_bonus,updated_at=now() WHERE user_id=v_uid;
  END IF;
  v_next_level:=round(150*power(1.42::numeric,greatest(0,v_progress.level-1)))::integer;
  RETURN jsonb_build_object('level',v_progress.level,'xp',v_progress.xp,'xp_to_next',v_next_level,
    'levels_gained',v_levels_gained,'level_bonus',v_level_bonus);
END;
$function$;
REVOKE ALL ON FUNCTION private.aurum_apply_progress_xp(integer) FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION public.aurum_purchase_asset(p_asset_type text,p_asset_id text,p_request_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $function$
DECLARE
  v_uid uuid:=auth.uid();
  v_item public.aurum_game_catalog%ROWTYPE;
  v_progress public.aurum_player_progress%ROWTYPE;
  v_wallet public.aurum_wallets%ROWTYPE;
  v_previous public.aurum_wallet_ledger%ROWTYPE;
  v_price numeric(28,10);
  v_xp integer;
  v_factor numeric;
  v_progress_result jsonb;
  v_receipt jsonb;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='28000'; END IF;
  IF p_request_id IS NULL OR p_asset_type NOT IN ('real_estate','property') OR p_asset_id IS NULL OR length(p_asset_id)>64 THEN
    RAISE EXCEPTION 'Invalid purchase request' USING ERRCODE='22023';
  END IF;
  INSERT INTO public.aurum_player_progress(user_id) VALUES(v_uid) ON CONFLICT(user_id) DO NOTHING;
  SELECT * INTO v_progress FROM public.aurum_player_progress WHERE user_id=v_uid FOR UPDATE;
  SELECT * INTO v_previous FROM public.aurum_wallet_ledger WHERE user_id=v_uid AND request_id=p_request_id;
  IF FOUND THEN
    IF v_previous.entry_type<>'asset_purchase' OR v_previous.asset_type<>p_asset_type OR v_previous.asset_id<>p_asset_id THEN
      RAISE EXCEPTION 'Idempotency key already used for another operation' USING ERRCODE='23505';
    END IF;
    RETURN coalesce(v_previous.metadata->'receipt','{}'::jsonb)||jsonb_build_object('already_processed',true);
  END IF;
  SELECT * INTO v_item FROM public.aurum_game_catalog
    WHERE asset_type=p_asset_type AND asset_id=p_asset_id AND active=true FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Asset not found or inactive' USING ERRCODE='P0002'; END IF;
  IF v_progress.level<v_item.required_level THEN
    RAISE EXCEPTION 'Level requirement not met' USING ERRCODE='42501',
      DETAIL=jsonb_build_object('required_level',v_item.required_level,'current_level',v_progress.level)::text;
  END IF;
  INSERT INTO public.aurum_wallets(user_id,cash,locked_cash) VALUES(v_uid,25000,0) ON CONFLICT(user_id) DO NOTHING;
  SELECT * INTO v_wallet FROM public.aurum_wallets WHERE user_id=v_uid FOR UPDATE;
  v_price:=v_item.base_price;
  IF v_wallet.cash<v_price THEN
    RAISE EXCEPTION 'Insufficient funds' USING ERRCODE='P0001',
      DETAIL=jsonb_build_object('required',v_price,'available',v_wallet.cash)::text;
  END IF;
  IF EXISTS(SELECT 1 FROM public.aurum_owned_assets WHERE user_id=v_uid AND asset_type=p_asset_type AND asset_id=p_asset_id) THEN
    RAISE EXCEPTION 'Asset already owned' USING ERRCODE='23505';
  END IF;
  v_factor:=CASE WHEN p_asset_type='real_estate' THEN 0.45 ELSE 0.35 END;
  v_xp:=CASE
    WHEN p_asset_type='real_estate' THEN LEAST(2200,GREATEST(90,floor(sqrt(v_price)*v_factor)::integer))
    ELSE LEAST(1800,GREATEST(50,floor(sqrt(v_price)*v_factor)::integer))
  END;
  INSERT INTO public.aurum_owned_assets(user_id,asset_type,asset_id,acquisition_price) VALUES(v_uid,p_asset_type,p_asset_id,v_price);
  UPDATE public.aurum_wallets SET cash=cash-v_price,updated_at=now() WHERE user_id=v_uid RETURNING * INTO v_wallet;
  v_progress_result:=private.aurum_apply_progress_xp(v_xp);
  SELECT * INTO v_wallet FROM public.aurum_wallets WHERE user_id=v_uid;
  SELECT * INTO v_progress FROM public.aurum_player_progress WHERE user_id=v_uid;
  v_receipt:=jsonb_build_object(
    'ok',true,'asset_type',p_asset_type,'asset_id',p_asset_id,'price',v_price,'cash',v_wallet.cash,
    'xp_awarded',v_xp,'level',v_progress.level,'xp',v_progress.xp,
    'xp_to_next',(v_progress_result->>'xp_to_next')::integer,
    'levels_gained',(v_progress_result->>'levels_gained')::integer,
    'level_bonus',(v_progress_result->>'level_bonus')::numeric,'already_processed',false
  );
  INSERT INTO public.aurum_wallet_ledger(user_id,request_id,entry_type,amount_delta,balance_after,asset_type,asset_id,metadata)
    VALUES(v_uid,p_request_id,'asset_purchase',-v_price,v_wallet.cash,p_asset_type,p_asset_id,jsonb_build_object('receipt',v_receipt));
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
  v_progress public.aurum_player_progress%ROWTYPE;
  v_progress_result jsonb;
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
  UPDATE public.aurum_owned_assets SET renovation_level=v_next_level,acquisition_price=acquisition_price+v_cost,updated_at=now()
    WHERE user_id=v_uid AND asset_type='real_estate' AND asset_id=p_asset_id;
  v_progress_result:=private.aurum_apply_progress_xp(v_xp);
  SELECT * INTO v_wallet FROM public.aurum_wallets WHERE user_id=v_uid;
  SELECT * INTO v_progress FROM public.aurum_player_progress WHERE user_id=v_uid;
  v_receipt:=jsonb_build_object(
    'ok',true,'asset_type','real_estate','asset_id',p_asset_id,'renovation_level',v_next_level,
    'cost',v_cost,'xp_awarded',v_xp,'level',v_progress.level,'xp',v_progress.xp,
    'xp_to_next',(v_progress_result->>'xp_to_next')::integer,
    'levels_gained',(v_progress_result->>'levels_gained')::integer,
    'level_bonus',(v_progress_result->>'level_bonus')::numeric,'cash',v_wallet.cash,'already_processed',false
  );
  INSERT INTO public.aurum_wallet_ledger(user_id,request_id,entry_type,amount_delta,balance_after,asset_type,asset_id,metadata)
    VALUES(v_uid,p_request_id,'asset_renovation',-v_cost,v_wallet.cash,'real_estate',p_asset_id,jsonb_build_object('receipt',v_receipt));
  RETURN v_receipt;
END;
$function$;

CREATE OR REPLACE FUNCTION public.aurum_get_economy_state()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $function$
DECLARE
  v_uid uuid:=auth.uid();
  v_wallet public.aurum_wallets%ROWTYPE;
  v_progress public.aurum_player_progress%ROWTYPE;
  v_owned jsonb;
  v_catalog jsonb;
  v_xp_to_next integer;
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
  v_xp_to_next:=round(150*power(1.42::numeric,greatest(0,v_progress.level-1)))::integer;
  RETURN jsonb_build_object(
    'ok',true,'wallet',jsonb_build_object('cash',v_wallet.cash,'locked_cash',v_wallet.locked_cash),
    'progress',jsonb_build_object('level',v_progress.level,'xp',v_progress.xp,'xp_to_next',v_xp_to_next,'prestige',v_progress.prestige),
    'owned_assets',v_owned,'catalog',v_catalog,'server_time',now()
  );
END;
$function$;
COMMIT;