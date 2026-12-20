# Phase 8 — Server Economy Simulation Audit

Date: 2026-12-20

Status: **AUDIT COMPLETE / IMPLEMENTATION BLOCKED BY DATABASE TOOL AUTHENTICATION**

## Scope

Prepare the migration of AURUM passive cashflow from the browser's one-second simulation loop to server-authoritative accounting. This document records verified client formulas and the implementation boundary. No production database or player balances were changed in this phase.

## Verified current client behavior

```js
// script.js — Economy.getPassiveBreakdown()
globalMult =
  (1 + algo_route * 0.12 + education.passiveMult +
   family.passiveMult + buffs.passiveMult + prestigeBonus) *
  overdueEfficiency;

companiesIncome =
  sum(company.quantity * company.income) *
  companyMultiplier * globalMult;

staffDirect =
  staff.directIncome * staffMultiplier * globalMult;

rentIncome =
  RealEstate.getGrossRent() * rentMultiplier * overdueEfficiency;

heirsIncome =
  Family.getHeirsIncome() * overdueEfficiency;

totalExpenses =
  staff.salary + realEstate.upkeep + property.upkeep + family.upkeep;

businessOperatingProfit =
  companiesIncome + staffDirect - staff.salary;

investorCut =
  max(businessOperatingProfit, 0) * totalInvestorEquity;

netBeforeTax =
  companiesIncome + staffDirect + rentIncome + heirsIncome -
  totalExpenses - investorCut;

taxPerSecond =
  max(netBeforeTax, 0) * effectiveTaxRate;

netAfterTax = netBeforeTax - taxPerSecond;
```

The browser's `TickLoop.step()` currently adds `netBeforeTax` to the local balance once per simulated second, then separately accrues `taxPerSec`. The client loop is not a trusted accounting boundary.

## Verified multipliers and dependencies

- Staff multiplier: `1 + staff_train * 0.15 + education.staffMult + family.staffMult`.
- Company multiplier: `(1 + corp_infra * 0.15) * (1 + staff.companyMult * staffMultiplier + investors.companyMult + education.companyMult + property.companyMult + family.companyMult)`.
- Rent multiplier: `1 + estate_mgmt * 0.14 + staff.rentMult + education.rentMult + property.rentMult + family.rentMult + buffs.rentMult`.
- Global multiplier includes algorithmic routing, education, family, temporary buffs, prestige and tax-overdue efficiency.
- Investor share is applied only to positive company/staff operating profit, not to rental or heir income.
- Tax is charged only on positive net-before-tax cashflow.
- Real-estate upkeep scales by renovation level: `base upkeep * (1 + renovation_level * 0.12)`.
- The client has additional dependencies on Family, Investors, Education bonuses, Property bonuses, temporary buffs and tax-overdue state. These are not all currently represented by authoritative server tables/RPCs.

## Existing server foundation confirmed from repository migrations

- `aurum_wallets` is the authoritative cash ledger balance.
- `aurum_wallet_ledger` records cash operations and request IDs.
- `aurum_player_progress` stores server level/XP.
- `aurum_game_catalog` stores real-estate/property base prices and catalog JSON.
- `aurum_owned_assets` stores server-owned real-estate/property and renovation level.
- `aurum_business_catalog` and `aurum_player_business_items` store company/upgrade definitions and quantities.
- `aurum_player_education` stores completed course IDs.
- `aurum_staff_members` stores server-managed roster.
- Existing `aurum_get_economy_state()` exposes wallet, progress, assets, business items/catalog and completed education.

## Critical gaps before a faithful server port

1. Family state, heirs income and family upkeep/bonuses have no verified authoritative representation in the inspected server foundation.
2. Investor ownership/equity and investor company bonuses are still client-side.
3. Temporary buffs/events are client-side and expire according to the local simulation.
4. Staff roster exists server-side, but passive income, salary, company/rent/tax/XP bonus aggregation must be verified and implemented from authoritative staff records. Never accept client-supplied totals.
5. Tax base, tax modifiers, arrears and overdue efficiency are not yet fully represented as server-authoritative state.
6. Property catalog rows must be checked for upkeep and passive bonus fields before deriving the server formula.
7. Existing wallets must not be overwritten or silently reconciled from local saves. Legacy economic state must not be imported without a separate migration policy.
8. The deployed staff migration history has a known source-file gap: the first five deployed staff SQL migrations are not present in the GitHub migrations directory. Recover exact deployed definitions from a trusted database schema snapshot before relying on them as reproducible migration history.

## Recommended safe implementation sequence

### 8A — Server cashflow foundation
- Add a server-owned accrual checkpoint per player.
- Derive elapsed time exclusively from database timestamps.
- Use a strict maximum elapsed interval per claim and document offline accrual policy.
- Lock the player's progression/accounting row and wallet in a consistent lock order.
- Calculate the cashflow entirely from authoritative catalog, ownership, business quantities and roster rows.
- Write one idempotent ledger record per accrual window/request and update wallet atomically.
- Do not expose an arbitrary `tick(user_id, amount, seconds)` RPC.
- Consider a scheduled service-role worker for predictable periodic accounting. If using authenticated claim RPC, it must only claim a bounded server-computed interval and must be safe under retries/concurrency.

### 8B — Close domain gaps
Port family, investor/equity and tax state to server tables/RPCs before enabling their corresponding income/expense modifiers. Keep unsupported modifiers explicitly disabled rather than approximating them.

### 8C — Client cutover
- Load authoritative cashflow preview and wallet from `aurum_get_economy_state()`.
- In authenticated cloud sessions, stop local cash and tax mutation only after server accrual is deployed and verified.
- Keep offline/local-only simulation unchanged.
- Ensure all purchase/reward actions that mutate cash are server RPCs before treating the wallet as fully authoritative.

### 8D — Validation
- Rollback-only SQL tests for formula parity, bounded elapsed time, zero/negative net flow, insufficient funds policy, replay idempotency, concurrent claims, cross-user isolation, RLS and grants.
- Browser E2E with two sessions/devices, reload and retry tests.
- Reconcile a read-only sample of server-computed breakdowns against the current client formula for test fixtures.

## Blocker encountered on 2026-12-20

Supabase project metadata API confirms project `CRIPTO` (`cqvjdspcahblvpiqugcv`) is `ACTIVE_HEALTHY` on PostgreSQL 17.12. However, Supabase database tools fail before executing SQL:
- `execute_sql` / `list_tables`: PostgreSQL error `28P01 password authentication failed for user supabase_read_only_user`.
- `list_migrations`: PostgreSQL error `28P01 password authentication failed for user postgres`.

This indicates a database-tool credential/connection problem, not a paused project. No migration was applied and no production rows were modified. Do not attempt production DDL until database access is restored and the deployed schema/migration history can be inspected.

## Phase 8 completion status

- Client cashflow formula inspected and documented: **complete**.
- Existing server foundation reviewed from tracked migrations: **partial** (live schema verification blocked).
- Server accrual RPC/migration: **not implemented**.
- Client cloud cutover: **not implemented**.
- Live SQL and browser E2E tests: **not run**.
