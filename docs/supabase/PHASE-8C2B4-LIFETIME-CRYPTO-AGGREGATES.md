# Phase 8C.2B.4 — lifetime crypto aggregates

## Delivered

- Added `public.aurum_get_crypto_aggregates()`, a read-only RPC scoped to `auth.uid()`.
- Uses `SECURITY INVOKER`, an empty `search_path`, and the existing own-row RLS policy on `aurum_crypto_trades`; it does not bypass RLS.
- Explicit ACL: authenticated EXECUTE only; anon and PUBLIC revoked.
- Returns lifetime trade/buy/sell counts, gross/buy/sell volume, total fees, realized PnL from sell receipts, win/loss/breakeven sell counts, and first/last trade timestamps.
- `cloud-auth.js` now fetches the aggregate alongside positions and the latest 100 trade receipts.
- Cloud portfolio summary now uses lifetime server realized PnL. The 100-row receipt window remains only the visible recent activity history.
- Cloud banner discloses the recent-history limit separately from lifetime financial aggregates.

## Verification

- Function exists and returns JSONB.
- `prosecdef=false` (SECURITY INVOKER).
- `authenticated` has EXECUTE and SELECT on the trades table; `anon` and PUBLIC do not have EXECUTE.
- A transaction-scoped JWT subject fixture returned zero counts/amounts and null first/last timestamps; transaction rolled back.
- No real Auth users or crypto trade rows exist yet, so non-zero aggregate correctness against live user activity and browser integration remain unverified.
- Supabase current docs were checked; no relevant breaking database-function change found in the current changelog.

## Not included

- Unrealized PnL and net worth remain dependent on a synchronized market quote + server positions; the current portfolio valuation path is not yet a tax-grade ledger.
- Tax brackets, taxable events, tax liabilities/payments and tax arrears are not implemented server-side.
- Cloud buy/sell remains disabled pending fee/XP modifier parity and authenticated integration tests.
