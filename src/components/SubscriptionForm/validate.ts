import type { SubscriptionInput } from '../../types/subscription';
import { isCurrency } from '../../utils/currency';

export type FormErrors = Partial<Record<keyof SubscriptionInput, string>>;

export function validate(values: SubscriptionInput): FormErrors {
  const errors: FormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Вкажіть назву";
  }
  if (!Number.isFinite(values.price) || values.price <= 0) {
    errors.price = 'Ціна має бути більшою за 0';
  }
  if (!isCurrency(values.currency)) {
    errors.currency = 'Оберіть валюту підписки';
  }
  if (!values.billingDate) {
    errors.billingDate = 'Вкажіть дату списання';
  }
  if (values.hasTrial && !values.trialEndDate) {
    errors.trialEndDate = 'Вкажіть дату закінчення пробного періоду';
  }

  return errors;
}