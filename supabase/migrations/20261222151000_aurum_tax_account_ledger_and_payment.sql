create table if not exists private.aurum_tax_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  accrued_tax numeric(28,2) not null default 0 check (accrued_tax >= 0),
  penalties numeric(28,2) not null default 0 check (penalties >= 0),
  total_due numeric(28,2) generated always as (round(accrued_tax + penalties, 2)) stored,
  updated_at timestamptz not null default now()
);

create table if not exists private.aurum_tax_ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  entry_type text not null check (entry_type in ('tax_accrual','penalty','payment')),
  amount_delta numeric(28,2) not null,
  balance_after numeric(28,2) not null check (balance_after >= 0),
  taxable_base numeric(28,2),
  applied_rate numeric(12,8),
  source_type text,
  source_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint aurum_tax_ledger_user_request_unique unique(user_id,request_id),
  constraint aurum_tax_ledger_entry_amount_check check (
    (entry_type in ('tax_accrual','penalty') and amount_delta > 0)
    or (entry_type='payment' and amount_delta <= 0)
  ),
  constraint aurum_tax_ledger_rate_check check (applied_rate is null or (applied_rate >= 0 and applied_rate <= 1))
);

create index if not exists aurum_tax_ledger_user_created_idx
  on private.aurum_tax_ledger(user_id,created_at desc);

alter table private.aurum_tax_accounts enable row level security;
alter table private.aurum_tax_ledger enable row level security;
revoke all on table private.aurum_tax_accounts from public, anon, authenticated;
revoke all on table private.aurum_tax_ledger from public, anon, authenticated;
revoke all on sequence private.aurum_tax_ledger_id_seq from public, anon, authenticated;

