# Phase 8C.2B.7.1 — server tax accrual sources

Date: 2026-12-22  
Project: CRIPTO-AURUM-V2 (hjxradulaovqkkfdggfd)

## Implemented
- Added private aurum_tax_rate(user_id) to resolve the effective tax rate from server-owned state.
- Preserved net-worth brackets: 15%, 18%, 21%, 25%, 29%, 33%.
- Included server-backed modifiers: tax_struct upgrade, tax_lawyer staff, completed tax_law and phd_quant education.
- Added private aurum_tax_accrue_source(...), which posts through the existing tax account/ledger.
- Deterministic idempotency key derives from source operation UUID and source type.
- AFTER INSERT trigger on aurum_crypto_trades accrues tax only on positive realized PnL from sells.
- AFTER INSERT trigger on aurum_wallet_ledger accrues tax only on positive applied cashflow_accrual.
- Accrual is atomic with the source transaction; a tax write failure rolls back the source operation.
- Private helpers/triggers use SECURITY DEFINER, empty search_path, and have EXECUTE revoked from PUBLIC, anon and authenticated.

## Deliberate scope limits
- Family, investor and temporary-buff tax reductions are excluded until their authoritative state is server-backed.
- Real-estate/property sale gains are not yet integrated; sale basis must be preserved at the source RPC boundary.
- Tax period cadence, overdue penalty and overdue passive-income efficiency penalty are not enabled. The legacy 180-second clock is client game-time and is not silently reinterpreted as real time.
- Net-worth resolver is an explicit approximation: cash + crypto mark-to-market + catalog-based owned real estate/property values. It excludes investor capital, enterprise valuation and family assets.
- No automatic tax payment or browser tax UI is enabled.

## Verification
- aurum_tax_rate() smoke-tested with an empty synthetic UUID: 15% base/effective rate and zero net worth.
- Both triggers exist and are enabled.
- All four private helper/trigger functions have empty search_path; anon/authenticated/PUBLIC cannot execute them.
- Security Advisor remains at 17 authenticated SECURITY DEFINER warnings; no new warning for private trigger functions.
- Performance Advisor shows three INFO unused-index findings, unchanged.
- Zero Auth users means nonzero source accrual, replay and rollback cannot yet be exercised with a real account. No browser E2E was run.

## Next
1. Integrate property/real-estate realized gains at the asset sale transaction boundary.
2. Add server-time tax period/checkpoint model and overdue rules after resolving legacy game-time cadence.
3. Add tax breakdown/state to cloud economy UI and enable cloud trading only after fee/XP parity and authenticated integration tests.
