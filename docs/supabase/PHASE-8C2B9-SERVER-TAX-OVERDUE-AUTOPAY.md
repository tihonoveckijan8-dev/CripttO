# Phase 8C.2B.9 — Server tax overdue efficiency and auto-payment

Date: 2026-12-22

## Implemented

- Added `auto_pay boolean not null default false` to `private.aurum_game_tax_clocks`.
- Added authenticated-only `public.aurum_set_tax_auto_pay(boolean)`; the preference is persisted server-side.
- At each completed 180-game-second tax period:
  - If auto-pay is enabled and available wallet cash (cash minus locked cash) covers the entire tax due, the server pays the full balance atomically.
  - Payment clears accrued tax and penalties, debits the AURUM wallet, and writes matching private tax-ledger and public wallet-ledger entries with a deterministic idempotency key.
  - If auto-pay is disabled or funds are insufficient, the server applies a 15% penalty to the full outstanding tax balance. Penalties are stored separately from principal, and the next period compounds against principal plus existing penalties without double-counting them in total due.
- Cashflow preview now applies the legacy 0.82 overdue efficiency multiplier to company, staff-direct, and rent income while penalties are outstanding. Payroll and upkeep are not discounted. This preserves the local game's rule that only passive income is reduced.
- Client exposes the server preference, enables the cloud auto-pay switch, syncs its state from each server heartbeat, refreshes the wallet after auto-payment, and records manual/automatic payment receipts in the visible local tax history.

## Security and integrity

- All new/existing tax RPCs are authenticated-only, SECURITY DEFINER with empty search_path, and validate `auth.uid()`.
- Private clock table remains RLS-enabled with all direct grants revoked.
- Automatic payment and tax penalty are processed in the same transaction as the period advancement; deterministic request IDs prevent duplicate journal entries.

## Verification

- Migrations `20261222173656_aurum_server_tax_overdue_autopay` and `20261222173924_aurum_tax_penalty_balance_compounding_fix` applied to CRIPTO-AURUM-V2.
- Verified `auto_pay` column default false.
- Verified RPC ACLs: anon execute false, authenticated execute true; empty search_path.
- Verified cashflow function contains the 0.82 overdue multiplier.
- Verified tax clock function contains the auto-payment path and journal writes. Follow-up fix verified that penalties compound on total outstanding tax while remaining in the separate penalties column, preventing double-counting in generated total due.
- JavaScript syntax checks passed for `script.js` and `cloud-auth.js`.
- Security Advisor now reports 19 authenticated SECURITY DEFINER endpoints and 7 RLS-enabled private/internal tables without policies (INFO); Performance Advisor reports the same 3 unused-index INFO notices.

## Remaining limitations

- V2 currently has zero Auth users. No real-account test of auto-payment, insufficient-funds penalty, ledger atomicity, or UI state was possible.
- Browser E2E was not run.
- Passive cashflow settlement remains based on server wall-clock elapsed time and is not paused/scaled by the game clock. The tax period itself is game-time based. Aligning those two clocks remains a separate economy-design decision.
- Family/heirs passive income, investor modifiers, temporary buffs/events, and other not-yet-ported income domains remain outside the server cashflow preview and are not discounted here.
- The visible tax history is a client-side receipt cache; the authoritative records remain the server tax and wallet ledgers.
