-- Every user gets checking (USD), business (AED), and savings (ALL) accounts.
-- Safe to apply more than once; the backfill skips currencies a user already has.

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

  insert into public.accounts(user_id,name,currency,account_number,nickname)
  select new.id, seed.name, seed.currency,
         public.generate_account_number(seed.prefix), seed.name
  from (values
    ('Checking','USD','3'),
    ('Business','AED','43'),
    ('Savings','ALL','78')
  ) as seed(name,currency,prefix)
  where not exists (
    select 1 from public.accounts a
    where a.user_id = new.id and a.currency = seed.currency
  );

  return new;
end;
$$;

-- Backfill existing users, preserving their current accounts and balances.
insert into public.accounts(user_id,name,currency,account_number,nickname)
select u.id, seed.name, seed.currency,
       public.generate_account_number(seed.prefix), seed.name
from auth.users u
cross join (values
  ('Checking','USD','3'),
  ('Business','AED','43'),
  ('Savings','ALL','78')
) as seed(name,currency,prefix)
where not exists (
  select 1 from public.accounts a
  where a.user_id=u.id and a.currency=seed.currency
);

-- Keep the display name aligned for accounts provisioned by the prior migration.
update public.accounts
set name='Business', nickname='Business'
where currency='AED' and name='Business Wallet';
