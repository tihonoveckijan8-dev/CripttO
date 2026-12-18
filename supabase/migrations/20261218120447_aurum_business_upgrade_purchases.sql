BEGIN;

CREATE TABLE IF NOT EXISTS public.aurum_business_catalog (
  item_type text NOT NULL CHECK (item_type IN ('company','upgrade')),
  item_id text NOT NULL CHECK (length(item_id) BETWEEN 1 AND 64),
  base_cost numeric(28,2) NOT NULL CHECK (base_cost > 0),
  cost_multiplier numeric(12,6) NOT NULL CHECK (cost_multiplier >= 1),
  required_level integer NOT NULL DEFAULT 1 CHECK (required_level >= 1),
  max_level integer CHECK (max_level IS NULL OR max_level >= 1),
  staff_capacity integer NOT NULL DEFAULT 0 CHECK (staff_capacity >= 0),
  required_education text,
  catalog_data jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(catalog_data)='object'),
  active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(item_type,item_id)
);

CREATE TABLE IF NOT EXISTS public.aurum_player_business_items (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_type text NOT NULL,
  item_id text NOT NULL,
  quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(user_id,item_type,item_id),
  FOREIGN KEY(item_type,item_id) REFERENCES public.aurum_business_catalog(item_type,item_id)
);

CREATE TABLE IF NOT EXISTS public.aurum_player_education (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id text NOT NULL CHECK (length(course_id) BETWEEN 1 AND 64),
  completed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(user_id,course_id)
);

ALTER TABLE public.aurum_business_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aurum_player_business_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aurum_player_education ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS aurum_business_catalog_public_read ON public.aurum_business_catalog;
CREATE POLICY aurum_business_catalog_public_read ON public.aurum_business_catalog
  FOR SELECT TO anon, authenticated USING (active=true);
DROP POLICY IF EXISTS aurum_player_business_items_owner_read ON public.aurum_player_business_items;
CREATE POLICY aurum_player_business_items_owner_read ON public.aurum_player_business_items
  FOR SELECT TO authenticated USING ((SELECT auth.uid())=user_id);
DROP POLICY IF EXISTS aurum_player_education_owner_read ON public.aurum_player_education;
CREATE POLICY aurum_player_education_owner_read ON public.aurum_player_education
  FOR SELECT TO authenticated USING ((SELECT auth.uid())=user_id);

REVOKE ALL ON public.aurum_business_catalog FROM anon,authenticated;
GRANT SELECT ON public.aurum_business_catalog TO anon,authenticated;
REVOKE ALL ON public.aurum_player_business_items FROM anon,authenticated;
GRANT SELECT ON public.aurum_player_business_items TO authenticated;
REVOKE ALL ON public.aurum_player_education FROM anon,authenticated;
GRANT SELECT ON public.aurum_player_education TO authenticated;

