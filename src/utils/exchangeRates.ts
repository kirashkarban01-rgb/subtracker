import { currencies, isCurrency, type Currency } from './currency';

export const exchangeRateSource = 'https://frankfurter.dev/';
const quotes = currencies.map(([code]) => code).filter((code) => code !== 'EUR');
const ratesUrl = 'https://api.frankfurter.dev/v2/rates?base=EUR&quotes=' + quotes.join(',');

export interface ExchangeRates {
  date: string;
  rates: Record<Currency, number>;
}

export function parseExchangeRates(value: unknown): ExchangeRates | null {
  if (!Array.isArray(value)) return null;

  const rates: Partial<Record<Currency, number>> = { EUR: 1 };
  let date = '';

  for (const entry of value) {
    if (!entry || typeof entry !== 'object') continue;
    const { base, quote, rate, date: quoteDate } = entry as Record<string, unknown>;
    if (base !== 'EUR' || !isCurrency(quote) || quote === 'EUR'
      || typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0
      || typeof quoteDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(quoteDate)) continue;

    rates[quote] = rate;
    if (!date || quoteDate < date) date = quoteDate;
  }

  if (!date || quotes.some((code) => rates[code] === undefined)) return null;
  return { date, rates: rates as Record<Currency, number> };
}

export async function fetchExchangeRates(signal: AbortSignal): Promise<ExchangeRates> {
  const response = await fetch(ratesUrl, { signal });
  if (!response.ok) throw new Error('Could not load exchange rates');
  const rates = parseExchangeRates(await response.json());
  if (!rates) throw new Error('Incomplete exchange rates');
  return rates;
}

export function convertAmount(amount: number, from: Currency, to: Currency, rates: ExchangeRates | null) {
  if (from === to) return amount;
  if (!rates) return null;
  return amount * rates.rates[to] / rates.rates[from];
}

export function convertPrices<T extends { price: number; currency?: Currency }>(
  items: readonly T[],
  target: Currency,
  rates: ExchangeRates | null,
) {
  const converted: { item: T; amount: number }[] = [];
  let missingCurrency = 0;
  let missingRates = 0;
  let usedRates = false;

  for (const item of items) {
    if (!isCurrency(item.currency)) {
      missingCurrency += 1;
      continue;
    }

    const amount = convertAmount(item.price, item.currency, target, rates);
    if (amount === null) {
      missingRates += 1;
      continue;
    }

    usedRates ||= item.currency !== target;
    converted.push({ item, amount });
  }

  return { converted, missingCurrency, missingRates, usedRates };
}
