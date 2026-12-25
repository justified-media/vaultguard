-- VaultGuard application tables
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  date_of_birth date,
  gender text,
  employment_status text,
  country text,
  region text,
  address text,
  apartment text,
  account_type text default 'Personal',
  avatar_initials text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  currency text not null default 'USD',
  account_number text not null,
  available_balance numeric(14,2) not null default 0,
  status text not null default 'Active',
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  reference text not null,
  description text not null,
  method text not null,
  status text not null default 'Pending',
  amount numeric(14,2) not null,
  created_at timestamptz not null default now()
);

create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  card_number text not null,
  card_type text not null default 'Virtual',
  status text not null default 'Active',
  created_at timestamptz not null default now()
);

create table if not exists public.loans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  destination_account_id uuid references public.accounts(id) on delete set null,
  loan_number text not null,
  amount numeric(14,2) not null,
  interest_rate numeric(5,2) not null default 0,
  due_date date,
  status text not null default 'Pending',
  created_at timestamptz not null default now()
);

create table if not exists public.beneficiaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  account_number text,
  bank_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.accounts enable row level security;
alter table public.transactions enable row level security;
alter table public.cards enable row level security;
alter table public.loans enable row level security;
alter table public.beneficiaries enable row level security;

drop policy if exists "Users manage own profile" on public.profiles;
create policy "Users manage own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "Users manage own accounts" on public.accounts;
create policy "Users manage own accounts" on public.accounts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own transactions" on public.transactions;
create policy "Users manage own transactions" on public.transactions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own cards" on public.cards;
create policy "Users manage own cards" on public.cards for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own loans" on public.loans;
create policy "Users manage own loans" on public.loans for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own beneficiaries" on public.beneficiaries;
create policy "Users manage own beneficiaries" on public.beneficiaries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.generate_account_number(prefix text)
returns text language sql as $$
  select prefix || lpad(floor(random() * 1000000000)::text, 9, '0');
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  full_name text;
  initials text;
begin
  full_name := coalesce(new.raw_user_meta_data->>'full_name', new.email);
  initials := upper(left(full_name, 1));

  insert into public.profiles (
    id, full_name, email, phone, date_of_birth, gender, employment_status,
    country, region, address, apartment, account_type, avatar_initials
  ) values (
    new.id, full_name, new.email,
    new.raw_user_meta_data->>'phone',
    nullif(new.raw_user_meta_data->>'date_of_birth', '')::date,
    new.raw_user_meta_data->>'gender',
    new.raw_user_meta_data->>'employment_status',
    new.raw_user_meta_data->>'country',
    new.raw_user_meta_data->>'region',
    new.raw_user_meta_data->>'address',
    new.raw_user_meta_data->>'apartment',
    coalesce(new.raw_user_meta_data->>'account_type', 'Personal'),
    initials
  ) on conflict (id) do update set
    full_name = excluded.full_name,
    email = excluded.email,
    phone = excluded.phone,
    updated_at = now();

  insert into public.accounts (user_id, name, currency, account_number)
  values
    (new.id, 'Checking', 'USD', public.generate_account_number('3')),
    (new.id, 'Business Wallet', 'AED', public.generate_account_number('43'))
  on conflict do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
