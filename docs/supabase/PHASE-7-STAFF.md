# Phase 7 — Server-side staff foundation

Date: 2026-12-18  
Supabase project: `cqvjdspcahblvpiqugcv`

## Delivered

The procedural staff system now has a server-owned persistence and transaction layer for authenticated cloud accounts.

### Database

- `aurum_staff_candidates`: server-generated candidate pool, owner-scoped.
- `aurum_staff_members`: hired roster, owner-scoped, with server-maintained salary and training level.
- Candidate and roster tables have RLS enabled.
- Authenticated clients can SELECT only their own rows. Direct INSERT, UPDATE and DELETE are not granted.
- Added ledger entry types for hiring, firing, training and headhunting. A zero-delta ledger event is allowed only for `staff_fire`.

### RPC

- `aurum_get_staff_state()`: creates/returns a server-generated pool of up to 9 candidates, roster and capacity.
- `aurum_refresh_staff_candidates()`: replaces the current candidate pool.
- `aurum_staff_hire(candidate_id, request_id)`: validates level, per-role cap, total roster cap, office/company capacity and cash; deducts server-calculated candidate cost; persists the employee; awards server XP; writes an idempotent ledger receipt.
- `aurum_staff_fire(employee_id, request_id)`: removes only the caller's employee and writes an idempotent zero-cash ledger event.
- `aurum_staff_train(employee_id, request_id)`: validates training cap, calculates cost on the server, debits the wallet and advances training.

All public RPC entrypoints derive the player from `auth.uid()`, use an empty `search_path`, revoke EXECUTE from PUBLIC/anon and grant EXECUTE to authenticated. Per-player hiring and candidate generation serialize through the player's progression row. Wallet-changing operations lock the wallet row.

### Client integration

- `cloud-auth.js` exposes the staff RPC methods.
- `script.js` loads the server roster and candidate pool into the existing staff UI.
- Cloud hire, fire, train and refresh actions now call Supabase RPCs.
- Cloud headhunting remains disabled until its server-side flow is implemented.
- Local/offline staff behavior remains unchanged.

## Verification

- JavaScript syntax parse: `script.js` PASS; `cloud-auth.js` PASS.
- Transactional database test: generate 9 candidates, hire, replay the same request ID, train, fire — PASS.
- The test ran inside a transaction and rolled back.
- RLS verified on both staff tables.
- Authenticated has SELECT only; INSERT/UPDATE/DELETE are false.
- New RPCs: EXECUTE denied to anon and granted to authenticated.
- Existing user balances, rosters and progression were not migrated or modified by the test.

## Not yet delivered

1. Server-side headhunting and candidate filters.
2. Server-side payroll settlement and authoritative application of staff bonuses to passive income, company income, rent, tax, fees and XP.
3. Migration of legacy local rosters. No local candidate or employee data is imported.
4. Live browser E2E across a real signed-in session and multiple tabs/devices.

The current server staff slice makes hiring/roster/training mutations authoritative; it does not yet make the complete staff-driven economy authoritative.

## Migration-history note

Supabase records these deployed staff migrations:

- `20261218121302_aurum_server_staff_foundation`
- `20261218121350_aurum_staff_rpc_corrections`
- `20261218121431_aurum_staff_ledger_and_training_fix`
- `20261218121445_aurum_staff_candidate_refresh_rpc`
- `20261218121548_aurum_staff_candidate_salary_payload`
- `20261218121615_aurum_staff_pool_concurrency_lock`

The first five SQL files were not present in the GitHub migration directory when audited. The final concurrency-lock migration is committed separately. This repository migration-history gap remains open; it must be reconciled from a reviewed database snapshot or trusted migration backup, not reconstructed from names alone.

## Security follow-up

Supabase Advisors still reports existing SECURITY DEFINER API warnings. The new RPCs are intentional API entrypoints with authenticated-only grants and explicit user derivation; they should remain in the ongoing function audit. Existing unrelated findings include `telegram_accounts` RLS without policies and disabled leaked-password protection.
