import type { AccountProfileData } from '../../utils/accountProfile';
import ProfileAvatar from '../ProfileAvatar/ProfileAvatar';
import { currencies, isCurrency, type Currency } from '../../utils/currency';
import styles from './Header.module.scss';

interface Props {
  view: string;
  profile: AccountProfileData | null;
  photoUrl?: string;
  currency: Currency;
  onCurrencyChange: (currency: Currency) => void;
}

export default function Header({ view, profile, photoUrl, currency, onCurrencyChange }: Props) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <a className={styles.logo} href="#subscriptions">
          <span className={styles.mark} aria-hidden="true" />
          SubTracker
        </a>
        <nav className={styles.nav} aria-label="Розділи SubTracker">
          <a href="#subscriptions" aria-current={view === '#subscriptions' ? 'page' : undefined}>Підписки</a>
          <a href="#calendar" aria-current={view === '#calendar' ? 'page' : undefined}>Календар</a>
          <a href="#account" className={profile ? styles.profile : undefined}
            aria-current={view === '#account' ? 'page' : undefined}>
            {profile ? (
              <>
                <ProfileAvatar avatarId={profile.avatarId} photoUrl={photoUrl} size="nav" />
                <span title={profile.username || undefined}>{profile.username || 'Мій кабінет'}</span>
              </>
            ) : 'Увійти'}
          </a>
        </nav>
        <div className={styles.currency}>
          <label htmlFor="display-currency">Валюта</label>
          <select id="display-currency" title="Валюта підсумків" value={currency} onChange={(event) => {
            const value = event.target.value;
            if (isCurrency(value)) onCurrencyChange(value);
          }}>
            {currencies.map(([code, name]) => <option key={code} value={code} title={name}>{code}</option>)}
          </select>
        </div>
      </div>
    </header>
  );
}
