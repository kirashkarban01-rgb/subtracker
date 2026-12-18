begin;

create table public.calendar_shares (
  token uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  month_start date not null check (isfinite(month_start) and extract(day from month_start) = 1),
  include_amounts boolean not null default false,
  unique (user_id, month_start)
);

alter table public.calendar_shares enable row level security;

revoke all on table public.calendar_shares from public, anon, authenticated;
grant select, delete on table public.calendar_shares to authenticated;
grant insert (month_start, include_amounts), update (include_amounts)
  on table public.calendar_shares to authenticated;

create policy "Users manage their calendar shares"
  on public.calendar_shares
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create function public.save_calendar_share(selected_month date, show_amounts boolean)
returns uuid
language sql
security invoker
set search_path = ''
as $$
  insert into public.calendar_shares (month_start, include_amounts)
  values (selected_month, show_amounts)
  on conflict (user_id, month_start) do update
    set include_amounts = excluded.include_amounts
  returning token;
$$;

revoke execute on function public.save_calendar_share(date, boolean) from public, anon, authenticated;
grant execute on function public.save_calendar_share(date, boolean) to authenticated;

create function public.read_shared_calendar(share_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with selected_share as (
    select user_id, month_start, include_amounts,
           (month_start + interval '1 month')::date as next_month
    from public.calendar_shares
    where token = share_token
  ), events as (
    -- Match the original billing day, clamped to the last day of the selected month.
    select s.name,
           least(sh.month_start + (extract(day from s.billing_date)::int - 1), sh.next_month - 1) as event_date,
           'charge' as kind,
           case when sh.include_amounts then s.price end as amount
    from selected_share sh
    join public.subscriptions s on s.user_id = sh.user_id
    where s.billing_date < sh.next_month
      and (s.period = 'monthly' or extract(month from s.billing_date) = extract(month from sh.month_start))
    union all
    select s.name, s.trial_end_date, 'trial', null::numeric
    from selected_share sh
    join public.subscriptions s on s.user_id = sh.user_id
    where s.has_trial
      and s.trial_end_date >= sh.month_start
      and s.trial_end_date < sh.next_month
  )
  select jsonb_build_object(
    'month', sh.month_start,
    'includeAmounts', sh.include_amounts,
    'events', coalesce((
      select jsonb_agg(
        jsonb_strip_nulls(jsonb_build_object('name', name, 'date', event_date, 'kind', kind, 'amount', amount))
        order by event_date, name, kind, amount
      )
      from events
    ), '[]'::jsonb)
  )
  from selected_share sh;
$$;

revoke execute on function public.read_shared_calendar(uuid) from public, anon, authenticated;
grant execute on function public.read_shared_calendar(uuid) to anon, authenticated;

commit;
