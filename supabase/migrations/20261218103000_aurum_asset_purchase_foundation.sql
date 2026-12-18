BEGIN;
CREATE TABLE IF NOT EXISTS public.aurum_player_progress (
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 level integer NOT NULL DEFAULT 1 CHECK(level>=1),
 xp bigint NOT NULL DEFAULT 0 CHECK(xp>=0),
 prestige integer NOT NULL DEFAULT 0 CHECK(prestige>=0),
 updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.aurum_player_progress(user_id) SELECT id FROM auth.users ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS public.aurum_game_catalog (
 asset_type text NOT NULL CHECK(asset_type IN ('real_estate','property')),
 asset_id text NOT NULL,
 base_price numeric(28,10) NOT NULL CHECK(base_price>0),
 required_level integer NOT NULL DEFAULT 1 CHECK(required_level>=1),
 catalog_data jsonb NOT NULL DEFAULT '{}'::jsonb CHECK(jsonb_typeof(catalog_data)='object'),
 active boolean NOT NULL DEFAULT true,
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(asset_type,asset_id)
);
INSERT INTO public.aurum_game_catalog(asset_type,asset_id,base_price,required_level,catalog_data) VALUES
('real_estate','studio',140000,1,'{"name":"Студия в деловом квартале","type":"res","location":"Центр города","rent":95,"upkeep":14,"prestige":20,"childCap":1,"happyFloor":40}'),
('real_estate','apartments',480000,3,'{"name":"Апартаменты бизнес-класса","type":"res","location":"Набережная","rent":310,"upkeep":42,"prestige":55,"childCap":2,"happyFloor":50}'),
('real_estate','townhouse',1350000,5,'{"name":"Таунхаус в закрытом парке","type":"res","location":"Тихий пригород","rent":820,"upkeep":110,"prestige":120,"childCap":3,"happyFloor":60}'),
('real_estate','office_floor',3200000,6,'{"name":"Офисный этаж класса А","type":"com","location":"Финансовый сити","rent":2250,"upkeep":280,"prestige":160,"childCap":0,"happyFloor":0}'),
('real_estate','penthouse',7500000,9,'{"name":"Пентхаус с террасой","type":"res","location":"Дубай / Марина","rent":4400,"upkeep":580,"prestige":340,"childCap":4,"happyFloor":70}'),
('real_estate','villa',22000000,12,'{"name":"Вилла на побережье","type":"res","location":"Лазурный берег","rent":12200,"upkeep":1550,"prestige":750,"childCap":5,"happyFloor":80}'),
('real_estate','boutique_mall',68000000,15,'{"name":"Торговая галерея «Пассаж»","type":"com","location":"Милан","rent":44000,"upkeep":5200,"prestige":1300,"childCap":0,"happyFloor":0}'),
('real_estate','aurum_tower',260000000,19,'{"name":"Небоскрёб AURUM Tower","type":"com","location":"Сингапур","rent":165000,"upkeep":18500,"prestige":3200,"childCap":0,"happyFloor":0}'),
('real_estate','private_island',520000000,23,'{"name":"Частный остров «Аурелия»","type":"res","location":"Сейшелы","rent":260000,"upkeep":32000,"prestige":6000,"childCap":6,"happyFloor":90}'),
('property','chrono_watch',24000,1,'{"name":"Швейцарский хронограф","category":"watches","upkeep":0,"prestige":12,"resaleBase":0.90,"appreciates":true,"bonus":{"xpMult":0.03}}'),
('property','gold_tourb',290000,4,'{"name":"Золотой турбийон","category":"watches","upkeep":0,"prestige":65,"resaleBase":0.94,"appreciates":true,"bonus":{"companyMult":0.03}}'),
('property','gold_bullion',1250000,6,'{"name":"Резерв золотых слитков","category":"watches","upkeep":45,"prestige":145,"resaleBase":0.97,"appreciates":true,"bonus":{"feeRed":0.03,"companyMult":0.02}}'),
('property','diamond_set',3800000,9,'{"name":"Коллекция редких алмазов","category":"watches","upkeep":120,"prestige":280,"resaleBase":0.95,"appreciates":true,"bonus":{"companyMult":0.05}}'),
('property','exec_sedan',165000,2,'{"name":"Бизнес-седан S-класса","category":"cars","upkeep":18,"prestige":35,"resaleBase":0.78,"appreciates":false,"bonus":{"xpMult":0.05}}'),
('property','lux_suv',340000,3,'{"name":"Флагманский внедорожник","category":"cars","upkeep":32,"prestige":60,"resaleBase":0.80,"appreciates":false,"bonus":{"rentMult":0.04,"xpMult":0.02}}'),
('property','gt_coupe',620000,5,'{"name":"Спорткупе Gran Turismo","category":"cars","upkeep":55,"prestige":95,"resaleBase":0.80,"appreciates":false,"bonus":{"companyMult":0.04}}'),
('property','hypercar',4600000,10,'{"name":"Лимитированный гиперкар","category":"cars","upkeep":260,"prestige":320,"resaleBase":0.88,"appreciates":true,"bonus":{"xpMult":0.08}}'),
('property','vip_heli',9500000,11,'{"name":"Деловой вертолёт","category":"aviation","upkeep":650,"prestige":480,"resaleBase":0.80,"appreciates":false,"bonus":{"rentMult":0.08}}'),
('property','sailing_yacht',24000000,13,'{"name":"Круизная яхта 42 метра","category":"aviation","upkeep":1450,"prestige":860,"resaleBase":0.83,"appreciates":false,"bonus":{"xpMult":0.09,"companyMult":0.06}}'),
('property','private_jet',64000000,15,'{"name":"Дальнемагистральный джет","category":"aviation","upkeep":3400,"prestige":1450,"resaleBase":0.82,"appreciates":false,"bonus":{"companyMult":0.12,"feeRed":0.05}}'),
('property','superyacht',185000000,19,'{"name":"Суперъяхта 95 метров","category":"aviation","upkeep":9500,"prestige":3200,"resaleBase":0.82,"appreciates":false,"bonus":{"companyMult":0.16,"xpMult":0.12}}'),
('property','wine_cellar',420000,4,'{"name":"Винный погреб Grand Cru","category":"art","upkeep":15,"prestige":75,"resaleBase":0.93,"appreciates":true,"bonus":{"xpMult":0.04}}'),
('property','marble_statue',2400000,8,'{"name":"Античная мраморная скульптура","category":"art","upkeep":70,"prestige":210,"resaleBase":0.95,"appreciates":true,"bonus":{"rentMult":0.06,"xpMult":0.04}}'),
('property','modern_art',18500000,13,'{"name":"Полотно мастера модернизма","category":"art","upkeep":240,"prestige":820,"resaleBase":0.96,"appreciates":true,"bonus":{"rentMult":0.10,"companyMult":0.05}}'),
('property','imperial_vault',320000000,22,'{"name":"Частное собрание искусства","category":"art","upkeep":2800,"prestige":4800,"resaleBase":0.97,"appreciates":true,"bonus":{"companyMult":0.20,"feeRed":0.06}}')
ON CONFLICT(asset_type,asset_id) DO UPDATE SET base_price=EXCLUDED.base_price,required_level=EXCLUDED.required_level,catalog_data=EXCLUDED.catalog_data,active=true,updated_at=now();

CREATE TABLE IF NOT EXISTS public.aurum_owned_assets (
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 asset_type text NOT NULL,
 asset_id text NOT NULL,
 acquisition_price numeric(28,10) NOT NULL CHECK(acquisition_price>0),
 renovation_level integer NOT NULL DEFAULT 0 CHECK(renovation_level>=0),
 value_multiplier numeric(12,6) NOT NULL DEFAULT 1 CHECK(value_multiplier>0),
 is_residence boolean NOT NULL DEFAULT false,
 acquired_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,asset_type,asset_id),
 FOREIGN KEY(asset_type,asset_id) REFERENCES public.aurum_game_catalog(asset_type,asset_id)
);
CREATE TABLE IF NOT EXISTS public.aurum_wallet_ledger (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 request_id uuid NOT NULL,
 entry_type text NOT NULL CHECK(entry_type IN ('asset_purchase','asset_sale','asset_renovation')),
 amount_delta numeric(28,10) NOT NULL CHECK(amount_delta<>0),
 balance_after numeric(28,10) NOT NULL CHECK(balance_after>=0),
 asset_type text,
 asset_id text,
 metadata jsonb NOT NULL DEFAULT '{}'::jsonb CHECK(jsonb_typeof(metadata)='object'),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(user_id,request_id)
);
CREATE INDEX IF NOT EXISTS aurum_owned_assets_user_idx ON public.aurum_owned_assets(user_id,asset_type);
CREATE INDEX IF NOT EXISTS aurum_wallet_ledger_user_created_idx ON public.aurum_wallet_ledger(user_id,created_at DESC);

