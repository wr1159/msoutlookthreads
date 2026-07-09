import type { FeedResponse, Folder } from '../types';
import { demoPosts } from './demoData';
import type { StoredSession } from './store';

// Client-side demo fallback. The serverless function keeps itself free of
// cross-file imports (so it bundles cleanly on Vercel) and therefore returns
// an EMPTY post list with demo:true when a live fetch fails or no session is
// present. The bundled demo posts live here on the client and are substituted
// in that case — as well as when the API is unreachable entirely (e.g. plain
// `vite dev` with no serverless runtime). A live cursor-based page can't be
// faked, so we only seed demo posts on the first page.
function withDemoPosts(reason: string, cursor?: string | null): FeedResponse {
  return {
    posts: cursor ? [] : demoPosts,
    nextCursor: null,
    demo: true,
    reason,
  };
}

// Thin client for our own /api/feed function. The stored Threads session is
// forwarded as request headers; the browser never talks to threads.net
// directly (CORS + we keep the cookie off cross-origin requests).

export async function fetchFeed(
  folder: Folder,
  session: StoredSession | null,
  cursor?: string | null,
): Promise<FeedResponse> {
  // Decorative "for show" folders (Drafts, Sent, …) are always empty.
  if (folder.kind === 'decorative') {
    return { posts: [], nextCursor: null, demo: false };
  }

  const params = new URLSearchParams({ kind: folder.kind });
  if (folder.query) params.set('query', folder.query);
  if (cursor) params.set('cursor', cursor);

  const headers: Record<string, string> = {};
  if (session) {
    headers['x-threads-cookie'] = session.cookie;
    if (session.headers && Object.keys(session.headers).length) {
      headers['x-threads-headers'] = JSON.stringify(session.headers);
    }
  }

  try {
    const res = await fetch(`/api/feed?${params.toString()}`, { headers });
    if (!res.ok) {
      // The function is designed to always return 200; a non-200 (often a 404
      // in `vite dev`, where /api isn't served) means the API is unreachable.
      return withDemoPosts(
        `API unavailable (${res.status}) — showing demo data.`,
        cursor,
      );
    }
    const body = (await res.json()) as FeedResponse;
    // The server returns demo:true with no posts (it can't import demo data);
    // fill in the bundled demo feed here so the UI always has content.
    if (body.demo && body.posts.length === 0) {
      return withDemoPosts(body.reason ?? 'Showing demo data.', cursor);
    }
    return body;
  } catch {
    return withDemoPosts('Could not reach the feed API — showing demo data.', cursor);
  }
}
