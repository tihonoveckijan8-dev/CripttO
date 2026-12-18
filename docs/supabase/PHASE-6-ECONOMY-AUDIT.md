# AURUM Phase 6 — Server Economy Audit

**Date:** 2026-12-18  
**Repository:** `tihonoveckijan8-dev/CripttO`  
**Supabase project:** `cqvjdspcahblvpiqugcv`  
**Audited client revision:** `script.js` blob `b26c1fe7dcf56bb72f3768ae09987bd496fec375`

## Executive summary

Phase 6 starts with an audit only. No database schema, balances, player saves, or live game behavior were changed in this audit.

The browser game still treats local JavaScript state/localStorage as the gameplay authority. Supabase Auth and profile/preferences cloud saves are connected, and a server wallet exists, but the AURUM gameplay actions inspected here do not call the existing wallet/trading RPCs. The wallet is read and displayed in the account UI; it is not the balance used by the local economy.

The existing database has a real AURUM market/trading subsystem, but no normalized server-owned records for the main progression/catalog systems (real estate, luxury property, education, upgrades, companies, classic employees, investors).

## Verified client catalogs

Catalogs are defined in `script.js` and used by client-side business methods:

| Catalog | Count | IDs |
| --- | ---: | --- |
| Upgrades | 10 | order_opt, algo_route, corp_infra, staff_train, tax_struct, xp_terminal, hr_expand, loyalty_prog, estate_mgmt, edu_mentor |
| Companies | 10 | mining_node, research, otc_desk, validator, custodian, mm_fund, clearing, private_bank, global_ex, sovereign_hold |
| Employees (fixed roles) | 8 | jr_analyst, ops_manager, quant_dev, compliance, tax_lawyer, estate_dir, pr_director, cso |
| Investors | 7 | angel_m, sever_fo, kontur_v, meridian, bastion, olymp, aegis_sov |
| Real estate | 9 | studio, apartments, townhouse, office_floor, penthouse, villa, boutique_mall, aurum_tower, private_island |
| Luxury property | 16 | chrono_watch, gold_tourb, gold_bullion, diamond_set, exec_sedan, lux_suv, gt_coupe, hypercar, vip_heli, sailing_yacht, private_jet, superyacht, wine_cellar, marble_statue, modern_art, imperial_vault |
| Education | 10 | ta_basics, fin_mgmt, blockchain, tax_law, re_dev, cfa, ai_quant, mba, phd_quant, aurum_acad |

There is also a procedurally generated staff/recruitment subsystem with a roster, candidate pool, training, and headhunting. It is distinct from the eight fixed employee roles and will need its own rules/data mapping. Other client-side economic systems include daily rewards, achievements, events/buffs, family, taxes, passive income, asset upkeep/rent, investor capital/equity, XP/levels, and prestige.

## Client-side economic behavior observed

- Upgrade price is computed in the browser as `baseCost * mult^currentLevel`; purchase deducts local `state.player.balance`, increments local `state.upgrades`, and grants XP.
- Company expansion price is `baseCost * 1.52^ownedLevel`; purchase checks local level/education, deducts local balance, increments local company level, and grants XP.
- Fixed employee hiring price is `hireCost * 1.34^currentCount`; checks local level, role cap, and staff capacity, then deducts local balance.
- Real estate price is `catalog price * state.realEstate.index`; the market index is local. Purchase, renovation, sale, rental and upkeep calculations are client-side.
- Luxury property purchase/sale, resale appreciation, upkeep, prestige and bonuses are client-side.
- Education start checks local level/prerequisite/course state, charges local balance, and starts a local timer. Completion grants XP and bonuses locally; rush and cancellation/refund are also local.
- Investor attraction locally adds investor capital to balance in exchange for an equity share; buyout locally deducts funds.
- XP/level-up bonuses, achievement rewards, daily rewards, taxes/penalties, passive income, event buffs and family mechanics are locally calculated and persisted in localStorage.

These operations currently trust browser state, client catalog data, and client-computed prices/rewards. They are not suitable as authoritative economy operations.

## Existing Supabase objects

### AURUM-specific tables present

- `aurum_profiles`
- `aurum_wallets`
- `aurum_game_saves`
- `aurum_coins`
- `aurum_orders`
- `aurum_positions`
- `aurum_trades`
- `aurum_price_history`
- `aurum_market_assets`
- `aurum_asset_positions`
- `aurum_asset_trades`
- `aurum_asset_imports`

### Existing server operations

Public AURUM RPC entrypoints include wallet retrieval, leaderboard, community-coin order placement/cancellation, built-in market-asset trading, and the service-only built-in market tick wrapper. Private implementations exist for the privileged trading/wallet routines.

