# Phase 8C.2 — Crypto market and portfolio authority audit

Date: 2026-12-22  
Status: **SOURCE AUDIT COMPLETE / SERVER MARKET IMPLEMENTATION NOT DEPLOYED**

## Scope

Audit AURUM crypto positions, trade accounting, market simulation, net-worth calculation and cloud cutover before implementing server-authoritative trading. No database or player-data changes were made.

## Verified client model

### Starter market

The current client seeds ten starter assets:

| Ticker | Initial price | Volatility | Supply |
|---|---:|---:|---:|
| BTC | 92,400.00 | 0.0042 | 21,000,000 |
| ETH | 3,840.00 | 0.0052 | 120,200,000 |
| SOL | 198.50 | 0.0078 | 580,000,000 |
| BNB | 665.00 | 0.0048 | 147,500,000 |
| XRP | 1.8400 | 0.0068 | 100,000,000,000 |
| DOGE | 0.2850 | 0.0102 | 145,000,000,000 |
| ADA | 0.7840 | 0.0072 | 45,000,000,000 |
| AVAX | 42.60 | 0.0082 | 443,000,000 |
| TON | 6.95 | 0.0075 | 5,100,000,000 |
| DOT | 8.42 | 0.0074 | 1,460,000,000 |

Custom coin listing is also a client feature and is not represented in the V2 server catalog.

### Portfolio and net worth

- Positions are stored locally as `state.portfolio[ticker] = { qty, avgPrice }`.
- Each position is valued using the current local market price.
- Net worth = wallet cash + crypto market value + real-estate value + property value.
- `Portfolio.getNetWorth()` is used by tax-bracket selection, rank eligibility, investor eligibility and net-worth achievements.
- Portfolio history and trade history are local state.

### Trade accounting contract

Current `Trading.execute()` behavior:

- Base fee is 0.35%, minimum fee is 0.04%; modifiers are calculated from upgrades, staff, investors, education, property, family and buffs.
- Buy: gross = quantity × current price; fee = rounded gross × fee rate; cash debit = gross + fee.
- Average entry cost includes the buy fee: (old quantity × old average cost + total buy cost) / new quantity.
- Sell: net proceeds = max(0, rounded gross − fee); cost basis = average entry cost × sold quantity; realized PnL = net proceeds − cost basis.
- Tax is accrued only for positive realized PnL, using the current effective tax rate.
- A full close deletes the position; a partial close reduces quantity.
- Recent trade history is capped at 300 records; portfolio history is compacted at 180 points.

These formulas are product behavior and should be preserved unless a separate balance-design change is approved.

### Market simulation

- `Market.tick()` runs in the browser's one-second simulation loop and is multiplied by local game speed (1×/2×/5×/10×).
- A tick uses a shared market random factor, per-coin volatility state, event drift/volatility multipliers, log-return calculations, price bounds, rolling histories and OHLCV aggregation.
- Source comments identify GBM, GARCH(1,1), Merton jumps, OU mean reversion and order-flow effects.
- Event selection and duration are browser-owned.
- Current price bounds are 8%–1,800% of initial price.
- The exact `Market.stepReturn()` model and all helper constants must be ported and parity-tested. A simplified random walk is not an acceptable substitute.

## Cloud-mode gap confirmed

The V2 cloud-save contract allows only profile and preference fields; it rejects economic payloads such as wallet, portfolio, trades, taxes, positions and prices.

`loadServerEconomy()` hydrates wallet cash, progression, owned real-estate/property, business quantities and server staff. It does not hydrate crypto positions, trade history, market prices, tax state or market events.

`Trading.execute()` remains a local mutation path. It changes `state.player.balance`, `state.portfolio`, local trade history and local tax accrual; it does not call a V2 trade RPC. The periodic server cashflow claim later resets `state.player.balance` to the server wallet receipt. Therefore a cloud player can see a local trade/position that is not server-owned, and that state is not synchronized across devices.

**Launch implication:** cloud-mode crypto trading is incomplete until server-side trade execution and market price authority are deployed. Server tax brackets and investor eligibility must not use local portfolio values.

