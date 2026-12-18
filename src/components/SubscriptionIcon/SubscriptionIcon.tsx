import netflix from '../../assets/brands/netflix.png';
import spotify from '../../assets/brands/spotify.png';
import styles from './SubscriptionIcon.module.scss';

const brands = {
  netflix,
  spotify,
};

export default function SubscriptionIcon({ name }: { name: string }) {
  const brand = name.trim().toLowerCase().split(/[\s\p{Pd}:/]+/u, 1)[0];

  return (
    <span className={styles.icon} aria-hidden="true">
      {brand === 'netflix' || brand === 'spotify'
        ? <img src={brands[brand]} alt="" width={18} height={18} />
        : <span className={styles.generic} />}
    </span>
  );
}
