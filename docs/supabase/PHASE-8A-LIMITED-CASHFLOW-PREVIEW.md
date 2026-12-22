# Phase 8A — Limited server cashflow preview

Date: 2026-12-22  
Project: `CRIPTO-AURUM-V2` (`hjxradulaovqkkfdggfd`)  
Status: **READ-ONLY PREVIEW + PHASE 8B SERVER SETTLEMENT DEPLOYED**

## Implemented

Added `public.aurum_get_cashflow_preview()` and exposed it through `AurumCloud.getCashflowPreview()`.

The RPC derives values only from authenticated server-side records:
- company quantity × server catalogue income;
- `corp_infra`, `algo_route`, and `estate_mgmt` upgrades;
- owned real-estate rent, residence exclusion, renovation rent multiplier and renovation upkeep multiplier;
- owned-property upkeep and company/rent bonuses stored in catalogue data.

It returns a per-second breakdown, current server wallet snapshot, server timestamp, and explicit included/excluded domain lists. The preview itself remains read-only. Server wallet settlement is implemented separately in [Phase 8B](PHASE-8B-SERVER-CASHFLOW-SETTLEMENT.md).

## Explicitly excluded

This is deliberately not formula parity with the full local simulator. It excludes:
- staff direct income, salary/payroll and staff multipliers;
- education bonuses;
- family income, upkeep and bonuses;
- investor equity and investor bonuses;
- temporary buffs/events;
- prestige income bonus;
- taxes, tax arrears and overdue efficiency;
- settlement of negative cashflow.

No client-provided amount, elapsed time, user ID, or multiplier is accepted.

## Validation

Rollback-only fixture created a test auth user and seeded:
- 2 mining nodes;
- 2 levels of company infrastructure;
- 1 level of algorithmic routing;
- 1 level of estate management;
- a studio residence and a renovated townhouse;
- one business sedan.

The preview returned:
- company base income: 22.00/s;
- company income after supported multipliers: 32.03/s;
- rent base: 1,049.60/s;
- rent after supported multiplier: 1,196.54/s;
- total supported upkeep: 155.20/s;
- limited net before tax: 1,073.38/s.

The test transaction was rolled back. No test Auth user or economic rows were retained.

ACL check:
- `anon`: EXECUTE denied;
- `authenticated`: EXECUTE granted;
- `PUBLIC`: EXECUTE denied;
- function is SECURITY DEFINER with an empty search_path and validates `auth.uid()`.

Security Advisor now reports 13 authenticated SECURITY DEFINER warnings, including this intentional read-only endpoint. The warning is not an anonymous-access finding; the function's ACL was checked directly.

## Settlement follow-up

Phase 8B now deploys the checkpoint table and idempotent settlement RPC, applies the approved 24-hour/zero-floor/no-tax policy, and switches the signed-in cloud passive tick to login + 60-second server claims. See [Phase 8B — Server Cashflow Settlement](PHASE-8B-SERVER-CASHFLOW-SETTLEMENT.md).

Full browser E2E remains outstanding. The preview's excluded domains remain excluded from settlement; this is a limited server economy, not complete formula parity.
