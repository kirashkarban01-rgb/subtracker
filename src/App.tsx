import { lazy, Suspense, useContext, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import Header from './components/Header/Header';
import { useCloudSubscriptions } from './hooks/useCloudSubscriptions';
import { useExchangeRates } from './hooks/useExchangeRates';
import { useProfilePhoto } from './hooks/useProfilePhoto';
import { useSubscriptions } from './hooks/useSubscriptions';
import { supabase } from './lib/supabase';
import AccountPage, { AccountStatus } from './pages/AccountPage';
import { sharedCalendarPrefix } from './pages/calendarShareUrl';
import type { SubscriptionStore } from './types/subscription';
import { readAccountProfile } from './utils/accountProfile';
import { CurrencyContext, readCurrency, storeCurrency, type Currency } from './utils/currency';
import styles from './App.module.scss';

const HomePage = lazy(() => import('./pages/HomePage'));
const CalendarPage = lazy(() => import('./pages/CalendarPage'));
const SharedCalendarPage = lazy(() => import('./pages/SharedCalendarPage'));

function Workspace({ view, store, userId }: { view: string; store: SubscriptionStore; userId?: string }) {
  const currency = useContext(CurrencyContext);
  const exchange = useExchangeRates(store.subscriptions.some((subscription) =>
    Boolean(subscription.currency && subscription.currency !== currency),
  ));

  return (
    <>
      <div className={styles.view} hidden={view !== '#subscriptions'}>
        <Suspense fallback={<AccountStatus><p role="status">Завантажуємо підписки…</p></AccountStatus>}>
          <HomePage {...store} exchange={exchange} />
        </Suspense>
      </div>
      <div className={styles.view} hidden={view !== '#calendar'}>
        <Suspense fallback={<AccountStatus><p role="status">Завантажуємо календар…</p></AccountStatus>}>
          <CalendarPage subscriptions={store.subscriptions} userId={userId} exchange={exchange} />
        </Suspense>
      </div>
    </>
  );
}

function LocalWorkspace({ view }: { view: string }) {
  const store = useSubscriptions();
  return <Workspace view={view} store={store} />;
}

function CloudWorkspace({ view, userId }: { view: string; userId: string }) {
  const { state, reload, ...actions } = useCloudSubscriptions(userId);

  if (state.status === 'ready') {
    return <Workspace view={view} userId={userId} store={{ ...actions, subscriptions: state.subscriptions }} />;
  }

  return (
    <div hidden={view === '#account'}>
      <AccountStatus>
        {state.status === 'loading' ? <p role="status">Завантажуємо підписки…</p> : (
          <>
            <p role="alert">Не вдалося завантажити підписки.</p>
            <button type="button" onClick={reload}>Спробувати ще раз</button>
          </>
        )}
      </AccountStatus>
    </div>
  );
}

function currentView() {
  const hash = window.location.hash;
  return hash === '#calendar' || hash === '#account' || hash.startsWith(sharedCalendarPrefix)
    ? hash
    : '#subscriptions';
}

export default function App() {
  const [view, setView] = useState(currentView);
  const [currency, setCurrency] = useState(readCurrency);
  const [session, setSession] = useState<Session | null>(null);
  const [checkingSession, setCheckingSession] = useState(Boolean(supabase));
  const isShared = view.startsWith(sharedCalendarPrefix);
  const profile = session && !isShared ? readAccountProfile(session.user) : null;
  const photoUrl = useProfilePhoto(session?.user.id, profile?.photoId);

  useEffect(() => {
    const updateView = () => setView(currentView());
    window.addEventListener('hashchange', updateView);
    return () => window.removeEventListener('hashchange', updateView);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setCheckingSession(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  const changeCurrency = (nextCurrency: Currency) => {
    setCurrency(nextCurrency);
    storeCurrency(nextCurrency);
  };

  if (isShared) {
    const token = view.slice(sharedCalendarPrefix.length);
    return (
      <Suspense fallback={<AccountStatus><p role="status">Завантажуємо календар…</p></AccountStatus>}>
        <SharedCalendarPage key={token} token={token} />
      </Suspense>
    );
  }

  return (
    <CurrencyContext value={currency}>
      <Header view={view} profile={profile} photoUrl={photoUrl} currency={currency} onCurrencyChange={changeCurrency} />
      {checkingSession ? <AccountStatus><p role="status">Перевіряємо сеанс…</p></AccountStatus> : (
        <>
          {session
            ? <CloudWorkspace key={session.user.id} view={view} userId={session.user.id} />
            : <LocalWorkspace view={view} />}
          {view === '#account' && <div className={styles.view}><AccountPage session={session} photoUrl={photoUrl} /></div>}
        </>
      )}
    </CurrencyContext>
  );
}
