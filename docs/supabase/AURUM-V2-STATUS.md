# AURUM V2 — deployment status

Date: 2026-12-22  
Project: `CRIPTO-AURUM-V2`  
Project ref: `hjxradulaovqkkfdggfd`  
Region: `eu-north-1`  
Repository: `tihonoveckijan8-dev/CripttO`, branch `main`

This status note supersedes the initial foundation checklist in `AURUM-V2-FOUNDATION.md`.

## Deployment

The new Supabase project is `ACTIVE_HEALTHY`. The database was built cleanly; no old project data or user accounts were imported.

Current public schema:

- **17 tables**, all 17 with RLS enabled.
- **19 RLS policies**.
- **25 active asset catalog entries**.
- **20 active business/upgrade catalog entries**.
- **33 migration history entries**.

Auth signup bootstraps:
- generic CRIPTO wallet: **2,000**;
- AURUM wallet: **25,000**;
- generic and AURUM profiles;
- empty revisioned cloud save.

The generic CRIPTO wallet and AURUM game wallet remain separate.

## Deployed gameplay systems

- Auth/profile bootstrap and cloud profile/preferences save with optimistic revision checking.
- AURUM wallet and server-owned balance mutations.
- Asset catalog, ownership, purchase, sale, renovation, residence selection.
- XP and level progression.
- Business/upgrade catalog and server-side purchases.
- Staff candidate generation, roster persistence, hire, fire, and training.
- Idempotent wallet ledger receipts.
- Server cashflow preview and settlement: company income, real-estate rent/upkeep, property upkeep, server-owned staff direct income/payroll and completed-education company/staff/passive/rent modifiers; server-time accrual, 24-hour cap, zero-floor negative settlement, idempotent wallet-ledger receipts.
- Phase 8C.2A server market engine: 10 server-owned starter assets, 9 market event templates, private market state, one-second `pg_cron` tick, GBM + OU mean reversion + Merton jump + GARCH(1,1) price evolution, server-side event lifecycle, authenticated read-only market snapshot RPC. The market engine is not yet wired into the browser trading UI.

Staff generation is server-owned. Candidate generation is serialized through the player's progression row. Hiring checks role limits, level, staff capacity and funds. Hire/train/fire operations write ledger events. The staff implementation is a fresh V2 implementation based on the Phase 7 product contract; it is not a byte-for-byte restoration of the unavailable historical staff SQL files. Education-tier selection uses progression-weighted rolls. Server training cost is currently `max(2,500, current_salary × 1,000 × next_training_level)`; review this balance rule before launch.

## Client cutover

`cloud-auth.js` points to the V2 Supabase URL and publishable key, exposes `claimCashflow()`, and contains no service-role or secret key. For signed-in cloud sessions, `script.js` claims server cashflow at login and every 60 seconds; local passive wallet/tax mutation is bypassed for that cloud session.

Relevant client commits: `84e23f9797ffc7d299a8c79c574e3287ff9627b0` (`cloud-auth.js`), `c23b69dd8860b84f27988b43e2ceb16e34bce8c5` and `708430104a39ebea719f9b9b73c8a3d27f80b1a8` (`script.js`).

Existing accounts from the old Supabase project were not migrated. Players must register again against V2 unless a separate identity/data migration is designed later.

## Verification performed

Database fixture smoke tests ran inside SQL transactions and were rolled back. The live global market scheduler is intentionally persistent and advances market prices.

- Auth trigger created generic/AURUM profiles, wallets and cloud save.
- `aurum_get_economy_state()` returned the expected wallet/progression/catalog payload.
- Cloud save update advanced the revision from 1 to 2 using the expected-revision condition.
- Staff state returned nine candidates at level 1.
- Staff hire succeeded; replaying the same request ID returned `already_processed=true` without a second debit.
- Staff training and firing succeeded.
- Asset purchase succeeded; replaying the same request ID did not double-charge.
- Residence selection, renovation, sale and business purchase succeeded.
- Staff candidate refresh succeeded.
- Cashflow first claim initialized the checkpoint with zero payout; a 120-second fixture credited $1,320.01 at $11/s; replay returned `already_processed=true` without a second credit.
- A 3-day fixture was capped to exactly 86,400 seconds and credited only the 24-hour maximum.
- Market tick smoke test advanced all 10 assets; scheduler run history shows the latest six one-second executions succeeded.
- Market event lifecycle was forced inside a rolled-back transaction and returned a valid targeted event payload.
- Authenticated snapshot RPC returned all 10 assets; anon EXECUTE is denied. Private tick EXECUTE is denied to anon/authenticated/service_role.
- Performance Advisor reported no warnings after market deployment.
- A negative-flow fixture requested a $336,000 debit against a $25,000 wallet; applied debit was capped at $25,000 and cash stopped at $0.
- All cashflow test fixtures were rolled back; verification confirmed zero test Auth users remained.