## V2 database verification

Live V2 schema inspection on 2026-12-22 confirms there are no crypto-market, crypto-position or trade tables. The deployed wallet-ledger entry-type constraint currently covers asset purchase/sale/renovation, business purchase, staff hire/fire/train and cashflow accrual; it has no crypto trade entry types.

Existing server-owned sources for future net-worth aggregation:
- `aurum_wallets`
- `aurum_owned_assets` joined to `aurum_game_catalog`
- `aurum_player_business_items` joined to `aurum_business_catalog`
- `aurum_player_progress`
- `aurum_staff_members`
- `aurum_player_education`

The current V2 cashflow preview excludes crypto valuation and tax settlement.

## Required server architecture

### 8C.2A — Market authority

1. Add a server-owned market asset catalog for the ten starter assets, including ticker, name, symbol, initial price, supply, volatility and active/listing state.
2. Add global market state and per-asset state for price, base price, volatility/GARCH state, order-flow state, tick number and timestamps.
3. Persist market events and their server-time lifecycle. Never accept client-supplied price, event drift, volatility, tick count or seed.
4. Port the exact existing price-return model into private database functions or a trusted scheduled worker. Preserve model constants, event behavior, clamps and price rounding.
5. Use one global tick lock/transaction so concurrent workers cannot advance the same tick twice. The tick entry point must be service-only.
6. Publish a read-only authenticated market snapshot RPC.

### 8C.2B — Portfolio and execution

1. Add `aurum_player_crypto_positions`, keyed by user and asset, with quantity and weighted average cost basis.
2. Add a durable trade ledger with server price, fee rate, gross, fee, cash delta, quantity delta, cost basis, realized PnL, request UUID and timestamp.
3. Add `crypto_buy` and `crypto_sell` wallet-ledger types, idempotent by (user_id, request_id).
4. Add authenticated `aurum_execute_crypto_trade(ticker, side, quantity, request_id)`. Derive price and fee on the server; lock wallet and position consistently; validate funds, quantity and asset state; update position and wallet atomically; return a replay-safe receipt.
5. Calculate realized PnL and tax inputs server-side. Never accept client price, gross, fee, tax rate, PnL or user ID.
6. Add read-only RPCs for positions, trade history and portfolio valuation.
7. Implement limit orders only after market tick and trade execution are authoritative; matching belongs in the trusted market worker.

### 8C.2C — Client cutover

- In cloud sessions, source prices, positions, cash, trade receipts and valuation from V2.
- Route buy/sell through the server RPC and refresh authoritative state after each receipt.
- Do not run local Trading mutations for cloud sessions.
- Keep local-only simulation separate and unchanged.
- Do not automatically import localStorage positions into server wallets; legacy import needs a separately approved anti-tamper migration policy.

### 8D — Taxes after market authority

Only after server positions and prices exist should the server calculate net worth and tax brackets. Port liabilities, cycle timestamps, 15% overdue penalty, 18% passive-income overdue efficiency, auto-pay/manual pay, tax history and tax rewards as server-owned state. The client tax cycle is 180 seconds. Extract tax-bracket thresholds and modifier parity before implementation.

## Verification plan

- Rollback-only SQL tests: buy/sell, partial/full close, fee rounding, weighted average cost, realized loss/profit, insufficient cash/position, inactive asset, replay, concurrent trades and cross-user isolation.
- Deterministic market fixtures against the JavaScript model; price rounding/clamp parity; event lifecycle; single-writer tick concurrency.
- Two-user/two-session browser tests for wallet, positions, prices, trade replay, reload and cross-device persistence.
- Reconcile net worth across cash, crypto, real estate and property before enabling tax brackets.
- Run Supabase Security and Performance Advisors after migrations.

## Current result

- Client portfolio/trading formulas and cloud cutover: **audited**.
- Live V2 schema: **verified; no crypto-market or portfolio tables**.
- Server market engine: **not implemented**.
- Server positions/trade RPCs: **not implemented**.
- Server taxes: **blocked until authoritative crypto valuation exists**.
- No migration applied and no player data changed in this audit.
