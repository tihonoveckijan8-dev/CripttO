begin;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to postgres, service_role;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 3 and 20),
  avatar text,
  created_at timestamptz not null default now()
);

create table public.wallets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  cash numeric(28,10) not null default 2000 check (cash >= 0),
  updated_at timestamptz not null default now()
);

create table public.aurum_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 3 and 20),
  leaderboard_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.aurum_wallets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  cash numeric(28,10) not null default 25000 check (cash >= 0),
  locked_cash numeric(28,10) not null default 0 check (locked_cash >= 0),
  updated_at timestamptz not null default now(),
  constraint aurum_wallets_locked_within_cash check (locked_cash <= cash)
);

create table public.aurum_game_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  save_data jsonb not null default '{}'::jsonb check (jsonb_typeof(save_data) = 'object'),
  updated_at timestamptz not null default now()
);

create index profiles_username_idx on public.profiles (lower(username));
create index aurum_profiles_public_username_idx on public.aurum_profiles (lower(username)) where leaderboard_public;
create index aurum_wallets_updated_at_idx on public.aurum_wallets (updated_at);

alter table public.profiles enable row level security;
alter table public.wallets enable row level security;
alter table public.aurum_profiles enable row level security;
alter table public.aurum_wallets enable row level security;
alter table public.aurum_game_saves enable row level security;

create policy profiles_read_own on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy profiles_update_own on public.profiles
  for update to authenticated using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy wallets_read_own on public.wallets
  for select to authenticated using ((select auth.uid()) = user_id);

create policy aurum_profiles_public_read on public.aurum_profiles
  for select to anon, authenticated using (leaderboard_public = true or (select auth.uid()) = user_id);
create policy aurum_profiles_update_own on public.aurum_profiles
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy aurum_wallets_read_own on public.aurum_wallets
  for select to authenticated using ((select auth.uid()) = user_id);

create policy aurum_game_saves_read_own on public.aurum_game_saves
  for select to authenticated using ((select auth.uid()) = user_id);

revoke all on public.profiles, public.wallets, public.aurum_profiles, public.aurum_wallets, public.aurum_game_saves from anon, authenticated;
grant select on public.profiles, public.wallets, public.aurum_profiles, public.aurum_wallets, public.aurum_game_saves to authenticated;
grant select on public.aurum_profiles to anon;
grant update (username) on public.profiles to authenticated;
grant update (username, leaderboard_public) on public.aurum_profiles to authenticated;

create or replace function public.handle_new_cripto_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  desired_name text;
begin
  desired_name := coalesce(
    nullif(lower(regexp_replace(trim(coalesce(new.raw_user_meta_data->>'username', '')), '[^a-zA-Z0-9_]', '', 'g')), ''),
    'trader_' || substr(new.id::text, 1, 8)
  );
  if char_length(desired_name) < 3 then
    desired_name := 'trader_' || substr(new.id::text, 1, 8);
  end if;
  desired_name := left(desired_name, 20);

  if exists (select 1 from public.profiles p where lower(p.username) = lower(desired_name) and p.id <> new.id) then
    desired_name := left(desired_name, 13) || '_' || substr(new.id::text, 1, 6);
  end if;

  insert into public.profiles(id, username) values (new.id, desired_name)
  on conflict (id) do nothing;

  insert into public.wallets(user_id, cash) values (new.id, 2000)
  on conflict (user_id) do nothing;

  select lower(regexp_replace(p.username, '[^a-zA-Z0-9_]', '', 'g'))
    into desired_name from public.profiles p where p.id = new.id;
  desired_name := coalesce(nullif(left(desired_name, 20), ''), 'trader_' || substr(new.id::text, 1, 8));
  if char_length(desired_name) < 3 then
    desired_name := 'trader_' || substr(new.id::text, 1, 8);
  end if;
  if exists (select 1 from public.aurum_profiles ap where ap.username = desired_name and ap.user_id <> new.id) then
    desired_name := left(desired_name, 13) || '_' || substr(new.id::text, 1, 6);
  end if;

  insert into public.aurum_profiles(user_id, username, leaderboard_public)
  values (new.id, desired_name, true)
  on conflict (user_id) do nothing;

  insert into public.aurum_wallets(user_id, cash, locked_cash)
  values (new.id, 25000, 0)
  on conflict (user_id) do nothing;

  insert into public.aurum_game_saves(user_id, save_data)
  values (new.id, '{}'::jsonb)
  on conflict (user_id) do nothing;

  return new;
end;
$function$;

revoke all on function public.handle_new_cripto_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created_cripto on auth.users;
create trigger on_auth_user_created_cripto
  after insert on auth.users
  for each row execute function public.handle_new_cripto_user();

commit;
