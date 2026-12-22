# Phase 8C.2B.6 — server tax account and payments

## Delivered

- Added private `aurum_tax_accounts` balance table with separate accrued tax and penalties.
- Added private append-only `aurum_tax_ledger` with per-user idempotency key, entry type, delta, balance-after, taxable base, applied rate, source references, metadata and timestamp.
- Added internal `private.aurum_post_tax_entry(...)` for trusted server-side accrual/penalty writers. It validates positive amounts/rates, locks the user's tax account and replays an existing request key without double-posting. It is not executable by anon/authenticated.
- Added `public.aurum_get_tax_state()` and `public.aurum_pay_taxes(p_request_id)`; both require `auth.uid()`. Payment locks the wallet and tax account, checks available cash after locked funds, clears accrued tax and penalties atomically, writes both tax and wallet ledger receipts, and is idempotent.
- Added `tax_payment` to wallet ledger entry types; zero-amount payment receipts are allowed for idempotent no-op payment.
- Added cloud wrappers `AurumCloud.getTaxState()` and `AurumCloud.payTaxes(requestId)`; caller can retain the request UUID for safe retries.

## Security

- Tax account and ledger tables are in the non-exposed `private` schema, RLS enabled, no direct table privileges for anon/authenticated.
- Internal posting helper has EXECUTE revoked from PUBLIC, anon and authenticated.
- Public read/payment RPCs are SECURITY DEFINER with empty search_path, explicit `auth.uid()` checks and EXECUTE granted only to authenticated. Advisor warnings for these two functions are expected by design; they are user-scoped endpoints that require privileged access to private tables.
- No service-role key is used in the browser.

## Verification

- Migration deployed successfully.
- Wallet ledger check constraints now include `tax_payment`.
- Function ACL inspection: authenticated can execute the two public RPCs; anon and PUBLIC cannot. The private posting helper is not executable by anon/authenticated/PUBLIC.
- `aurum_get_tax_state()` was tested under a transaction-scoped JWT subject and returned a zero/uninitialized account. Transaction rolled back.
- The project currently has zero Auth users. A non-zero posting/payment/replay integration fixture cannot be created without a real auth.users row; the attempted synthetic subject was correctly rejected by the FK. Full payment, insufficient-funds and concurrency tests remain pending a real test account.

## Explicitly not enabled yet

- No source currently calls the internal tax posting helper. Crypto sells, asset sales and cashflow settlement do not accrue tax yet.
- No automatic tax period, due date, 15% overdue penalty scheduler, or 18% passive-income efficiency penalty is active.
- The legacy 180-second client game-time tax cycle is not ported. Server time contract must be selected before any accrual starts.
- Tax rate calculation from authoritative net worth and upgrade/staff/education/family modifiers is not implemented.
- No browser tax UI or automatic payment flow is enabled.
- Cloud trading remains disabled until fee/XP parity, tax source integration and authenticated end-to-end tests are complete.
