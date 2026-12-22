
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
  v_edu_weights numeric[];
  v_weight_sum numeric;
  v_roll numeric;
  v_acc numeric;
  v_weight numeric;
  v_lvl_boost numeric;
  v_idx integer;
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
    select r.role_id, r.faculty, r.knowledge_pool, r.base_hire, r.role_max, r.req_level
      into v_role
    from (values
      ('jr_analyst','Финансовые рынки',array['macro','token','defi','python','risk','ifrs']::text[],7500::numeric,25,1),
      ('ops_manager','Операционный менеджмент',array['negot','risk','ma','ifrs','ir','macro']::text[],32000::numeric,15,2),
      ('quant_dev','Прикладная математика и ИИ',array['python','hft','crypto','contracts','defi','risk']::text[],110000::numeric,15,4),
      ('compliance','Финансовое регулирование',array['aml','ifrs','crypto','risk','defi','trusts']::text[],145000::numeric,5,4),
      ('tax_lawyer','Международное право',array['trusts','ifrs','aml','ma','negot','risk']::text[],190000::numeric,4,5),
      ('estate_dir','Экономика недвижимости',array['reit','propdev','negot','ifrs','ma','risk']::text[],280000::numeric,8,6),
      ('pr_director','Стратегические коммуникации',array['ir','negot','macro','token','ma','defi']::text[],450000::numeric,6,8),
      ('cso','Корпоративная стратегия',array['ma','macro','negot','risk','ir','trusts','hft']::text[],780000::numeric,10,10)
    ) as r(role_id,faculty,knowledge_pool,base_hire,role_max,req_level)
    where r.req_level <= p_player_level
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

    v_lvl_boost := least(18,p_player_level + v_role.req_level*0.5);
    v_edu_weights := array[
      greatest(4,24-v_lvl_boost*1.1),
      greatest(10,34-v_lvl_boost*0.7),
      26+v_lvl_boost*0.6,
      12+v_lvl_boost*0.9,
      5+v_lvl_boost*0.8,
      2+v_lvl_boost*0.55
    ];
    select sum(w) into v_weight_sum from unnest(v_edu_weights) as weights(w);
    v_roll := random()*v_weight_sum;
    v_acc := 0;
    v_edu_rank := 0;
    for v_idx in 1..6 loop
      v_acc := v_acc + v_edu_weights[v_idx];
      if v_roll <= v_acc then
        v_edu_rank := v_idx-1;
        exit;
      end if;
    end loop;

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
