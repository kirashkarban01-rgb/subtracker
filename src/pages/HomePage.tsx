import styles from './HomePage.module.scss';

export default function HomePage() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>SubTracker</h1>
      <p className={styles.subtitle}>Менеджер підписок та регулярних витрат</p>
    </main>
  );
}