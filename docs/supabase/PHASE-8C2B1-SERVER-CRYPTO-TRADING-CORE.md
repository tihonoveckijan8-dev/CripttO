# Phase 8C.2B.1 — server crypto trading core

Date: 2026-12-22  
Project: `CRIPTO-AURUM-V2` (`hjxradulaovqkkfdggfd`)

## Scope delivered

The V2 database now has the first server-owned crypto trading layer:

- `public.aurum_crypto_positions`: one row per user/ticker, quantity to 8 decimals, average all-in acquisition cost.
- `public.aurum_crypto_trades`: immutable buy/sell receipts with request UUID idempotency, execution price, gross, fee, net amount and realized PnL.
- `public.aurum_execute_crypto_trade(ticker, side, quantity, request_id)`: atomic market buy/sell against the server market quote.
- Wallet cash and positions are changed in the same database transaction.
- Every trade writes a corresponding `aurum_wallet_ledger` entry (`crypto_buy` / `crypto_sell`).
- XP is awarded server-side using the existing progression helper and the client's base buy/sell XP equations.
- Authenticated users can SELECT only their own positions/trades. Direct client INSERT/UPDATE/DELETE is revoked. The trade RPC is authenticated-only, checks `auth.uid()`, uses an empty `search_path`, and does not accept a client-supplied price or fee.

## Accounting rules currently enforced

- Server quote: `private.aurum_market_assets.current_price`.
- Quantity rounded to 8 decimal places.
- Gross, fee and cash movements rounded to cents.
- Base commission: 0.35%.
- The server applies the server-owned `order_opt` reduction (7% per level), compliance staff reduction (9% per employee), and fee reductions on owned property catalog bonuses. The permanent multiplier floor is 0.14 and the minimum commission is 0.04%. Education, investor, family and temporary-buff reductions remain excluded because their authoritative bonus data is not yet available in V2.
- Buy fee is included in average acquisition cost.
- Sell fee is deducted from proceeds; realized PnL is net proceeds minus average acquisition cost for the sold quantity.
- Full-close rounding tolerance matches the client intent; partial sales below $0.01 are rejected, while a full close can dispose of a sub-cent dust position. Zero-cent full-close receipts are allowed in the trade ledger, and zero-delta `crypto_sell` entries are explicitly allowed in the wallet ledger.
- Buy XP: clamp(floor(sqrt(gross) × 0.45), 2, 140).
- Sell XP: clamp(floor(sqrt(gross) × 0.4) + positive-PnL bonus, 2, 180); positive-PnL bonus is min(80, floor(sqrt(realized PnL) × 0.5)).

## Audit findings that constrain the cutover

The client currently calculates commission from:
- `order_opt` upgrade;
- staff, investor, education, property, family and temporary-buff reductions.

V2 currently stores `order_opt`, staff roles, owned property catalog bonuses and completed education records. The RPC derives fee reductions from `order_opt`, `compliance` staff and owned-property `feeRed` catalog values. The V2 education table does not yet contain the catalog bonus values needed to calculate course fee reductions; investor, family and temporary-buff state are also not server-owned. The cloud UI must show the server-returned fee rate; do not treat the legacy local fee preview as authoritative.

`cloud-auth.js` exposes `getMarketSnapshot()`, `getCryptoState()` and `executeCryptoTrade()` wrappers. The market snapshot is not yet hydrated into the exchange UI. As a safety guard, authenticated cloud sessions now fail closed at the trade submission handler, and the local market simulator, local bots and local limit-order fills are skipped in the cloud tick loop. Local-only profiles retain the existing local trading behavior. Cloud trading remains unavailable in the UI until the server-backed market/portfolio UI and server tax policy are complete.

## Verification

