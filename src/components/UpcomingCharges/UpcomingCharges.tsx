import { format } from 'date-fns';
import { uk } from 'date-fns/locale';
import Section from '../Section/Section';
import type { Subscription } from '../../types/subscription';
import { formatDaysLeft, getUpcomingCharges } from '../../utils/billing';
import { CATEGORY_LABELS, PERIOD_LABELS } from '../../utils/labels';
import styles from './UpcomingCharges.module.scss';

interface UpcomingChargesProps {
  subscriptions: Subscription[];
}

export default function UpcomingCharges({ subscriptions }: UpcomingChargesProps) {
  const charges = getUpcomingCharges(subscriptions);

  return (
    <Section title="Найближчі списання">
      {charges.length === 0 ? (
        <p className={styles.empty}>Підписок поки немає</p>
      ) : (
        <ul className={styles.list}>
          {charges.map(({ subscription, date, daysLeft }) => (
            <li key={subscription.id} className={styles.item}>
              <div>
                <div className={styles.name}>{subscription.name}</div>
                <div className={styles.meta}>
                  {CATEGORY_LABELS[subscription.category]} · {format(date, 'd MMMM', { locale: uk })} ({formatDaysLeft(daysLeft)})
                </div>
              </div>
              <div className={styles.price}>
                {subscription.price} / {PERIOD_LABELS[subscription.period]}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
