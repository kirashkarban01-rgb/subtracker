import { useState } from 'react';
import Header from '../components/Header/Header';
import Section from '../components/Section/Section';
import SubscriptionForm from '../components/SubscriptionForm/SubscriptionForm';
import SubscriptionList from '../components/SubscriptionList/SubscriptionList';
import TrialWarnings from '../components/TrialWarnings/TrialWarnings';
import UpcomingCharges from '../components/UpcomingCharges/UpcomingCharges';
import { useSubscriptions } from '../hooks/useSubscriptions';
import type { Subscription, SubscriptionInput } from '../types/subscription';
import { getSubscriptionTotals } from '../utils/subscriptionTotals';
import styles from './HomePage.module.scss';

const formatTotal = new Intl.NumberFormat('uk-UA', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function toInput(s: Subscription): SubscriptionInput {
  return {
    name: s.name,
    price: s.price,
    period: s.period,
    billingDate: s.billingDate,
    category: s.category,
    hasTrial: s.hasTrial,
    trialEndDate: s.trialEndDate,
  };
}

export default function HomePage() {
  const { subscriptions, addSubscription, updateSubscription, deleteSubscription } = useSubscriptions();
  const [editing, setEditing] = useState<Subscription | null>(null);
  const { monthly, yearly } = getSubscriptionTotals(subscriptions);

  const handleSubmit = (values: SubscriptionInput) => {
    if (editing) {
      updateSubscription(editing.id, values);
      setEditing(null);
    } else {
      addSubscription(values);
    }
  };

  const handleDelete = (id: string) => {
    deleteSubscription(id);
    if (editing?.id === id) {
      setEditing(null);
    }
  };

  return (
    <>
      <Header />
      <main className={styles.page}>
        <TrialWarnings subscriptions={subscriptions} />
        <div className={styles.grid}>
          <div className={styles.column}>
            <Section title="Підсумки витрат">
              <dl>
                <div>
                  <dt>За місяць</dt>
                  <dd>{formatTotal.format(monthly)}</dd>
                </div>
                <div>
                  <dt>За рік</dt>
                  <dd>{formatTotal.format(yearly)}</dd>
                </div>
              </dl>
            </Section>
            <Section title="Підписки">
              <SubscriptionList subscriptions={subscriptions} onEdit={setEditing} onDelete={handleDelete} />
            </Section>
            <UpcomingCharges subscriptions={subscriptions} />
          </div>
          <div className={styles.column}>
            <SubscriptionForm
              key={editing ? editing.id : 'new'}
              initialValues={editing ? toInput(editing) : undefined}
              onSubmit={handleSubmit}
              onCancel={editing ? () => setEditing(null) : undefined}
            />
          </div>
        </div>
      </main>
    </>
  );
}
