create table if not exists public.aurum_crypto_positions (
  user_id uuid not null references auth.users(id) on delete cascade,
  ticker text not null check (ticker ~ '^[A-Z0-9]{1,10}$'),
  quantity numeric(28,8) not null check (quantity > 0),
  avg_price numeric(28,12) not null check (avg_price > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, ticker)
);

create table if not exists public.aurum_crypto_trades (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  side text not null check (side in ('buy','sell')),
  ticker text not null check (ticker ~ '^[A-Z0-9]{1,10}$'),
  quantity numeric(28,8) not null check (quantity > 0),
  execution_price numeric(28,8) not null check (execution_price > 0),
  gross_amount numeric(28,2) not null check (gross_amount >= 0.01),
  fee_amount numeric(28,2) not null check (fee_amount >= 0),
  fee_rate numeric(12,8) not null check (fee_rate >= 0),
  net_amount numeric(28,2) not null check (net_amount >= 0),
  realized_pnl numeric(28,2),
  receipt jsonb not null check (jsonb_typeof(receipt) = 'object'),
  created_at timestamptz not null default now(),
  constraint aurum_crypto_trades_user_request_key unique(user_id, request_id)
);

create index if not exists aurum_crypto_trades_user_created_idx
  on public.aurum_crypto_trades(user_id, created_at desc);

alter table public.aurum_crypto_positions enable row level security;
alter table public.aurum_crypto_trades enable row level security;

drop policy if exists aurum_crypto_positions_select_own on public.aurum_crypto_positions;
create policy aurum_crypto_positions_select_own
  on public.aurum_crypto_positions for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists aurum_crypto_trades_select_own on public.aurum_crypto_trades;
create policy aurum_crypto_trades_select_own
  on public.aurum_crypto_trades for select to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.aurum_crypto_positions from public, anon, authenticated;
revoke all on public.aurum_crypto_trades from public, anon, authenticated;
grant select on public.aurum_crypto_positions to authenticated;
grant select on public.aurum_crypto_trades to authenticated;

alter table public.aurum_wallet_ledger
  drop constraint if exists aurum_wallet_ledger_entry_type_check;
alter table public.aurum_wallet_ledger
  add constraint aurum_wallet_ledger_entry_type_check
  check (entry_type = any (array[
    'asset_purchase','asset_sale','asset_renovation','business_purchase',
    'staff_hire','staff_fire','staff_train','cashflow_accrual',
    'crypto_buy','crypto_sell'
  ]::text[]));

