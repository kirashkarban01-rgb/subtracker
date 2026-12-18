import { useState, type FormEvent, type ReactNode } from 'react';
import type { AuthError, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import AccountProfile from './AccountProfile';
import styles from './AccountPage.module.scss';

function errorMessage(error: AuthError) {
  switch (error.code) {
    case 'invalid_credentials': return 'Перевірте електронну пошту й пароль.';
    case 'email_not_confirmed': return 'Підтвердьте електронну пошту за посиланням із листа.';
    case 'user_already_exists': return 'Для цієї адреси вже створено акаунт. Спробуйте увійти.';
    case 'weak_password': return 'Пароль не відповідає вимогам. Спробуйте довший пароль.';
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit': return 'Забагато спроб. Зачекайте й повторіть пізніше.';
    default: return 'Не вдалося виконати дію. Спробуйте ще раз.';
  }
}

export function AccountStatus({ children }: { children: ReactNode }) {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        {children}
      </section>
    </main>
  );
}

export default function AccountPage({ session, photoUrl }: { session: Session | null; photoUrl?: string }) {
  const [registering, setRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'notice'; text: string } | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || busy) return;

    setFeedback(null);
    setBusy(true);
    try {
      const credentials = { email: email.trim(), password };
      const { data, error } = registering
        ? await supabase.auth.signUp(credentials)
        : await supabase.auth.signInWithPassword(credentials);

      if (error) {
        setFeedback({ kind: 'error', text: errorMessage(error) });
      } else {
        setPassword('');
        if (registering && !data.session) {
          setRegistering(false);
          setFeedback({
            kind: 'notice',
            text: 'Якщо надійде лист із підтвердженням, відкрийте посилання в ньому, щоб активувати акаунт.',
          });
        }
      }
    } catch {
      setFeedback({ kind: 'error', text: 'Не вдалося підключитися. Спробуйте ще раз.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase || busy) return;

    setFeedback(null);
    setBusy(true);
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) throw error;
      setEmail('');
      setPassword('');
      setRegistering(false);
    } catch {
      setFeedback({ kind: 'error', text: 'Не вдалося вийти. Спробуйте ще раз.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AccountStatus>
      <h1>Особистий кабінет</h1>
      {!supabase ? (
        <p>Вхід стане доступним після підключення Supabase. Підписки гостя зберігаються в цьому браузері.</p>
      ) : session ? (
        <>
          <AccountProfile key={session.user.id} user={session.user} photoUrl={photoUrl} />
          <div className={styles.actions}>
            <a href="#subscriptions">Мої підписки</a>
            <button type="button" className={styles.secondary} disabled={busy} onClick={handleSignOut}>
              Вийти
            </button>
          </div>
        </>
      ) : (
        <>
          <p>Увійдіть, щоб переглядати свої підписки й календар на різних пристроях.</p>
          <form className={styles.form} onSubmit={handleSubmit}>
            <label>
              Електронна пошта
              <input type="email" autoComplete="email" required disabled={busy} value={email}
                onChange={(event) => setEmail(event.target.value)} />
            </label>
            <label>
              Пароль
              <input type="password" autoComplete={registering ? 'new-password' : 'current-password'}
                required disabled={busy} value={password}
                onChange={(event) => setPassword(event.target.value)} />
            </label>
            <div className={styles.actions}>
              <button type="submit" disabled={busy}>
                {registering ? 'Зареєструватися' : 'Увійти'}
              </button>
              <button type="button" className={styles.secondary} disabled={busy} onClick={() => {
                setRegistering(!registering);
                setPassword('');
                setFeedback(null);
              }}>
                {registering ? 'Вже маю акаунт' : 'Створити акаунт'}
              </button>
            </div>
          </form>
        </>
      )}
      {feedback?.kind === 'error' && <p className={styles.error} role="alert">{feedback.text}</p>}
      {feedback?.kind === 'notice' && <p role="status">{feedback.text}</p>}
    </AccountStatus>
  );
}
