alter table public.aurum_crypto_trades
  drop constraint if exists aurum_crypto_trades_gross_amount_check;
alter table public.aurum_crypto_trades
  add constraint aurum_crypto_trades_gross_amount_check
  check (gross_amount >= 0);

alter table public.aurum_wallet_ledger
  drop constraint if exists aurum_wallet_ledger_amount_delta_check;
alter table public.aurum_wallet_ledger
  add constraint aurum_wallet_ledger_amount_delta_check
  check (amount_delta <> 0 or entry_type = any (
    array['staff_fire','cashflow_accrual','crypto_sell']::text[]
  ));
