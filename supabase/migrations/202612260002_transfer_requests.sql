-- Transfer requests create a pending ledger row only. They do not debit balances
-- or send money to an external bank/payment network.

alter table public.transactions
  add column if not exists beneficiary_id uuid references public.beneficiaries(id) on delete set null,
  add column if not exists transfer_type text not null default 'local';

-- Keep reruns safe if this migration was partially applied.
drop policy if exists "Users manage own beneficiaries" on public.beneficiaries;
create policy "Users manage own beneficiaries" on public.beneficiaries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage own transactions" on public.transactions;
create policy "Users manage own transactions" on public.transactions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select, insert, update, delete on table public.beneficiaries, public.transactions to authenticated;

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.notifications enable row level security;
drop policy if exists "Users manage own notifications" on public.notifications;
create policy "Users manage own notifications" on public.notifications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on table public.notifications to authenticated;

create or replace function public.request_beneficiary_transfer(
  p_source_account_id uuid,
  p_beneficiary_id uuid,
  p_amount numeric,
  p_description text default null,
  p_transfer_type text default 'local'
)
returns public.transactions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_source public.accounts;
  v_beneficiary public.beneficiaries;
  v_transaction public.transactions;
  v_reference text;
  v_reserved numeric;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;
  if p_amount is null or p_amount <= 0 or round(p_amount, 2) <> p_amount then
    raise exception 'Enter a valid positive amount with no more than two decimal places';
  end if;
  if coalesce(p_transfer_type, '') not in ('local', 'international') then
    raise exception 'Invalid transfer type';
  end if;

  select * into v_source
  from public.accounts
  where id = p_source_account_id and user_id = v_user
  for update;

  if v_source.id is null then
    raise exception 'Source account not found';
  end if;
  if v_source.status <> 'Active' then
    raise exception 'Source account is not active';
  end if;

  select coalesce(sum(amount), 0) into v_reserved
  from public.transactions
  where account_id = v_source.id and user_id = v_user and status = 'pending';

  if v_source.available_balance - v_reserved < p_amount then
    raise exception 'Insufficient available balance after pending transfer requests';
  end if;

  select * into v_beneficiary
  from public.beneficiaries
  where id = p_beneficiary_id and user_id = v_user;

  if v_beneficiary.id is null then
    raise exception 'Beneficiary not found';
  end if;

  v_reference := 'TR' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 20));

  insert into public.transactions (
    user_id, account_id, beneficiary_id, transfer_type, reference, description, method, status, amount
  ) values (
    v_user,
    v_source.id,
    v_beneficiary.id,
    p_transfer_type,
    v_reference,
    coalesce(nullif(btrim(p_description), ''), 'Transfer to ' || v_beneficiary.name),
    case when p_transfer_type = 'international' then 'International Transfer' else 'Local Transfer' end,
    'pending',
    p_amount
  ) returning * into v_transaction;

  insert into public.notifications(user_id, title, message)
  values (
    v_user,
    'Transfer request submitted',
    'Your transfer request to ' || v_beneficiary.name || ' is pending review.'
  );

  return v_transaction;
end;
$$;

grant execute on function public.request_beneficiary_transfer(uuid, uuid, numeric, text, text) to authenticated;
