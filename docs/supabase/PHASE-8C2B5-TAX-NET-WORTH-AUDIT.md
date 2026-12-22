# Phase 8C.2B.5 — tax and net-worth source audit

## Existing client-side tax contract (audited from script.js)

- Tax bracket is selected from portfolio net worth:
  - 15% below $250,000
  - 18% from $250,000
  - 21% from $1,500,000
  - 25% from $10,000,000
  - 29% from $60,000,000
  - 33% from $300,000,000
- Effective rate is reduced by tax-structuring upgrade (1 percentage point per level), staff tax reduction, completed-education tax reduction, and family tax reduction; clamped to a 5% minimum.
- Realized crypto tax is accrued only on positive realized PnL from sells. Buy fees are included in position cost basis; sell fees reduce proceeds before realized PnL.
- Positive profit from real-estate and property sales is taxed as asset income.
- Passive tax is accrued per tick against positive net passive operating income after payroll, upkeep, family costs and investor share.
- Losses do not create tax credits/refunds in the current client logic.
- Tax periods are 180 local game seconds. If tax remains unpaid at period end, a 15% penalty is added; overdue status reduces passive income efficiency by 18%.
- Auto-pay attempts to settle the full due amount at period end. Manual/automatic payment requires enough cash, clears current accrued amounts and penalties, and awards XP based on the paid amount.

## Net-worth definition currently used by client

The current `Portfolio.getSummary()` adds cash, marked-to-market crypto, real-estate value and property value. It does not include an enterprise valuation for companies, investor capital, or future cashflow. The crypto portion is now backed by server positions and server quotes in cloud mode, but the complete net-worth calculation is not yet a server-owned accounting result.

## Server-side data readiness

- Available: wallet cash, crypto positions/trades, market quotes, owned real-estate/property assets, upgrades/business items, staff roster and completed education records.
- Not represented as server-owned state yet: family state and bonuses, investor equity/ownership state, temporary buffs/events, persistent tax accruals, tax payment history and arrears.
- Current cashflow settlement intentionally does not accrue or pay tax.
- Current crypto trade RPC records realized PnL and fees but does not accrue tax.

## Required implementation before cloud taxes can be enabled

1. Add server-owned tax account + append-only tax ledger with idempotent accrual/payment request IDs, source, taxable base, applied rate, penalty, and balance-after fields.
2. Port the current bracket and modifier formulas, but compute bracket/net-worth from authoritative server data. Decide explicitly whether company enterprise value is excluded to preserve current behavior.
3. Add tax accrual atomically to crypto sells, asset sales and cashflow settlement; avoid browser-side accrual and duplicate settlement.
4. Replace local 180-game-second timer with a server-time period/checkpoint contract. The current client timer pauses with the local market and scales with game speed; cloud server economy does neither. This behavior difference must be resolved before migration.
5. Implement payment and auto-pay as idempotent server RPCs with wallet locking, sufficient-balance checks, ledger receipts, penalty reset and server progression XP.
6. Port or deliberately defer family/investor/buff tax modifiers; do not trust browser-supplied values.
7. Add authenticated integration tests for profit/loss trades, asset gains/losses, passive income, rate modifiers, overdue penalties, auto-pay, insufficient funds, retries and concurrent claims.

## Status

Audit/specification only. No tax schema, tax RPC, client tax cutover or cloud tax collection was deployed in this phase. Cloud buy/sell remains disabled. Existing local tax behavior remains for local-only profiles.
