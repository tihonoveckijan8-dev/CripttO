# Phase 8C.1 — Server staff and education cashflow

Date: 2026-12-22  
Project: `CRIPTO-AURUM-V2` (`hjxradulaovqkkfdggfd`)  
Repository: `tihonoveckijan8-dev/CripttO`, branch `main`  
Status: **DEPLOYED / SQL PREVIEW SMOKE TESTED / FULL BROWSER E2E PENDING**

## Objective

Expand the server cashflow model without trusting client-side employee stats or education bonus values. The existing `aurum_claim_cashflow()` automatically consumes the expanded preview; the claim RPC itself did not need a signature change.

## Implemented

### Staff payroll and direct income

Added `private.aurum_staff_economy_totals(p_user_id)`, a private, stable SQL helper. It reads only server-owned `aurum_staff_members` rows and derives:
- staff count;
- payroll from the server-owned salary column;
- direct staff income from role, education tier, skills, knowledge tags, trait and training level;
- staff company multiplier;
- staff rent multiplier.

The derivation follows the current game-side `Staff.recompute()` model for direct income/company/rent effects. Salary uses the existing server helper `private.aurum_staff_salary(employee_data)`, whose value is persisted by the server on hire/train. Unknown role/trait/education identifiers resolve to zero role output or safe baseline values rather than accepting client-calculated totals.

The current server staff roles and base output mapping:
- `jr_analyst`: $12/s direct base;
- `ops_manager`: $6/s direct base, +8% company base modifier;
- `quant_dev`: $115/s direct base, +4% company base modifier;
- `compliance`: no direct cashflow output;
- `tax_lawyer`: no direct cashflow output;
- `estate_dir`: +10% rent base modifier;
- `pr_director`: $40/s direct base, +6% company base modifier;
- `cso`: $620/s direct base, +12% company base modifier.

Knowledge tags contribute only the server-defined cashflow fields (direct income, company or rent); fee/tax/XP/prestige fields are not yet consumed by this cashflow helper.

### Completed education modifiers

The preview sums course IDs from `aurum_player_education` and applies:
- `fin_mgmt`: +10% company, +6% staff multiplier;
- `blockchain`: +8% global passive income;
- `re_dev`: +22% rent;
- `cfa`: +12% company;
- `ai_quant`: +15% global passive income;
- `mba`: +22% company, +18% staff multiplier;
- `phd_quant`: +20% global passive income;
- `aurum_acad`: +30% company, +25% rent.

Courses that only affect fees, tax rate, XP or prestige do not change cashflow.

### Expanded preview output

`public.aurum_get_cashflow_preview()` now returns staff count, staff direct-income base, staff multiplier, staff income, staff payroll, company multiplier, rent multiplier, upkeep and net cashflow.

The updated scope is `server_staff_education_v2`. Since `aurum_claim_cashflow()` invokes this preview inside the settlement transaction, future claims use the expanded formula automatically.

## Explicit exclusions

Still excluded from server cashflow:
- family/partner/children income, upkeep and modifiers (there are no corresponding server-owned V2 family tables yet);
- investor equity cuts and company modifiers (no V2 investor ownership table yet);
- temporary buffs and social events;
- prestige-based income multiplier;
- tax accrual, tax arrears, penalties and tax payment;
- staff fee/tax/XP/prestige effects in their respective systems.

The education table currently stores completed-course records, but the full server-authoritative course start/payment/timed completion/rush/cancel/refund workflow is not implemented. Thus this change safely consumes server records where present; it does not claim to complete education gameplay.

## Verification

A rollback-only SQL fixture created:
- one `jr_analyst` with bachelor education, workaholic trait, 60/60/60 skills and `python` knowledge;
- one server-owned `fin_mgmt` completion record;
- one mining node.

Observed preview:
- staff count: 1;
- staff direct-income base: $15.27/s;
- staff multiplier: 1.06;
- staff direct income after multiplier: $16.18/s;
- staff payroll: $5.11/s;
- company multiplier: 1.10;
- net before tax: $23.17/s.

The fixture transaction was rolled back. No persistent test account or gameplay records were intended to remain.

## Security and deployment

- New helper is in non-exposed `private` schema, `SECURITY INVOKER`, stable, empty `search_path`.
- EXECUTE is revoked from `PUBLIC`, `anon` and `authenticated`; it is invoked internally by the existing privileged preview function.
- The preview remains authenticated-only, `SECURITY DEFINER`, with empty `search_path` and an explicit `auth.uid()` check.
- No new table or client-supplied economy fields were added.
- One migration was deployed: `20261222130000_aurum_staff_education_cashflow.sql`.

## Remaining

1. Server-owned family and investor state models before adding those cashflow modifiers.
2. Server-authoritative taxes and tax arrears.
3. Complete education course lifecycle and rewards.
4. Staff fee/tax/XP/prestige effects in server-authoritative systems.
5. Rewards, achievements, social events/buffs and market/trading ledger.
6. Full browser E2E, including actual login, claim cadence, multi-tab and account switching.