create or replace function private.aurum_post_tax_entry(
  p_user_id uuid,
  p_request_id uuid,
  p_entry_type text,
  p_amount numeric,
  p_taxable_base numeric default null,
  p_applied_rate numeric default null,
  p_source_type text default null,
  p_source_id text default null,
  p_metadata jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_account private.aurum_tax_accounts%rowtype;
  v_existing private.aurum_tax_ledger%rowtype;
  v_new_balance numeric(28,2);
  v_amount numeric(28,2);
begin
  if p_user_id is null or p_request_id is null then
    raise exception 'User and request IDs are required' using errcode='22023';
  end if;
  if p_entry_type not in ('tax_accrual','penalty') then
    raise exception 'Unsupported tax entry type' using errcode='22023';
  end if;
  if p_amount is null or p_amount <= 0 or p_amount > 1000000000000000 then
    raise exception 'Tax amount must be positive and within limits' using errcode='22023';
  end if;
  if p_taxable_base is not null and p_taxable_base < 0 then
    raise exception 'Taxable base cannot be negative' using errcode='22023';
  end if;
  if p_applied_rate is not null and (p_applied_rate < 0 or p_applied_rate > 1) then
    raise exception 'Applied rate must be between zero and one' using errcode='22023';
  end if;

  insert into private.aurum_tax_accounts(user_id)
  values(p_user_id) on conflict(user_id) do nothing;

  select * into v_account
  from private.aurum_tax_accounts
  where user_id=p_user_id
  for update;

  select * into v_existing
  from private.aurum_tax_ledger
  where user_id=p_user_id and request_id=p_request_id;

  if found then
    if v_existing.entry_type <> p_entry_type then
      raise exception 'Tax idempotency key already used for another entry' using errcode='23505';
    end if;
    return jsonb_build_object(
      'ok',true,'replayed',true,'entry_id',v_existing.id,
      'entry_type',v_existing.entry_type,'amount',v_existing.amount_delta,
      'balance_after',v_existing.balance_after
    );
  end if;

  v_amount := round(p_amount,2);
  if v_amount <= 0 then
    raise exception 'Tax amount rounds below one cent' using errcode='22023';
  end if;

  if p_entry_type='tax_accrual' then
    update private.aurum_tax_accounts
    set accrued_tax=round(accrued_tax+v_amount,2),updated_at=clock_timestamp()
    where user_id=p_user_id returning * into v_account;
  else
    update private.aurum_tax_accounts
    set penalties=round(penalties+v_amount,2),updated_at=clock_timestamp()
    where user_id=p_user_id returning * into v_account;
  end if;

  v_new_balance := v_account.total_due;

  insert into private.aurum_tax_ledger(
    user_id,request_id,entry_type,amount_delta,balance_after,
    taxable_base,applied_rate,source_type,source_id,metadata
  ) values (
    p_user_id,p_request_id,p_entry_type,v_amount,v_new_balance,
    p_taxable_base,p_applied_rate,p_source_type,p_source_id,
    coalesce(p_metadata,'{}'::jsonb)
  ) returning * into v_existing;

  return jsonb_build_object(
    'ok',true,'replayed',false,'entry_id',v_existing.id,
    'entry_type',v_existing.entry_type,'amount',v_existing.amount_delta,
    'balance_after',v_existing.balance_after
  );
end;
$function$;

revoke all on function private.aurum_post_tax_entry(uuid,uuid,text,numeric,numeric,numeric,text,text,jsonb)
  from public, anon, authenticated;

create or replace function public.aurum_get_tax_state()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_account private.aurum_tax_accounts%rowtype;
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode='28000';
  end if;
  select * into v_account from private.aurum_tax_accounts where user_id=v_uid;
  if not found then
    return jsonb_build_object(
      'ok',true,'initialized',false,'accrued_tax',0,
      'penalties',0,'total_due',0,'updated_at',null
    );
  end if;
  return jsonb_build_object(
    'ok',true,'initialized',true,
    'accrued_tax',v_account.accrued_tax,'penalties',v_account.penalties,
    'total_due',v_account.total_due,'updated_at',v_account.updated_at
  );
end;
$function$;

revoke all on function public.aurum_get_tax_state() from public, anon;
grant execute on function public.aurum_get_tax_state() to authenticated;

create or replace function public.aurum_pay_taxes(p_request_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_wallet public.aurum_wallets%rowtype;
  v_account private.aurum_tax_accounts%rowtype;
  v_previous private.aurum_tax_ledger%rowtype;
  v_due numeric(28,2);
  v_available numeric(28,2);
  v_now timestamptz := clock_timestamp();
  v_receipt jsonb;
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode='28000';
  end if;
  if p_request_id is null then
    raise exception 'Request ID is required' using errcode='22023';
  end if;
  insert into public.aurum_wallets(user_id,cash,locked_cash)
  values(v_uid,25000,0) on conflict(user_id) do nothing;
  select * into v_wallet from public.aurum_wallets where user_id=v_uid for update;
  insert into private.aurum_tax_accounts(user_id)
  values(v_uid) on conflict(user_id) do nothing;
  select * into v_account from private.aurum_tax_accounts where user_id=v_uid for update;
  select * into v_previous from private.aurum_tax_ledger
  where user_id=v_uid and request_id=p_request_id;
  if found then
    if v_previous.entry_type <> 'payment' then
      raise exception 'Tax idempotency key already used for another entry' using errcode='23505';
    end if;
    return coalesce(v_previous.metadata->'receipt','{}'::jsonb)
      || jsonb_build_object('replayed',true);
  end if;
  v_due := v_account.total_due;
  v_available := round(v_wallet.cash-v_wallet.locked_cash,2);
  if v_due > v_available then
    raise exception 'Insufficient available cash to pay taxes' using errcode='22023';
  end if;
  if v_due > 0 then
    update public.aurum_wallets
    set cash=round(cash-v_due,2),updated_at=v_now
    where user_id=v_uid returning * into v_wallet;
    update private.aurum_tax_accounts
    set accrued_tax=0,penalties=0,updated_at=v_now
    where user_id=v_uid returning * into v_account;
  end if;
  v_receipt := jsonb_build_object(
    'ok',true,'entry_type','tax_payment','amount',v_due,
    'balance_after',v_wallet.cash,'tax_due_after',v_account.total_due,
    'server_time',v_now,'replayed',false
  );
  insert into private.aurum_tax_ledger(
    user_id,request_id,entry_type,amount_delta,balance_after,metadata
  ) values (
    v_uid,p_request_id,'payment',-v_due,v_account.total_due,
    jsonb_build_object('receipt',v_receipt,'wallet_balance_after',v_wallet.cash)
  );
  insert into public.aurum_wallet_ledger(
    user_id,request_id,entry_type,amount_delta,balance_after,metadata
  ) values (
    v_uid,p_request_id,'tax_payment',-v_due,v_wallet.cash,
    jsonb_build_object('tax_paid',v_due,'tax_due_after',v_account.total_due,
      'tax_ledger_request_id',p_request_id)
  );
  return v_receipt;
end;
$function$;

revoke all on function public.aurum_pay_taxes(uuid) from public, anon;
grant execute on function public.aurum_pay_taxes(uuid) to authenticated;
