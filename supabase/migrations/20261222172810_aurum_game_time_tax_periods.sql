create table if not exists private.aurum_game_tax_clocks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  remaining_game_seconds numeric(12,3) not null default 180,
  last_heartbeat_at timestamptz not null default clock_timestamp(),
  speed numeric(4,1) not null default 1,
  paused boolean not null default false,
  period_count bigint not null default 0,
  updated_at timestamptz not null default clock_timestamp(),
  constraint aurum_game_tax_clock_remaining_check check (remaining_game_seconds > 0 and remaining_game_seconds <= 180),
  constraint aurum_game_tax_clock_speed_check check (speed in (1,2,5,10)),
  constraint aurum_game_tax_clock_period_check check (period_count >= 0)
);

alter table private.aurum_game_tax_clocks enable row level security;
revoke all on table private.aurum_game_tax_clocks from anon, authenticated, public;

create or replace function public.aurum_advance_tax_clock(p_speed numeric,p_paused boolean)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_clock private.aurum_game_tax_clocks%rowtype;
  v_tax private.aurum_tax_accounts%rowtype;
  v_elapsed numeric(12,3) := 0;
  v_remaining numeric(12,3);
  v_advanced numeric(12,3) := 0;
  v_penalty numeric(28,2) := 0;
  v_penalties_added numeric(28,2) := 0;
  v_periods integer := 0;
  v_request_id uuid;
begin
  if v_uid is null then raise exception 'Authentication required' using errcode='28000'; end if;
  if p_speed is null or p_speed not in (1,2,5,10) or p_paused is null then
    raise exception 'Invalid game clock state' using errcode='22023';
  end if;
  insert into private.aurum_game_tax_clocks(user_id) values(v_uid) on conflict(user_id) do nothing;
  select * into v_clock from private.aurum_game_tax_clocks where user_id=v_uid for update;
  v_elapsed := least(2::numeric,greatest(0::numeric,extract(epoch from (v_now-v_clock.last_heartbeat_at))::numeric));
  if not v_clock.paused then v_advanced := v_elapsed*v_clock.speed; end if;
  v_remaining := v_clock.remaining_game_seconds-v_advanced;
  insert into private.aurum_tax_accounts(user_id) values(v_uid) on conflict(user_id) do nothing;
  select * into v_tax from private.aurum_tax_accounts where user_id=v_uid for update;
  while v_remaining<=0 and v_periods<100 loop
    v_remaining:=v_remaining+180;
    v_clock.period_count:=v_clock.period_count+1;
    v_periods:=v_periods+1;
    if v_tax.accrued_tax>=0.01 then
      v_penalty:=pg_catalog.round(v_tax.accrued_tax*0.15,2);
      if v_penalty>=0.01 then
        v_tax.accrued_tax:=v_tax.accrued_tax+v_penalty;
        v_tax.penalties:=v_tax.penalties+v_penalty;
        v_penalties_added:=v_penalties_added+v_penalty;
        v_request_id:=(
          pg_catalog.substr(pg_catalog.md5(v_uid::text||':tax-period:'||v_clock.period_count::text),1,8)||'-'||
          pg_catalog.substr(pg_catalog.md5(v_uid::text||':tax-period:'||v_clock.period_count::text),9,4)||'-'||
          pg_catalog.substr(pg_catalog.md5(v_uid::text||':tax-period:'||v_clock.period_count::text),13,4)||'-'||
          pg_catalog.substr(pg_catalog.md5(v_uid::text||':tax-period:'||v_clock.period_count::text),17,4)||'-'||
          pg_catalog.substr(pg_catalog.md5(v_uid::text||':tax-period:'||v_clock.period_count::text),21,12)
        )::uuid;
        insert into private.aurum_tax_ledger(
          user_id,request_id,entry_type,amount_delta,balance_after,source_type,source_id,metadata,created_at
        ) values (
          v_uid,v_request_id,'penalty',v_penalty,v_tax.accrued_tax+v_tax.penalties,
          'tax_period',v_clock.period_count::text,
          pg_catalog.jsonb_build_object('period_count',v_clock.period_count,'penalty_rate',0.15,'taxable_base',v_tax.accrued_tax-v_penalty),v_now
        ) on conflict(user_id,request_id) do nothing;
      end if;
    end if;
  end loop;
  update private.aurum_tax_accounts set accrued_tax=v_tax.accrued_tax,penalties=v_tax.penalties,updated_at=v_now where user_id=v_uid;
  update private.aurum_game_tax_clocks
  set remaining_game_seconds=v_remaining,last_heartbeat_at=v_now,speed=p_speed,paused=p_paused,
      period_count=v_clock.period_count,updated_at=v_now
  where user_id=v_uid returning * into v_clock;
  return pg_catalog.jsonb_build_object(
    'ok',true,'remaining_game_seconds',v_clock.remaining_game_seconds,'period_count',v_clock.period_count,
    'speed',v_clock.speed,'paused',v_clock.paused,'elapsed_wall_seconds',v_elapsed,
    'advanced_game_seconds',v_advanced,'periods_completed',v_periods,'penalties_added',v_penalties_added,
    'accrued_tax',v_tax.accrued_tax,'penalties',v_tax.penalties,'total_due',v_tax.accrued_tax+v_tax.penalties,
    'overdue',v_tax.penalties>0,'server_time',v_now
  );
end;
$function$;

create or replace function public.aurum_get_tax_state()
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare
  v_uid uuid:=auth.uid();
  v_account private.aurum_tax_accounts%rowtype;
  v_clock private.aurum_game_tax_clocks%rowtype;
begin
  if v_uid is null then raise exception 'Authentication required' using errcode='28000'; end if;
  select * into v_account from private.aurum_tax_accounts where user_id=v_uid;
  select * into v_clock from private.aurum_game_tax_clocks where user_id=v_uid;
  return pg_catalog.jsonb_build_object(
    'ok',true,'initialized',v_account.user_id is not null,
    'accrued_tax',coalesce(v_account.accrued_tax,0),'penalties',coalesce(v_account.penalties,0),
    'total_due',coalesce(v_account.accrued_tax,0)+coalesce(v_account.penalties,0),
    'updated_at',v_account.updated_at,'remaining_game_seconds',coalesce(v_clock.remaining_game_seconds,180),
    'period_count',coalesce(v_clock.period_count,0),'speed',coalesce(v_clock.speed,1),
    'paused',coalesce(v_clock.paused,true),'overdue',coalesce(v_account.penalties,0)>0
  );
end;
$function$;

revoke all on function public.aurum_advance_tax_clock(numeric,boolean) from public,anon;
grant execute on function public.aurum_advance_tax_clock(numeric,boolean) to authenticated;
revoke all on function public.aurum_get_tax_state() from public,anon;
grant execute on function public.aurum_get_tax_state() to authenticated;