## Security verification

The cashflow settlement API uses a `SECURITY INVOKER` wrapper in `public` and a `SECURITY DEFINER` implementation in the non-exposed `private` schema. Both require the authenticated caller identity; the implementation has an empty `search_path`. EXECUTE is granted to `authenticated` and denied to `anon`/`PUBLIC` on the public wrapper. The private checkpoint table has RLS enabled and no direct role grants. The Security Advisor currently reports 15 authenticated SECURITY DEFINER endpoints, including the intentional authenticated market snapshot and crypto trade RPCs. Both new endpoints check `auth.uid()`, use an empty `search_path`, and are not executable by `anon`/`PUBLIC`. The latest advisor run also reports four `rls_enabled_no_policy` INFO findings on the three private market tables and the public cashflow checkpoint table; direct client grants are revoked on these internal tables, but the findings should remain documented and periodically rechecked.

## Phase 8C.2 — crypto market/portfolio audit

The client portfolio and trade accounting contract is documented in `PHASE-8C2-CRYPTO-MARKET-AUDIT.md`. Cloud saves intentionally contain only profile/preferences; the browser trading path had remained local.

## Phase 8C.2A — server market engine

Deployed in V2 and documented in `PHASE-8C2A-SERVER-MARKET-ENGINE.md`. The server now owns the ten starter-asset quotes and nine event templates. A serialized private tick runs every second through `pg_cron`; it applies the existing GBM/OU/Merton/GARCH equations, correlation factor, event drift/volatility, price clamps and price precision. Authenticated users can read a snapshot through `aurum_get_market_snapshot()`; direct table access and market-tick execution are revoked from client roles.

The random source is PostgreSQL's PRNG using the same Box–Muller/clamped-normal method, so formula/distribution parity is preserved but exact per-tick random sequences are not identical to browser `Math.random()`. The slow base-price anchor now uses double precision and is not rounded, matching the client calculation. The global market does not follow an individual player's local game-speed multiplier. Custom coin listing, bot/order-flow integration, OHLCV/history persistence and browser cutover remain future work. No player wallet or portfolio rows were changed.

## Phase 8C.2B.1 — server crypto trading core

Deployed the first server-owned trading database layer and documented it in `PHASE-8C2B1-SERVER-CRYPTO-TRADING-CORE.md`. V2 now has user-owned crypto positions, an idempotent trade ledger, and an authenticated atomic market buy/sell RPC that uses server quotes, updates the AURUM wallet and position together, writes the wallet ledger, and awards base trade XP through server progression. The server applies `order_opt`, compliance staff and owned-property fee reductions. Education, investor, family and temporary-buff reductions are not yet server-owned.

The database schema and ACLs were verified: anon/PUBLIC cannot execute the trade RPC, authenticated can, and authenticated cannot directly INSERT positions or trades. The DB currently has zero Auth users, positions and trade receipts; functional buy/sell/replay tests are therefore not verified. A fail-closed guard was added to `script.js`: cloud sessions cannot submit local trades, and the local market simulator, bots and limit-order fills are skipped. Cloud trading UI remains unavailable until the server-backed UI and server tax policy are ready.

## Phase 8C.2B.2 — server market quote hydration

