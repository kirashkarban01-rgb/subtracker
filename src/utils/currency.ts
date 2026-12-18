import { createContext } from 'react';

export const currencies = [
  ['UAH', 'Гривня'],
  ['EUR', 'Євро'],
  ['USD', 'Долар США'],
  ['GBP', 'Фунт стерлінгів'],
  ['PLN', 'Злотий'],
] as const;

export type Currency = (typeof currencies)[number][0];

const storageKey = 'subtracker:currency';
const plainAmount = new Intl.NumberFormat('uk-UA', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const formats = new Map(currencies.map(([code]) => [
  code,
  new Intl.NumberFormat('uk-UA', { style: 'currency', currency: code, currencyDisplay: 'narrowSymbol' }),
]));

export const CurrencyContext = createContext<Currency>('UAH');

export function isCurrency(value: unknown): value is Currency {
  return currencies.some(([code]) => code === value);
}

export function readCurrency(): Currency {
  try {
    const value = localStorage.getItem(storageKey);
    return isCurrency(value) ? value : 'UAH';
  } catch {
    return 'UAH';
  }
}

export function storeCurrency(currency: Currency) {
  try {
    localStorage.setItem(storageKey, currency);
  } catch {
    // The preference still applies in this tab when browser storage is unavailable.
  }
}

export function formatAmount(amount: number, currency?: Currency): string {
  return (currency ? formats.get(currency) ?? plainAmount : plainAmount).format(amount);
}
