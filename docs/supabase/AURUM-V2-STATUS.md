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

- **15 tables**, all 15 with RLS enabled.
- **17 RLS policies**.
- **25 active asset catalog entries**.
- **20 active business/upgrade catalog entries**.
- **23 migration history entries**.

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

Staff generation is server-owned. Candidate generation is serialized through the player's progression row. Hiring checks role limits, level, staff capacity and funds. Hire/train/fire operations write ledger events. The staff implementation is a fresh V2 implementation based on the Phase 7 product contract; it is not a byte-for-byte restoration of the unavailable historical staff SQL files. Education-tier selection uses progression-weighted rolls. Server training cost is currently `max(2,500, current_salary × 1,000 × next_training_level)`; review this balance rule before launch.

## Client cutover

`cloud-auth.js` points to the V2 Supabase URL and publishable key, exposes `claimCashflow()`, and contains no service-role or secret key. For signed-in cloud sessions, `script.js` claims server cashflow at login and every 60 seconds; local passive wallet/tax mutation is bypassed for that cloud session.

Relevant client commits: `84e23f9797ffc7d299a8c79c574e3287ff9627b0` (`cloud-auth.js`), `c23b69dd8860b84f27988b43e2ceb16e34bce8c5` and `708430104a39ebea719f9b9b73c8a3d27f80b1a8` (`script.js`).

Existing accounts from the old Supabase project were not migrated. Players must register again against V2 unless a separate identity/data migration is designed later.

## Verification performed

All database smoke tests ran inside SQL transactions and were rolled back.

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
- A negative-flow fixture requested a $336,000 debit against a $25,000 wallet; applied debit was capped at $25,000 and cash stopped at $0.
- All cashflow test fixtures were rolled back; verification confirmed zero test Auth users remained.

## Security verification

The cashflow settlement API uses a `SECURITY INVOKER` wrapper in `public` and a `SECURITY DEFINER` implementation in the non-exposed `private` schema. Both require the authenticated caller identity; the implementation has an empty `search_path`. EXECUTE is granted to `authenticated` and denied to `anon`/`PUBLIC` on the public wrapper. The private checkpoint table has RLS enabled and no direct role grants. The Security Advisor reports 13 pre-existing/intentional authenticated SECURITY DEFINER endpoints; the new settlement wrapper does not add a public SECURITY DEFINER finding. One INFO lint notes the checkpoint table has no RLS policy; this is intentional because direct table access is revoked and all writes occur through the guarded RPC.

## Phase 8C.2 — crypto market/portfolio audit

The client portfolio and trade accounting contract has been audited and documented in `PHASE-8C2-CRYPTO-MARKET-AUDIT.md`. V2 has no crypto market, position or trade tables. Cloud saves intentionally contain only profile/preferences; the current cloud economy loader does not hydrate crypto positions or market state, and the browser trading path still mutates local cash/positions. Therefore crypto trading, total-net-worth tax brackets and investor eligibility are not server-authoritative in cloud mode. The next implementation gate is a server-owned market price engine followed by idempotent server trade execution and position valuation. No schema migration or player-data change was made in the audit.

## Remaining work — not production complete

1. **Cashflow parity:** server staff direct income/payroll and selected completed-education modifiers are now included. Family income/upkeep/modifiers, investor equity/company modifiers, temporary buffs/events, prestige, taxes and tax arrears remain excluded. Tax handling remains separate and local-only; it is not deducted by this settlement RPC.
2. **Other cloud economy actions:** rewards, achievement payouts, tax payments and legacy market/trading balance mutations still need server-authoritative RPCs or explicit cloud-mode restrictions. The passive cashflow loop alone does not make every game economy action authoritative.
3. **Staff follow-ups:** headhunting and candidate search filters remain unfinished. Staff passive income/payroll, company and rent modifiers are now included in cashflow; fee, tax, XP and prestige effects are not yet integrated into their server-authoritative systems.
4. **Education workflow:** cashflow reads completed course records for company/staff/passive/rent modifiers. Course start, payment, timed completion, rush, cancellation/refund, XP and achievement RPCs still need implementation.
5. **Legacy trading/market backend:** positions, orders, trades, market assets, tick scheduler and related private functions were not rebuilt in this AURUM V2 slice. The two historical wallet/market hardening migrations were intentionally skipped because their prerequisites are absent from the tracked SQL source.
6. **Live browser E2E:** database-level smoke tests passed, but a real browser registration/login session, cross-tab save conflict, and end-to-end gameplay test have not yet been run.
7. **Auth launch settings:** configure and verify email confirmation, password policy, redirect URLs and leaked-password protection before public launch.

The old `CRIPTO` project remains untouched and is the rollback/reference source.
