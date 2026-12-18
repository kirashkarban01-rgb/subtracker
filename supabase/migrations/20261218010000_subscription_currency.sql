begin;

alter table public.subscriptions
  add column currency text check (currency in ('UAH', 'EUR', 'USD', 'GBP', 'PLN'));

grant insert (currency), update (currency) on public.subscriptions to authenticated;

create or replace function public.read_shared_calendar(share_token uuid)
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
           case when sh.include_amounts then s.price end as amount,
           case when sh.include_amounts then s.currency end as currency
    from selected_share sh
    join public.subscriptions s on s.user_id = sh.user_id
    where s.billing_date < sh.next_month
      and (s.period = 'monthly' or extract(month from s.billing_date) = extract(month from sh.month_start))
    union all
    select s.name, s.trial_end_date, 'trial', null::numeric, null::text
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
        jsonb_strip_nulls(jsonb_build_object('name', name, 'date', event_date, 'kind', kind, 'amount', amount, 'currency', currency))
        order by event_date, name, kind, amount
      )
      from events
    ), '[]'::jsonb)
  )
  from selected_share sh;
$$;

commit;
