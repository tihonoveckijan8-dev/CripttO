BEGIN;
CREATE INDEX IF NOT EXISTS aurum_owned_assets_catalog_fk_idx
  ON public.aurum_owned_assets(asset_type,asset_id);
ALTER POLICY aurum_progress_read_own
  ON public.aurum_player_progress
  USING ((SELECT auth.uid())=user_id);
ALTER POLICY aurum_owned_assets_read_own
  ON public.aurum_owned_assets
  USING ((SELECT auth.uid())=user_id);
ALTER POLICY aurum_wallet_ledger_read_own
  ON public.aurum_wallet_ledger
  USING ((SELECT auth.uid())=user_id);
COMMIT;