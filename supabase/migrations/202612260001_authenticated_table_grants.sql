-- RLS filters rows, but PostgreSQL table privileges are required before RLS policies run.
-- Grant signed-in users CRUD privileges on their shared application tables;
-- existing RLS policies continue to restrict each request to auth.uid()'s rows.
grant usage on schema public to authenticated;

grant select, insert, update, delete on table
  public.profiles,
  public.accounts,
  public.transactions,
  public.cards,
  public.loans,
  public.beneficiaries,
  public.notifications
to authenticated;