ALTER TABLE public.aurum_player_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aurum_game_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aurum_owned_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aurum_wallet_ledger ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS aurum_progress_read_own ON public.aurum_player_progress;
CREATE POLICY aurum_progress_read_own ON public.aurum_player_progress FOR SELECT TO authenticated USING(auth.uid()=user_id);
DROP POLICY IF EXISTS aurum_catalog_public_read ON public.aurum_game_catalog;
CREATE POLICY aurum_catalog_public_read ON public.aurum_game_catalog FOR SELECT TO anon,authenticated USING(active);
DROP POLICY IF EXISTS aurum_owned_assets_read_own ON public.aurum_owned_assets;
CREATE POLICY aurum_owned_assets_read_own ON public.aurum_owned_assets FOR SELECT TO authenticated USING(auth.uid()=user_id);
DROP POLICY IF EXISTS aurum_wallet_ledger_read_own ON public.aurum_wallet_ledger;
CREATE POLICY aurum_wallet_ledger_read_own ON public.aurum_wallet_ledger FOR SELECT TO authenticated USING(auth.uid()=user_id);
REVOKE ALL ON public.aurum_player_progress,public.aurum_game_catalog,public.aurum_owned_assets,public.aurum_wallet_ledger FROM anon,authenticated;
GRANT SELECT ON public.aurum_player_progress,public.aurum_owned_assets,public.aurum_wallet_ledger TO authenticated;
GRANT SELECT ON public.aurum_game_catalog TO anon,authenticated;

