import type { ExchangeRateState } from '../../hooks/useExchangeRates';
import { exchangeRateSource } from '../../utils/exchangeRates';
import styles from './ConversionNotes.module.scss';

interface Props {
  exchange: ExchangeRateState;
  missingCurrency: number;
  missingRates: number;
  usedRates: boolean;
}

export default function ConversionNotes({ exchange, missingCurrency, missingRates, usedRates }: Props) {
  if (!missingCurrency && !missingRates && !usedRates) return null;

  return (
    <div className={styles.notes} aria-live="polite">
      {missingCurrency > 0 && (
        <p>Поза підсумком — записи без валюти ({missingCurrency}). Вкажіть їхню валюту в списку підписок.</p>
      )}
      {missingRates > 0 && (
        <p>{exchange.failed
          ? `Курси недоступні. Поза підсумком — записи, що потребують конвертації (${missingRates}).`
          : 'Завантажуємо курси валют для повного підсумку…'}</p>
      )}
      {usedRates && exchange.snapshot && (
        <p>{exchange.failed ? 'Останній доступний курс' : 'Орієнтовний курс'} за {exchange.snapshot.date} ·{' '}
          <a href={exchangeRateSource} target="_blank" rel="noreferrer">Frankfurter</a>
        </p>
      )}
    </div>
  );
}
