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

- **14 tables**, all 14 with RLS enabled.
- **17 RLS policies**.
- **25 active asset catalog entries**.
- **20 active business/upgrade catalog entries**.
- **19 migration history entries**.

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
- Read-only server cashflow preview RPC for company income, real-estate rent/upkeep, property upkeep, and the currently verified business/property modifiers. This is a limited preview, not an accrual/settlement engine.

Staff generation is server-owned. Candidate generation is serialized through the player's progression row. Hiring checks role limits, level, staff capacity and funds. Hire/train/fire operations write ledger events. The staff implementation is a fresh V2 implementation based on the Phase 7 product contract; it is not a byte-for-byte restoration of the unavailable historical staff SQL files. Education-tier selection uses progression-weighted rolls. Server training cost is currently `max(2,500, current_salary × 1,000 × next_training_level)`; review this balance rule before launch.

## Client cutover

`cloud-auth.js` now points to the V2 Supabase URL and the V2 publishable key. The previous project's reference was removed from that file. No service-role or secret key is present in the browser client.

Commit: `920c1e5e5ccc368a17747c1a754f8fd13442c1a0`.

Existing accounts from the old Supabase project were not migrated. Players must register again against V2 unless a separate identity/data migration is designed later.

## Verification performed

All tests ran inside SQL transactions and were rolled back.

- Auth trigger created generic/AURUM profiles, wallets and cloud save.
- `aurum_get_economy_state()` returned the expected wallet/progression/catalog payload.
- Cloud save update advanced the revision from 1 to 2 using the expected-revision condition.
- Staff state returned nine candidates at level 1.
- Staff hire succeeded; replaying the same request ID returned `already_processed=true` without a second debit.
- Staff training and firing succeeded.
- Asset purchase succeeded; replaying the same request ID did not double-charge.
- Residence selection, renovation, sale and business purchase succeeded.
- Staff candidate refresh succeeded.
- Test data was rolled back; verification confirmed zero Auth users, staff candidates and staff members remained.

## Security verification

All 12 public AURUM RPCs checked in this pass have:
- `SECURITY DEFINER` only where needed for server-owned mutations/read aggregation;
- empty `search_path`;
- EXECUTE granted to `authenticated`;
- EXECUTE denied to `anon` and `PUBLIC`.

The Security Advisor reports 12 authenticated SECURITY DEFINER warnings. These correspond to the intentional authenticated API endpoints; the ACL and search-path checks above were verified. Re-review each new RPC when the API surface changes.

## Remaining work — not production complete

1. **Authoritative cashflow:** a read-only limited preview is deployed. Wallet accrual/settlement, staff payroll/direct income, family/investor modifiers, taxes, offline accrual and idempotent settlement are not deployed. Phase 8/8A remains a contract/audit only.
2. **Staff follow-ups:** headhunting, candidate search filters, and server application of staff effects to passive income, rent, company income, fees, taxes and XP remain unfinished.
3. **Education workflow:** the education table and purchase prerequisite checks exist; course purchase/completion RPCs still need implementation.
4. **Legacy trading/market backend:** positions, orders, trades, market assets, tick scheduler and related private functions were not rebuilt in this AURUM V2 slice. The two historical wallet/market hardening migrations were intentionally skipped because their prerequisites are absent from the tracked SQL source.
5. **Live browser E2E:** database-level smoke tests passed, but a real browser registration/login session, cross-tab save conflict, and end-to-end gameplay test have not yet been run.
6. **Auth launch settings:** configure and verify email confirmation, password policy, redirect URLs and leaked-password protection before public launch.

The old `CRIPTO` project remains untouched and is the rollback/reference source.