CREATE OR REPLACE FUNCTION public.aurum_purchase_asset(p_asset_type text,p_asset_id text,p_request_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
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
 SELECT * INTO v_item FROM public.aurum_game_catalog WHERE asset_type=p_asset_type AND asset_id=p_asset_id AND active=true FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Asset not found or inactive' USING ERRCODE='P0002'; END IF;
 IF v_progress.level<v_item.required_level THEN
  RAISE EXCEPTION 'Level requirement not met' USING ERRCODE='42501',DETAIL=jsonb_build_object('required_level',v_item.required_level,'current_level',v_progress.level)::text;
 END IF;
 INSERT INTO public.aurum_wallets(user_id,cash,locked_cash) VALUES(v_uid,25000,0) ON CONFLICT(user_id) DO NOTHING;
 SELECT * INTO v_wallet FROM public.aurum_wallets WHERE user_id=v_uid FOR UPDATE;
 v_price:=v_item.base_price;
 IF v_wallet.cash<v_price THEN
  RAISE EXCEPTION 'Insufficient funds' USING ERRCODE='P0001',DETAIL=jsonb_build_object('required',v_price,'available',v_wallet.cash)::text;
 END IF;
 IF EXISTS(SELECT 1 FROM public.aurum_owned_assets WHERE user_id=v_uid AND asset_type=p_asset_type AND asset_id=p_asset_id) THEN
  RAISE EXCEPTION 'Asset already owned' USING ERRCODE='23505';
 END IF;
 v_factor:=CASE WHEN p_asset_type='real_estate' THEN 0.45 ELSE 0.35 END;
 v_xp:=CASE WHEN p_asset_type='real_estate' THEN LEAST(2200,GREATEST(90,floor(sqrt(v_price)*v_factor)::integer)) ELSE LEAST(1800,GREATEST(50,floor(sqrt(v_price)*v_factor)::integer)) END;
 INSERT INTO public.aurum_owned_assets(user_id,asset_type,asset_id,acquisition_price) VALUES(v_uid,p_asset_type,p_asset_id,v_price);
 UPDATE public.aurum_wallets SET cash=cash-v_price,updated_at=now() WHERE user_id=v_uid RETURNING * INTO v_wallet;
 UPDATE public.aurum_player_progress SET xp=xp+v_xp,updated_at=now() WHERE user_id=v_uid RETURNING * INTO v_progress;
 v_receipt:=jsonb_build_object('ok',true,'asset_type',p_asset_type,'asset_id',p_asset_id,'price',v_price,'cash',v_wallet.cash,'xp_awarded',v_xp,'level',v_progress.level,'already_processed',false);
 INSERT INTO public.aurum_wallet_ledger(user_id,request_id,entry_type,amount_delta,balance_after,asset_type,asset_id,metadata)
 VALUES(v_uid,p_request_id,'asset_purchase',-v_price,v_wallet.cash,p_asset_type,p_asset_id,jsonb_build_object('receipt',v_receipt));
 RETURN v_receipt;
END;
$function$;
REVOKE ALL ON FUNCTION public.aurum_purchase_asset(text,text,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.aurum_purchase_asset(text,text,uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.aurum_get_wallet()
RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path TO ''
AS $function$ SELECT private.aurum_get_wallet(25000::numeric); $function$;
COMMIT;