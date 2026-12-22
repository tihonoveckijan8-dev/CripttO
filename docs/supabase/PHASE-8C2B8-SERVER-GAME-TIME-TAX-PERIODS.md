# Phase 8C.2B.8 — Server-authoritative game-time tax periods

Date: 2026-12-22

## Product rule

The legacy tax period is 180 **game seconds**, not wall-clock seconds. A game second is advanced by the previously accepted simulation speed (1×, 2×, 5×, or 10×). A paused game advances no tax-period time.

## Database

- Added private table `private.aurum_game_tax_clocks`, keyed by authenticated user.
- Stores remaining game seconds, last server heartbeat, accepted speed/pause state, and completed period count.
- Added authenticated-only `public.aurum_advance_tax_clock(p_speed,p_paused)`.
- The RPC advances from the previous server-accepted state, not the values in the current request; current values apply to the next interval.
- Heartbeat elapsed time is server-measured and capped at 2 wall-clock seconds. Time while disconnected/backgrounded beyond the cap is not credited. This prevents offline accrual and large client-supplied time jumps.
- Each completed 180-game-second period applies a 15% penalty to outstanding accrued tax, adds a `penalty` row to the tax ledger, and increments the durable period counter.
- `aurum_get_tax_state()` now includes remaining game seconds, period count, accepted speed/pause state, and overdue status.
- No client direct table access; private table has RLS enabled and grants revoked. RPC checks `auth.uid()`, has an empty search path, and is executable only by `authenticated`.

## Client

- `cloud-auth.js` exposes `advanceTaxClock()` with an overlap guard.
- `script.js` sends a heartbeat on the one-second game loop and hydrates cloud tax totals/countdown from the server response.
- Local-only profiles retain their existing local tax-cycle implementation.

## Deliberate limitations / follow-up

- Cloud manual tax payment is now routed through the existing server `aurum_pay_taxes()` RPC; the client refreshes wallet/tax state after success. Cloud auto-pay is not yet ported and its toggle is disabled for cloud sessions.
- The legacy 18% passive-income efficiency reduction while overdue is not yet applied by the server cashflow preview/settlement. This remains a required follow-up before claiming full tax-system parity.
- The current server passive cashflow settlement is wall-clock based and is not paused by this tax clock. Aligning passive cashflow with game pause/speed is a separate economy-design change and must not be inferred from this tax-period decision.
- Heartbeat gaps over 2 seconds are intentionally discarded. Background-tab throttling may therefore make the cloud tax clock run slower than the local visual simulation until the browser resumes regular ticks.
- No real Auth users exist in the V2 project, so multi-period accrual, penalty ledger, and server payment UI E2E could not be exercised with a real account.

## Verification

- Migration applied successfully to CRIPTO-AURUM-V2.
- Follow-up checks: function definition/ACL, private table grants/RLS, tax-ledger constraint compatibility, synthetic-user heartbeat tests, and advisor review.


## Phase 8C.2B.9 follow-up

Server tax auto-pay, 15% insufficient-funds/disabled-auto-pay penalty behavior, and the 18% overdue passive-income efficiency reduction are implemented in phase 8C.2B.9. Cloud manual tax payment and auto-payment receipts are reflected in the UI cache. See `PHASE-8C2B9-SERVER-TAX-OVERDUE-AUTOPAY.md`.
