# Phase 8C.2B.3 — cloud portfolio hydration

Date: 2026-12-22  
Project: `CRIPTO-AURUM-V2` (`hjxradulaovqkkfdggfd`)  
Repository: `tihonoveckijan8-dev/CripttO`, branch `main`

## Delivered

Implemented in `script.js` using the existing `AurumCloud.getCryptoState()` API:

- On cloud bootstrap and authenticated account changes, load the caller's own server positions and latest 100 trade receipts.
- Map server positions to the existing portfolio model using server quantity and all-in average acquisition price.
- Map trade receipts to the exchange history model: side, ticker, quantity, execution price, gross, fee, net amount, realized PnL and timestamp.
- Cloud portfolio summary calculates realized PnL only from the loaded receipt window.
- The exchange banner discloses that the trade journal is limited to the latest 100 records and realized PnL is calculated only from those loaded records.
- Cloud account state is cleared before loading the authenticated account's economy/portfolio. This prevents local positions or a previous cloud account's positions from appearing while a new account is loading or if its portfolio request fails.
- The original local-only state is backed up separately and restored on sign-out. No local holdings are silently imported or merged into server positions.
- Unknown server tickers are ignored instead of being mapped to the first local coin.

Cloud buy/sell remains fail-closed. No database schema or migration was changed in this slice.

## Verification

- Verified the committed source contains the cloud portfolio loader, authenticated account ID guard, server-to-UI position/trade mapping, local backup/restore and cloud-mode disclosure.
- The `getCryptoState()` wrapper selects only the authenticated user's positions and latest 100 trades; database RLS/ACL for these tables had been checked in Phase 8C.2B.1.
- GitHub Actions returned no workflow runs for the implementation commit; the repository has no applicable push workflow run to report.
- V2 currently has zero Auth users, zero crypto positions and zero crypto trade receipts. Therefore no real authenticated API response, portfolio display or trade history could be browser-tested.

## Accounting limits

- The realized PnL visible in cloud portfolio summary is the sum of the latest 100 loaded sell receipts, not a lifetime aggregate.
- Server taxes, tax brackets, tax payments and authoritative net-worth tax calculations are not yet integrated with the crypto portfolio.
- Trade RPC fee parity is incomplete for education, investor, family and temporary-buff modifiers.
- Server XP parity is incomplete for non-base modifiers.
- The UI still does not enable trading.

## Next slice — Phase 8C.2B.4

1. Add a server aggregate/read RPC for lifetime realized PnL, total fees/volume and trade count, without loading an unbounded receipt list.
2. Specify and implement server-side realized/unrealized tax accounting and net-worth calculation.
3. Complete fee and XP modifier parity from server-owned data.
4. Define explicit consent-based import of local portfolios; no automatic merge.
5. Enable buy/sell through `aurum_execute_crypto_trade()` only after the accounting contract is complete.
6. Test authenticated buy, sell, replay, insufficient funds, oversell, dust close and concurrent duplicate requests, followed by browser E2E.


## Follow-up — Phase 8C.2B.4

Lifetime financial aggregates are now returned separately by `aurum_get_crypto_aggregates()`. The RPC reports lifetime trade counts, gross volume, fees and realized PnL, while the browser still displays only the latest 100 trade receipts. Cloud summary realized PnL now uses the server lifetime aggregate rather than summing the visible receipt window. See `PHASE-8C2B4-LIFETIME-CRYPTO-AGGREGATES.md`.
