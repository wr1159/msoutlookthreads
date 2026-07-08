import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { FeedResponse, FolderKind } from '../src/types';
import { demoPosts } from '../src/lib/demoData';
import {
  fetchHome,
  fetchProfile,
  fetchSearch,
  type FetchResult,
  type UpstreamAuth,
} from './_threads';

// GET /api/feed?kind=home|profile|search&query=<user-or-text>&cursor=<max_id>
//
// Auth is passed from the browser as headers (never persisted server-side):
//   x-threads-cookie   full Cookie header copied from the user's session
//   x-threads-headers  optional JSON of extra headers (csrf/lsd) from the paste
//
// On ANY failure we respond 200 with bundled demo data + demo:true so the
// Outlook UI always has something to render. This is intentional — see plan.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const kind = (asString(req.query.kind) ?? 'home') as FolderKind;
  const query = asString(req.query.query);
  const cursor = asString(req.query.cursor);

  const cookie = req.headers['x-threads-cookie'];
  const cookieStr = Array.isArray(cookie) ? cookie[0] : cookie;

  // Demo mode / no session → serve sample feed, no upstream call.
  if (!cookieStr) {
    return send(res, {
      posts: demoPosts,
      nextCursor: null,
      demo: true,
      reason: 'No Threads session provided — showing demo data.',
    });
  }

  let extraHeaders: Record<string, string> | undefined;
  const rawHeaders = req.headers['x-threads-headers'];
  const rawHeadersStr = Array.isArray(rawHeaders) ? rawHeaders[0] : rawHeaders;
  if (rawHeadersStr) {
    try {
      extraHeaders = JSON.parse(rawHeadersStr);
    } catch {
      /* ignore malformed extra headers */
    }
  }

  const auth: UpstreamAuth = { cookie: cookieStr, headers: extraHeaders };

  try {
    let result: FetchResult;
    if (kind === 'profile') {
      if (!query) throw new Error('Profile folder is missing a username.');
      result = await fetchProfile(auth, query.replace(/^@/, ''));
    } else if (kind === 'search') {
      if (!query) throw new Error('Search folder is missing a query.');
      result = await fetchSearch(auth, query);
    } else {
      result = await fetchHome(auth, cursor);
    }

    if (!result.posts.length) {
      throw new Error('Threads returned no posts (session may be expired).');
    }

    return send(res, {
      posts: result.posts,
      nextCursor: result.nextCursor ?? null,
      demo: false,
    });
  } catch (err) {
    return send(res, {
      posts: demoPosts,
      nextCursor: null,
      demo: true,
      reason:
        err instanceof Error
          ? `Live Threads fetch failed: ${err.message}`
          : 'Live Threads fetch failed.',
    });
  }
}

function asString(v: string | string[] | undefined): string | undefined {
  if (Array.isArray(v)) return v[0];
  return v;
}

function send(res: VercelResponse, body: FeedResponse) {
  // Never cache: feeds are per-user and time-sensitive.
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json(body);
}
