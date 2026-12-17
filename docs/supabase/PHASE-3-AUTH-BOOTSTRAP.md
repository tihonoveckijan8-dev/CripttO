# AURUM Phase 3 — Auth bootstrap

Date: 2026-12-18  
Supabase project: `cqvjdspcahblvpiqugcv`  
Repository: `tihonoveckijan8-dev/CripttO`

## Decision

The approved starting balance for a newly created AURUM player is **$25,000**. This matches `CONFIG.STARTING_BALANCE` in `script.js`.

The generic CRIPTO wallet (`public.wallets`) remains a separate system with its existing $2,000 default. It is not the AURUM game wallet.

## Applied database changes

Migrations applied to Supabase and committed to this repository:

- `20261217214220_aurum_auth_bootstrap_25000`
- `20261217214236_guard_auth_profile_username_collisions`

The existing Auth trigger `on_cripto_user_created` now also provisions, idempotently:

- `public.aurum_profiles` — normalized username and public leaderboard opt-in default;
- `public.aurum_wallets` — $25,000 cash and $0 locked cash;
- `public.aurum_game_saves` — empty JSON object as the initial non-authoritative save.

Existing records are not overwritten. The bootstrap for existing Auth users inserts only missing rows. Username collisions are handled by adding a short user-ID suffix.

## Verification

Post-migration query returned:

| Check | Result |
| --- | ---: |
| Auth users | 3 |
| AURUM profiles | 3 |
| AURUM wallets | 3 |
| AURUM game saves | 3 |
| Users missing any of the three AURUM rows | 0 |

The user that previously had no AURUM records received a new AURUM profile, a $25,000 AURUM wallet, and an empty save. Existing AURUM balances and save JSON were left unchanged.

## Important boundaries

- The existing localStorage game is not yet connected to Supabase Auth or cloud persistence.
- `aurum_game_saves.save_data` remains untrusted client state. It must not become the source of truth for cash, holdings, purchases, education completion, or other economic entitlements.
- Existing saved JSON from earlier clients contains legacy state and unusual/extreme numeric values. Do not import its balances, inventory, or progress into authoritative tables without a separate reconciliation policy.
- No new property, real-estate, education, or upgrade tables were created in this phase. Catalogs must first be mapped to the actual `CATALOG` in `script.js`.
- The generic CRIPTO wallet remains $2,000 by design; only the AURUM wallet uses $25,000.

## Remaining work

1. Integrate Supabase Auth into the browser application using a publishable key only.
2. Define a safe save/load contract and migrate non-economic UI/progress fields separately from authoritative economy.
3. Audit all exposed SECURITY DEFINER RPCs and harden each economic operation.
4. Map actual catalogs and implement atomic, idempotent purchase RPCs.
5. Add a public leaderboard projection with a strict field allowlist and Realtime subscription.
6. Run end-to-end tests for sign-up, sign-in, sign-out, account isolation, duplicate requests, and economic invariants.

## Security follow-up

The Supabase security checks still report warnings for authenticated execution of several SECURITY DEFINER functions, including the leaderboard and wallet bootstrap RPC plus existing market/business RPCs. Some may be intentional endpoints, but each must be reviewed against its implementation and grants before production use. Auth leaked-password protection is also disabled in project settings.
