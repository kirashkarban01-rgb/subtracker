import styles from './Header.module.scss';

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <span className={styles.logo}>SubTracker</span>
        <span className={styles.tagline}>Менеджер підписок та регулярних витрат</span>
      </div>
    </header>
  );
}
