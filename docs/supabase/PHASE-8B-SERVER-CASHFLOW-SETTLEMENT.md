# Phase 8B — Server cashflow settlement

Date: 2026-12-22  
Project: `CRIPTO-AURUM-V2` (`hjxradulaovqkkfdggfd`)  
Repository: `tihonoveckijan8-dev/CripttO`, branch `main`  
Status: **DEPLOYED / SQL SMOKE TESTED / BROWSER E2E PENDING**

## Policy implemented

- Claims run immediately after cloud economy load/login and every 60 seconds while the signed-in game loop is running.
- Accrual uses database server time only; no client-supplied elapsed time, amount, user ID, or multiplier is accepted.
- First claim creates the checkpoint and pays **zero**; no retroactive time is granted before the first checkpoint.
- Maximum elapsed interval per claim is **86,400 seconds (24 hours)**. The checkpoint advances to current server time, so time beyond the cap is discarded rather than carried into another claim.
- Positive net cashflow credits AURUM cash.
- Negative net cashflow debits cash but floors at **$0**; no debt is created.
- Taxes and tax arrears are **not** included in this settlement. They remain a separate unfinished server subsystem.

## Database implementation

### Objects

- `public.aurum_cashflow_checkpoints`: one checkpoint per Auth user; RLS enabled; no direct grants/policies for API roles.
- `public.aurum_claim_cashflow(uuid)`: public `SECURITY INVOKER` RPC wrapper, callable only by `authenticated`.
- `private.aurum_claim_cashflow_impl(uuid)`: privileged implementation in the non-exposed `private` schema, `SECURITY DEFINER`, empty `search_path`, validates `auth.uid()`.
- `public.aurum_wallet_ledger`: adds `cashflow_accrual` event type and allows a zero-delta receipt for the first checkpoint claim. Existing unique key `(user_id, request_id)` provides request idempotency.

### Concurrency and idempotency

The implementation follows the existing wallet RPC lock order:

1. Create/lock the player's progression row.
2. Check the wallet ledger for the request UUID.
3. Lock the wallet row.
4. Create/lock the player's cashflow checkpoint.
5. Calculate and settle the server-derived amount, then write one ledger receipt.

The progression lock serializes concurrent wallet mutations for the same player before wallet/checkpoint settlement. Reusing a request UUID for a different ledger operation is rejected. Replaying a completed cashflow request returns the stored receipt with `already_processed=true` and does not mutate cash again.

### Calculation

The settlement calls the limited server preview and uses its server-derived `net_before_tax` rate. The amount is rounded to cents after multiplying by the server-measured elapsed seconds. The actual ledger delta records the amount applied to cash, not an unclamped negative request.

At initial Phase 8B deployment, the preview included company/catalogue income, business upgrades, owned real-estate rent/upkeep and owned-property modifiers. Phase 8C.1 subsequently expanded it to include server-owned staff direct income/payroll and completed-education company/staff/passive/rent modifiers. The current exact scope is documented in [Phase 8C.1](PHASE-8C1-STAFF-EDUCATION-CASHFLOW.md).

Family income/upkeep/modifiers, investor equity/company modifiers, temporary buffs/events, prestige, taxes and tax arrears remain excluded. No excluded modifier is silently inferred from local browser state.

## Client integration

- `cloud-auth.js` exposes `AurumCloud.claimCashflow()`, generating a UUID request ID and calling the RPC.
- `script.js` performs an initial claim after server economy load and a claim every 60 real seconds.
- In a signed-in cloud session, the local passive cash mutation and local passive tax accrual/tax-cycle mutation are bypassed. Local-only profiles retain their original local tick.
- Server receipts update the displayed cloud wallet. A stale response from a prior account is ignored after an account switch.
- The periodic claim runs independently of the market pause state.

This is only the passive cashflow cutover. It does **not** make every economic feature server-authoritative; local rewards, achievements, tax payments and legacy market/trading balance operations still need dedicated server-side handling or cloud-mode restrictions.

## Verification

All fixture tests ran inside SQL transactions and were rolled back.

| Test | Result |
|---|---|
| First claim | `first_claim=true`, elapsed 0, applied delta $0 |
| Positive flow | One mining node at $11/s; 120.001 seconds; applied +$1,320.01 |
| Idempotent replay | Same UUID returned `already_processed=true`; no second credit |
| Offline cap | A 3-day gap was limited to 86,400 seconds; applied +$950,400.00 |
| Negative flow | A property with $2,800/s upkeep requested a $336,000 debit; actual debit capped at $25,000 and cash ended at $0 |
| Rollback | No test Auth users/checkpoints/ledger rows remained |

ACL verification:
- public wrapper: `authenticated EXECUTE=true`, `anon=false`, `PUBLIC=false`;
- public wrapper is `SECURITY INVOKER`;
- private implementation is `SECURITY DEFINER`, callable by authenticated only through private-schema grants;
- checkpoint table has RLS enabled and direct API-role grants revoked.

Security Advisor reports 13 authenticated SECURITY DEFINER warnings for other existing public RPCs; the new public settlement wrapper does not add a SECURITY DEFINER warning. The checkpoint table's no-policy INFO finding is intentional because direct table access is revoked.

JavaScript syntax checks passed for `script.js` and `cloud-auth.js`. A real browser login, live 60-second wait, account-switch race and cross-tab E2E have not been run in this environment.

## Remaining work

1. Server-authoritative taxes and tax arrears.
2. Family income/upkeep/modifiers, investor equity/company modifiers, temporary-event and prestige modifiers.
3. Server-authoritative taxes, tax arrears and full education course workflow.
4. Server-side reward/achievement/tax-payment operations and market/trading ledger.
5. Full browser E2E and multi-tab concurrency test.
