
begin;

create table public.aurum_staff_candidates (
  candidate_id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role_id text not null,
  hire_cost numeric(28,2) not null check (hire_cost >= 1500),
  candidate_data jsonb not null check (jsonb_typeof(candidate_data) = 'object'),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

create table public.aurum_staff_members (
  employee_id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  role_id text not null,
  employee_data jsonb not null check (jsonb_typeof(employee_data) = 'object'),
  salary numeric(28,2) not null check (salary >= 0),
  training_level smallint not null default 0 check (training_level between 0 and 5),
  hired_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index aurum_staff_candidates_owner_created_idx
  on public.aurum_staff_candidates(user_id, created_at);
create index aurum_staff_members_owner_role_idx
  on public.aurum_staff_members(user_id, role_id);

alter table public.aurum_staff_candidates enable row level security;
alter table public.aurum_staff_members enable row level security;

create policy aurum_staff_candidates_read_own
  on public.aurum_staff_candidates for select to authenticated
  using ((select auth.uid()) = user_id);
create policy aurum_staff_members_read_own
  on public.aurum_staff_members for select to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.aurum_staff_candidates, public.aurum_staff_members from anon, authenticated;
grant select on public.aurum_staff_candidates, public.aurum_staff_members to authenticated;

alter table public.aurum_wallet_ledger
  drop constraint if exists aurum_wallet_ledger_entry_type_check;
alter table public.aurum_wallet_ledger
  add constraint aurum_wallet_ledger_entry_type_check
  check (entry_type = any (array[
    'asset_purchase','asset_sale','asset_renovation','business_purchase',
    'staff_hire','staff_fire','staff_train'
  ]::text[]));

alter table public.aurum_wallet_ledger
  drop constraint if exists aurum_wallet_ledger_amount_delta_check;
alter table public.aurum_wallet_ledger
  add constraint aurum_wallet_ledger_amount_delta_check
  check (amount_delta <> 0 or entry_type = 'staff_fire');

create or replace function private.aurum_staff_salary(p_employee jsonb)
returns numeric
language plpgsql
immutable
set search_path = ''
as $function$
declare
  v_role_salary numeric;
  v_edu_mult numeric;
  v_trait_mult numeric;
  v_avg numeric;
  v_execution numeric;
  v_train integer;
begin
  v_role_salary := case p_employee->>'roleId'
    when 'jr_analyst' then 5
    when 'ops_manager' then 16
    when 'quant_dev' then 48
    when 'compliance' then 42
    when 'tax_lawyer' then 60
    when 'estate_dir' then 85
    when 'pr_director' then 130
    when 'cso' then 240
    else 0 end;
  v_edu_mult := case p_employee->>'eduId'
    when 'courses' then 0.82
    when 'bachelor' then 0.98
    when 'master' then 1.12
    when 'cfa' then 1.24
    when 'mba' then 1.36
    when 'phd' then 1.48
    else 0.98 end;
  v_trait_mult := case p_employee->>'traitId'
    when 'frugal' then 0.85
    when 'visionary' then 1.10
    when 'diplomat' then 0.94
    else 1 end;
  v_avg := (
    coalesce((p_employee->'skills'->>'analytics')::numeric,55) +
    coalesce((p_employee->'skills'->>'management')::numeric,55) +
    coalesce((p_employee->'skills'->>'execution')::numeric,55)
  ) / 3;
  v_execution := coalesce((p_employee->'skills'->>'execution')::numeric,55);
  v_train := greatest(0,least(5,coalesce((p_employee->>'trainLevel')::integer,0)));
  return round(greatest(2,
    v_role_salary * v_edu_mult *
    (0.78 + (v_avg / 100) * 0.46) *
    (1.12 - (v_execution / 100) * 0.22) *
    v_trait_mult * (1 + v_train * 0.06)
  ),2);
end;
$function$;

revoke all on function private.aurum_staff_salary(jsonb) from public, anon, authenticated;

create or replace function private.aurum_generate_staff_candidates(
  p_user_id uuid,
  p_player_level integer,
  p_count integer
)
returns integer
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_role record;
  v_role_count integer;
  v_candidate_id uuid;
  v_gender text;
  v_first text;
  v_surname text;
  v_name text;
  v_edu_rank integer;
  v_edu_id text;
  v_edu_cost_mult numeric;
  v_school text;
  v_exp integer;
  v_age integer;
  v_analytics integer;
  v_management integer;
  v_execution integer;
  v_trait text;
  v_trait_hire_mult numeric;
  v_avg numeric;
  v_hire_cost numeric;
  v_knowledge text[];
  v_candidate jsonb;
  v_inserted integer := 0;
  i integer;
begin
  if auth.uid() is null or auth.uid() <> p_user_id then
    raise exception 'Authentication required' using errcode='28000';
  end if;

  for i in 1..least(greatest(coalesce(p_count,0),0),18) loop
    select r.role_id, r.faculty, r.knowledge_pool, r.base_hire, r.role_max
      into v_role
    from (values
      ('jr_analyst','Финансовые рынки',array['macro','token','defi','python','risk','ifrs']::text[],7500::numeric,25),
      ('ops_manager','Операционный менеджмент',array['negot','risk','ma','ifrs','ir','macro']::text[],32000::numeric,15),
      ('quant_dev','Прикладная математика и ИИ',array['python','hft','crypto','contracts','defi','risk']::text[],110000::numeric,15),
      ('compliance','Финансовое регулирование',array['aml','ifrs','crypto','risk','defi','trusts']::text[],145000::numeric,5),
      ('tax_lawyer','Международное право',array['trusts','ifrs','aml','ma','negot','risk']::text[],190000::numeric,4),
      ('estate_dir','Экономика недвижимости',array['reit','propdev','negot','ifrs','ma','risk']::text[],280000::numeric,8),
      ('pr_director','Стратегические коммуникации',array['ir','negot','macro','token','ma','defi']::text[],450000::numeric,6),
      ('cso','Корпоративная стратегия',array['ma','macro','negot','risk','ir','trusts','hft']::text[],780000::numeric,10)
    ) as r(role_id,faculty,knowledge_pool,base_hire,role_max)
    where
      case r.role_id
        when 'jr_analyst' then 1
        when 'ops_manager' then 2
        when 'quant_dev' then 4
        when 'compliance' then 4
        when 'tax_lawyer' then 5
        when 'estate_dir' then 6
        when 'pr_director' then 8
        when 'cso' then 10
      end <= p_player_level
      and (select count(*) from public.aurum_staff_members m
           where m.user_id=p_user_id and m.role_id=r.role_id) < r.role_max
    order by random()
    limit 1;

    if not found then
      exit;
    end if;

    select count(*) into v_role_count
    from public.aurum_staff_members m
    where m.user_id=p_user_id and m.role_id=v_role.role_id;

    v_gender := case when random() < 0.48 then 'female' else 'male' end;
    v_first := case when v_gender='female'
      then (array['Анна','Мария','Дарья','Полина','Екатерина','Ксения','Ольга','Анастасия','Вероника','Валерия'])[1+floor(random()*10)::int]
      else (array['Александр','Дмитрий','Илья','Михаил','Никита','Егор','Сергей','Андрей','Павел','Владислав'])[1+floor(random()*10)::int]
    end;
    v_surname := case
      when v_gender='female' then (array['Смирнова','Кузнецова','Попова','Васильева','Петрова','Новикова','Фёдорова','Михайлова','Беляева','Тарасова'])[1+floor(random()*10)::int]
      else (array['Смирнов','Кузнецов','Попов','Васильев','Петров','Новиков','Фёдоров','Михайлов','Беляев','Тарасов'])[1+floor(random()*10)::int]
    end;
    v_name := v_first || ' ' || v_surname;

    v_edu_rank := floor(random()*6)::integer;
    v_edu_id := (array['courses','bachelor','master','cfa','mba','phd'])[v_edu_rank+1];
    v_edu_cost_mult := (array[0.78,1.00,1.24,1.48,1.78,2.15]::numeric[])[v_edu_rank+1];
    v_school := (array[
      'Онлайн-академия FinLab','ВШЭ','Российская экономическая школа',
      'CFA Institute','INSEAD','ETH Zürich'
    ])[v_edu_rank+1];

    v_exp := greatest(1,least(22,1+v_edu_rank*2+floor(random()*6)::integer));
    v_age := greatest(21,least(56,20+v_edu_rank*2+v_exp));
    v_analytics := greatest(24,least(99,38+v_edu_rank*8+v_exp+floor(random()*16)::integer));
    v_management := greatest(24,least(99,38+v_edu_rank*7+v_exp+floor(random()*18)::integer));
    v_execution := greatest(24,least(99,38+v_edu_rank*8+v_exp+floor(random()*17)::integer));

    v_trait := (array['workaholic','frugal','mentor','visionary','precise','loyal','diplomat','ambitious'])[1+floor(random()*8)::int];
    v_trait_hire_mult := case v_trait when 'loyal' then 0.82 when 'ambitious' then 1.10 else 1 end;
    v_avg := (v_analytics+v_management+v_execution)::numeric/3;
    v_hire_cost := round(greatest(1500,
      v_role.base_hire * power(1.20,least(v_role_count,20)) *
      v_edu_cost_mult * (0.74+(v_avg/100)*0.54) * v_trait_hire_mult
    ),2);
    v_knowledge := v_role.knowledge_pool[1:greatest(2,least(4,2+v_edu_rank/2))];

    v_candidate_id := gen_random_uuid();
    v_candidate := jsonb_build_object(
      'id',v_candidate_id::text,
      'roleId',v_role.role_id,
      'name',v_name,
      'gender',v_gender,
      'age',v_age,
      'expYears',v_exp,
      'avatarId',0,
      'eduId',v_edu_id,
      'school',v_school,
      'faculty',v_role.faculty,
      'skills',jsonb_build_object(
        'analytics',v_analytics,
        'management',v_management,
        'execution',v_execution
      ),
      'knowledge',to_jsonb(v_knowledge),
      'traitId',v_trait,
      'trainLevel',0,
      'headhunted',false,
      'hiredAt',0,
      'hireCost',v_hire_cost
    );

    insert into public.aurum_staff_candidates(candidate_id,user_id,role_id,hire_cost,candidate_data)
    values(v_candidate_id,p_user_id,v_role.role_id,v_hire_cost,v_candidate);
    v_inserted := v_inserted + 1;
  end loop;

  return v_inserted;
end;
$function$;

revoke all on function private.aurum_generate_staff_candidates(uuid,integer,integer) from public, anon, authenticated;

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

  select level into v_level
  from public.aurum_player_progress
  where user_id=v_uid;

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

create or replace function public.aurum_refresh_staff_candidates()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_level integer;
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode='28000';
  end if;

  insert into public.aurum_player_progress(user_id)
  values(v_uid) on conflict(user_id) do nothing;

  select level into v_level
  from public.aurum_player_progress
  where user_id=v_uid
  for update;

  delete from public.aurum_staff_candidates where user_id=v_uid;
  perform private.aurum_generate_staff_candidates(v_uid,v_level,9);
  return public.aurum_get_staff_state();
end;
$function$;

create or replace function public.aurum_staff_hire(p_candidate_id uuid,p_request_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_level integer;
  v_candidate public.aurum_staff_candidates%rowtype;
  v_wallet public.aurum_wallets%rowtype;
  v_previous public.aurum_wallet_ledger%rowtype;
  v_employee_data jsonb;
  v_salary numeric(28,2);
  v_capacity integer;
  v_staff_count integer;
  v_role_count integer;
  v_role_max integer;
  v_required_level integer;
  v_progress_result jsonb;
  v_receipt jsonb;
begin
  if v_uid is null then raise exception 'Authentication required' using errcode='28000'; end if;
  if p_candidate_id is null or p_request_id is null then
    raise exception 'Invalid staff hire request' using errcode='22023';
  end if;

  select * into v_previous from public.aurum_wallet_ledger
  where user_id=v_uid and request_id=p_request_id;
  if found then
    if v_previous.entry_type <> 'staff_hire' or v_previous.asset_id <> p_candidate_id::text then
      raise exception 'Idempotency key already used for another operation' using errcode='23505';
    end if;
    return coalesce(v_previous.metadata->'receipt','{}'::jsonb) || jsonb_build_object('already_processed',true);
  end if;

  insert into public.aurum_player_progress(user_id)
  values(v_uid) on conflict(user_id) do nothing;
  select level into v_level from public.aurum_player_progress
  where user_id=v_uid for update;

  select * into v_candidate from public.aurum_staff_candidates
  where candidate_id=p_candidate_id and user_id=v_uid and expires_at>now()
  for update;
  if not found then raise exception 'Staff candidate not found or expired' using errcode='P0002'; end if;

  v_required_level := case v_candidate.role_id
    when 'jr_analyst' then 1 when 'ops_manager' then 2 when 'quant_dev' then 4
    when 'compliance' then 4 when 'tax_lawyer' then 5 when 'estate_dir' then 6
    when 'pr_director' then 8 when 'cso' then 10 else 999 end;
  v_role_max := case v_candidate.role_id
    when 'jr_analyst' then 25 when 'ops_manager' then 15 when 'quant_dev' then 15
    when 'compliance' then 5 when 'tax_lawyer' then 4 when 'estate_dir' then 8
    when 'pr_director' then 6 when 'cso' then 10 else 0 end;

  if v_level < v_required_level then
    raise exception 'Level requirement not met' using errcode='42501';
  end if;

  select count(*) into v_staff_count from public.aurum_staff_members where user_id=v_uid;
  select count(*) into v_role_count from public.aurum_staff_members
    where user_id=v_uid and role_id=v_candidate.role_id;
  if v_staff_count >= 120 or v_role_count >= v_role_max then
    raise exception 'Staff roster capacity or role limit reached' using errcode='23514';
  end if;

  select 2 +
    coalesce((select sum(b.quantity*c.staff_capacity)
      from public.aurum_player_business_items b
      join public.aurum_business_catalog c using(item_type,item_id)
      where b.user_id=v_uid and b.item_type='company'),0) +
    2*coalesce((select sum(quantity) from public.aurum_player_business_items
      where user_id=v_uid and item_type='upgrade' and item_id='hr_expand'),0)
  into v_capacity;

  if v_staff_count >= v_capacity then
    raise exception 'Staff capacity exceeded' using errcode='23514',
      detail=jsonb_build_object('capacity',v_capacity,'current',v_staff_count)::text;
  end if;

  insert into public.aurum_wallets(user_id,cash,locked_cash)
  values(v_uid,25000,0) on conflict(user_id) do nothing;
  select * into v_wallet from public.aurum_wallets where user_id=v_uid for update;
  if v_wallet.cash < v_candidate.hire_cost then
    raise exception 'Insufficient funds' using errcode='P0001',
      detail=jsonb_build_object('required',v_candidate.hire_cost,'available',v_wallet.cash)::text;
  end if;

  v_employee_data := jsonb_set(v_candidate.candidate_data,'{hiredAt}',
    to_jsonb(floor(extract(epoch from clock_timestamp())*1000)::bigint),true);
  v_salary := private.aurum_staff_salary(v_employee_data);

  insert into public.aurum_staff_members(employee_id,user_id,role_id,employee_data,salary,training_level)
  values(p_candidate_id,v_uid,v_candidate.role_id,v_employee_data,v_salary,0);

  update public.aurum_wallets set cash=cash-v_candidate.hire_cost,updated_at=now()
  where user_id=v_uid returning * into v_wallet;

  v_progress_result := private.aurum_apply_progress_xp(65);
  select * into v_wallet from public.aurum_wallets where user_id=v_uid;

  v_receipt := jsonb_build_object(
    'ok',true,'employee_id',p_candidate_id,'hire_cost',v_candidate.hire_cost,
    'salary',v_salary,'cash',v_wallet.cash,'xp_awarded',65,
    'level',(v_progress_result->>'level')::integer,
    'xp',(v_progress_result->>'xp')::bigint,'already_processed',false
  );

  insert into public.aurum_wallet_ledger(user_id,request_id,entry_type,amount_delta,balance_after,asset_id,metadata)
  values(v_uid,p_request_id,'staff_hire',-v_candidate.hire_cost,v_wallet.cash,p_candidate_id::text,
    jsonb_build_object('receipt',v_receipt));

  delete from public.aurum_staff_candidates where candidate_id=p_candidate_id and user_id=v_uid;
  return v_receipt;
end;
$function$;

create or replace function public.aurum_staff_fire(p_employee_id uuid,p_request_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_wallet public.aurum_wallets%rowtype;
  v_previous public.aurum_wallet_ledger%rowtype;
  v_employee public.aurum_staff_members%rowtype;
  v_receipt jsonb;
begin
  if v_uid is null then raise exception 'Authentication required' using errcode='28000'; end if;
  if p_employee_id is null or p_request_id is null then
    raise exception 'Invalid staff fire request' using errcode='22023';
  end if;

  select * into v_previous from public.aurum_wallet_ledger
  where user_id=v_uid and request_id=p_request_id;
  if found then
    if v_previous.entry_type <> 'staff_fire' or v_previous.asset_id <> p_employee_id::text then
      raise exception 'Idempotency key already used for another operation' using errcode='23505';
    end if;
    return coalesce(v_previous.metadata->'receipt','{}'::jsonb) || jsonb_build_object('already_processed',true);
  end if;

  perform 1 from public.aurum_player_progress where user_id=v_uid for update;
  select * into v_employee from public.aurum_staff_members
  where employee_id=p_employee_id and user_id=v_uid for update;
  if not found then raise exception 'Employee not found' using errcode='P0002'; end if;

  delete from public.aurum_staff_members where employee_id=p_employee_id and user_id=v_uid;
  select * into v_wallet from public.aurum_wallets where user_id=v_uid;

  v_receipt := jsonb_build_object('ok',true,'employee_id',p_employee_id,'cash',v_wallet.cash,'already_processed',false);
  insert into public.aurum_wallet_ledger(user_id,request_id,entry_type,amount_delta,balance_after,asset_id,metadata)
  values(v_uid,p_request_id,'staff_fire',0,v_wallet.cash,p_employee_id::text,jsonb_build_object('receipt',v_receipt));

  return v_receipt;
end;
$function$;

create or replace function public.aurum_staff_train(p_employee_id uuid,p_request_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_employee public.aurum_staff_members%rowtype;
  v_wallet public.aurum_wallets%rowtype;
  v_previous public.aurum_wallet_ledger%rowtype;
  v_train integer;
  v_next_train integer;
  v_cost numeric(28,2);
  v_employee_data jsonb;
  v_salary numeric(28,2);
  v_progress_result jsonb;
  v_receipt jsonb;
begin
  if v_uid is null then raise exception 'Authentication required' using errcode='28000'; end if;
  if p_employee_id is null or p_request_id is null then
    raise exception 'Invalid staff training request' using errcode='22023';
  end if;

  select * into v_previous from public.aurum_wallet_ledger
  where user_id=v_uid and request_id=p_request_id;
  if found then
    if v_previous.entry_type <> 'staff_train' or v_previous.asset_id <> p_employee_id::text then
      raise exception 'Idempotency key already used for another operation' using errcode='23505';
    end if;
    return coalesce(v_previous.metadata->'receipt','{}'::jsonb) || jsonb_build_object('already_processed',true);
  end if;

  perform 1 from public.aurum_player_progress where user_id=v_uid for update;
  select * into v_employee from public.aurum_staff_members
  where employee_id=p_employee_id and user_id=v_uid for update;
  if not found then raise exception 'Employee not found' using errcode='P0002'; end if;

  v_train := greatest(0,least(5,coalesce((v_employee.employee_data->>'trainLevel')::integer,0)));
  if v_train >= 5 then raise exception 'Maximum training level reached' using errcode='22023'; end if;
  v_next_train := v_train + 1;
  v_cost := round(greatest(2500,v_employee.salary*1000*(v_train+1)),2);

  select * into v_wallet from public.aurum_wallets where user_id=v_uid for update;
  if not found then raise exception 'AURUM wallet not found' using errcode='P0002'; end if;
  if v_wallet.cash < v_cost then
    raise exception 'Insufficient funds' using errcode='P0001',
      detail=jsonb_build_object('required',v_cost,'available',v_wallet.cash)::text;
  end if;

  v_employee_data := jsonb_set(v_employee.employee_data,'{trainLevel}',to_jsonb(v_next_train),true);
  v_salary := private.aurum_staff_salary(v_employee_data);

  update public.aurum_wallets set cash=cash-v_cost,updated_at=now()
  where user_id=v_uid returning * into v_wallet;
  update public.aurum_staff_members
  set employee_data=v_employee_data,salary=v_salary,training_level=v_next_train,updated_at=now()
  where employee_id=p_employee_id and user_id=v_uid;

  v_progress_result := private.aurum_apply_progress_xp(25);
  select * into v_wallet from public.aurum_wallets where user_id=v_uid;

  v_receipt := jsonb_build_object(
    'ok',true,'employee_id',p_employee_id,'training_level',v_next_train,
    'cost',v_cost,'salary',v_salary,'cash',v_wallet.cash,'xp_awarded',25,
    'level',(v_progress_result->>'level')::integer,
    'xp',(v_progress_result->>'xp')::bigint,'already_processed',false
  );
  insert into public.aurum_wallet_ledger(user_id,request_id,entry_type,amount_delta,balance_after,asset_id,metadata)
  values(v_uid,p_request_id,'staff_train',-v_cost,v_wallet.cash,p_employee_id::text,jsonb_build_object('receipt',v_receipt));

  return v_receipt;
end;
$function$;

revoke all on function public.aurum_get_staff_state() from public, anon;
revoke all on function public.aurum_refresh_staff_candidates() from public, anon;
revoke all on function public.aurum_staff_hire(uuid,uuid) from public, anon;
revoke all on function public.aurum_staff_fire(uuid,uuid) from public, anon;
revoke all on function public.aurum_staff_train(uuid,uuid) from public, anon;

grant execute on function public.aurum_get_staff_state() to authenticated;
grant execute on function public.aurum_refresh_staff_candidates() to authenticated;
grant execute on function public.aurum_staff_hire(uuid,uuid) to authenticated;
grant execute on function public.aurum_staff_fire(uuid,uuid) to authenticated;
grant execute on function public.aurum_staff_train(uuid,uuid) to authenticated;

commit;
