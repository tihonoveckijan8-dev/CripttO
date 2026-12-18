# AURUM Phase 6 — Server-authoritative progression

**Applied migration:** `20261218115812_aurum_server_progression`  
**Project:** `cqvjdspcahblvpiqugcv`

## Implemented

- Added private helper `private.aurum_apply_progress_xp(integer)`. It derives the user from `auth.uid()`; it is not executable by `anon` or `authenticated`.
- Server XP threshold matches the client formula: `round(150 * 1.42^(level - 1))`.
- On level-up, server adds `$600 * new_level` to the wallet. Multiple levels in one award are handled in one transaction.
- Purchase and renovation RPCs now call the private helper and return authoritative `level`, `xp`, `xp_to_next`, `levels_gained`, and `level_bonus`.
- `aurum_get_economy_state()` now returns `progress.xp_to_next`.
- Existing catalog `required_level` checks remain server-side and now unlock progressively as XP is earned.
- The browser's `Economy.addXP()` ignores local XP grants for authenticated cloud sessions. Until other economic systems are ported, their XP awards are intentionally not credited to cloud progression.

## Verified in rollback-only transactions

- Buying the level-1 studio advances a baseline player to level 2, with the expected remaining XP and $1,200 level bonus.
- A level-3 apartment purchase is rejected while the player is only level 2.
- Additional purchases advance the player through level 3 and unlock the apartment at level 3.
- Crossing level 3 grants the $2,400 level-4 bonus.
- Replaying the same purchase request returns the original receipt and does not create a second ledger row.
- Renovating the studio from level 1 grants 180 XP, advances to level 2, and awards $1,200.
- `anon` cannot execute purchase/renovation; `authenticated` can execute the public RPCs; authenticated cannot execute the internal XP helper.
- All test transactions were rolled back.

## Remaining limitations

- XP multipliers from upgrades, staff, education, property, family, and temporary buffs are not ported. Server XP awards currently use the base award calculated in the purchase/renovation RPC.
- XP from trading, companies, employees, education, achievements, daily rewards, and other local-only systems is not yet awarded to cloud profiles. The client intentionally suppresses those local XP mutations for authenticated sessions.
- Other game economy balances and progression subsystems are not yet server-authoritative.
- No real browser end-to-end test has yet been performed with an authenticated account.
- Existing player progress remains at the established baseline; no local saves were imported.

## RLS/performance follow-up

Applied migration `20261218115955_aurum_progression_rls_performance`:
- Added a covering index for the `aurum_owned_assets(asset_type, asset_id)` catalog foreign key.
- Wrapped `auth.uid()` in scalar SELECTs for the three new ownership-scoped RLS policies to avoid repeated evaluation per row.

Supabase Advisors still report intentional authenticated-executable `SECURITY DEFINER` public RPCs (the AURUM RPCs validate `auth.uid()` and have no anon EXECUTE) and unrelated pre-existing findings such as `telegram_accounts` with RLS enabled but no policies and other tables' missing FK indexes. Review the Advisor output before production launch.

## XP threshold precision

Applied follow-up migration `20261218120045_aurum_progression_bigint_thresholds`. The next-level XP threshold and RPC receipt fields now use PostgreSQL `bigint`, avoiding 32-bit integer overflow at higher progression levels (the server cap is level 100).
