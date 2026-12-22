do $migration$
declare
  v_definition text;
  v_start integer;
  v_then integer;
begin
  select pg_get_functiondef(
    'public.aurum_execute_crypto_trade(text,text,numeric,uuid)'::regprocedure
  ) into v_definition;
  v_start := strpos(v_definition,
    'case when coalesce(c.catalog_data->''bonus''->>''feeRed'','''')');
  if v_start = 0 then
    raise exception 'Fee JSON guard expression not found; migration aborted';
  end if;
  v_then := strpos(substr(v_definition,v_start),'then') + v_start - 1;
  if v_then < v_start then
    raise exception 'Fee JSON guard THEN token not found; migration aborted';
  end if;
  v_definition :=
    substr(v_definition,1,v_start-1) ||
    'case when jsonb_typeof(c.catalog_data->''bonus''->''feeRed'') = ''number'' then' ||
    substr(v_definition,v_then+4);
  execute v_definition;
end
$migration$;
