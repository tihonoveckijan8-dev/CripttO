# AURUM Phase 6 — Server Business and Upgrade Purchases

**Date:** 2026-12-18  
**Migration:** `20261218120447_aurum_business_upgrade_purchases`  
**Supabase project:** `cqvjdspcahblvpiqugcv`

## Delivered

The server-authoritative purchase slice now covers the 10 fixed business upgrades and 10 fixed companies.

### Server catalog

Created `aurum_business_catalog` with server-controlled:
- item type and ID;
- base cost and cost multiplier;
- required player level;
- maximum upgrade level;
- staff capacity contribution;
- required education;
- catalog metadata.

Seeded the exact values from the current `script.js` catalog. Company prices use the existing 1.52 multiplier; upgrade prices use each upgrade's configured multiplier. Company staff capacity is recorded in the catalog. The two advanced companies require `mba` and `aurum_acad` respectively.

### Player state and education prerequisite registry

Created:
- `aurum_player_business_items` — server-owned quantities/levels for companies and upgrades;
- `aurum_player_education` — server-side completed-course registry, currently empty until education purchases/completions are migrated.

Both player tables have RLS enabled and owner-only SELECT policies. No client INSERT/UPDATE/DELETE grants are present. Catalog is readable; catalog mutation is not available to client roles.

### Purchase RPC

Added `public.aurum_purchase_business_item(p_item_type,p_item_id,p_request_id)`.

The function:
- derives identity from `auth.uid()`;
- accepts only a catalog type/ID and request UUID;
- locks the player's progression row and wallet row;
- resolves price, required level, max level and education from the server catalog;
- computes the price using the same client formulas;
- checks available cash and level/education gates;
- awards the same purchase XP as the existing client implementation;
- updates the player-owned quantity, wallet and XP atomically;
- writes a wallet-ledger receipt with a user-scoped idempotency key;
- returns the original receipt for an identical replay and rejects key reuse for another operation.

The existing wallet ledger constraint now accepts `business_purchase`.

### Client integration

- `cloud-auth.js` exposes `purchaseBusinessItem()` through the authenticated Supabase RPC client.
- `script.js` loads company quantities and upgrade levels from `aurum_get_economy_state()`.
- Cloud-account purchase actions for upgrades and companies now call the server RPC and refresh the authoritative wallet/progression/business state afterward.
- Local purchase logic remains available for local-only accounts.
- Fixed-role employee hiring and the procedural staff recruitment/training/fire actions are disabled for cloud accounts until the server can account for the complete shared staff-capacity model. This avoids bypassing the staff capacity limit with locally managed roster records.

## Verification

Live Supabase checks:
- migration applied as version `20261218120447`;
- catalog contains 20 rows: 10 upgrades + 10 companies;
- purchase RPC EXECUTE is denied to `anon` and granted to `authenticated`;
- direct INSERT into `aurum_player_business_items` is denied to `authenticated`;
- rollback-only authenticated test purchased `mining_node` for $10,000 from a temporary $25,000 test balance, awarded 85 XP and returned $15,000;
- replay of the same request UUID returned the original receipt without a second charge;
- a separate rollback-only test purchased `order_opt` and `mining_node`, leaving $3,000 and 120 XP; the level-2 OTC desk was rejected at level 1;
- all test transactions were rolled back;
- persisted business-item and business-ledger rows remain zero after tests.

## Not yet delivered / limitations

- Fixed-role employees (8 roles), generated staff roster, headhunting, training and firing are not server-authoritative yet. Cloud UI mutations for these actions are blocked.
- The `aurum_player_education` table is only a prerequisite registry. Course purchase, timers, completion and education XP/bonuses still need server RPCs. Consequently, the two education-gated companies remain locked until education is migrated.
- Company/upgrade passive income, salary, company profit calculations and all other economy effects are still computed in the client. This migration secures acquisition and ownership levels, not the entire income simulation.
- Existing local companies/upgrades were not imported. Server-side business state begins empty for existing users until a reviewed legacy migration policy is approved.
- No real browser end-to-end test with an authenticated account was run. SQL behavior and code integration were inspected, but the live UI flow still needs browser validation.
- The live database migration history still contains historical migrations missing from the GitHub migration directory; this file records the current deployed migration but does not solve the earlier history gap.

## Source files changed

- `supabase/migrations/20261218120447_aurum_business_upgrade_purchases.sql`
- `cloud-auth.js`
- `script.js`