- The trading-core and rounding-guard migrations were accepted by V2; two follow-up migrations extended server-owned fee modifiers and hardened JSON numeric extraction.
- RLS enabled on both new tables.
- ACL query confirmed: anon cannot SELECT positions; authenticated can SELECT; authenticated cannot INSERT; anon cannot execute trade RPC; authenticated can execute trade RPC.
- New trade/position tables currently contain zero rows; no existing player portfolios were overwritten or imported.
- Performance Advisor reports three unused indexes, including the new recent-trades index; this is expected before client reads are wired.
- Security Advisor reports 15 authenticated SECURITY DEFINER endpoints: 14 pre-existing endpoints plus this intentionally exposed authenticated trade RPC. The new function checks `auth.uid()`, has empty `search_path`, and is not executable by anon/PUBLIC.
- Latest direct database check: 33 migration-history rows; zero Auth users, zero crypto positions and zero crypto trades. ACL check: anon/PUBLIC cannot execute the trade RPC; authenticated can; authenticated cannot directly INSERT positions or trades.
- Security Advisor currently reports 15 authenticated SECURITY DEFINER functions (14 pre-existing plus the intentional trade RPC), and four `rls_enabled_no_policy` informational findings on private market tables and the cashflow checkpoint table. Review whether these private-schema/checkpoint tables should retain policy-less RLS or have explicit internal access policies.
- Performance Advisor reports three unused indexes, including the recent-trades index; expected before client reads are wired.
- An authenticated end-to-end test cannot be performed while Auth has zero users and the temporary-user creation path is unavailable. Buy/sell, replay, realized-PnL and concurrent duplicate behavior remain unverified at runtime.

## Next implementation slice — Phase 8C.2B.2

1. ~~Add cloud-auth methods for market snapshot, crypto state and trade RPC with UUID request IDs.~~ Done in `cloud-auth.js`; trade wrapper accepts an explicit request UUID for safe retry.
2. ~~Fail closed for cloud trading while the local simulator/bots/limit-order fills are disabled in cloud sessions.~~ Done in `script.js`; this is a safety gate, not the completed trading UI.
3. ~~Hydrate server market quotes and event metadata into the exchange UI.~~ Done in Phase 8C.2B.2; polling interval is 5 seconds.
4. Hydrate cloud positions and trade history into the UI from server state.
5. Route market buy/sell actions through the trade RPC only after server tax handling is specified and tested.
6. Display server fee/receipt values; refresh wallet, XP, positions and trade history after a successful trade.
7. Define an explicit one-time import flow for local portfolios. Never silently overwrite or merge a cloud portfolio.
8. Complete fee modifier parity (education/investor/family/buffs), XP modifier parity, and server-side tax calculation/net-worth integration.
9. Add authenticated integration tests for buy, sell, replay, insufficient funds, oversell, rounding and concurrent duplicate requests. Browser E2E remains separate.


## Phase 8C.2B.2 — server market quote hydration

Implemented in `script.js`:

- Authenticated cloud sessions now request `aurum_get_market_snapshot()` after server economy bootstrap and every 5 seconds.
- Server prices, previous prices, initial prices, volatility, supply, volume and event metadata hydrate the existing exchange coin objects.
- The cloud exchange banner identifies the server market and discloses that historical chart data and true 24-hour change are not yet persisted server-side.
- Cloud daily-change labels are displayed as unavailable; sentiment is neutral/unavailable, and sorting by daily change is disabled in cloud mode.
- Local market ticks, bots, limit-order fills and direct local trade submissions remain disabled for cloud sessions. Local-only profiles retain their original simulator.
- The market pause control no longer falsely reports that the server market is paused; server market ticks continue independently.

This is quote hydration only. It does not yet hydrate server positions/trade history or enable trading. The server market snapshot was inspected directly: ten active starter assets and a monotonically advancing tick counter were present. No authenticated browser session exists in the project, so the browser polling path has not been exercised end-to-end.

Next: Phase 8C.2B.3 — cloud portfolio hydration, wallet/XP refresh contract, server tax policy, then guarded trade RPC integration.
