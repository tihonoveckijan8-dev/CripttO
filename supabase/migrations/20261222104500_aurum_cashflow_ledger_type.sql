-- Extend the wallet ledger for server cashflow settlement receipts.
alter table public.aurum_wallet_ledger
  drop constraint if exists aurum_wallet_ledger_entry_type_check;

alter table public.aurum_wallet_ledger
  add constraint aurum_wallet_ledger_entry_type_check
  check (entry_type = any (array[
    'asset_purchase',
    'asset_sale',
    'asset_renovation',
    'business_purchase',
    'staff_hire',
    'staff_fire',
    'staff_train',
    'cashflow_accrual'
  ]::text[]));

alter table public.aurum_wallet_ledger
  drop constraint if exists aurum_wallet_ledger_amount_delta_check;

alter table public.aurum_wallet_ledger
  add constraint aurum_wallet_ledger_amount_delta_check
  check (amount_delta <> 0 or entry_type in ('staff_fire', 'cashflow_accrual'));
