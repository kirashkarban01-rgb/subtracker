import type { Subscription } from '../../types/subscription';
import { formatDaysLeft, getTrialWarnings } from '../../utils/billing';
import styles from './TrialWarnings.module.scss';

interface TrialWarningsProps {
  subscriptions: Subscription[];
}

export default function TrialWarnings({ subscriptions }: TrialWarningsProps) {
  const warnings = getTrialWarnings(subscriptions);

  if (warnings.length === 0) {
    return null;
  }

  return (
    <div className={styles.warning} role="status">
      <strong className={styles.title}>Пробний період скоро закінчиться</strong>
      <ul className={styles.list}>
        {warnings.map(({ subscription, daysLeft }) => (
          <li key={subscription.id}>
            {subscription.name}: {formatDaysLeft(daysLeft)}
          </li>
        ))}
      </ul>
    </div>
  );
}
