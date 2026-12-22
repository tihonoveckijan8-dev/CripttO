alter table public.aurum_wallet_ledger
  drop constraint if exists aurum_wallet_ledger_entry_type_check;
alter table public.aurum_wallet_ledger
  add constraint aurum_wallet_ledger_entry_type_check check (
    entry_type = any(array[
      'asset_purchase','asset_sale','asset_renovation','business_purchase',
      'staff_hire','staff_fire','staff_train','cashflow_accrual',
      'crypto_buy','crypto_sell','tax_payment'
    ]::text[])
  );

alter table public.aurum_wallet_ledger
  drop constraint if exists aurum_wallet_ledger_amount_delta_check;
alter table public.aurum_wallet_ledger
  add constraint aurum_wallet_ledger_amount_delta_check check (
    amount_delta <> 0 or entry_type = any(array[
      'staff_fire','cashflow_accrual','crypto_sell','tax_payment'
    ]::text[])
  );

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
