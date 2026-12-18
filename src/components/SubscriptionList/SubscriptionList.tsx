import type { Subscription } from '../../types/subscription';
import { formatAmount } from '../../utils/currency';
import SubscriptionIcon from '../SubscriptionIcon/SubscriptionIcon';
import { CATEGORY_LABELS, PERIOD_LABELS } from '../../utils/labels';
import styles from './SubscriptionList.module.scss';

interface Props {
  subscriptions: Subscription[];
  disabled?: boolean;
  onEdit: (subscription: Subscription) => void;
  onDelete: (id: string) => void;
}

export default function SubscriptionList({
  subscriptions,
  disabled,
  onEdit,
  onDelete,
}: Props) {
  const handleDelete = (subscription: Subscription) => {
    if (window.confirm(`Видалити підписку «${subscription.name}»?`)) {
      onDelete(subscription.id);
    }
  };

  if (subscriptions.length === 0) {
    return <p className={styles.empty}>Підписок поки немає</p>;
  }

  return (
    <ul className={styles.list}>
      {subscriptions.map((subscription) => (
        <li key={subscription.id} className={styles.item}>
          <div className={styles.identity}>
            <SubscriptionIcon name={subscription.name} />
            <div className={styles.info}>
              <span className={styles.name}>{subscription.name}</span>
              <span className={styles.meta}>
                {CATEGORY_LABELS[subscription.category]}
                {!subscription.currency && ' · Валюта не вказана'}
                {subscription.hasTrial && subscription.trialEndDate
                  ? ` · пробний до ${subscription.trialEndDate}`
                  : ''}
              </span>
            </div>
          </div>

          <span className={styles.price}>
            {formatAmount(subscription.price, subscription.currency)} / {PERIOD_LABELS[subscription.period]}
          </span>

          <div className={styles.actions}>
            <button
              type="button"
              disabled={disabled}
              className={styles.edit}
              onClick={() => onEdit(subscription)}
            >
              Змінити
            </button>
            <button
              type="button"
              disabled={disabled}
              className={styles.delete}
              onClick={() => handleDelete(subscription)}
            >
              Видалити
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
