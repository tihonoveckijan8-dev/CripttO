
create or replace function public.aurum_get_staff_state()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_level integer;
  v_candidate_count integer;
  v_candidates jsonb;
  v_roster jsonb;
  v_total_hired integer;
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode='28000';
  end if;

  insert into public.aurum_player_progress(user_id)
  values(v_uid) on conflict(user_id) do nothing;

  SELECT level INTO v_level FROM public.aurum_player_progress WHERE user_id=v_uid;

  select count(*) into v_candidate_count
  from public.aurum_staff_candidates
  where user_id=v_uid and expires_at > now();

  if v_candidate_count < 9 then
    perform private.aurum_generate_staff_candidates(v_uid,v_level,9-v_candidate_count);
  end if;

  select coalesce(jsonb_agg(candidate_data order by created_at),'[]'::jsonb)
  into v_candidates
  from public.aurum_staff_candidates
  where user_id=v_uid and expires_at > now();

  select coalesce(jsonb_agg(employee_data order by hired_at),'[]'::jsonb),count(*)
  into v_roster,v_total_hired
  from public.aurum_staff_members
  where user_id=v_uid;

  return jsonb_build_object(
    'ok',true,
    'roster',v_roster,
    'candidates',v_candidates,
    'total_hired',coalesce(v_total_hired,0),
    'staff_capacity',2 +
      (select coalesce(sum(b.quantity*c.staff_capacity),0)
       from public.aurum_player_business_items b
       join public.aurum_business_catalog c using(item_type,item_id)
       where b.user_id=v_uid and b.item_type='company') +
      2*(select coalesce(sum(quantity),0) from public.aurum_player_business_items
         where user_id=v_uid and item_type='upgrade' and item_id='hr_expand')
  );
end;
$function$;
