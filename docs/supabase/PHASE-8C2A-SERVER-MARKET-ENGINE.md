# Phase 8C.2A — Server market engine

Date: 2026-12-22  
Project: `CRIPTO-AURUM-V2` (`hjxradulaovqkkfdggfd`)  
Status: **DEPLOYED — server quotes and global tick active; browser trading not yet cut over**

## Deployed database objects

Private schema:
- `aurum_market_state` — singleton global tick/event state and last tick timestamp.
- `aurum_market_assets` — ten server-owned starter assets, current/previous/base prices, volatility, supply, GARCH variance and order-flow field.
- `aurum_market_event_templates` — nine source-matched event templates.
- `aurum_market_rand_norm()` — Box–Muller normal sampler, clamped to [-3, 3].
- `aurum_market_round_price(double precision)` — client-compatible price precision.
- `aurum_market_tick()` — serialized server tick, callable only by the database scheduler/owner.

Public API:
- `aurum_get_market_snapshot()` — authenticated, read-only JSON snapshot; requires `auth.uid()`.

Scheduler:
- `pg_cron` job `aurum-market-tick`, schedule `1 second`.
- Each run locks the singleton market row, increments the global tick exactly once, locks active assets in ticker order, applies price changes, then commits the event and tick state.
- Cron management uses `cron.schedule`/`cron.unschedule` functions, not direct writes to `cron.job`.

## Market model port

The SQL tick carries over the existing model equations and constants. The slow base-price anchor is stored as double precision and updated without rounding, matching the browser calculation; only the live quote is rounded:

| Component | Rule |
|---|---|
| Shared market factor | Box–Muller normal, clamped to [-3, 3] |
| Asset correlation | BTC rho = 0.86; other starter assets rho = 0.62 |
| GBM | drift − sigma²/2 + sigma × correlated shock |
| OU mean reversion | `KAPPA = 0.006` × ln(base price / current price) |
| Merton jumps | `JUMP_P = 0.0035`; jump magnitude = sigma × 3.5 × normal |
| GARCH(1,1) | alpha = 0.09, beta = 0.88 |
| Event drift/volatility | Source event target lists, drift, multiplier and duration ranges |
| Price bounds | 8%–1,800% of initial price |
| Price precision | 2/4/5/8 decimals at the same price thresholds as client `roundPrice` |

The nine event definitions, target tickers, drifts, volatility multipliers, tones and duration ranges match the client catalog. Events start after the configured countdown and apply on the same tick they are selected.

## Security

- All market tables are in non-exposed `private` schema.
- RLS enabled; direct privileges revoked from `PUBLIC`, `anon`, `authenticated` and `service_role`.
- Tick and random helpers are private; EXECUTE revoked from client roles.
- Snapshot RPC is `SECURITY DEFINER`, empty `search_path`, checks `auth.uid()`, and grants EXECUTE only to `authenticated`.
- No client input can choose price, drift, volatility, event, tick count or elapsed time.
- No service-role or secret key was added to the browser or repository.

The Security Advisor count is now 14 authenticated SECURITY DEFINER findings: 13 existing endpoints plus this intentionally privileged read-only snapshot. The Performance Advisor returned no warnings after deployment.

## Runtime verification

- Ten active starter assets seeded with the same initial price, volatility, supply and volume fields as the client catalog.
- Nine event templates present.
- Direct smoke tick returned `ok=true` and `updated_assets=10`.
- Live cron job is active and its latest six executions succeeded.
- A forced event-start fixture inside a rolled-back transaction returned a valid event targeting XRP/TON/BNB.
- Authenticated snapshot test returned all ten assets and current server tick.
- Anon snapshot EXECUTE = false; authenticated snapshot EXECUTE = true.
- Anon/authenticated tick EXECUTE = false.
- Performance Advisor: no warnings.

During initial rollout, the first two function definitions had PostgreSQL numeric/namespace issues. They were corrected in follow-up migrations; the current scheduled run history is succeeding. The historical failed cron rows remain in `cron.job_run_details` as audit evidence.

## Explicit limitations / next work

- PostgreSQL's random generator is not JavaScript `Math.random()`; Box–Muller and all price-model equations/distributions are preserved, but exact per-tick random sequences are not bit-for-bit identical.
- Market is global and advances once per real second. A player's local speed selector does not accelerate the global market.
- Current engine covers the ten starter assets only; custom coin listing is not ported.
- The existing order-flow field is persisted and decays, but client bot flow/market-depth integration is not ported.
- OHLCV candles, rolling chart histories and 24-hour volume updates are not persisted server-side yet.
- The browser still renders local market state and the trade execution path is local. The snapshot RPC is not yet called by `script.js`.
- Crypto positions, trade ledger, atomic buy/sell RPCs and tax/net-worth integration remain Phase 8C.2B/8C.2C/8D.

## Migration history

- `20261222102155_aurum_server_market_engine.sql`
- `20261222102216_aurum_market_numeric_guard_fix.sql`
- `20261222102305_aurum_market_engine_numeric_fix.sql`
- `20261222102452_aurum_market_base_anchor_precision.sql`

All four migrations are deployed to V2 and committed to `main`.
