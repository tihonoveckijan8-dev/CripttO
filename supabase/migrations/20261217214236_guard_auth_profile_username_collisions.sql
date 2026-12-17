CREATE OR REPLACE FUNCTION public.handle_new_cripto_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  desired_name text;
BEGIN
  desired_name := coalesce(
    nullif(lower(regexp_replace(trim(coalesce(new.raw_user_meta_data->>'username', '')), '[^a-zA-Z0-9_]', '', 'g')), ''),
    'trader_' || substr(new.id::text, 1, 8)
  );

  IF char_length(desired_name) < 3 THEN
    desired_name := 'trader_' || substr(new.id::text, 1, 8);
  END IF;
  desired_name := left(desired_name, 20);

  IF EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE lower(p.username) = lower(desired_name) AND p.id <> new.id
  ) THEN
    desired_name := left(desired_name, 13) || '_' || substr(new.id::text, 1, 6);
  END IF;

  INSERT INTO public.profiles(id, username)
  VALUES (new.id, desired_name)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.wallets(user_id, cash)
  VALUES (new.id, 2000)
  ON CONFLICT (user_id) DO NOTHING;

  SELECT lower(regexp_replace(p.username, '[^a-zA-Z0-9_]', '', 'g'))
    INTO desired_name
    FROM public.profiles p
   WHERE p.id = new.id;

  desired_name := coalesce(nullif(left(desired_name, 20), ''), 'trader_' || substr(new.id::text, 1, 8));
  IF char_length(desired_name) < 3 THEN
    desired_name := 'trader_' || substr(new.id::text, 1, 8);
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.aurum_profiles ap
    WHERE ap.username = desired_name AND ap.user_id <> new.id
  ) THEN
    desired_name := left(desired_name, 13) || '_' || substr(new.id::text, 1, 6);
  END IF;

  INSERT INTO public.aurum_profiles(user_id, username, leaderboard_public)
  VALUES (new.id, desired_name, true)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.aurum_wallets(user_id, cash, locked_cash)
  VALUES (new.id, 25000, 0)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.aurum_game_saves(user_id, save_data)
  VALUES (new.id, '{}'::jsonb)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN new;
END;
$function$;