The built-in market-asset trade routine uses a user-scoped request UUID for idempotency and derives execution price from the server-side `aurum_market_assets` row. Community-coin order placement also uses a request UUID and reserves cash/positions. These are useful patterns to preserve and reuse, but they do not implement the other game catalog systems.

### Tables with similar names are not direct substitutes

The database also has a separate company/token/IPO model (`companies`, `company_equity`, `tokens`, `holdings`, `ipo_offerings`, etc.). Its concepts and columns describe player-created companies and token equity, not the AURUM fixed catalog's company upgrades, staff slots, real-estate ownership, or education. Do not map these tables to AURUM catalog state without a separate domain review.

### Missing normalized AURUM progression data

No dedicated AURUM tables were found for:
- player XP/level/prestige and authoritative game statistics;
- purchased upgrade levels;
- fixed-role employee counts and procedural staff roster;
- owned companies and company expansion levels;
- owned real-estate objects, renovations, residence selection and property sales;
- owned luxury property, value multipliers and upkeep;
- education enrollment/completion and completion timestamps;
- active investors, equity commitments and buyouts;
- daily reward claims, achievement claims, tax accrual/payment history, event cooldowns/buffs and family progression.

## Cloud state and wallet integration

- `aurum_game_saves.cloud_state` is deliberately restricted to profile and preferences. It must remain separate from authoritative economic/progression state.
- Legacy `aurum_game_saves.save_data` is not a safe source of truth for economy migration and was not read/imported/modified in this audit.
- `cloud-auth.js` reads `aurum_wallets.cash` for account display, but `script.js` has no calls to `aurum_get_wallet`, `aurum_place_order`, `aurum_trade_builtin_asset`, or Supabase `rpc()`. It does not use the server wallet as `state.player.balance`.
- The three existing Auth users each have an AURUM profile, wallet, and save row. Existing wallet balances differ; this audit did not modify them.
- The applied migration history includes `20261217214220_aurum_auth_bootstrap_25000`. Its trigger creates a new AURUM wallet with $25,000 and does not overwrite existing wallet rows. No second bootstrap migration is needed.
- The GitHub `supabase/migrations` directory currently contains only six migration files, while the live Supabase migration history contains 24 entries. In particular, earlier applied migrations are missing from the repository directory. This migration-source drift must be reconciled before treating GitHub as a complete reproducible database history.

## Security posture observed

RLS is enabled on all inspected `aurum_*` tables. Wallet rows are owner-readable; direct client writes are not exposed by wallet RLS. Position rows are owner-readable. Market/reference data is public-readable. The existing trading RPCs are the intended mutation boundary.

Do not re-enable client execution of the previously hardened arbitrary wallet adjustment, legacy position import, or market tick entrypoints. New purchase/progression RPCs should:
- derive the player identity only from `auth.uid()`;
- accept catalog IDs and idempotency UUIDs, never client prices, user IDs, XP rewards or ownership values;
- resolve prices, prerequisites, caps and rewards from server-controlled catalog/progression data;
- lock wallet and relevant ownership/progression rows in one transaction;
- write a unique user-scoped idempotency record/ledger entry;
- reject duplicate ownership or invalid state transitions;
- use least privilege, a fixed safe `search_path`, schema-qualified objects and explicit EXECUTE grants;
- avoid exposing SECURITY DEFINER routines to PUBLIC/anon.

## Recommended implementation sequence

1. Reconcile the missing historical migration files in GitHub with the live migration history.
2. Define the canonical server-side player progression model and versioned catalogs, preserving existing AURUM market tables and the separate company/token subsystem.
3. Implement wallet ledger + idempotent purchase primitives, then real-estate and luxury-property ownership/purchase/sale/renovation.
4. Add company upgrades, fixed employee roles, procedural staff, education, and investor state with server-side prerequisites and rewards.
5. Move passive income, upkeep, XP/leveling, taxes, achievements, daily rewards and event/family effects to server-authoritative transitions/ticks.
6. Integrate the browser UI with authenticated RPC calls; local state becomes a display/cache, not the authority.
7. Add explicit legacy-save reconciliation policy. Do not import local economic values or change existing wallet balances automatically.
8. Test RLS, grants, function privileges, concurrency, idempotency, invalid inputs, rollback, and real browser round-trips across sessions/devices.

## Changes made in this audit

- Read repository source and inspected live Supabase tables, RPC definitions, migration history, RLS policies and account bootstrap state.
- No database changes, balance changes, save imports, or client-code changes were made.
