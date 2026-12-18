import type { Currency } from '../utils/currency';

export interface CalendarEntry {
  name: string;
  date: string;
  kind: 'charge' | 'trial';
  amount?: number;
  currency?: Currency;
}

export interface SharedCalendar {
  month: string;
  includeAmounts: boolean;
  events: CalendarEntry[];
}
