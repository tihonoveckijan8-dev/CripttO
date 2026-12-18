-- Serialize candidate-pool generation with other per-player progression operations.
-- This protects the 9-candidate invariant when multiple tabs request staff state concurrently.
DO $migration$
DECLARE
  v_definition text;
  v_old text:='SELECT level INTO v_level FROM public.aurum_player_progress WHERE user_id=v_uid;';
  v_new text:='SELECT level INTO v_level FROM public.aurum_player_progress WHERE user_id=v_uid FOR UPDATE;';
BEGIN
  SELECT pg_get_functiondef('public.aurum_get_staff_state()'::regprocedure) INTO v_definition;
  IF position(v_old in v_definition)=0 THEN
    RAISE EXCEPTION 'Expected staff state query fragment not found; refusing unsafe rewrite';
  END IF;
  EXECUTE replace(v_definition,v_old,v_new);
END
$migration$;
