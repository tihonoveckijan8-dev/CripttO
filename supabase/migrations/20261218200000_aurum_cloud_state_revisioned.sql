BEGIN;

ALTER TABLE public.aurum_game_saves
  ADD COLUMN IF NOT EXISTS cloud_state jsonb NOT NULL
    DEFAULT '{"schemaVersion":1,"profile":{},"preferences":{},"savedAt":0}'::jsonb,
  ADD COLUMN IF NOT EXISTS cloud_revision bigint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS cloud_saved_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.aurum_game_saves
  ADD CONSTRAINT aurum_game_saves_cloud_state_object
    CHECK (jsonb_typeof(cloud_state) = 'object'),
  ADD CONSTRAINT aurum_game_saves_cloud_state_size
    CHECK (octet_length(cloud_state::text) <= 8192),
  ADD CONSTRAINT aurum_game_saves_cloud_state_version
    CHECK (cloud_state->>'schemaVersion' = '1');

CREATE OR REPLACE FUNCTION public.validate_aurum_cloud_state()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
DECLARE
  k text;
BEGIN
  IF jsonb_typeof(NEW.cloud_state) <> 'object'
     OR octet_length(NEW.cloud_state::text) > 8192
     OR NEW.cloud_state->>'schemaVersion' <> '1'
     OR jsonb_typeof(NEW.cloud_state->'profile') <> 'object'
     OR jsonb_typeof(NEW.cloud_state->'preferences') <> 'object' THEN
    RAISE EXCEPTION 'Invalid AURUM cloud save payload' USING ERRCODE = '22023';
  END IF;

  FOR k IN SELECT jsonb_object_keys(NEW.cloud_state) LOOP
    IF k <> ALL (ARRAY['schemaVersion','profile','preferences','savedAt']) THEN
      RAISE EXCEPTION 'Unsupported AURUM cloud save field: %', k USING ERRCODE = '22023';
    END IF;
  END LOOP;

  FOR k IN SELECT jsonb_object_keys(NEW.cloud_state->'profile') LOOP
    IF k <> ALL (ARRAY['name','handle','bio','avatarColor','specialization','gender']) THEN
      RAISE EXCEPTION 'Unsupported AURUM profile field: %', k USING ERRCODE = '22023';
    END IF;
  END LOOP;

  FOR k IN SELECT jsonb_object_keys(NEW.cloud_state->'preferences') LOOP
    IF k <> ALL (ARRAY['chartMode','chartRange','selectedCoin']) THEN
      RAISE EXCEPTION 'Unsupported AURUM preference field: %', k USING ERRCODE = '22023';
    END IF;
  END LOOP;

  IF NEW.cloud_state->'profile'->>'name' IS NOT NULL
     AND char_length(NEW.cloud_state->'profile'->>'name') > 24 THEN
    RAISE EXCEPTION 'Invalid AURUM profile name' USING ERRCODE = '22023';
  END IF;
  IF NEW.cloud_state->'profile'->>'handle' IS NOT NULL
     AND char_length(NEW.cloud_state->'profile'->>'handle') > 17 THEN
    RAISE EXCEPTION 'Invalid AURUM profile handle' USING ERRCODE = '22023';
  END IF;
  IF NEW.cloud_state->'profile'->>'bio' IS NOT NULL
     AND char_length(NEW.cloud_state->'profile'->>'bio') > 100 THEN
    RAISE EXCEPTION 'Invalid AURUM profile bio' USING ERRCODE = '22023';
  END IF;
  IF NEW.cloud_state->'preferences'->>'chartMode' IS NOT NULL
     AND NEW.cloud_state->'preferences'->>'chartMode' NOT IN ('price','portfolio','balance') THEN
    RAISE EXCEPTION 'Invalid AURUM chart mode' USING ERRCODE = '22023';
  END IF;
  IF NEW.cloud_state->'preferences'->>'chartRange' IS NOT NULL
     AND NEW.cloud_state->'preferences'->>'chartRange' NOT IN ('1h','24h','7d','30d','all') THEN
    RAISE EXCEPTION 'Invalid AURUM chart range' USING ERRCODE = '22023';
  END IF;
  IF NEW.cloud_state->'preferences'->>'selectedCoin' IS NOT NULL
     AND char_length(NEW.cloud_state->'preferences'->>'selectedCoin') > 10 THEN
    RAISE EXCEPTION 'Invalid AURUM selected coin' USING ERRCODE = '22023';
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
    NEW.cloud_revision := greatest(NEW.cloud_revision, 1);
    NEW.cloud_saved_at := coalesce(NEW.cloud_saved_at, now());
  END IF;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_validate_aurum_cloud_state ON public.aurum_game_saves;
CREATE TRIGGER trg_validate_aurum_cloud_state
BEFORE INSERT OR UPDATE OF cloud_state
ON public.aurum_game_saves
FOR EACH ROW
EXECUTE FUNCTION public.validate_aurum_cloud_state();

REVOKE ALL ON FUNCTION public.validate_aurum_cloud_state() FROM PUBLIC, anon, authenticated;

COMMIT;