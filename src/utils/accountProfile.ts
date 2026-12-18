import type { User } from '@supabase/supabase-js';

export const avatars = [
  { id: 'star', symbol: '✦', label: 'Зірка' },
  { id: 'moon', symbol: '☾', label: 'Місяць' },
  { id: 'music', symbol: '♫', label: 'Музика' },
  { id: 'bolt', symbol: 'ϟ', label: 'Блискавка' },
  { id: 'flower', symbol: '✿', label: 'Квітка' },
  { id: 'diamond', symbol: '◆', label: 'Ромб' },
] as const;

export type AvatarId = (typeof avatars)[number]['id'];

export interface AccountProfileData {
  username: string;
  avatarId: AvatarId;
  photoId: string | null;
}

export const avatarBucket = 'subtracker-avatars';

export function avatarPath(userId: string, photoId: string) {
  return `${userId}/${photoId}.jpg`;
}

export function readAccountProfile(user: User): AccountProfileData {
  const metadata = user.user_metadata;
  const photoId: unknown = metadata.subtracker_avatar_photo;

  return {
    username: typeof metadata.subtracker_username === 'string' ? metadata.subtracker_username : '',
    avatarId: avatars.find(({ id }) => id === metadata.subtracker_avatar)?.id ?? avatars[0].id,
    photoId: typeof photoId === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(photoId)
      ? photoId
      : null,
  };
}
