alter table private.aurum_market_assets
  alter column base_price type double precision
  using base_price::double precision;

-- Preserve the client's unrounded slow-anchor update. Only the traded quote is rounded.
create or replace function private.aurum_market_tick()
returns jsonb language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_market private.aurum_market_state%rowtype;
  v_asset private.aurum_market_assets%rowtype;
  v_template private.aurum_market_event_templates%rowtype;
  v_event jsonb;
  v_tick bigint;
  v_z_market double precision;
  v_vol_mult double precision;
  v_drift double precision;
  v_v0 double precision;
  v_long_var double precision;
  v_sigma2 double precision;
  v_sigma double precision;
  v_rho double precision;
  v_z double precision;
  v_return double precision;
  v_omega double precision;
  v_next_price numeric(24,8);
  v_min_price double precision;
  v_max_price double precision;
  v_next_event integer;
  v_duration integer;
  v_updated integer := 0;
begin
  select * into v_market from private.aurum_market_state where singleton = true for update;
  if not found then raise exception 'AURUM market singleton is missing'; end if;
  v_tick := v_market.tick_count + 1;
  v_event := v_market.active_event;
  v_next_event := v_market.next_event_sec;

  if v_event is not null then
    if coalesce((v_event->>'remainingSec')::integer, 0) <= 1 then
      v_event := null;
      v_next_event := 36 + floor(pg_catalog.random() * 44)::integer;
    else
      v_event := pg_catalog.jsonb_set(v_event, '{remainingSec}',
        pg_catalog.to_jsonb((v_event->>'remainingSec')::integer - 1), true);
    end if;
  else
    v_next_event := v_next_event - 1;
    if v_next_event <= 0 then
      select * into v_template from private.aurum_market_event_templates order by pg_catalog.random() limit 1;
      v_duration := v_template.duration_min
        + floor(pg_catalog.random() * (v_template.duration_max - v_template.duration_min + 1))::integer;
      v_event := pg_catalog.jsonb_build_object(
        'id',v_template.event_id,'title',v_template.title,'desc',v_template.description,
        'targets',v_template.targets,'drift',v_template.drift,
        'volMult',v_template.volatility_multiplier,'tone',v_template.tone,'remainingSec',v_duration
      );
    end if;
  end if;

  v_z_market := private.aurum_market_rand_norm();
  for v_asset in
    select * from private.aurum_market_assets where is_active = true order by ticker for update
  loop
    v_vol_mult := 1.0;
    v_drift := 0.0;
    if v_event is not null and (
      v_event->'targets' = '"ALL"'::jsonb or ((v_event->'targets') ? v_asset.ticker)
    ) then
      v_vol_mult := coalesce((v_event->>'volMult')::double precision,1.0);
      v_drift := coalesce((v_event->>'drift')::double precision,0.0);
    end if;
    v_v0 := v_asset.volatility * v_vol_mult;
    v_long_var := v_v0 * v_v0;
    v_sigma2 := case when v_asset.sigma2 > 0 then v_asset.sigma2 else v_long_var end;
    v_sigma := pg_catalog.sqrt(v_sigma2);
    v_rho := case when v_asset.ticker = 'BTC' then 0.86 else 0.62 end;
    v_z := v_rho * v_z_market + pg_catalog.sqrt(1.0-v_rho*v_rho) * private.aurum_market_rand_norm();
    v_return := v_drift - 0.5*v_sigma2 + v_sigma*v_z;
    v_return := v_return + 0.006*pg_catalog.ln(v_asset.base_price/v_asset.current_price);
    if pg_catalog.random() < 0.0035 then
      v_return := v_return + v_sigma*3.5*private.aurum_market_rand_norm();
    end if;
    if v_asset.order_flow <> 0 then v_return := v_return + v_asset.order_flow; end if;
    v_return := least(v_v0*9.0,greatest(-v_v0*9.0,v_return));
    v_omega := v_long_var*(1.0-0.09-0.88);
    v_sigma2 := least(v_long_var*9.0,greatest(v_long_var*0.25,
      v_omega+0.09*v_return*v_return+0.88*v_sigma2));
    v_min_price := greatest(v_asset.initial_price::double precision*0.08,1e-8);
    v_max_price := v_asset.initial_price::double precision*18.0;
    v_next_price := private.aurum_market_round_price(least(v_max_price,greatest(v_min_price,
      v_asset.current_price::double precision*pg_catalog.exp(v_return))));
    update private.aurum_market_assets
    set previous_price=current_price,
        current_price=v_next_price,
        base_price=base_price*0.9992+v_next_price::double precision*0.0008,
        sigma2=v_sigma2,
        order_flow=case when pg_catalog.abs(v_asset.order_flow*0.5)<1e-6 then 0 else v_asset.order_flow*0.5 end,
        updated_at=pg_catalog.clock_timestamp()
    where ticker=v_asset.ticker;
    v_updated:=v_updated+1;
  end loop;
  update private.aurum_market_state
  set tick_count=v_tick,next_event_sec=v_next_event,active_event=v_event,
      last_tick_at=pg_catalog.clock_timestamp(),updated_at=pg_catalog.clock_timestamp()
  where singleton=true;
  return pg_catalog.jsonb_build_object('ok',true,'tick_count',v_tick,'updated_assets',v_updated,'active_event',v_event);
end;
$$;