INSERT INTO public.aurum_business_catalog
(item_type,item_id,base_cost,cost_multiplier,required_level,max_level,staff_capacity,catalog_data)
VALUES
('upgrade','order_opt',12000,2.35,1,8,0,'{"name":"Оптимизация ордеров","effect":"fee_reduction","step":0.07}'),
('upgrade','algo_route',22000,2.25,1,10,0,'{"name":"Алгоритмический роутинг","effect":"passive_income","step":0.12}'),
('upgrade','corp_infra',28000,2.30,1,10,0,'{"name":"Инфраструктура компаний","effect":"company_income","step":0.15}'),
('upgrade','staff_train',34000,2.35,1,8,0,'{"name":"Корпоративное обучение","effect":"staff_effect","step":0.15}'),
('upgrade','tax_struct',45000,2.65,1,6,0,'{"name":"Налоговое структурирование","effect":"tax_reduction","step":0.01}'),
('upgrade','xp_terminal',15000,2.20,1,8,0,'{"name":"Аналитический терминал","effect":"xp_multiplier","step":0.20}'),
('upgrade','hr_expand',18000,2.15,1,10,2,'{"name":"Расширение офисов","effect":"staff_capacity","step":2}'),
('upgrade','loyalty_prog',14000,2.50,1,6,0,'{"name":"Программа лояльности","effect":"daily_reward","step":0.25}'),
('upgrade','estate_mgmt',65000,2.35,1,8,0,'{"name":"Управление недвижимостью","effect":"rent_income","step":0.14}'),
('upgrade','edu_mentor',26000,2.30,1,6,0,'{"name":"Персональные наставники","effect":"education_speed","step":0.18}'),
('company','mining_node',10000,1.52,1,NULL,1,'{"name":"Микро-майнинг узел","income":11,"staff":1}'),
('company','research',36000,1.52,1,NULL,2,'{"name":"Аналитический бюллетень","income":36,"staff":2}'),
('company','otc_desk',125000,1.52,2,NULL,2,'{"name":"OTC-брокерский деск","income":115,"staff":2}'),
('company','validator',420000,1.52,4,NULL,3,'{"name":"Стейкинг-валидатор","income":350,"staff":3}'),
('company','custodian',1450000,1.52,6,NULL,4,'{"name":"Крипто-кастодиан","income":1100,"staff":4}'),
('company','mm_fund',4800000,1.52,9,NULL,5,'{"name":"Маркет-мейкинг фонд","income":3300,"staff":5}'),
('company','clearing',16000000,1.52,12,NULL,6,'{"name":"Клиринговая палата","income":10200,"staff":6}'),
('company','private_bank',55000000,1.52,16,NULL,8,'{"name":"Частный цифровой банк","income":32000,"staff":8}'),
('company','global_ex',190000000,1.52,20,NULL,10,'{"name":"Глобальная криптобиржа","income":102000,"staff":10,"required_education":"mba"}'),
('company','sovereign_hold',680000000,1.52,25,NULL,14,'{"name":"Суверенный инвестхолдинг","income":340000,"staff":14,"required_education":"aurum_acad"}')
ON CONFLICT(item_type,item_id) DO UPDATE SET
 base_cost=EXCLUDED.base_cost,cost_multiplier=EXCLUDED.cost_multiplier,
 required_level=EXCLUDED.required_level,max_level=EXCLUDED.max_level,
 staff_capacity=EXCLUDED.staff_capacity,required_education=EXCLUDED.required_education,
 catalog_data=EXCLUDED.catalog_data,active=true,updated_at=now();

ALTER TABLE public.aurum_wallet_ledger DROP CONSTRAINT IF EXISTS aurum_wallet_ledger_entry_type_check;
ALTER TABLE public.aurum_wallet_ledger ADD CONSTRAINT aurum_wallet_ledger_entry_type_check
 CHECK (entry_type = ANY (ARRAY['asset_purchase','asset_sale','asset_renovation','business_purchase']::text[]));

