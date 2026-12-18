import { useContext, useState } from 'react';
import type { FormEvent } from 'react';
import {
  SUBSCRIPTION_CATEGORIES,
  type BillingPeriod,
  type SubscriptionCategory,
  type SubscriptionInput,
} from '../../types/subscription';
import { validate, type FormErrors } from './validate';
import styles from './SubscriptionForm.module.scss';

import { currencies, CurrencyContext, isCurrency } from '../../utils/currency';
import { CATEGORY_LABELS } from '../../utils/labels';

const EMPTY_VALUES: SubscriptionInput = {
  name: '',
  price: 0,
  period: 'monthly',
  billingDate: '',
  category: 'other',
  hasTrial: false,
};

interface Props {
  initialValues?: SubscriptionInput;
  disabled?: boolean;
  onSubmit: (values: SubscriptionInput) => void | Promise<void>;
  onCancel?: () => void;
}

export default function SubscriptionForm({
  initialValues,
  disabled,
  onSubmit,
  onCancel,
}: Props) {
  const currency = useContext(CurrencyContext);
  const isEdit = Boolean(initialValues);
  const [values, setValues] = useState<SubscriptionInput>(
    initialValues ?? EMPTY_VALUES,
  );
  const [errors, setErrors] = useState<FormErrors>({});

  const [saveFailed, setSaveFailed] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (disabled) return;
    setSaveFailed(false);
    const input = { ...values, currency: values.currency ?? (isEdit ? undefined : currency) };
    const found = validate(input);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    try {
      await onSubmit({
        ...input,
        name: values.name.trim(),
        trialEndDate: values.hasTrial ? values.trialEndDate : undefined,
      });
      if (!isEdit) setValues(EMPTY_VALUES);
    } catch {
      setSaveFailed(true);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <fieldset className={styles.form} disabled={disabled}>
        <h2 className={styles.title}>
          {isEdit ? 'Редагувати підписку' : 'Нова підписка'}
        </h2>

        <label className={styles.field}>
          Назва
          <input
            type="text"
            value={values.name}
            onChange={(e) => setValues({ ...values, name: e.target.value })}
          />
          {errors.name && <span className={styles.error}>{errors.name}</span>}
        </label>

        <label className={styles.field}>
          Ціна
          <input
            type="number"
            min="0"
            step="0.01"
            value={values.price || ''}
            onChange={(e) =>
              setValues({ ...values, price: Number(e.target.value) })
            }
          />
          {errors.price && <span className={styles.error}>{errors.price}</span>}
        </label>

        <label className={styles.field}>
          Валюта підписки
          <select value={values.currency ?? (isEdit ? '' : currency)} required onChange={(event) => {
            const nextCurrency = event.target.value;
            setValues({ ...values, currency: isCurrency(nextCurrency) ? nextCurrency : undefined });
          }}>
            <option value="" disabled>Оберіть валюту</option>
            {currencies.map(([code, name]) => <option key={code} value={code}>{code} — {name}</option>)}
          </select>
          {errors.currency && <span className={styles.error}>{errors.currency}</span>}
        </label>

        <label className={styles.field}>
          Період
          <select
            value={values.period}
            onChange={(e) =>
              setValues({ ...values, period: e.target.value as BillingPeriod })
            }
          >
            <option value="monthly">Щомісяця</option>
            <option value="yearly">Щороку</option>
          </select>
        </label>

        <label className={styles.field}>
          Дата списання
          <input
            type="date"
            value={values.billingDate}
            onChange={(e) =>
              setValues({ ...values, billingDate: e.target.value })
            }
          />
          {errors.billingDate && (
            <span className={styles.error}>{errors.billingDate}</span>
          )}
        </label>

        <label className={styles.field}>
          Категорія
          <select
            value={values.category}
            onChange={(e) =>
              setValues({
                ...values,
                category: e.target.value as SubscriptionCategory,
              })
            }
          >
            {SUBSCRIPTION_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={values.hasTrial}
            onChange={(e) =>
              setValues({ ...values, hasTrial: e.target.checked })
            }
          />
          Є пробний період
        </label>

        {values.hasTrial && (
          <label className={styles.field}>
            Кінець пробного періоду
            <input
              type="date"
              value={values.trialEndDate ?? ''}
              onChange={(e) =>
                setValues({ ...values, trialEndDate: e.target.value })
              }
            />
            {errors.trialEndDate && (
              <span className={styles.error}>{errors.trialEndDate}</span>
            )}
          </label>
        )}

        {saveFailed && (
          <p className={styles.error} role="alert">Не вдалося зберегти підписку. Спробуйте ще раз.</p>
        )}

        <div className={styles.actions}>
          <button type="submit" className={styles.submit}>
            {isEdit ? 'Зберегти' : 'Додати'}
          </button>
          {onCancel && (
            <button type="button" className={styles.cancel} onClick={onCancel}>
              Скасувати
            </button>
          )}
        </div>
      </fieldset>
    </form>
  );
}