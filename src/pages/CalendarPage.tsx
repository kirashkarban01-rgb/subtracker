import { formatISO, startOfMonth } from 'date-fns';
import { useContext, useState } from 'react';
import ConversionNotes from '../components/ConversionNotes/ConversionNotes';
import type { ExchangeRateState } from '../hooks/useExchangeRates';
import type { Subscription } from '../types/subscription';
import { getCalendarEvents } from '../utils/billing';
import { CurrencyContext } from '../utils/currency';
import { convertPrices } from '../utils/exchangeRates';
import CalendarShareControls from './CalendarShareControls';
import CalendarView from './CalendarView';

const calendarDate = (date: Date) => formatISO(date, { representation: 'date' });

export default function CalendarPage({
  subscriptions,
  userId,
  exchange,
}: {
  subscriptions: Subscription[];
  userId?: string;
  exchange: ExchangeRateState;
}) {
  const currency = useContext(CurrencyContext);
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const monthKey = calendarDate(month);
  const billingEvents = getCalendarEvents(subscriptions, month);
  const charges = billingEvents.filter(({ kind }) => kind === 'charge').map(({ subscription }) => subscription);
  const { converted, ...coverage } = convertPrices(charges, currency, exchange.snapshot);
  const amount = converted.length || !charges.length ? converted.reduce((sum, entry) => sum + entry.amount, 0) : null;
  const events = billingEvents.map(({ subscription, date, kind }) => ({
    name: subscription.name,
    date: calendarDate(date),
    kind,
    amount: kind === 'charge' ? subscription.price : undefined,
    currency: subscription.currency,
  }));

  return (
    <CalendarView
      month={month}
      events={events}
      showAmounts
      summary={{ amount, currency }}
      notes={<ConversionNotes {...coverage} exchange={exchange} />}
      onMonthChange={setMonth}
    >
      <CalendarShareControls key={monthKey} userId={userId} month={monthKey} />
    </CalendarView>
  );
}
