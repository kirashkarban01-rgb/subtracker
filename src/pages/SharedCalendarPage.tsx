import { parseISO } from 'date-fns';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { SharedCalendar } from '../types/calendar';
import { AccountStatus } from './AccountPage';
import CalendarView from './CalendarView';

const uuidPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

type ViewState =
  | { status: 'loading' | 'missing' | 'error' }
  | { status: 'ready'; calendar: SharedCalendar };

export default function SharedCalendarPage({ token }: { token: string }) {
  const [state, setState] = useState<ViewState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const validToken = uuidPattern.test(token);

  useEffect(() => {
    const client = supabase;
    if (!client || !validToken) return;
    const controller = new AbortController();
    let fetching = false;

    const refresh = async () => {
      if (fetching || document.hidden) return;
      fetching = true;
      try {
        const { data, error } = await client.rpc('read_shared_calendar', { share_token: token })
          .abortSignal(controller.signal);
        if (controller.signal.aborted) return;
        if (error) throw error;
        setState(data ? { status: 'ready', calendar: data } : { status: 'missing' });
      } catch {
        if (!controller.signal.aborted) setState({ status: 'error' });
      } finally {
        fetching = false;
      }
    };

    void refresh();
    const timer = window.setInterval(refresh, 30_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [token, validToken, attempt]);

  if (state.status === 'ready') {
    return <CalendarView month={parseISO(state.calendar.month)} events={state.calendar.events}
      showAmounts={state.calendar.includeAmounts} />;
  }

  return (
    <AccountStatus>
      <h1>Спільний календар списань</h1>
      {!validToken || state.status === 'missing' ? <p>Посилання на календар недійсне або вимкнене.</p> :
        !supabase || state.status === 'error' ? (
          <>
            <p role="alert">Не вдалося завантажити календар.</p>
            {supabase && <button type="button" onClick={() => {
              setState({ status: 'loading' });
              setAttempt(attempt + 1);
            }}>Спробувати ще раз</button>}
          </>
        ) : <p role="status">Завантажуємо календар…</p>}
    </AccountStatus>
  );
}
