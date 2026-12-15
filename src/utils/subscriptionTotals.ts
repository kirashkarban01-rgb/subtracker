import type { Subscription } from '../types/subscription';

export function getSubscriptionTotals(subscriptions: readonly Subscription[]) {
  let monthlyPrices = 0;
  let yearlyPrices = 0;

  for (const subscription of subscriptions) {
    if (subscription.period === 'monthly') {
      monthlyPrices += subscription.price;
    } else {
      yearlyPrices += subscription.price;
    }
  }

  return {
    monthly: monthlyPrices + yearlyPrices / 12,
    yearly: monthlyPrices * 12 + yearlyPrices,
  };
}
