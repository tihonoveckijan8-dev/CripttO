# AURUM V2 — clean Supabase foundation

Date: 2026-12-22  
Supabase project: `CRIPTO-AURUM-V2` (`hjxradulaovqkkfdggfd`)  
Region: `eu-north-1`  
Repository: `tihonoveckijan8-dev/CripttO`, branch `main`

## Scope

AURUM V2 is being built as a clean database. This is not a data migration from the old `CRIPTO` project. The old project remains untouched. Existing accounts, balances, game saves, staff rosters, and market history have not been copied.

The approved AURUM new-player starting balance remains **25,000**. The separate generic CRIPTO wallet remains **2,000**.

## Applied foundation

The following baseline objects are deployed:

- `profiles` and `wallets` — generic account profile and generic cash wallet.
- `aurum_profiles` and `aurum_wallets` — AURUM profile and game cash wallet.
- `aurum_game_saves` — JSON save plus revisioned allowlisted cloud profile/preferences state.
- `aurum_player_progress` — level, XP, prestige.
- `aurum_game_catalog` and `aurum_owned_assets` — 25 real-estate/property catalog items and player ownership.
- `aurum_wallet_ledger` — idempotent economic receipts.
- `aurum_business_catalog`, `aurum_player_business_items`, `aurum_player_education` — 20 business/upgrade catalog items and player state.

Auth signup creates the generic profile and 2,000 wallet, AURUM profile, 25,000 AURUM wallet, and an empty save. Existing balances are not overwritten by the bootstrap.

## Security model

- RLS is enabled on all 12 public tables currently deployed.
- Client reads are owner-scoped except explicitly public catalog and public leaderboard profiles.
- Wallet balances, purchases, sales, renovations, business purchases, and progression mutations are not directly writable by browser roles.
- Cloud saves permit authenticated users to update only the `cloud_state` column for their own row. `save_data` and economic state are not client-writable.
- AURUM RPC entrypoints are executable by `authenticated`, not `anon` or `PUBLIC`; each derives the player from `auth.uid()` and uses an empty `search_path`.
- The private wallet helper is in the non-exposed `private` schema and is not executable by browser roles.

Supabase Security Advisor reports seven SECURITY DEFINER RPC warnings. These are the intentional authenticated API entrypoints listed above, not anonymous/public access. Their grants, auth checks, and empty search paths were verified. Keep these warnings under review when adding RPCs.

## Verified deployment state

- Database status: `ACTIVE_HEALTHY`.
- 12 public tables; all 12 have RLS enabled.
- 15 RLS policies.
- 25 active asset catalog items.
- 20 active business catalog items.
- 14 migration history entries at the time of this note.
- Auth users and player rows: zero in the new project; no user data has been imported.

## Deferred work

1. **Staff system:** the original Phase 7 documentation describes the behavior, but five original staff migration SQL files are absent from the repository. The staff tables and RPCs have not yet been recreated in V2. Do not apply the remaining concurrency-lock migration until its expected function exists.
2. **Authoritative cashflow:** Phase 8/8A contract exists, but passive income, payroll, taxes, offline accrual, and idempotent cashflow settlement are not deployed.
3. **Legacy market/trading backend:** the first two historical wallet/market hardening migrations depend on private wallet/market functions and schemas not included in the available migration source. They were intentionally not applied to the clean AURUM V2 foundation.
4. **Client cutover:** `cloud-auth.js` still points to the old Supabase project. It must be switched only after the staff API and a real authenticated end-to-end test are ready.
5. **Auth hardening:** configure email confirmation, password policy, redirect URLs, and leaked-password protection in project Auth settings before public launch.

## Migration discipline

Every V2-only SQL change must be committed under `supabase/migrations/` and applied to the V2 project. Keep the old project as a rollback/reference source. Do not import old balances or saves without a separately reviewed reconciliation policy.