CREATE OR REPLACE FUNCTION public.aurum_purchase_business_item(p_item_type text,p_item_id text,p_request_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $function$
DECLARE
  v_uid uuid:=auth.uid();
  v_item public.aurum_business_catalog%ROWTYPE;
  v_progress public.aurum_player_progress%ROWTYPE;
  v_wallet public.aurum_wallets%ROWTYPE;
  v_previous public.aurum_wallet_ledger%ROWTYPE;
  v_quantity integer:=0;
  v_cost numeric(28,2);
  v_xp integer;
  v_progress_result jsonb;
  v_receipt jsonb;
  v_required_education text;
  v_company_slots integer:=0;
  v_upgrade_slots integer:=0;
  v_staff_used integer:=0;
  v_staff_capacity integer:=2;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='28000'; END IF;
  IF p_request_id IS NULL OR p_item_type NOT IN ('company','upgrade') OR p_item_id IS NULL OR length(p_item_id)>64 THEN
    RAISE EXCEPTION 'Invalid business purchase request' USING ERRCODE='22023';
  END IF;
  INSERT INTO public.aurum_player_progress(user_id) VALUES(v_uid) ON CONFLICT(user_id) DO NOTHING;
  SELECT * INTO v_progress FROM public.aurum_player_progress WHERE user_id=v_uid FOR UPDATE;
  SELECT * INTO v_previous FROM public.aurum_wallet_ledger WHERE user_id=v_uid AND request_id=p_request_id;
  IF FOUND THEN
    IF v_previous.entry_type<>'business_purchase' OR v_previous.metadata->>'item_type'<>p_item_type OR v_previous.asset_id<>p_item_id THEN
      RAISE EXCEPTION 'Idempotency key already used for another operation' USING ERRCODE='23505';
    END IF;
    RETURN coalesce(v_previous.metadata->'receipt','{}'::jsonb)||jsonb_build_object('already_processed',true);
  END IF;
  SELECT * INTO v_item FROM public.aurum_business_catalog
    WHERE item_type=p_item_type AND item_id=p_item_id AND active=true FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Business item not found or inactive' USING ERRCODE='P0002'; END IF;
  IF v_progress.level<v_item.required_level THEN
    RAISE EXCEPTION 'Level requirement not met' USING ERRCODE='42501',
      DETAIL=jsonb_build_object('required_level',v_item.required_level,'current_level',v_progress.level)::text;
  END IF;
  SELECT quantity INTO v_quantity FROM public.aurum_player_business_items
    WHERE user_id=v_uid AND item_type=p_item_type AND item_id=p_item_id FOR UPDATE;
  v_quantity:=coalesce(v_quantity,0);
  IF v_item.max_level IS NOT NULL AND v_quantity>=v_item.max_level THEN
    RAISE EXCEPTION 'Maximum item level reached' USING ERRCODE='22023';
  END IF;
  v_required_education:=coalesce(v_item.required_education,v_item.catalog_data->>'required_education');
  IF v_required_education IS NOT NULL AND NOT EXISTS(
    SELECT 1 FROM public.aurum_player_education e WHERE e.user_id=v_uid AND e.course_id=v_required_education
  ) THEN
    RAISE EXCEPTION 'Required education not completed' USING ERRCODE='42501',
      DETAIL=jsonb_build_object('required_education',v_required_education)::text;
  END IF;
  IF p_item_type='upgrade' AND p_item_id='hr_expand' THEN
    SELECT coalesce(sum(b.quantity*c.staff_capacity),0)::integer INTO v_company_slots
      FROM public.aurum_player_business_items b
      JOIN public.aurum_business_catalog c USING(item_type,item_id)
      WHERE b.user_id=v_uid AND b.item_type='company';
    v_staff_capacity:=2+v_company_slots+(v_quantity*2);
    SELECT coalesce(sum(quantity),0)::integer INTO v_staff_used
      FROM public.aurum_player_business_items WHERE user_id=v_uid AND item_type='employee';
    IF v_staff_used>v_staff_capacity THEN
      RAISE EXCEPTION 'Current employee count exceeds recalculated staff capacity' USING ERRCODE='23514';
    END IF;
  END IF;

  IF p_item_type='company' THEN
    SELECT coalesce(sum(b.quantity*c.staff_capacity),0)::integer INTO v_company_slots
      FROM public.aurum_player_business_items b
      JOIN public.aurum_business_catalog c USING(item_type,item_id)
      WHERE b.user_id=v_uid AND b.item_type='company';
    SELECT coalesce(sum(b.quantity),0)::integer INTO v_staff_used
      FROM public.aurum_player_business_items b WHERE b.user_id=v_uid AND b.item_type='employee';
    SELECT coalesce(sum(b.quantity*c.staff_capacity),0)::integer INTO v_upgrade_slots
      FROM public.aurum_player_business_items b
      JOIN public.aurum_business_catalog c USING(item_type,item_id)
      WHERE b.user_id=v_uid AND b.item_type='upgrade' AND b.item_id='hr_expand';
    v_staff_capacity:=2+v_company_slots+v_upgrade_slots;
    -- Company acquisition increases capacity; this operation cannot reduce it.
  END IF;

  v_cost:=round(v_item.base_cost*power(v_item.cost_multiplier::numeric,v_quantity),2);
  INSERT INTO public.aurum_wallets(user_id,cash,locked_cash) VALUES(v_uid,25000,0) ON CONFLICT(user_id) DO NOTHING;
  SELECT * INTO v_wallet FROM public.aurum_wallets WHERE user_id=v_uid FOR UPDATE;
  IF v_wallet.cash<v_cost THEN
    RAISE EXCEPTION 'Insufficient funds' USING ERRCODE='P0001',
      DETAIL=jsonb_build_object('required',v_cost,'available',v_wallet.cash)::text;
  END IF;
  v_quantity:=v_quantity+1;
  v_xp:=CASE WHEN p_item_type='upgrade' THEN 35+((v_quantity-1)*18) ELSE 65+(v_quantity*20) END;
  IF v_xp>5000 THEN RAISE EXCEPTION 'XP award exceeds progression limit' USING ERRCODE='22023'; END IF;
  INSERT INTO public.aurum_player_business_items(user_id,item_type,item_id,quantity)
    VALUES(v_uid,p_item_type,p_item_id,v_quantity)
    ON CONFLICT(user_id,item_type,item_id) DO UPDATE SET quantity=EXCLUDED.quantity,updated_at=now();
  UPDATE public.aurum_wallets SET cash=cash-v_cost,updated_at=now() WHERE user_id=v_uid RETURNING * INTO v_wallet;
  v_progress_result:=private.aurum_apply_progress_xp(v_xp);
  SELECT * INTO v_wallet FROM public.aurum_wallets WHERE user_id=v_uid;
  v_receipt:=jsonb_build_object('ok',true,'item_type',p_item_type,'item_id',p_item_id,'quantity',v_quantity,
    'price',v_cost,'cash',v_wallet.cash,'xp_awarded',v_xp,
    'level',(v_progress_result->>'level')::integer,'xp',(v_progress_result->>'xp')::bigint,
    'xp_to_next',(v_progress_result->>'xp_to_next')::bigint,
    'levels_gained',(v_progress_result->>'levels_gained')::integer,
    'level_bonus',(v_progress_result->>'level_bonus')::numeric,'already_processed',false);
  INSERT INTO public.aurum_wallet_ledger(user_id,request_id,entry_type,amount_delta,balance_after,asset_id,metadata)
    VALUES(v_uid,p_request_id,'business_purchase',-v_cost,v_wallet.cash,p_item_id,
      jsonb_build_object('item_type',p_item_type,'receipt',v_receipt));
  RETURN v_receipt;
END;
$function$;

REVOKE ALL ON FUNCTION public.aurum_purchase_business_item(text,text,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.aurum_purchase_business_item(text,text,uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.aurum_get_economy_state()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $function$
DECLARE
  v_uid uuid:=auth.uid();
  v_wallet public.aurum_wallets%ROWTYPE;
  v_progress public.aurum_player_progress%ROWTYPE;
  v_owned jsonb;
  v_catalog jsonb;
  v_business jsonb;
  v_business_catalog jsonb;
  v_education jsonb;
  v_xp_to_next bigint;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='28000'; END IF;
  INSERT INTO public.aurum_wallets(user_id,cash,locked_cash) VALUES(v_uid,25000,0) ON CONFLICT(user_id) DO NOTHING;
  INSERT INTO public.aurum_player_progress(user_id) VALUES(v_uid) ON CONFLICT(user_id) DO NOTHING;
  SELECT * INTO v_wallet FROM public.aurum_wallets WHERE user_id=v_uid;
  SELECT * INTO v_progress FROM public.aurum_player_progress WHERE user_id=v_uid;
  SELECT coalesce(jsonb_agg(to_jsonb(a) ORDER BY a.asset_type,a.asset_id),'[]'::jsonb) INTO v_owned
    FROM public.aurum_owned_assets a WHERE a.user_id=v_uid;
  SELECT coalesce(jsonb_agg(jsonb_build_object('asset_type',c.asset_type,'asset_id',c.asset_id,'base_price',c.base_price,
    'required_level',c.required_level,'catalog_data',c.catalog_data) ORDER BY c.asset_type,c.asset_id),'[]'::jsonb) INTO v_catalog
    FROM public.aurum_game_catalog c WHERE c.active=true;
  SELECT coalesce(jsonb_agg(jsonb_build_object('item_type',b.item_type,'item_id',b.item_id,'quantity',b.quantity)
    ORDER BY b.item_type,b.item_id),'[]'::jsonb) INTO v_business
    FROM public.aurum_player_business_items b WHERE b.user_id=v_uid;
  SELECT coalesce(jsonb_agg(jsonb_build_object('item_type',c.item_type,'item_id',c.item_id,'base_cost',c.base_cost,
    'cost_multiplier',c.cost_multiplier,'required_level',c.required_level,'max_level',c.max_level,
    'staff_capacity',c.staff_capacity,'required_education',coalesce(c.required_education,c.catalog_data->>'required_education'),
    'catalog_data',c.catalog_data) ORDER BY c.item_type,c.item_id),'[]'::jsonb) INTO v_business_catalog
    FROM public.aurum_business_catalog c WHERE c.active=true;
  SELECT coalesce(jsonb_agg(e.course_id ORDER BY e.course_id),'[]'::jsonb) INTO v_education
    FROM public.aurum_player_education e WHERE e.user_id=v_uid;
  v_xp_to_next:=round(150*power(1.42::numeric,greatest(0,v_progress.level-1)))::bigint;
  RETURN jsonb_build_object('ok',true,'wallet',jsonb_build_object('cash',v_wallet.cash,'locked_cash',v_wallet.locked_cash),
    'progress',jsonb_build_object('level',v_progress.level,'xp',v_progress.xp,'xp_to_next',v_xp_to_next,'prestige',v_progress.prestige),
    'owned_assets',v_owned,'catalog',v_catalog,'business_items',v_business,
    'business_catalog',v_business_catalog,'completed_education',v_education,'server_time',now());
END;
$function$;

REVOKE ALL ON FUNCTION public.aurum_get_economy_state() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.aurum_get_economy_state() TO authenticated;

COMMIT;
