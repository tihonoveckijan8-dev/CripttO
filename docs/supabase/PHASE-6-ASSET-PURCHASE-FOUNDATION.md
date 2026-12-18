# AURUM Phase 6 — Server Asset Purchase Foundation

**Date:** 2026-12-18  
**Migration:** `20261218103000_aurum_asset_purchase_foundation`  
**Supabase project:** `cqvjdspcahblvpiqugcv`

## Delivered

The first server-authoritative economy slice is deployed.

### Catalog

Seeded `public.aurum_game_catalog` with the current client catalog values:
- 9 real-estate items;
- 16 luxury-property items.

Prices, required levels and gameplay metadata are now held server-side. The initial purchase RPC charges the catalog base price. The old local real-estate market index is not yet part of server pricing.

### Server progression and ownership

Added:
- `aurum_player_progress`: server level, XP and prestige;
- `aurum_owned_assets`: server-owned real-estate/property records;
- `aurum_wallet_ledger`: immutable-by-client purchase receipt/ledger entries with a user-scoped idempotency key.

Existing Auth users were given a baseline server progression row (level 1, XP 0, prestige 0) because no trusted historical progression source exists. No local save, legacy `save_data`, wallet balance or asset ownership was imported or overwritten.

### Purchase RPC

Added `public.aurum_purchase_asset(asset_type, asset_id, request_id)`.

The RPC:
- identifies the player exclusively through `auth.uid()`;
- accepts only catalog type/ID and a request UUID;
- obtains price and required level from the server catalog;
- locks the player's progress and wallet rows;
- rejects insufficient funds, insufficient level, unknown catalog items and duplicate ownership;
- atomically writes ownership, debits the wallet, awards the existing catalog-derived XP amount and writes a ledger receipt;
- returns the original receipt for a repeated matching request UUID;
- rejects reuse of a request UUID for another asset/action.

Client table writes are not granted. RLS permits only owner reads for progress, owned assets and ledger; catalog reads are public.

### Wallet bootstrap correction

The no-argument `public.aurum_get_wallet()` fallback previously passed $2,000 to its private implementation. It now passes the approved $25,000. The Auth bootstrap already inserts $25,000 for new users. This change does **not** alter any existing wallet row.

## Verification

Executed against the live Supabase project:
- migration applied successfully;
- catalog count: 25;
- server progress rows: 3 (one for each existing Auth user);
- ownership and ledger initially empty;
- RLS enabled on all four new tables;
- `aurum_purchase_asset` EXECUTE denied to anon and granted to authenticated;
- transaction test purchased the $24,000 `chrono_watch` from a $25,000 test wallet, verified the $1,000 resulting balance, verified positive XP, replayed the same request UUID and verified no second charge/ownership/ledger row, then rolled back;
- insufficient-funds and required-level rejection tests passed and were rolled back;
- existing wallet rows were not changed.

## Not yet delivered

- Browser UI is not yet calling the new purchase RPC.
- Existing local purchases/sales, renovations and all other economic systems still operate on local state.
- Server-side sales, renovations, residence selection, dynamic real-estate index, property appreciation, passive rent/upkeep, XP-to-level rules and progression rewards remain to be implemented.
- Existing local player progression/assets have not been migrated. Existing server progression starts at level 1 until a trusted migration policy is defined.
- Live browser end-to-end testing is not yet complete.

Until the client integration and remaining economy operations are migrated, this is a deployed backend foundation, not a complete server-authoritative game economy.

## Migration history source gap

The live Supabase history has 24 migrations. The GitHub `supabase/migrations` directory has 7 after this commit (6 before it). The first 18 historical migration SQL files are not present in the current GitHub migration directory or the migration-path commit history inspected. Do not fabricate them from names. Reconstruct a clean, reviewed baseline/snapshot or recover original files from a separate trusted backup before claiming full reproducibility.
