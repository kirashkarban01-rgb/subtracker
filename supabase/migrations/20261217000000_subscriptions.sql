create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (btrim(name) <> ''),
  price numeric not null check (price > 0 and price < 'Infinity'::numeric),
  period text not null check (period in ('monthly', 'yearly')),
  billing_date date not null,
  category text not null check (category in ('entertainment', 'music', 'software', 'education', 'cloud', 'other')),
  has_trial boolean not null default false,
  trial_end_date date,
  created_at timestamptz not null default now(),
  check (has_trial = (trial_end_date is not null))
);

create index subscriptions_user_created_idx on public.subscriptions (user_id, created_at, id);

alter table public.subscriptions enable row level security;

revoke all on table public.subscriptions from public, anon, authenticated;
grant select, delete on table public.subscriptions to authenticated;
grant insert (name, price, period, billing_date, category, has_trial, trial_end_date),
      update (name, price, period, billing_date, category, has_trial, trial_end_date)
  on table public.subscriptions to authenticated;

create policy "Users manage their subscriptions"
  on public.subscriptions
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
