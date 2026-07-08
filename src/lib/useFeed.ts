import { useCallback, useEffect, useState } from 'react';
import type { Folder, ThreadPost } from '../types';
import { fetchFeed } from './api';
import type { StoredSession } from './store';

export interface FeedState {
  posts: ThreadPost[];
  loading: boolean;
  loadingMore: boolean;
  demo: boolean;
  reason?: string;
  hasMore: boolean;
  reload: () => void;
  loadMore: () => void;
}

// `folder` and `session` are stable references from the store (the folder is an
// element of the persisted `folders` array; the session is `state.session`).
// Their identity only changes on a real change — switching folder, adding /
// removing one, connecting or logging out — so depending on the objects
// directly reloads exactly when it should and never on incidental store
// updates like toggling images.
export function useFeed(folder: Folder, session: StoredSession | null): FeedState {
  const [posts, setPosts] = useState<ThreadPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [demo, setDemo] = useState(false);
  const [reason, setReason] = useState<string | undefined>();
  const [cursor, setCursor] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetchFeed(folder, session);
    setPosts(res.posts);
    setDemo(res.demo);
    setReason(res.reason);
    setCursor(res.nextCursor ?? null);
    setLoading(false);
  }, [folder, session]);

  useEffect(() => {
    load();
  }, [load]);

  const loadMore = useCallback(async () => {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    const res = await fetchFeed(folder, session, cursor);
    setPosts((prev) => [...prev, ...res.posts]);
    setCursor(res.nextCursor ?? null);
    setLoadingMore(false);
  }, [cursor, loadingMore, folder, session]);

  return {
    posts,
    loading,
    loadingMore,
    demo,
    reason,
    hasMore: Boolean(cursor),
    reload: load,
    loadMore,
  };
}
