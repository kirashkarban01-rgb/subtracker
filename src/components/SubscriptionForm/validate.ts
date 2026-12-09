import type { SubscriptionInput } from '../../types/subscription';

export type FormErrors = Partial<Record<keyof SubscriptionInput, string>>;

export function validate(values: SubscriptionInput): FormErrors {
  const errors: FormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Вкажіть назву";
  }
  if (!(values.price > 0)) {
    errors.price = 'Ціна має бути більшою за 0';
  }
  if (!values.billingDate) {
    errors.billingDate = 'Вкажіть дату списання';
  }
  if (values.hasTrial && !values.trialEndDate) {
    errors.trialEndDate = 'Вкажіть дату закінчення пробного періоду';
  }

  return errors;
}