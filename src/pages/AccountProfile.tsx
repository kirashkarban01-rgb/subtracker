import { useId, useState, type ChangeEvent, type FormEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import ProfileAvatar from '../components/ProfileAvatar/ProfileAvatar';
import { supabase } from '../lib/supabase';
import { avatarBucket, avatarPath, avatars, readAccountProfile, type AccountProfileData } from '../utils/accountProfile';
import { avatarTypes, maxAvatarBytes, prepareProfilePhoto } from '../utils/profilePhoto';
import styles from './AccountPage.module.scss';

interface DraftPhoto {
  id: string;
  blob: Blob;
  preview: string;
  uploaded: boolean;
}

const maxNameLength = 32;
const validName = /^[\p{L}\p{M}\p{N} ._-]+$/u;

export default function AccountProfile({ user, photoUrl }: { user: User; photoUrl?: string }) {
  const nameId = useId();
  const saved = readAccountProfile(user);
  const [draft, setDraft] = useState<AccountProfileData | null>(null);
  const [draftPhoto, setDraftPhoto] = useState<DraftPhoto | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error' | 'name'; text: string } | null>(null);
  const profile = draft ?? saved;
  const username = profile.username.trim();
  const changed = username !== saved.username || profile.avatarId !== saved.avatarId || profile.photoId !== saved.photoId;
  const preview = draftPhoto?.preview ?? (profile.photoId ? photoUrl : undefined);

  const editProfile = (next: AccountProfileData) => {
    setDraft(next);
    setFeedback(null);
  };

  const choosePhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file || busy || preparing) return;
    if (!avatarTypes.includes(file.type) || file.size > maxAvatarBytes) {
      setFeedback({ kind: 'error', text: 'Оберіть фото у форматі JPG, PNG або WebP розміром до 10 МБ.' });
      return;
    }

    setFeedback(null);
    setPreparing(true);
    try {
      const photo = await prepareProfilePhoto(file);
      const id = crypto.randomUUID();
      setDraftPhoto({ ...photo, id, uploaded: false });
      setDraft({ ...profile, photoId: id });
    } catch {
      setFeedback({ kind: 'error', text: 'Не вдалося відкрити фото. Спробуйте інший файл.' });
    } finally {
      setPreparing(false);
    }
  };

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || busy || preparing || !changed) return;

    if (username && (username.length < 2 || username.length > maxNameLength
      || !validName.test(username) || !/[\p{L}\p{N}]/u.test(username))) {
      setFeedback({ kind: 'name', text: 'Введіть 2–32 символи. Дозволені літери, цифри, пробіли, крапка, дефіс і підкреслення.' });
      return;
    }

    const storage = supabase.storage.from(avatarBucket);
    const photoChanged = profile.photoId !== saved.photoId;
    setFeedback(null);
    setBusy(true);
    try {
      if (draftPhoto && !draftPhoto.uploaded) {
        const { error } = await storage.upload(avatarPath(user.id, draftPhoto.id), draftPhoto.blob, {
          contentType: 'image/jpeg',
        });
        if (error) {
          setFeedback({ kind: 'error', text: 'Не вдалося завантажити фото. Спробуйте ще раз.' });
          return;
        }
        setDraftPhoto({ ...draftPhoto, uploaded: true });
      }

      const { error } = await supabase.auth.updateUser({
        data: {
          ...(username !== saved.username && { subtracker_username: username || null }),
          ...(profile.avatarId !== saved.avatarId && { subtracker_avatar: profile.avatarId }),
          ...(photoChanged && { subtracker_avatar_photo: profile.photoId }),
        },
      });
      if (error) throw error;

      setDraft(null);
      setDraftPhoto(null);
      setFeedback({ kind: 'success', text: 'Профіль збережено.' });

      if (photoChanged && saved.photoId) {
        void storage.remove([avatarPath(user.id, saved.photoId)]);
      }
    } catch {
      setFeedback({ kind: 'error', text: 'Не вдалося зберегти профіль. Спробуйте ще раз.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className={`${styles.form} ${styles.profileForm}`} onSubmit={saveProfile}>
      <div className={styles.profileSummary}>
        <ProfileAvatar avatarId={profile.avatarId} photoUrl={preview} size="preview" />
        <div>
          <strong>{saved.username || 'Ваш профіль'}</strong>
          <p>{user.email}</p>
        </div>
      </div>

      <label htmlFor={nameId}>
        Ім’я користувача
        <input id={nameId} type="text" autoComplete="nickname" value={profile.username}
          maxLength={maxNameLength} disabled={busy || preparing} aria-invalid={feedback?.kind === 'name'}
          aria-describedby={feedback?.kind === 'name' ? nameId + '-error' : undefined}
          onChange={(event) => editProfile({ ...profile, username: event.target.value })} />
      </label>
      {feedback?.kind === 'name' && <p id={nameId + '-error'} className={styles.error} role="alert">{feedback.text}</p>}

      <fieldset className={styles.avatarField} disabled={busy || preparing}>
        <legend>Іконка профілю</legend>
        <div className={styles.avatarOptions}>
          {avatars.map((avatar) => (
            <label key={avatar.id}>
              <input type="radio" name="profile-avatar" value={avatar.id}
                checked={!profile.photoId && profile.avatarId === avatar.id} onChange={() => {
                  setDraftPhoto(null);
                  editProfile({ ...profile, avatarId: avatar.id, photoId: null });
                }} />
              <span className={styles.avatarOption}>
                <ProfileAvatar avatarId={avatar.id} />
                {avatar.label}
              </span>
            </label>
          ))}
        </div>
        <label className={styles.photoPicker}>
          Фото з пристрою
          <input type="file" accept={avatarTypes.join(',')} onChange={choosePhoto} />
        </label>
        {preparing && <p className={styles.photoHint} role="status">Готуємо фото…</p>}
        {draftPhoto && !busy && <p className={styles.photoHint}>Попередній перегляд готовий. Збережіть профіль, щоб застосувати фото.</p>}
      </fieldset>

      <div className={styles.actions}>
        <button type="submit" disabled={busy || preparing || !changed}>
          {busy ? 'Зберігаємо…' : 'Зберегти профіль'}
        </button>
      </div>
      {feedback?.kind === 'error' && <p className={styles.error} role="alert">{feedback.text}</p>}
      {feedback?.kind === 'success' && <p role="status">{feedback.text}</p>}
    </form>
  );
}
