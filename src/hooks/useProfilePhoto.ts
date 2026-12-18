import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { avatarBucket, avatarPath } from '../utils/accountProfile';

export function useProfilePhoto(userId?: string, photoId?: string | null) {
  const path = userId && photoId ? avatarPath(userId, photoId) : null;
  const [photo, setPhoto] = useState<{ path: string; url: string } | null>(null);

  useEffect(() => {
    if (!supabase || !path) return;
    const request = new AbortController();
    let url: string | undefined;

    void supabase.storage.from(avatarBucket).download(path, {}, { signal: request.signal }).then(({ data, error }) => {
      if (request.signal.aborted || error || !data) return;
      url = URL.createObjectURL(data);
      setPhoto({ path, url });
    });

    return () => {
      request.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [path]);

  return photo?.path === path ? photo?.url : undefined;
}
