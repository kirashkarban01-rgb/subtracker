import { addMonths, eachDayOfInterval, endOfMonth, isSameDay, isSameMonth, parseISO } from 'date-fns';
import { useState, type ReactNode } from 'react';
import SubscriptionIcon from '../components/SubscriptionIcon/SubscriptionIcon';
import Section from '../components/Section/Section';
import type { CalendarEntry } from '../types/calendar';
import { formatAmount, type Currency } from '../utils/currency';
import styles from './CalendarPage.module.scss';

const eventFilters = [
  { value: 'all', label: 'Усі події' },
  { value: 'charge', label: 'Списання' },
  { value: 'trial', label: 'Пробні періоди' },
] as const;

type EventFilter = (typeof eventFilters)[number]['value'];

const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
const monthFormat = new Intl.DateTimeFormat('uk-UA', { month: 'long', year: 'numeric' });
const dayFormat = new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'long' });

interface Props {
  month: Date;
  events: CalendarEntry[];
  showAmounts: boolean;
  summary?: { amount: number | null; currency?: Currency };
  notes?: ReactNode;
  onMonthChange?: (month: Date) => void;
  children?: ReactNode;
}

export default function CalendarView({ month, events, showAmounts, summary, notes, onMonthChange, children }: Props) {
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(() => isSameMonth(today, month) ? today : month);
  const [eventFilter, setEventFilter] = useState<EventFilter>('all');
  const days = eachDayOfInterval({ start: month, end: endOfMonth(month) });
  const firstDayOffset = (month.getDay() + 6) % 7;
  const eventsByDay = new Map<number, CalendarEntry[]>();
  const chargeAmounts = events.filter((event) => event.kind === 'charge' && event.amount !== undefined);
  const sharedCurrency = chargeAmounts[0]?.currency;
  const total = summary ?? (chargeAmounts.every((event) => event.currency === sharedCurrency)
    ? { amount: chargeAmounts.reduce((sum, event) => sum + (event.amount ?? 0), 0), currency: sharedCurrency }
    : null);

  for (const event of events) {
    if (eventFilter !== 'all' && event.kind !== eventFilter) continue;

    const day = parseISO(event.date).getDate();
    const dayEvents = eventsByDay.get(day) ?? [];
    dayEvents.push(event);
    eventsByDay.set(day, dayEvents);
  }

  const selectedEvents = eventsByDay.get(selectedDate.getDate()) ?? [];
  const goToMonth = (offset: number) => {
    const nextMonth = addMonths(month, offset);
    setSelectedDate(nextMonth);
    onMonthChange?.(nextMonth);
  };

  return (
    <main className={styles.page}>
      <div className={styles.heading}>
        <h1>{onMonthChange ? 'Календар списань' : 'Спільний календар списань'}</h1>
        {showAmounts && total && (
          <p>Заплановано за місяць <strong>{total.amount === null ? '—' : formatAmount(total.amount, total.currency)}</strong></p>
        )}
        {notes}
      </div>

      {children}

      <fieldset className={styles.filters} aria-label="Фільтр подій календаря">
        {eventFilters.map(({ value, label }) => (
          <label key={value}>
            <input
              type="radio"
              name="calendar-event-filter"
              value={value}
              checked={eventFilter === value}
              onChange={() => setEventFilter(value)}
            />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>

      <div className={styles.layout}>
        <section className={styles.calendar} aria-label="Календар на місяць">
          <div className={onMonthChange ? styles.monthControls : styles.monthTitle}>
            {onMonthChange && (
              <button type="button" aria-label="Попередній місяць" onClick={() => goToMonth(-1)}>‹</button>
            )}
            <h2 aria-live="polite">{monthFormat.format(month)}</h2>
            {onMonthChange && (
              <button type="button" aria-label="Наступний місяць" onClick={() => goToMonth(1)}>›</button>
            )}
          </div>

          <div className={styles.grid}>
            {weekdays.map((day) => <span className={styles.weekday} key={day}>{day}</span>)}
            {Array.from({ length: firstDayOffset }, (_, index) => <span aria-hidden="true" key={index} />)}
            {days.map((date) => {
              const dayEvents = eventsByDay.get(date.getDate()) ?? [];
              const hasCharge = dayEvents.some((event) => event.kind === 'charge');
              const hasTrial = dayEvents.some((event) => event.kind === 'trial');
              const eventLabels = [
                dayFormat.format(date),
                hasCharge && 'списання',
                hasTrial && 'кінець пробного періоду',
              ].filter(Boolean);

              return (
                <button
                  type="button"
                  key={date.getDate()}
                  data-charge={hasCharge || undefined}
                  data-trial={hasTrial || undefined}
                  aria-label={eventLabels.join(', ')}
                  aria-pressed={isSameDay(date, selectedDate)}
                  aria-current={isSameDay(date, today) ? 'date' : undefined}
                  onClick={() => setSelectedDate(date)}
                >
                  {date.getDate()}
                  <span className={styles.markers} aria-hidden="true">
                    {hasCharge && <span className={styles.chargeDot} />}
                    {hasTrial && <span className={styles.trialDot} />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className={styles.legend}>
            <span><i className={styles.chargeDot} aria-hidden="true" /> Списання</span>
            <span><i className={styles.trialDot} aria-hidden="true" /> Кінець пробного періоду</span>
          </div>
        </section>

        <Section title={dayFormat.format(selectedDate)}>
          <div aria-live="polite">
            {selectedEvents.length === 0 ? (
              <p className={styles.empty}>
                {eventFilter === 'all' ? 'На цей день подій немає.' : 'На цей день немає подій за вибраним фільтром.'}
              </p>
            ) : (
              <ul className={styles.events}>
                {selectedEvents.map(({ name, date, kind, amount, currency }, index) => (
                  <li key={JSON.stringify([date, kind, name, index])}>
                    <div className={styles.eventName}>
                      <SubscriptionIcon name={name} />
                      <strong>{name}</strong>
                    </div>
                    <span className={kind === 'trial' ? styles.trialLabel : styles.chargeLabel}>
                      {kind === 'trial' ? 'Кінець пробного періоду' : (
                        showAmounts && amount !== undefined ? formatAmount(amount, currency) : 'Списання'
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Section>
      </div>
    </main>
  );
}
