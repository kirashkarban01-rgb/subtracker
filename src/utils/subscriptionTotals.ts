import type { Subscription } from '../types/subscription';
import type { Currency } from './currency';
import { convertPrices, type ExchangeRates } from './exchangeRates';

export function getSubscriptionTotals(
  subscriptions: readonly Subscription[],
  currency: Currency,
  rates: ExchangeRates | null,
) {
  const { converted, ...coverage } = convertPrices(subscriptions, currency, rates);
  let monthlyPrices = 0;
  let yearlyPrices = 0;

  for (const { item, amount } of converted) {
    if (item.period === 'monthly') {
      monthlyPrices += amount;
    } else {
      yearlyPrices += amount;
    }
  }

  return {
    monthly: monthlyPrices + yearlyPrices / 12,
    yearly: monthlyPrices * 12 + yearlyPrices,
    included: converted.length,
    ...coverage,
  };
}
