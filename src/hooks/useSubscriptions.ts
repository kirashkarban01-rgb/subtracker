import { useCallback, useEffect, useState } from 'react';
import type { Subscription, SubscriptionInput } from '../types/subscription';

const STORAGE_KEY = 'subtracker:subscriptions';

function loadSubscriptions(): Subscription[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Subscription[]) : [];
  } catch {
    return [];
  }
}

export function useSubscriptions() {
  const [subscriptions, setSubscriptions] =
    useState<Subscription[]>(loadSubscriptions);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(subscriptions));
    } catch (error) {
      console.warn('Не вдалося зберегти підписки в localStorage', error);
    }
  }, [subscriptions]);

  const addSubscription = useCallback((input: SubscriptionInput) => {
    setSubscriptions((prev) => [
      ...prev,
      { ...input, id: crypto.randomUUID() },
    ]);
  }, []);

  const updateSubscription = useCallback(
    (id: string, input: SubscriptionInput) => {
      setSubscriptions((prev) =>
        prev.map((item) => (item.id === id ? { ...input, id } : item)),
      );
    },
    [],
  );

  const deleteSubscription = useCallback((id: string) => {
    setSubscriptions((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return {
    subscriptions,
    addSubscription,
    updateSubscription,
    deleteSubscription,
  };
}