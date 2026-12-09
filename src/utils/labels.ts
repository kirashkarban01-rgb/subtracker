import type {
  BillingPeriod,
  SubscriptionCategory,
} from '../types/subscription';

export const CATEGORY_LABELS: Record<SubscriptionCategory, string> = {
  entertainment: 'Розваги',
  music: 'Музика',
  software: 'Софт',
  education: 'Навчання',
  cloud: 'Хмара',
  other: 'Інше',
};

export const PERIOD_LABELS: Record<BillingPeriod, string> = {
  monthly: 'міс.',
  yearly: 'рік',
};