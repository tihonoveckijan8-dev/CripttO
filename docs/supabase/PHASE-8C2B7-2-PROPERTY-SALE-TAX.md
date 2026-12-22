# Phase 8C.2B.7.2 — property and real-estate sale tax

Date: 2026-12-22  
Project: CRIPTO-AURUM-V2

## Implemented
- Extended the internal tax-source resolver to accept property_sale_gain.
- Updated public.aurum_sell_asset() to capture acquisition_price before deleting the owned asset.
- Taxable gain is max(0, rounded sale proceeds minus recorded acquisition_price).
- Acquisition basis includes renovation spend because the existing renovation RPC increases acquisition_price.
- Tax accrual is posted inside the same transaction as wallet proceeds, asset deletion and sale receipt.
- Sale receipt now contains proceeds, acquisition_basis, taxable_gain and tax_accrual result.
- Existing sale request idempotency is preserved; retry returns the original receipt and does not create another tax entry.
- Function remains authenticated-only with empty search_path. Internal tax helper remains inaccessible to anon/authenticated/PUBLIC.

## Verification
- Migration applied successfully.
- Function definition re-read from PostgreSQL.
- ACL verified: aurum_sell_asset is executable by authenticated only; tax helper is not executable by anon/authenticated/PUBLIC.
- Smoke test for zero taxable gain correctly returns skipped=true.
- Security Advisor still reports 17 authenticated SECURITY DEFINER RPC warnings; asset sale is included as an intentional user-scoped write endpoint. Six RLS-enabled/no-policy INFO notices relate to private tables and a private checkpoint table; no public read/write grants are implied by those findings.
- Performance Advisor shows three unused-index INFO notices.
- No Auth users exist, so positive gain sale, tax ledger write, idempotent retry and transaction rollback cannot yet be tested with a live account. No browser E2E was run.

## Pending design decision
The old tax cycle was 180 local game seconds. Server time cannot be paused or accelerated by the client. Do not equate 180 game seconds to 180 wall-clock seconds without product approval. The next period/overdue implementation is held until the cadence is explicitly selected.
