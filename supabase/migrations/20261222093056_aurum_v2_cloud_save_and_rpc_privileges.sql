begin;

drop policy if exists aurum_game_saves_update_own on public.aurum_game_saves;
create policy aurum_game_saves_update_own
  on public.aurum_game_saves
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.aurum_game_saves from anon, authenticated;
grant select on public.aurum_game_saves to authenticated;
grant update (cloud_state) on public.aurum_game_saves to authenticated;

revoke all on function public.aurum_get_wallet() from public, anon;
grant execute on function public.aurum_get_wallet() to authenticated;

revoke all on function public.aurum_get_economy_state() from public, anon;
grant execute on function public.aurum_get_economy_state() to authenticated;

revoke all on function public.aurum_purchase_asset(text,text,uuid) from public, anon;
grant execute on function public.aurum_purchase_asset(text,text,uuid) to authenticated;

revoke all on function public.aurum_sell_asset(text,text,uuid) from public, anon;
grant execute on function public.aurum_sell_asset(text,text,uuid) to authenticated;

revoke all on function public.aurum_renovate_asset(text,uuid) from public, anon;
grant execute on function public.aurum_renovate_asset(text,uuid) to authenticated;

revoke all on function public.aurum_set_residence(text) from public, anon;
grant execute on function public.aurum_set_residence(text) to authenticated;

revoke all on function public.aurum_purchase_business_item(text,text,uuid) from public, anon;
grant execute on function public.aurum_purchase_business_item(text,text,uuid) to authenticated;

commit;
