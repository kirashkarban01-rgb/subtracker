import { useEffect, useRef, useState } from 'react';
import { parseISO } from 'date-fns';
import { supabase } from '../lib/supabase';
import { sharedCalendarUrl } from './calendarShareUrl';
import styles from './CalendarPage.module.scss';

const monthFormat = new Intl.DateTimeFormat('uk-UA', { month: 'long', year: 'numeric' });

interface Props {
  userId?: string;
  month: string;
}

function ShareSettings({ userId, month }: { userId: string; month: string }) {
  const [share, setShare] = useState<{ token: string; include_amounts: boolean } | null>(null);
  const [includeAmounts, setIncludeAmounts] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean } | null>(null);
  const linkField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!supabase) return;
    const controller = new AbortController();
    void supabase.from('calendar_shares').select('token, include_amounts')
      .eq('user_id', userId).eq('month_start', month).abortSignal(controller.signal).maybeSingle()
      .then(({ data, error }) => {
        if (controller.signal.aborted) return;
        setLoadError(Boolean(error));
        setShare(data);
        setIncludeAmounts(data?.include_amounts ?? false);
        setLoading(false);
      });
    return () => controller.abort();
  }, [userId, month, attempt]);

  const save = async () => {
    if (!supabase || busy) return;
    setBusy(true);
    setFeedback(null);
    try {
      const { data: token, error } = await supabase.rpc('save_calendar_share', {
        selected_month: month,
        show_amounts: includeAmounts,
      });
      if (error || !token) throw new Error('Calendar share could not be saved');
      setShare({ token, include_amounts: includeAmounts });
      setFeedback({ text: share ? 'Налаштування збережено.' : 'Посилання створено.' });
    } catch {
      setFeedback({ text: 'Не вдалося зберегти посилання. Спробуйте ще раз.', error: true });
    } finally {
      setBusy(false);
    }
  };

  const revoke = async () => {
    if (!supabase || busy || !share) return;
    setBusy(true);
    setFeedback(null);
    try {
      const { error } = await supabase.from('calendar_shares').delete()
        .eq('user_id', userId).eq('token', share.token);
      if (error) throw error;
      setShare(null);
      setIncludeAmounts(false);
      setFeedback({ text: 'Посилання вимкнено.' });
    } catch {
      setFeedback({ text: 'Не вдалося вимкнути посилання. Спробуйте ще раз.', error: true });
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    if (!share) return;
    try {
      await navigator.clipboard.writeText(sharedCalendarUrl(share.token));
      setFeedback({ text: 'Посилання скопійовано.' });
    } catch {
      linkField.current?.focus();
      linkField.current?.select();
      setFeedback({ text: 'Скопіюйте виділене посилання.' });
    }
  };

  return (
    <div className={styles.shareSettings}>
      <p><strong>{monthFormat.format(parseISO(month))}</strong></p>
      <p>Будь-хто з посиланням може переглядати актуальні події цього місяця.</p>
      {loading ? <p role="status">Завантажуємо налаштування…</p> : loadError ? (
        <>
          <p role="alert">Не вдалося завантажити налаштування поширення.</p>
          <button type="button" onClick={() => {
            setLoading(true);
            setAttempt(attempt + 1);
          }}>Спробувати ще раз</button>
        </>
      ) : (
        <>
          <label className={styles.shareOption}>
            <input type="checkbox" checked={includeAmounts} disabled={busy}
              onChange={(event) => {
                setIncludeAmounts(event.target.checked);
                setFeedback(null);
              }} />
            Показувати суми списань
          </label>
          {share && (
            <label className={styles.shareUrl}>
              Посилання для перегляду
              <input ref={linkField} readOnly value={sharedCalendarUrl(share.token)} />
            </label>
          )}
          <div className={styles.shareActions}>
            {share && <button type="button" disabled={busy} onClick={copy}>Скопіювати посилання</button>}
            <button type="button" disabled={busy || share?.include_amounts === includeAmounts} onClick={save}>
              {share ? 'Зберегти налаштування' : 'Створити посилання'}
            </button>
            {share && <button type="button" disabled={busy} onClick={revoke}>Вимкнути посилання</button>}
          </div>
          {feedback && <p role={feedback.error ? 'alert' : 'status'}>{feedback.text}</p>}
        </>
      )}
    </div>
  );
}

export default function CalendarShareControls({ userId, month }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <div className={styles.share}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>Поділитися календарем</button>
      {open && (userId
        ? <ShareSettings userId={userId} month={month} />
        : <p>Щоб поділитися календарем, <a href="#account">увійдіть у кабінет</a>.</p>)}
    </div>
  );
}
