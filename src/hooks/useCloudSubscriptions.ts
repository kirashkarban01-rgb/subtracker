import { useEffect, useState } from 'react';
import { type SubscriptionRow, type SubscriptionValues, supabase } from '../lib/supabase';
import type { Subscription, SubscriptionInput } from '../types/subscription';

function toRow(input: SubscriptionInput): SubscriptionValues {
  return {
    name: input.name,
    price: input.price,
    currency: input.currency ?? null,
    period: input.period,
    billing_date: input.billingDate,
    category: input.category,
    has_trial: input.hasTrial,
    trial_end_date: input.trialEndDate ?? null,
  };
}

function fromRow(row: SubscriptionRow): Subscription {
  return {
    id: row.id,
    name: row.name,
    price: row.price,
    currency: row.currency ?? undefined,
    period: row.period,
    billingDate: row.billing_date,
    category: row.category,
    hasTrial: row.has_trial,
    trialEndDate: row.trial_end_date ?? undefined,
  };
}

type LoadState =
  | { status: 'loading' | 'error' }
  | { status: 'ready'; subscriptions: Subscription[] };

export function useCloudSubscriptions(userId: string) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!supabase) return;
    const controller = new AbortController();

    void supabase.from('subscriptions')
      .select()
      .eq('user_id', userId)
      .order('created_at')
      .order('id')
      .abortSignal(controller.signal)
      .then(({ data, error }) => {
        if (controller.signal.aborted) return;
        setState(error ? { status: 'error' } : { status: 'ready', subscriptions: data.map(fromRow) });
      });

    return () => controller.abort();
  }, [userId, attempt]);

  const reload = () => {
    setState({ status: 'loading' });
    setAttempt((previous) => previous + 1);
  };

  const updateList = (update: (items: Subscription[]) => Subscription[]) => {
    setState((previous) => previous.status === 'ready'
      ? { status: 'ready', subscriptions: update(previous.subscriptions) }
      : previous);
  };

  const addSubscription = async (input: SubscriptionInput) => {
    if (!supabase) throw new Error('Supabase is unavailable');
    const { data, error } = await supabase.from('subscriptions').insert(toRow(input)).select().single();
    if (error) throw error;
    updateList((items) => [...items, fromRow(data)]);
  };

  const updateSubscription = async (id: string, input: SubscriptionInput) => {
    if (!supabase) throw new Error('Supabase is unavailable');
    const { data, error } = await supabase.from('subscriptions')
      .update(toRow(input)).eq('user_id', userId).eq('id', id).select().single();
    if (error) throw error;
    updateList((items) => items.map((item) => item.id === id ? fromRow(data) : item));
  };

  const deleteSubscription = async (id: string) => {
    if (!supabase) throw new Error('Supabase is unavailable');
    const { error } = await supabase.from('subscriptions')
      .delete().eq('user_id', userId).eq('id', id).select('id').single();
    if (error) throw error;
    updateList((items) => items.filter((item) => item.id !== id));
  };

  return { state, reload, addSubscription, updateSubscription, deleteSubscription };
}