create or replace function public.aurum_execute_crypto_trade(
  p_ticker text,
  p_side text,
  p_quantity numeric,
  p_request_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_wallet public.aurum_wallets%rowtype;
  v_asset private.aurum_market_assets%rowtype;
  v_position public.aurum_crypto_positions%rowtype;
  v_existing public.aurum_crypto_trades%rowtype;
  v_qty numeric(28,8);
  v_price numeric(28,8);
  v_fee_rate numeric(12,8);
  v_gross numeric(28,2);
  v_fee numeric(28,2);
  v_total numeric(28,2);
  v_realized numeric(28,2);
  v_new_qty numeric(28,8);
  v_remaining numeric(28,8);
  v_avg_price numeric(28,12);
  v_xp integer;
  v_progress jsonb;
  v_receipt jsonb;
  v_ledger_type text;
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode='28000';
  end if;
  if p_request_id is null then
    raise exception 'Request ID is required' using errcode='22023';
  end if;
  if p_ticker is null or p_ticker !~ '^[A-Z0-9]{1,10}$' then
    raise exception 'Invalid ticker' using errcode='22023';
  end if;
  if p_side not in ('buy','sell') then
    raise exception 'Invalid trade side' using errcode='22023';
  end if;
  if p_quantity is null or p_quantity <= 0 or p_quantity > 1000000000000 then
    raise exception 'Invalid trade quantity' using errcode='22023';
  end if;

  insert into public.aurum_wallets(user_id,cash,locked_cash)
  values(v_uid,25000,0) on conflict(user_id) do nothing;
  select * into v_wallet
  from public.aurum_wallets
  where user_id=v_uid
  for update;

  select * into v_existing
  from public.aurum_crypto_trades
  where user_id=v_uid and request_id=p_request_id;
  if found then
    return v_existing.receipt || jsonb_build_object('replayed',true);
  end if;

  select * into v_asset
  from private.aurum_market_assets
  where ticker=p_ticker and is_active=true
  for share;
  if not found then
    raise exception 'Asset is not available for trading' using errcode='P0002';
  end if;

  v_qty := round(p_quantity,8);
  if v_qty <= 0 then
    raise exception 'Trade quantity is below supported precision' using errcode='22023';
  end if;
  v_price := round(v_asset.current_price,8);

  select coalesce(max(quantity),0) into v_new_qty
  from public.aurum_player_business_items
  where user_id=v_uid and item_type='upgrade' and item_id='order_opt';

  v_fee_rate := greatest(0.0004::numeric,
    0.0035::numeric * greatest(0.14::numeric,1-(v_new_qty::numeric*0.07)));

  v_gross := round(v_qty*v_price,2);
  if v_gross < 0.01 then
    raise exception 'Minimum trade amount is $0.01' using errcode='22023';
  end if;
  v_fee := round(v_gross*v_fee_rate,2);

  if p_side='buy' then
    v_total := round(v_gross+v_fee,2);
    if v_total > v_wallet.cash then
      raise exception 'Insufficient cash balance' using errcode='22023';
    end if;

    select * into v_position
    from public.aurum_crypto_positions
    where user_id=v_uid and ticker=p_ticker
    for update;

    v_new_qty := round(coalesce(v_position.quantity,0)+v_qty,8);
    if v_new_qty <= 0 then
      raise exception 'Invalid resulting position quantity' using errcode='22023';
    end if;
    v_avg_price := round(
      (coalesce(v_position.quantity,0)*coalesce(v_position.avg_price,0)+v_total)/v_new_qty,
      12
    );

    update public.aurum_wallets
    set cash=round(cash-v_total,2),updated_at=now()
    where user_id=v_uid
    returning * into v_wallet;

    insert into public.aurum_crypto_positions(user_id,ticker,quantity,avg_price,updated_at)
    values(v_uid,p_ticker,v_new_qty,v_avg_price,now())
    on conflict(user_id,ticker) do update
      set quantity=excluded.quantity,avg_price=excluded.avg_price,updated_at=now();

    v_realized := null;
    v_ledger_type := 'crypto_buy';
    v_xp := greatest(2,least(140,floor(sqrt(v_gross::double precision)*0.45)::integer));
  else
    select * into v_position
    from public.aurum_crypto_positions
    where user_id=v_uid and ticker=p_ticker
    for update;
    if not found or v_position.quantity <= 0 then
      raise exception 'No position available to sell' using errcode='P0002';
    end if;

    if abs(v_qty-v_position.quantity) <= greatest(v_position.quantity*0.0000001,0.00000001) then
      v_qty := v_position.quantity;
    end if;
    if v_qty > v_position.quantity then
      raise exception 'Insufficient asset quantity' using errcode='22023';
    end if;

    v_total := greatest(0,round(v_gross-v_fee,2));
    v_realized := round(v_total-(v_position.avg_price*v_qty),2);
    v_remaining := round(v_position.quantity-v_qty,8);

    update public.aurum_wallets
    set cash=round(cash+v_total,2),updated_at=now()
    where user_id=v_uid
    returning * into v_wallet;

    if v_remaining <= 0.00000001 then
      delete from public.aurum_crypto_positions
      where user_id=v_uid and ticker=p_ticker;
    else
      update public.aurum_crypto_positions
      set quantity=v_remaining,updated_at=now()
      where user_id=v_uid and ticker=p_ticker;
    end if;

    v_ledger_type := 'crypto_sell';
    v_xp := greatest(2,least(180,
      floor(sqrt(v_gross::double precision)*0.4)::integer
      + case when v_realized>0
        then least(80,floor(sqrt(v_realized::double precision)*0.5)::integer)
        else 0 end
    ));
  end if;

  v_receipt := jsonb_build_object(
    'ok',true,'side',p_side,'ticker',p_ticker,'quantity',v_qty,
    'price',v_price,'gross',v_gross,'fee',v_fee,'fee_rate',v_fee_rate,
    'total',v_total,'realized_pnl',v_realized,
    'position_quantity',case when p_side='buy' then v_new_qty else v_remaining end,
    'avg_price',case when p_side='buy' then v_avg_price else v_position.avg_price end,
    'balance_after_trade',v_wallet.cash
  );

  insert into public.aurum_crypto_trades(
    user_id,request_id,side,ticker,quantity,execution_price,gross_amount,
    fee_amount,fee_rate,net_amount,realized_pnl,receipt
  ) values (
    v_uid,p_request_id,p_side,p_ticker,v_qty,v_price,v_gross,
    v_fee,v_fee_rate,v_total,v_realized,v_receipt
  );

  insert into public.aurum_wallet_ledger(
    user_id,request_id,entry_type,amount_delta,balance_after,asset_type,asset_id,metadata
  ) values (
    v_uid,p_request_id,v_ledger_type,
    case when p_side='buy' then -v_total else v_total end,
    v_wallet.cash,'crypto',p_ticker,
    jsonb_build_object('quantity',v_qty,'price',v_price,'gross',v_gross,'fee',v_fee,
      'fee_rate',v_fee_rate,'realized_pnl',v_realized)
  );

  v_progress := private.aurum_apply_progress_xp(v_xp);
  select cash into v_wallet.cash from public.aurum_wallets where user_id=v_uid;
  v_receipt := v_receipt || jsonb_build_object(
    'balance',v_wallet.cash,'xp_awarded',v_xp,'progress',v_progress
  );
  update public.aurum_crypto_trades
  set receipt=v_receipt
  where user_id=v_uid and request_id=p_request_id;

  return v_receipt;
end;
$function$;

revoke all on function public.aurum_execute_crypto_trade(text,text,numeric,uuid) from public,anon;
grant execute on function public.aurum_execute_crypto_trade(text,text,numeric,uuid) to authenticated;
