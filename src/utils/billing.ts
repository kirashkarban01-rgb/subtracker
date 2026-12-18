import { addMonths, addYears, differenceInCalendarDays, isSameMonth, isValid, parseISO, startOfDay, startOfMonth } from 'date-fns';
import type { BillingPeriod, Subscription } from '../types/subscription';

export interface UpcomingCharge {
  subscription: Subscription;
  date: Date;
  daysLeft: number;
}

export interface TrialWarning {
  subscription: Subscription;
  daysLeft: number;
}

/** Наступна дата списання: додаємо місяць/рік до billingDate, доки дата не стане сьогодні або в майбутньому. */
export function getNextBillingDate(billingDate: string, period: BillingPeriod, today: Date = new Date()): Date {
  const start = startOfDay(parseISO(billingDate));
  const base = startOfDay(today);
  let next = start;
  let step = 0;
  while (next < base) {
    step += 1;
    next = period === 'monthly' ? addMonths(start, step) : addYears(start, step);
  }
  return next;
}

/** Найближчі списання, відсортовані за датою. */
export function getUpcomingCharges(subscriptions: Subscription[], today: Date = new Date(), limit = 5): UpcomingCharge[] {
  return subscriptions
    .map((subscription) => {
      const date = getNextBillingDate(subscription.billingDate, subscription.period, today);
      return { subscription, date, daysLeft: differenceInCalendarDays(date, today) };
    })
    .filter((charge) => isValid(charge.date))
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, limit);
}

/** Пробні періоди, які закінчуються за thresholdDays днів або раніше (і ще не закінчились). */
export function getTrialWarnings(subscriptions: Subscription[], today: Date = new Date(), thresholdDays = 3): TrialWarning[] {
  return subscriptions
    .filter((s) => s.hasTrial && s.trialEndDate)
    .map((subscription) => ({
      subscription,
      daysLeft: differenceInCalendarDays(parseISO(subscription.trialEndDate as string), today),
    }))
    .filter((w) => w.daysLeft >= 0 && w.daysLeft <= thresholdDays)
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

export function formatDaysLeft(daysLeft: number): string {
  if (daysLeft === 0) return 'сьогодні';
  if (daysLeft === 1) return 'завтра';
  return `через ${daysLeft} дн.`;
}

export interface CalendarEvent {
  subscription: Subscription;
  date: Date;
  kind: 'charge' | 'trial';
}

export function getCalendarEvents(subscriptions: Subscription[], month: Date): CalendarEvent[] {
  const monthStart = startOfMonth(month);
  const events: CalendarEvent[] = [];

  for (const subscription of subscriptions) {
    const chargeDate = getNextBillingDate(subscription.billingDate, subscription.period, monthStart);
    if (isSameMonth(chargeDate, monthStart)) {
      events.push({ subscription, date: chargeDate, kind: 'charge' });
    }

    if (subscription.hasTrial && subscription.trialEndDate) {
      const trialEnd = parseISO(subscription.trialEndDate);
      if (isSameMonth(trialEnd, monthStart)) {
        events.push({ subscription, date: trialEnd, kind: 'trial' });
      }
    }
  }

  return events.sort((left, right) => left.date.getTime() - right.date.getTime());
}