The exchange now hydrates the ten server-owned market quotes and event metadata from `aurum_get_market_snapshot()` after cloud bootstrap and polls every 5 seconds. Details: `PHASE-8C2B2-SERVER-MARKET-UI-SYNC.md`. Cloud mode displays an explicit warning that historical chart data and true 24-hour changes are not yet server-persisted; daily-change labels/sorting and sentiment are disabled or neutral rather than presenting local synthetic values as authoritative. The local simulator, bots, limit-order fills and local trade submission remain disabled for cloud sessions. At the end of Phase 8C.2B.2, portfolio reads and buy/sell were still pending; Phase 8C.2B.3 subsequently added server portfolio positions and latest-100 trade receipt hydration. The quote polling and authenticated portfolio read paths are code-reviewed, but no authenticated browser session exists to perform E2E verification.

## Phase 8C.2B.3 — cloud portfolio hydration

Cloud bootstrap now loads the authenticated user's server-owned crypto positions and latest 100 trade receipts into the exchange portfolio/history UI. Local portfolio data is backed up separately and is not imported or merged; cloud state is cleared before account hydration to avoid cross-account/local portfolio leakage. Realized PnL in the cloud summary is limited to the loaded latest-100 receipt window and is disclosed in the UI. Implementation details: `PHASE-8C2B3-CLOUD-PORTFOLIO-HYDRATION.md`. Buy/sell remains disabled pending lifetime aggregate accounting, server tax/net-worth logic, fee/XP parity and authenticated tests.

## Remaining work — not production complete

1. **Cashflow parity:** server staff direct income/payroll and selected completed-education modifiers are now included. Family income/upkeep/modifiers, investor equity/company modifiers, temporary buffs/events, prestige, taxes and tax arrears remain excluded. Tax handling remains separate and local-only; it is not deducted by this settlement RPC.
2. **Other cloud economy actions:** rewards, achievement payouts, tax payments and legacy market/trading balance mutations still need server-authoritative RPCs or explicit cloud-mode restrictions. The passive cashflow loop alone does not make every game economy action authoritative.
3. **Staff follow-ups:** headhunting and candidate search filters remain unfinished. Staff passive income/payroll, company and rent modifiers are now included in cashflow; fee reductions from compliance staff are now included in crypto trades; staff tax, XP and prestige effects are not yet integrated into their server-authoritative systems.
4. **Education workflow:** cashflow reads completed course records for company/staff/passive/rent modifiers. Course start, payment, timed completion, rush, cancellation/refund, XP and achievement RPCs still need implementation.
5. **Trading/portfolio cutover:** server market quotes and crypto positions/trade receipts now hydrate into the cloud exchange (Phases 8C.2B.2–B.3). Cloud trade submission remains blocked. Remaining: lifetime trade aggregates, server tax/net-worth logic, trade RPC integration with wallet/XP refresh, fee/XP modifier parity (education/investor/family/buffs), explicit consent-based local portfolio import, authenticated integration/browser tests, and decisions on server limit orders/bots/custom listings/order-flow/OHLCV history.
6. **Live browser E2E:** database-level smoke tests passed, but a real browser registration/login session, cross-tab save conflict, and end-to-end gameplay test have not yet been run.
7. **Auth launch settings:** configure and verify email confirmation, password policy, redirect URLs and leaked-password protection before public launch.

The old `CRIPTO` project remains untouched and is the rollback/reference source.


## Phase 8C.2B.4 — lifetime crypto aggregates

Deployed `aurum_get_crypto_aggregates()` as a read-only SECURITY INVOKER RPC. It uses the authenticated user's RLS-filtered trade rows and returns lifetime trade counts, buy/sell volume, gross volume, fees, realized PnL and win/loss/breakeven sell counts. The browser now uses lifetime server realized PnL in the cloud portfolio summary; the activity list remains limited to the latest 100 receipts. ACL/function properties and a zero-row JWT-subject fixture were verified. There are still no real Auth users or trade rows, so live non-zero aggregates and browser E2E remain untested. Server tax/net-worth accounting and fee/XP modifier parity are still outstanding; cloud trading remains blocked.


## Phase 8C.2B.5 — tax/net-worth source audit

Audited the current client tax contract and documented the port requirements in `PHASE-8C2B5-TAX-NET-WORTH-AUDIT.md`. Existing client behavior taxes positive realized crypto PnL, positive real-estate/property sale gains and positive net passive operating income; tax rate depends on net-worth brackets plus upgrade/staff/education/family modifiers. The current 180-second game-time cycle, 15% overdue penalty and 18% overdue passive-income reduction cannot be moved as-is because server cashflow uses real time. Server tax tables, payments, arrears, family/investor/buff state and complete net-worth accounting are not yet implemented. This phase is an audit/specification only; no tax behavior was switched on in cloud mode.


