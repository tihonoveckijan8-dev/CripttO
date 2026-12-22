-- Correct PostgreSQL LEAST/GREATEST expressions and keep market tick math double precision.
create or replace function private.aurum_market_rand_norm()
returns double precision language plpgsql volatile security invoker set search_path=''
as $$
declare u double precision; v double precision; z double precision;
begin
 u:=pg_catalog.random(); while u=0 loop u:=pg_catalog.random(); end loop;
 v:=pg_catalog.random(); while v=0 loop v:=pg_catalog.random(); end loop;
 z:=pg_catalog.sqrt(-2.0::double precision*pg_catalog.ln(u))*pg_catalog.cos(6.283185307179586::double precision*v);
 return least(3.0::double precision,greatest(-3.0::double precision,z));
end; $$;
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
  r:=least(v0*9,greatest(-v0*9,r));
  om:=lv*(1-0.09-0.88);
  s2:=least(lv*9,greatest(lv*0.25,om+0.09*r*r+0.88*s2));
  minp:=greatest(a.initial_price::double precision*0.08,1e-8);
  maxp:=a.initial_price::double precision*18;
  np:=private.aurum_market_round_price(least(maxp,greatest(minp,a.current_price::double precision*pg_catalog.exp(r))));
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