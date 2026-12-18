import { useContext, useRef, useState } from 'react';
import wordmark from '../assets/subtracker-wordmark.png';
import ConversionNotes from '../components/ConversionNotes/ConversionNotes';
import Section from '../components/Section/Section';
import SubscriptionForm from '../components/SubscriptionForm/SubscriptionForm';
import SubscriptionList from '../components/SubscriptionList/SubscriptionList';
import TrialWarnings from '../components/TrialWarnings/TrialWarnings';
import UpcomingCharges from '../components/UpcomingCharges/UpcomingCharges';
import type { ExchangeRateState } from '../hooks/useExchangeRates';
import type { Subscription, SubscriptionInput, SubscriptionStore } from '../types/subscription';
import { CurrencyContext, formatAmount } from '../utils/currency';
import { getSubscriptionTotals } from '../utils/subscriptionTotals';
import styles from './HomePage.module.scss';

function toInput(s: Subscription): SubscriptionInput {
  return {
    name: s.name,
    price: s.price,
    currency: s.currency,
    period: s.period,
    billingDate: s.billingDate,
    category: s.category,
    hasTrial: s.hasTrial,
    trialEndDate: s.trialEndDate,
  };
}

export default function HomePage({
  subscriptions,
  addSubscription,
  updateSubscription,
  deleteSubscription,
  exchange,
}: SubscriptionStore & { exchange: ExchangeRateState }) {
  const currency = useContext(CurrencyContext);
  const [editing, setEditing] = useState<Subscription | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);
  const formColumn = useRef<HTMLDivElement>(null);
  const { monthly, yearly, included, ...coverage } = getSubscriptionTotals(subscriptions, currency, exchange.snapshot);
  const showTotals = included > 0 || subscriptions.length === 0;

  const handleSubmit = async (values: SubscriptionInput) => {
    setSaving(true);
    try {
      if (editing) {
        await updateSubscription(editing.id, values);
        setEditing(null);
      } else {
        await addSubscription(values);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setSaving(true);
    setDeleteFailed(false);
    try {
      await deleteSubscription(id);
      if (editing?.id === id) setEditing(null);
    } catch {
      setDeleteFailed(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="dashboard-title">
        <div className={styles.heroOrbit} aria-hidden="true">
          <div className={styles.orbitPaths} />
          <div className={styles.orbitPlanet} />
          <div className={styles.orbitLights} />
        </div>
        <h1 className={styles.wordmark} id="dashboard-title">
          <img src={wordmark} width={1102} height={306} alt="SubTracker" />
        </h1>
        <p>Менеджер підписок та регулярних витрат</p>
        <button type="button" className={styles.formShortcut}
          onClick={() => formColumn.current?.querySelector('input')?.focus()}>
          {editing ? 'До редагування' : '＋ Нова підписка'}
        </button>
      </section>
      <TrialWarnings subscriptions={subscriptions} />
      <div className={styles.grid}>
        <div className={styles.column}>
          <div className={styles.totals}>
            <Section title="Підсумки витрат">
              <dl className={styles.metrics}>
                <div>
                  <dt>За місяць</dt>
                  <dd>{showTotals ? formatAmount(monthly, currency) : '—'}</dd>
                </div>
                <div>
                  <dt>За рік</dt>
                  <dd>{showTotals ? formatAmount(yearly, currency) : '—'}</dd>
                </div>
              </dl>
              <ConversionNotes {...coverage} exchange={exchange} />
            </Section>
          </div>
          <Section title="Підписки">
            {deleteFailed && <p role="alert">Не вдалося видалити підписку. Спробуйте ще раз.</p>}
            <SubscriptionList
              subscriptions={subscriptions}
              disabled={saving}
              onEdit={setEditing}
              onDelete={handleDelete}
            />
          </Section>
          <UpcomingCharges subscriptions={subscriptions} />
        </div>
        <div className={styles.column} ref={formColumn}>
          <SubscriptionForm
            key={editing ? editing.id : 'new'}
            initialValues={editing ? toInput(editing) : undefined}
            disabled={saving}
            onSubmit={handleSubmit}
            onCancel={editing ? () => setEditing(null) : undefined}
          />
        </div>
      </div>
    </main>
  );
}