## Phase 8C.2B.6 — server tax account and payment foundation

Deployed private tax accounts and append-only tax ledger, an internal idempotent tax-posting helper, authenticated tax-state and payment RPCs, and wallet-ledger integration for tax payments. Added `AurumCloud.getTaxState()` and `AurumCloud.payTaxes(requestId)` wrappers. Tax tables are private with RLS and no direct anon/authenticated table privileges; helper EXECUTE is revoked from public roles. Public payment/state endpoints are SECURITY DEFINER with empty search_path and explicit auth.uid checks, authenticated-only grants. The read-state RPC was smoke-tested with a transaction-scoped JWT subject; payment/accrual integration could not be exercised because the project currently has zero Auth users and FK correctly rejects a synthetic UUID. No tax accrual source, period scheduler, penalties, rate calculation or browser UI is enabled yet. See `PHASE-8C2B6-SERVER-TAX-ACCOUNT-PAYMENTS.md`.


## Phase 8C.2B.7.1 — server tax accrual sources

Connected server tax accrual to two authoritative transaction sources: positive realized crypto sell PnL and positive applied passive cashflow. A private server tax-rate resolver uses server-owned net-worth approximations and the tax modifiers already present in V2 (tax-structuring upgrade, tax-lawyer staff and completed tax education). Tax ledger writes occur atomically with source operations and use deterministic per-source idempotency keys. Family/investor/buff modifiers, property-sale gains, tax periods/overdue rules and cloud tax UI remain pending. The legacy 180-second tax cycle is not reinterpreted as real time. See PHASE-8C2B7-1-SERVER-TAX-ACCRUAL-SOURCES.md.


## Phase 8C.2B.7.2 — property sale tax

Server asset sales now accrue tax on positive realized gain for both real estate and property. The sale RPC preserves the recorded acquisition basis (including renovation costs), computes max(0, proceeds minus basis), and posts tax atomically before committing the sale receipt. Idempotent sale retries reuse the original receipt. Server tax period/overdue behavior remains pending a product decision about mapping the legacy 180 local game seconds to server wall-clock time. See PHASE-8C2B7-2-PROPERTY-SALE-TAX.md.


## Phase 8C.2B.8 — server game-time tax periods

Deployed the 180-game-second tax clock. The server stores remaining game seconds, accepted speed (1×/2×/5×/10×), pause state, heartbeat timestamp and period count. Authenticated one-second heartbeats advance time using the previously accepted state; server elapsed time is capped at two seconds per heartbeat, so offline gaps do not accrue. Completed periods apply the existing 15% overdue penalty to outstanding tax and journal it in the tax ledger. `cloud-auth.js` exposes the heartbeat RPC and `script.js` synchronizes the cloud tax countdown and totals. Cloud manual tax payment is wired to the server payment RPC; auto-pay is disabled for cloud accounts pending its server implementation. The legacy 18% passive-income reduction while overdue is not yet applied server-side. Existing passive cashflow settlement remains wall-clock based and is not affected by this game clock. See `PHASE-8C2B8-SERVER-GAME-TIME-TAX-PERIODS.md`.


## Phase 8C.2B.9 — server tax overdue efficiency and auto-payment

Added persistent server-side tax auto-pay preference. At each completed 180-game-second period, the server automatically pays the full tax balance when enabled and when available cash covers it; payment clears arrears and is journaled in both tax and wallet ledgers. If disabled or underfunded, a 15% penalty is applied to the full outstanding balance; penalties remain separately stored and compound without double-counting. Server cashflow preview now reduces company, staff-direct and rent income by 18% while tax penalties remain outstanding, leaving payroll/upkeep unchanged. Cloud UI exposes the server preference, syncs state, refreshes wallet after automatic payment, and records visible payment receipts. Validation is static/SQL-level only: V2 currently has zero Auth users and browser E2E was not run. Cashflow accrual remains wall-clock based while tax periods are game-time based. See `PHASE-8C2B9-SERVER-TAX-OVERDUE-AUTOPAY.md`.
