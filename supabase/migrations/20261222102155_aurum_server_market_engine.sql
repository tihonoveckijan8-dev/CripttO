-- Phase 8C.2A: server-authoritative global market engine
-- Applies only to CRIPTO-AURUM-V2.

create extension if not exists pg_cron with schema pg_catalog;

create table if not exists private.aurum_market_state (
  singleton boolean primary key default true check (singleton),
  tick_count bigint not null default 0 check (tick_count >= 0),
  next_event_sec integer not null default 50 check (next_event_sec >= 0),
  active_event jsonb,
  last_tick_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists private.aurum_market_assets (
  ticker text primary key check (ticker ~ '^[A-Z0-9]{1,10}$'),
  asset_name text not null,
  symbol text not null,
  initial_price numeric(24,8) not null check (initial_price > 0),
  current_price numeric(24,8) not null check (current_price > 0),
  base_price numeric(24,8) not null check (base_price > 0),
  volatility double precision not null check (volatility > 0),
  supply numeric(30,0) not null check (supply > 0),
  volume_24h numeric(30,2) not null default 0 check (volume_24h >= 0),
  sigma2 double precision not null check (sigma2 > 0),
  order_flow double precision not null default 0,
  previous_price numeric(24,8) not null check (previous_price > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists private.aurum_market_event_templates (
  event_id text primary key,
  title text not null,
  description text not null,
  targets jsonb not null,
  drift double precision not null,
  volatility_multiplier double precision not null check (volatility_multiplier > 0),
  tone text not null check (tone in ('pos','neg','neu')),
  duration_min integer not null check (duration_min > 0),
  duration_max integer not null check (duration_max >= duration_min)
);

alter table private.aurum_market_state enable row level security;
alter table private.aurum_market_assets enable row level security;
alter table private.aurum_market_event_templates enable row level security;
revoke all on private.aurum_market_state from public, anon, authenticated, service_role;
revoke all on private.aurum_market_assets from public, anon, authenticated, service_role;
revoke all on private.aurum_market_event_templates from public, anon, authenticated, service_role;

insert into private.aurum_market_state(singleton,tick_count,next_event_sec)
values(true,0,50) on conflict(singleton) do nothing;

insert into private.aurum_market_assets
(ticker,asset_name,symbol,initial_price,current_price,base_price,volatility,supply,volume_24h,sigma2,order_flow,previous_price)
values
('BTC','Bitcoin','₿',92400,92400,92400,0.0042,21000000,36400000000,0.0042*0.0042,0,92400),
('ETH','Ethereum','Ξ',3840,3840,3840,0.0052,120200000,16800000000,0.0052*0.0052,0,3840),
('SOL','Solana','◎',198.50,198.50,198.50,0.0078,580000000,4650000000,0.0078*0.0078,0,198.50),
('BNB','BNB','◆',665,665,665,0.0048,147500000,1920000000,0.0048*0.0048,0,665),
('XRP','XRP','✕',1.84,1.84,1.84,0.0068,100000000000,2850000000,0.0068*0.0068,0,1.84),
('DOGE','Dogecoin','Ð',0.285,0.285,0.285,0.0102,145000000000,1950000000,0.0102*0.0102,0,0.285),
('ADA','Cardano','₳',0.784,0.784,0.784,0.0072,45000000000,690000000,0.0072*0.0072,0,0.784),
('AVAX','Avalanche','▲',42.60,42.60,42.60,0.0082,443000000,640000000,0.0082*0.0082,0,42.60),
('TON','Toncoin','◈',6.95,6.95,6.95,0.0075,5100000000,480000000,0.0075*0.0075,0,6.95),
('DOT','Polkadot','●',8.42,8.42,8.42,0.0074,1460000000,310000000,0.0074*0.0074,0,8.42)
on conflict(ticker) do nothing;

insert into private.aurum_market_event_templates
(event_id,title,description,targets,drift,volatility_multiplier,tone,duration_min,duration_max)
values
('institutional_inflow','Институциональный приток','Крупные фонды наращивают позиции в лидерах рынка.','["BTC","ETH"]',0.0024,1.25,'pos',25,42),
('l1_protocol_updates','Обновление протоколов L1','Рост интереса к высокопроизводительным сетям.','["SOL","AVAX","TON","ADA","DOT"]',0.0022,1.25,'pos',24,38),
('macro_optimism','Макро-оптимизм на рынках','Снижение ставок поддерживает спрос на рисковые активы.','"ALL"',0.0015,1.15,'pos',26,40),
('corporate_btc_buy','Корпоративная закупка BTC','Публичные компании пополняют казначейские резервы.','["BTC"]',0.0030,1.30,'pos',22,34),
('payment_token_boom','Бум платёжных токенов','Банки тестируют расчёты на базе быстрых сетей.','["XRP","TON","BNB"]',0.0025,1.28,'pos',22,34),
('profit_taking','Фиксация прибыли','Участники рынка частично закрывают длинные позиции.','"ALL"',-0.0014,1.20,'neg',22,36),
('altcoin_cooldown','Охлаждение альткоинов','Капитал временно перетекает из альткоинов в резервы.','["SOL","DOGE","ADA","AVAX","DOT","XRP"]',-0.0020,1.25,'neg',22,35),
('regulatory_pause','Регуляторная пауза','Осторожная реакция рынка на обсуждение нормативов.','["BTC","ETH","BNB","XRP"]',-0.0018,1.20,'neg',20,32),
('high_volatility','Повышенная волатильность','Крупная экспирация опционов расширяет колебания.','"ALL"',0.0001,1.55,'neu',24,36)
on conflict(event_id) do update set title=excluded.title,description=excluded.description,
 targets=excluded.targets,drift=excluded.drift,volatility_multiplier=excluded.volatility_multiplier,
 tone=excluded.tone,duration_min=excluded.duration_min,duration_max=excluded.duration_max;

create or replace function private.aurum_market_rand_norm()
returns double precision language plpgsql volatile security invoker set search_path=''
as $$
declare u double precision; v double precision; z double precision;
begin
 u:=pg_catalog.random(); while u=0 loop u:=pg_catalog.random(); end loop;
 v:=pg_catalog.random(); while v=0 loop v:=pg_catalog.random(); end loop;
 z:=pg_catalog.sqrt(-2.0*pg_catalog.ln(u))*pg_catalog.cos(6.283185307179586*v);
 return pg_catalog.least(3.0,pg_catalog.greatest(-3.0,z));
end; $$;
revoke all on function private.aurum_market_rand_norm() from public,anon,authenticated,service_role;

create or replace function private.aurum_market_round_price(p_value double precision)
returns numeric language plpgsql immutable security invoker set search_path=''
as $$
declare v_scale integer;
begin
 if p_value is null or not (p_value>0) or not pg_catalog.isfinite(p_value) then return 0; end if;
 v_scale:=case when p_value>=100 then 2 when p_value>=1 then 4 when p_value>=0.01 then 5 else 8 end;
 return pg_catalog.round(p_value::numeric,v_scale);
end; $$;
revoke all on function private.aurum_market_round_price(double precision) from public,anon,authenticated,service_role;

create or replace function private.aurum_market_tick()
returns jsonb language plpgsql volatile security definer set search_path=''
as $$
declare
 m private.aurum_market_state%rowtype; a private.aurum_market_assets%rowtype;
 t private.aurum_market_event_templates%rowtype; e jsonb; n bigint; z_market double precision;
 vm double precision; d double precision; v0 double precision; lv double precision;
 s2 double precision; sig double precision; rho double precision; z double precision;
 r double precision; om double precision; np numeric(24,8); minp double precision;
 maxp double precision; ne integer; dur integer; changed integer:=0;
begin
 select * into m from private.aurum_market_state where singleton=true for update;
 if not found then raise exception 'AURUM market singleton is missing'; end if;
 n:=m.tick_count+1; e:=m.active_event; ne:=m.next_event_sec;
 if e is not null then
  if coalesce((e->>'remainingSec')::integer,0)<=1 then
   e:=null; ne:=36+pg_catalog.floor(pg_catalog.random()*44)::integer;
  else
   e:=pg_catalog.jsonb_set(e,'{remainingSec}',pg_catalog.to_jsonb((e->>'remainingSec')::integer-1),true);
  end if;
 else
  ne:=ne-1;
  if ne<=0 then
   select * into t from private.aurum_market_event_templates order by pg_catalog.random() limit 1;
   dur:=t.duration_min+pg_catalog.floor(pg_catalog.random()*(t.duration_max-t.duration_min+1))::integer;
   e:=pg_catalog.jsonb_build_object('id',t.event_id,'title',t.title,'desc',t.description,
    'targets',t.targets,'drift',t.drift,'volMult',t.volatility_multiplier,'tone',t.tone,'remainingSec',dur);
  end if;
 end if;
 z_market:=private.aurum_market_rand_norm();
 for a in select * from private.aurum_market_assets where is_active=true order by ticker for update loop
  vm:=1; d:=0;
  if e is not null and (e->'targets'='"ALL"'::jsonb or (e->'targets')?a.ticker) then
   vm:=coalesce((e->>'volMult')::double precision,1); d:=coalesce((e->>'drift')::double precision,0);
  end if;
  v0:=a.volatility*vm; lv:=v0*v0; s2:=case when a.sigma2>0 then a.sigma2 else lv end;
  sig:=pg_catalog.sqrt(s2); rho:=case when a.ticker='BTC' then 0.86 else 0.62 end;
  z:=rho*z_market+pg_catalog.sqrt(1-rho*rho)*private.aurum_market_rand_norm();
  r:=d-0.5*s2+sig*z+0.006*pg_catalog.ln(a.base_price/a.current_price);
  if pg_catalog.random()<0.0035 then r:=r+sig*3.5*private.aurum_market_rand_norm(); end if;
  if a.order_flow<>0 then r:=r+a.order_flow; end if;
  r:=pg_catalog.least(v0*9,pg_catalog.greatest(-v0*9,r));
  om:=lv*(1-0.09-0.88);
  s2:=pg_catalog.least(lv*9,pg_catalog.greatest(lv*0.25,om+0.09*r*r+0.88*s2));
  minp:=pg_catalog.greatest(a.initial_price::double precision*0.08,1e-8);
  maxp:=a.initial_price::double precision*18;
  np:=private.aurum_market_round_price(pg_catalog.least(maxp,pg_catalog.greatest(minp,a.current_price::double precision*pg_catalog.exp(r))));
  update private.aurum_market_assets set previous_price=current_price,current_price=np,
   base_price=private.aurum_market_round_price(base_price::double precision*0.9992+np::double precision*0.0008),
   sigma2=s2,order_flow=case when pg_catalog.abs(a.order_flow*0.5)<1e-6 then 0 else a.order_flow*0.5 end,
   updated_at=pg_catalog.clock_timestamp() where ticker=a.ticker;
  changed:=changed+1;
 end loop;
 update private.aurum_market_state set tick_count=n,next_event_sec=ne,active_event=e,
  last_tick_at=pg_catalog.clock_timestamp(),updated_at=pg_catalog.clock_timestamp() where singleton=true;
 return pg_catalog.jsonb_build_object('ok',true,'tick_count',n,'updated_assets',changed,'active_event',e);
end; $$;
revoke all on function private.aurum_market_tick() from public,anon,authenticated,service_role;

create or replace function public.aurum_get_market_snapshot()
returns jsonb language plpgsql stable security definer set search_path=''
as $$
declare result jsonb;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 select pg_catalog.jsonb_build_object('tick_count',s.tick_count,'server_time',pg_catalog.clock_timestamp(),
  'last_tick_at',s.last_tick_at,'event',s.active_event,
  'assets',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
   'ticker',a.ticker,'name',a.asset_name,'symbol',a.symbol,'price',a.current_price,
   'previous_price',a.previous_price,'initial_price',a.initial_price,'volatility',a.volatility,
   'supply',a.supply,'volume_24h',a.volume_24h,'is_active',a.is_active) order by a.ticker)
   from private.aurum_market_assets a where a.is_active=true),'[]'::jsonb))
 into result from private.aurum_market_state s where s.singleton=true;
 return result;
end; $$;
revoke all on function public.aurum_get_market_snapshot() from public,anon;
grant execute on function public.aurum_get_market_snapshot() to authenticated;

do $$
declare jid bigint;
begin
 select jobid into jid from cron.job where jobname='aurum-market-tick';
 if jid is not null then perform cron.unschedule(jid); end if;
 perform cron.schedule('aurum-market-tick','1 second','select private.aurum_market_tick();');
end; $$;
