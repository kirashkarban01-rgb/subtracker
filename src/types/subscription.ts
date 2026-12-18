import type { Currency } from '../utils/currency';

export const SUBSCRIPTION_CATEGORIES = [
  'entertainment',
  'music',
  'software',
  'education',
  'cloud',
  'other',
] as const;

export type SubscriptionCategory = (typeof SUBSCRIPTION_CATEGORIES)[number];

export type BillingPeriod = 'monthly' | 'yearly';

export interface Subscription {
  id: string;
  name: string;
  price: number;
  currency?: Currency;
  period: BillingPeriod;
  billingDate: string;
  category: SubscriptionCategory;
  hasTrial: boolean;
  trialEndDate?: string;
}

export type SubscriptionInput = Omit<Subscription, 'id'>;

export interface SubscriptionStore {
  subscriptions: Subscription[];
  addSubscription: (input: SubscriptionInput) => void | Promise<void>;
  updateSubscription: (id: string, input: SubscriptionInput) => void | Promise<void>;
  deleteSubscription: (id: string) => void | Promise<void>;
}
