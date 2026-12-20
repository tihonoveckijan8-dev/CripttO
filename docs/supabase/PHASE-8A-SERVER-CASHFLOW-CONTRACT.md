# Phase 8A — Server Cashflow Implementation Contract

Date: 2026-12-20

Status: **DESIGN SPECIFICATION / NOT DEPLOYED**

## Purpose

Define the safe server boundary for moving AURUM passive cashflow out of the browser's one-second simulation loop. This document is a pre-implementation contract, not an executable migration. Production database access is currently blocked by Supabase database-tool authentication error `28P01`; no DDL or player-data changes were made.

## Confirmed inputs from tracked migrations

The repository contains migrations defining:

- `aurum_wallets(user_id, cash, locked_cash, ...)` — cash balance.
- `aurum_wallet_ledger` — idempotent cash-operation receipts, with a unique `(user_id, request_id)` key.
- `aurum_player_progress(user_id, level, xp, prestige, ...)`.
- `aurum_game_catalog` and `aurum_owned_assets` — real-estate/property catalogue and ownership; ownership contains `renovation_level`.
- `aurum_business_catalog` and `aurum_player_business_items` — company/upgrade catalogue and player quantities.
- `aurum_player_education` — completed course IDs.
- `aurum_staff_members` — roster, but its original deployed migration files are missing from the tracked repository. Recover exact deployed DDL before using its columns in a cashflow function.

The existing business catalogue encodes company base income in `catalog_data->>'income'`; company capacity is also stored there. Property/real-estate data is in `catalog_data`. These fields alone do not prove complete formula parity with the browser.

## Proposed accrual state

Add one row per player in a dedicated server-owned table, conceptually:

- `user_id uuid primary key references auth.users(id) on delete cascade`
- `last_accrued_at timestamptz not null`
- `updated_at timestamptz not null default now()`

The row is the serialization point for an accrual claim. Initialize it once, using database time, when the player first enters the server economy. Do not backdate it from localStorage or legacy saves.

The final column types, grants, indexes and bootstrap path must be reconciled against the live schema before authoring the migration.

## Proposed claim contract

Expose only an authenticated, parameter-minimal operation such as:

`aurum_claim_cashflow(p_request_id uuid)`

The caller must not supply a user ID, amount, rate, elapsed seconds, multiplier, or timestamp. The function must:

1. Derive identity only from `auth.uid()`; reject unauthenticated calls.
2. Validate the request UUID.
3. Lock the player's accrual-state row, then lock the wallet in a single globally consistent lock order used by every cash-mutating RPC.
4. Check the ledger for an existing request ID before applying any balance change. A replay with the same operation returns the stored receipt; reuse for a different operation is rejected.
5. Read the current database timestamp once and derive elapsed time from `last_accrued_at`.
6. Cap elapsed time to a documented maximum interval. Never accept elapsed time from the client.
7. Calculate all supported cashflow from server-owned catalogue and player-owned rows.
8. Update the wallet, checkpoint and ledger atomically.
9. Return a receipt containing the calculated interval, cash delta, resulting cash balance, and server timestamp. Do not expose internal implementation details or permit arbitrary user-supplied totals.

A unique ledger key and row locks are both required: idempotency handles retries; locks serialize concurrent claims.

## Formula parity boundary

The browser currently computes cashflow using company income, staff direct income, rental income, heirs income, staff/property/real-estate/family upkeep, investor equity, and tax. Multipliers include business upgrades, staff, education, family, owned property, temporary buffs, prestige and tax-overdue efficiency.

A first server release must not silently approximate missing domains. The following must remain excluded until their authoritative representations and formulas are verified:

- family members, heirs, family upkeep and family bonuses;
- investor equity and investor-derived bonuses;
- temporary event/buff state and expiry;
- tax configuration, tax arrears, overdue efficiency and tax payment state;
- staff passive income, salary and role modifiers until the missing deployed staff DDL is recovered and the roster model is verified;
- any local-only reward or cash mutation that has not been ported to a server RPC.

Company income, property rent/upkeep and education/business modifiers may be considered only after their exact client formula and catalogue semantics are reconciled against live rows. A partial calculation must be labelled as a deliberately limited economy version and must not be presented as equivalent to the existing simulation.

## Decisions required before migration

These are product/economy decisions, not safe implementation assumptions:

1. Maximum accrual interval and offline accrual policy.
2. Whether negative net cashflow may debit cash, stop at zero, or create debt.
3. Whether tax is part of each accrual window or a separate server liability.
4. Whether claim frequency is user-triggered, scheduled, or both.
5. How to transition existing players whose server wallet balances differ from their local saves.
6. Whether an unsupported legacy modifier is disabled, frozen at a baseline, or migrated through a separate audited process.

Do not change existing wallet balances as part of schema rollout.

## Required validation before production cutover

- Schema parity: compare all relevant live table columns, constraints, triggers, policies, grants and deployed migration versions.
- Formula fixtures: compare server breakdowns against client calculations for controlled states, documenting expected differences for disabled domains.
- Time boundaries: zero elapsed, normal elapsed, capped elapsed, clock boundary and first-claim initialization.
- Accounting: positive, zero and negative net cashflow under the chosen policy.
- Concurrency: simultaneous claims, duplicate request IDs, retries after timeout and lock-order deadlock checks.
- Isolation: authenticated user cannot read or mutate another user's checkpoint, wallet or ledger.
- Security: no anon execute, no direct client writes, SECURITY DEFINER functions use an empty/fixed search_path and validate `auth.uid()`.
- Rollback-only SQL tests, followed by browser E2E across reloads and two independent sessions.

## Current blocker and safe next action

On 2026-12-20 the Supabase project metadata endpoint returned `ACTIVE_HEALTHY`, PostgreSQL 17.12, but `list_migrations` continued to fail with `28P01 password authentication failed for user "postgres"`. This is a database-tool credential/connection failure, not evidence that the project is paused.

Before implementing SQL:
1. Restore the Supabase connector's database access through its supported connection/reconnect flow.
2. Read the live schema and migration history.
3. Recover the missing deployed staff migration SQL from a trusted schema backup or exact migration source.
4. Resolve the economy decisions above.
5. Only then prepare and test a migration on a development branch before production rollout.

## Completion status

- Cashflow implementation contract: **documented**.
- Production schema inspected live: **blocked**.
- Accrual table/RPC/migration: **not created**.
- Wallets and player rows changed: **no**.
- Authenticated browser cutover: **not performed**.
