-- AURUM security hardening: prevent client-controlled wallet bootstrap,
-- arbitrary balance deltas, unverified legacy position imports and client-driven market ticks.
-- Existing user rows and trading history are preserved.

BEGIN;

-- Preserve the supported no-argument wallet bootstrap while running the private
-- implementation with the trusted function owner. Initial balance remains fixed at 2,000.
CREATE OR REPLACE FUNCTION public.aurum_get_wallet()
RETURNS jsonb
LANGUAGE sql
SECURITY DEFINER
SET search_path TO ''
AS $function$
  SELECT private.aurum_get_wallet(2000::numeric);
$function$;

-- Clients must not select their own starting balance.
REVOKE EXECUTE ON FUNCTION public.aurum_get_wallet(numeric) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION private.aurum_get_wallet(numeric) FROM PUBLIC, anon, authenticated;

-- This API accepts an arbitrary signed delta and is not a safe game-reward endpoint.
-- Replace it later with server-validated, catalog-based reward RPCs.
REVOKE EXECUTE ON FUNCTION public.aurum_adjust_wallet(numeric,text,uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION private.aurum_adjust_wallet(numeric,text,uuid) FROM PUBLIC, anon, authenticated;

-- Browser-supplied legacy position quantities are not trustworthy economic evidence.
REVOKE EXECUTE ON FUNCTION public.aurum_import_legacy_positions(jsonb) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION private.aurum_import_legacy_positions(jsonb) FROM PUBLIC, anon, authenticated;

-- Market ticks must be invoked by a trusted scheduler/backend, not arbitrary players.
REVOKE EXECUTE ON FUNCTION public.aurum_tick_builtin_assets() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION private.aurum_tick_builtin_assets() FROM PUBLIC, anon, authenticated;

COMMIT;
