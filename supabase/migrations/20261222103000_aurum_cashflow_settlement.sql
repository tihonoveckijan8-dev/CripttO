-- AURUM V2: server-authoritative limited cashflow settlement.
-- First claim initializes the checkpoint; no historical payout is granted.
-- Taxes are deliberately excluded until the tax liability subsystem is server-authoritative.

create table if not exists public.aurum_cashflow_checkpoints (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_claim_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.aurum_cashflow_checkpoints enable row level security;
revoke all on table public.aurum_cashflow_checkpoints from anon, authenticated, public;

create or replace function public.aurum_claim_cashflow(p_request_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_now timestamptz := clock_timestamp();
  v_progress public.aurum_player_progress%rowtype;
  v_wallet public.aurum_wallets%rowtype;
  v_previous public.aurum_wallet_ledger%rowtype;
  v_checkpoint public.aurum_cashflow_checkpoints%rowtype;
  v_preview jsonb;
  v_net_per_second numeric(28,8) := 0;
  v_elapsed_raw numeric(28,8) := 0;
  v_elapsed numeric(28,8) := 0;
  v_delta_requested numeric(28,2) := 0;
  v_delta_applied numeric(28,2) := 0;
  v_new_cash numeric(28,2) := 0;
  v_first_claim boolean := false;
  v_capped boolean := false;
  v_receipt jsonb;
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode='28000';
  end if;
  if p_request_id is null then
    raise exception 'Request id is required' using errcode='22023';
  end if;

  -- Match the lock order used by wallet/progression mutations:
  -- progression row -> wallet row -> cashflow checkpoint.
  insert into public.aurum_player_progress(user_id)
  values (v_uid)
  on conflict (user_id) do nothing;

  select * into v_progress
  from public.aurum_player_progress
  where user_id = v_uid
  for update;

  -- Idempotency is checked while holding the per-user progression lock.
  select * into v_previous
  from public.aurum_wallet_ledger
  where user_id = v_uid and request_id = p_request_id;

  if found then
    if v_previous.entry_type <> 'cashflow_accrual' then
      raise exception 'Idempotency key already used for another operation' using errcode='23505';
    end if;
    return coalesce(v_previous.metadata->'receipt', '{}'::jsonb)
      || jsonb_build_object('already_processed', true);
  end if;

  insert into public.aurum_wallets(user_id, cash, locked_cash)
  values (v_uid, 25000, 0)
  on conflict (user_id) do nothing;

  select * into v_wallet
  from public.aurum_wallets
  where user_id = v_uid
  for update;

  insert into public.aurum_cashflow_checkpoints(user_id, last_claim_at)
  values (v_uid, v_now)
  on conflict (user_id) do nothing;

  select * into v_checkpoint
  from public.aurum_cashflow_checkpoints
  where user_id = v_uid
  for update;

  if v_checkpoint.last_claim_at >= v_now then
    v_first_claim := true;
    v_elapsed := 0;
  else
    v_elapsed_raw := greatest(0, extract(epoch from (v_now - v_checkpoint.last_claim_at)));
    v_capped := v_elapsed_raw > 86400;
    v_elapsed := least(v_elapsed_raw, 86400);
  end if;

  -- Advance checkpoint to server time even when the 24h cap applies:
  -- time beyond the cap is intentionally discarded, not carried forward.
  update public.aurum_cashflow_checkpoints
  set last_claim_at = v_now, updated_at = v_now
  where user_id = v_uid;

  v_preview := public.aurum_get_cashflow_preview();
  v_net_per_second := coalesce(
    nullif(v_preview #>> '{per_second,net_before_tax}', '')::numeric,
    0
  );

  v_delta_requested := round(v_net_per_second * v_elapsed, 2);
  v_new_cash := greatest(0, round(v_wallet.cash + v_delta_requested, 2));
  v_delta_applied := round(v_new_cash - v_wallet.cash, 2);

  if v_delta_applied <> 0 then
    update public.aurum_wallets
    set cash = v_new_cash, updated_at = v_now
    where user_id = v_uid
    returning * into v_wallet;
  end if;

  v_receipt := jsonb_build_object(
    'ok', true,
    'entry_type', 'cashflow_accrual',
    'first_claim', v_first_claim,
    'already_processed', false,
    'capped_at_24h', v_capped,
    'elapsed_seconds', round(v_elapsed, 3),
    'net_per_second', round(v_net_per_second, 2),
    'requested_delta', v_delta_requested,
    'applied_delta', v_delta_applied,
    'cash', v_wallet.cash,
    'locked_cash', v_wallet.locked_cash,
    'server_time', v_now,
    'scope', coalesce(v_preview->>'scope', 'limited_server_authoritative_v1'),
    'taxes_included', false
  );

  insert into public.aurum_wallet_ledger(
    user_id, request_id, entry_type, amount_delta, balance_after, metadata
  )
  values (
    v_uid, p_request_id, 'cashflow_accrual', v_delta_applied, v_wallet.cash,
    jsonb_build_object(
      'receipt', v_receipt,
      'requested_delta', v_delta_requested,
      'elapsed_seconds', round(v_elapsed, 3),
      'net_per_second', round(v_net_per_second, 2)
    )
  );

  return v_receipt;
end;
$function$;

revoke all on function public.aurum_claim_cashflow(uuid) from public, anon;
grant execute on function public.aurum_claim_cashflow(uuid) to authenticated;
