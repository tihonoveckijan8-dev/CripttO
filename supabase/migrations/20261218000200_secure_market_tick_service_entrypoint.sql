-- Keep the trusted scheduler entry point functional while preventing authenticated
-- players from invoking market ticks. The public wrapper runs with its owner privileges;
-- authenticated/anon EXECUTE remains revoked by the preceding hardening migration.
CREATE OR REPLACE FUNCTION public.aurum_tick_builtin_assets()
RETURNS integer
LANGUAGE sql
SECURITY DEFINER
SET search_path TO ''
AS $function$
  SELECT private.aurum_tick_builtin_assets();
$function$;
