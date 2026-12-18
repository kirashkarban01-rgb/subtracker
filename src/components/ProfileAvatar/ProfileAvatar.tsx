import { useState } from 'react';
import { avatars, type AvatarId } from '../../utils/accountProfile';
import styles from './ProfileAvatar.module.scss';

interface Props {
  avatarId: AvatarId;
  photoUrl?: string;
  size?: 'nav' | 'option' | 'preview';
}

export default function ProfileAvatar({ avatarId, photoUrl, size = 'option' }: Props) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const avatar = avatars.find(({ id }) => id === avatarId) ?? avatars[0];

  return (
    <span className={`${styles.avatar} ${styles[size]}`} data-avatar={avatarId} aria-hidden="true">
      {photoUrl && failedUrl !== photoUrl
        ? <img src={photoUrl} alt="" onError={() => setFailedUrl(photoUrl)} />
        : avatar.symbol}
    </span>
  );
}
