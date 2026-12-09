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
  period: BillingPeriod;
  billingDate: string;
  category: SubscriptionCategory;
  hasTrial: boolean;
  trialEndDate?: string;
}

export type SubscriptionInput = Omit<Subscription, 'id'>;