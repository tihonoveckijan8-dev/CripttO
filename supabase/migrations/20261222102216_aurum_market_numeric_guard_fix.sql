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
create or replace function private.aurum_market_round_price(p_value double precision)
returns numeric language plpgsql immutable security invoker set search_path=''
as $$
declare v_scale integer;
begin
 if p_value is null or not (p_value>0) or not (p_value<'Infinity'::double precision) then return 0; end if;
 v_scale:=case when p_value>=100 then 2 when p_value>=1 then 4 when p_value>=0.01 then 5 else 8 end;
 return pg_catalog.round(p_value::numeric,v_scale);
end; $$;