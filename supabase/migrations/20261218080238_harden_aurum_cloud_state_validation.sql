BEGIN;

ALTER TABLE public.aurum_game_saves
  ADD CONSTRAINT aurum_game_saves_cloud_profile_object
    CHECK (jsonb_typeof(cloud_state->'profile') IS NOT DISTINCT FROM 'object'),
  ADD CONSTRAINT aurum_game_saves_cloud_preferences_object
    CHECK (jsonb_typeof(cloud_state->'preferences') IS NOT DISTINCT FROM 'object'),
  ADD CONSTRAINT aurum_game_saves_cloud_schema_version
    CHECK (cloud_state->>'schemaVersion' IS NOT DISTINCT FROM '1');

CREATE OR REPLACE FUNCTION public.validate_aurum_cloud_state()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
DECLARE
  k text;
  profile_data jsonb;
  preference_data jsonb;
BEGIN
  IF jsonb_typeof(NEW.cloud_state) IS DISTINCT FROM 'object'
     OR octet_length(NEW.cloud_state::text) > 8192
     OR NEW.cloud_state->>'schemaVersion' IS DISTINCT FROM '1'
     OR jsonb_typeof(NEW.cloud_state->'profile') IS DISTINCT FROM 'object'
     OR jsonb_typeof(NEW.cloud_state->'preferences') IS DISTINCT FROM 'object' THEN
    RAISE EXCEPTION 'Invalid AURUM cloud save payload' USING ERRCODE = '22023';
  END IF;

  profile_data := NEW.cloud_state->'profile';
  preference_data := NEW.cloud_state->'preferences';

  FOR k IN SELECT jsonb_object_keys(NEW.cloud_state) LOOP
    IF k <> ALL (ARRAY['schemaVersion','profile','preferences','savedAt']) THEN
      RAISE EXCEPTION 'Unsupported AURUM cloud save field: %', k USING ERRCODE = '22023';
    END IF;
  END LOOP;

  FOR k IN SELECT jsonb_object_keys(profile_data) LOOP
    IF k <> ALL (ARRAY['name','handle','bio','avatarColor','specialization','gender']) THEN
      RAISE EXCEPTION 'Unsupported AURUM profile field: %', k USING ERRCODE = '22023';
    END IF;
  END LOOP;

  FOR k IN SELECT jsonb_object_keys(preference_data) LOOP
    IF k <> ALL (ARRAY['chartMode','chartRange','selectedCoin']) THEN
      RAISE EXCEPTION 'Unsupported AURUM preference field: %', k USING ERRCODE = '22023';
    END IF;
  END LOOP;

  IF (profile_data ? 'name' AND jsonb_typeof(profile_data->'name') IS DISTINCT FROM 'string')
     OR (profile_data ? 'handle' AND jsonb_typeof(profile_data->'handle') IS DISTINCT FROM 'string')
     OR (profile_data ? 'bio' AND jsonb_typeof(profile_data->'bio') IS DISTINCT FROM 'string')
     OR (profile_data ? 'avatarColor' AND jsonb_typeof(profile_data->'avatarColor') IS DISTINCT FROM 'string')
     OR (profile_data ? 'specialization' AND jsonb_typeof(profile_data->'specialization') IS DISTINCT FROM 'string')
     OR (profile_data ? 'gender' AND jsonb_typeof(profile_data->'gender') IS DISTINCT FROM 'string')
     OR (preference_data ? 'chartMode' AND jsonb_typeof(preference_data->'chartMode') IS DISTINCT FROM 'string')
     OR (preference_data ? 'chartRange' AND jsonb_typeof(preference_data->'chartRange') IS DISTINCT FROM 'string')
     OR (preference_data ? 'selectedCoin' AND jsonb_typeof(preference_data->'selectedCoin') IS DISTINCT FROM 'string')
     OR (NEW.cloud_state ? 'savedAt' AND jsonb_typeof(NEW.cloud_state->'savedAt') IS DISTINCT FROM 'number') THEN
    RAISE EXCEPTION 'Invalid AURUM cloud save field type' USING ERRCODE = '22023';
  END IF;

  IF char_length(coalesce(profile_data->>'name','')) > 24
     OR char_length(coalesce(profile_data->>'handle','')) > 17
     OR char_length(coalesce(profile_data->>'bio','')) > 100
     OR char_length(coalesce(preference_data->>'selectedCoin','')) > 10 THEN
    RAISE EXCEPTION 'AURUM cloud save field exceeds its limit' USING ERRCODE = '22023';
  END IF;

  IF preference_data->>'chartMode' IS NOT NULL
     AND preference_data->>'chartMode' NOT IN ('price','portfolio','balance') THEN
    RAISE EXCEPTION 'Invalid AURUM chart mode' USING ERRCODE = '22023';
  END IF;
  IF preference_data->>'chartRange' IS NOT NULL
     AND preference_data->>'chartRange' NOT IN ('1h','24h','7d','30d','all') THEN
    RAISE EXCEPTION 'Invalid AURUM chart range' USING ERRCODE = '22023';
  END IF;
  IF profile_data->>'avatarColor' IS NOT NULL
     AND profile_data->>'avatarColor' NOT IN ('gold','emerald','azure','amethyst') THEN
    RAISE EXCEPTION 'Invalid AURUM avatar color' USING ERRCODE = '22023';
  END IF;
  IF profile_data->>'specialization' IS NOT NULL
     AND profile_data->>'specialization' NOT IN ('Универсал','Трейдер','Девелопер','Эмитент','Стратег') THEN
    RAISE EXCEPTION 'Invalid AURUM specialization' USING ERRCODE = '22023';
  END IF;
  IF profile_data->>'gender' IS NOT NULL
     AND profile_data->>'gender' NOT IN ('male','female','other','') THEN
    RAISE EXCEPTION 'Invalid AURUM gender' USING ERRCODE = '22023';
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.cloud_state IS DISTINCT FROM OLD.cloud_state THEN
      NEW.cloud_revision := OLD.cloud_revision + 1;
      NEW.cloud_saved_at := now();
    ELSE
      NEW.cloud_revision := OLD.cloud_revision;
      NEW.cloud_saved_at := OLD.cloud_saved_at;
    END IF;
  ELSE
    NEW.cloud_revision := 1;
    NEW.cloud_saved_at := now();
  END IF;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_validate_aurum_cloud_state ON public.aurum_game_saves;
CREATE TRIGGER trg_validate_aurum_cloud_state
BEFORE INSERT OR UPDATE
ON public.aurum_game_saves
FOR EACH ROW
EXECUTE FUNCTION public.validate_aurum_cloud_state();

COMMIT;