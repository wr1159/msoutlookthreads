import type { VercelRequest, VercelResponse } from '@vercel/node';
import type {
  FeedResponse,
  FolderKind,
  ThreadImage,
  ThreadPost,
} from '../src/types';

// ---------------------------------------------------------------------------
// SELF-CONTAINED serverless function.
//
// This file intentionally has NO runtime imports from outside `api/` (only
// type-only imports, which the compiler erases). Vercel compiles each API file
// to an ESM `.js` and keeps extensionless import specifiers; Node's ESM loader
// then can't resolve a cross-directory `../src/...` import at runtime
// (ERR_MODULE_NOT_FOUND). Keeping everything the function needs in one file
// avoids that entirely. Demo-data fallback lives on the client.
//
// All of the fragile, reverse-engineered Threads private-API logic is below.
// Meta does not publish a "home timeline" API; this replays the same GraphQL
// query the threads.com web app uses for the "For You" feed. The only durable
// credential is the user's cookie — the short-lived lsd / fb_dtsg / actor-id
// tokens are fetched fresh from the logged-in home page on each call.
//
// Captured 2026-07 from a live session; the doc_id / friendly name / relay
// provider flags rotate over time and are the most likely things to break.
// ---------------------------------------------------------------------------

const IG_APP_ID = '238260118697367';
const ASBD_ID = '359341';
const HOME = 'https://www.threads.com/';
const GRAPHQL = 'https://www.threads.com/graphql/query';

const HOME_DOC_ID = '27521629344123849';
const HOME_FRIENDLY = 'BarcelonaFeedDirectQuery';
const HOME_ROOT_FIELD = 'xdt_api__v1__feed__text_post_app_timeline__connection';

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

// Relay provider flags the persisted feed query expects. Missing ones cause a
// GraphQL "execution error", so we send the full captured set.
const RELAY_PROVIDERS: Record<string, boolean> = {
  __relay_internal__pv__BarcelonaIsLoggedInrelayprovider: true,
  __relay_internal__pv__BarcelonaHasDearAlgoConsumptionrelayprovider: true,
  __relay_internal__pv__BarcelonaHasEventBadgerelayprovider: false,
  __relay_internal__pv__BarcelonaGenAIRepliesEnabledrelayprovider: true,
  __relay_internal__pv__BarcelonaIsSearchDiscoveryEnabledrelayprovider: false,
  __relay_internal__pv__BarcelonaHasCommunitiesrelayprovider: true,
  __relay_internal__pv__BarcelonaHasGameScoreSharerelayprovider: true,
  __relay_internal__pv__BarcelonaHasPublicViewCountCardrelayprovider: true,
  __relay_internal__pv__BarcelonaHasCommunityEntityCardrelayprovider: true,
  __relay_internal__pv__BarcelonaHasScorecardCommunityrelayprovider: true,
  __relay_internal__pv__BarcelonaHasSportTeamAllegianceCardrelayprovider: true,
  __relay_internal__pv__BarcelonaHasMusicrelayprovider: true,
  __relay_internal__pv__BarcelonaHasNewspaperLinkStylerelayprovider: false,
  __relay_internal__pv__BarcelonaMessagingHasGroupChatsrelayprovider: true,
  __relay_internal__pv__BarcelonaHasPodcastTextFragmentsrelayprovider: false,
  __relay_internal__pv__BarcelonaShouldFulfillLightboxQueryrelayprovider: false,
  __relay_internal__pv__BarcelonaHasMessagingrelayprovider: true,
  __relay_internal__pv__BarcelonaHasViewerRepliedrelayprovider: true,
  __relay_internal__pv__BarcelonaHasPrivateRepliesDeprecationrelayprovider: true,
  __relay_internal__pv__BarcelonaHasGhostPostEmojiActivationrelayprovider: false,
  __relay_internal__pv__BarcelonaOptionalCookiesEnabledrelayprovider: true,
  __relay_internal__pv__BarcelonaHasDearAlgoWebProductionrelayprovider: false,
  __relay_internal__pv__BarcelonaHasWebFaviconsrelayprovider: false,
  __relay_internal__pv__BarcelonaIsCrawlerrelayprovider: false,
  __relay_internal__pv__BarcelonaHasCommunityTopContributorsrelayprovider: false,
  __relay_internal__pv__BarcelonaCanSeeSponsoredContentrelayprovider: false,
  __relay_internal__pv__BarcelonaShouldShowFediverseM075Featuresrelayprovider: true,
  __relay_internal__pv__BarcelonaIsInternalUserrelayprovider: false,
};

interface FetchResult {
  posts: ThreadPost[];
  nextCursor?: string | null;
}
interface Tokens {
  lsd: string;
  dtsg: string;
  av: string;
}

function readCookie(cookie: string, name: string): string | undefined {
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? m[1] : undefined;
}

/** jazoest = "2" + sum of char codes of fb_dtsg (Meta's client-side algorithm). */
function jazoest(dtsg: string): string {
  let sum = 0;
  for (let i = 0; i < dtsg.length; i++) sum += dtsg.charCodeAt(i);
  return `2${sum}`;
}

/** Load the logged-in home page and scrape fresh request tokens from it. */
async function fetchTokens(cookie: string): Promise<Tokens> {
  const res = await fetch(HOME, {
    headers: { cookie, 'user-agent': USER_AGENT, accept: 'text/html' },
  });
  if (!res.ok) throw new Error(`Threads home returned ${res.status}`);
  const html = await res.text();

  const pick = (re: RegExp) => html.match(re)?.[1];
  const lsd = pick(/"LSD",\[\],\{"token":"([^"]+)"/);
  const dtsg =
    pick(/"DTSGInitialData",\[\],\{"token":"([^"]+)"/) ??
    pick(/"dtsg":\{"token":"([^"]+)"/);
  const av =
    pick(/"NON_FACEBOOK_USER_ID":"?(\d+)"?/) ??
    pick(/"IG_USER_EID":"(\d+)"/) ??
    pick(/"actorID":"(\d+)"/) ??
    pick(/"viewerId":"(\d+)"/);

  if (!lsd || !dtsg) {
    throw new Error('Not logged in — session cookie is missing or expired.');
  }
  return { lsd, dtsg, av: av ?? '' };
}

async function graphql(
  cookie: string,
  tokens: Tokens,
  variables: Record<string, unknown>,
): Promise<any> {
  const body = new URLSearchParams({
    av: tokens.av,
    __a: '1',
    __comet_req: '29',
    dpr: '1',
    fb_dtsg: tokens.dtsg,
    jazoest: jazoest(tokens.dtsg),
    lsd: tokens.lsd,
    fb_api_caller_class: 'RelayModern',
    fb_api_req_friendly_name: HOME_FRIENDLY,
    server_timestamps: 'true',
    doc_id: HOME_DOC_ID,
    variables: JSON.stringify(variables),
  });

  const res = await fetch(GRAPHQL, {
    method: 'POST',
    headers: {
      cookie,
      'user-agent': USER_AGENT,
      'content-type': 'application/x-www-form-urlencoded',
      accept: '*/*',
      origin: 'https://www.threads.com',
      referer: HOME,
      'x-ig-app-id': IG_APP_ID,
      'x-fb-lsd': tokens.lsd,
      'x-csrftoken': readCookie(cookie, 'csrftoken') ?? '',
      'x-fb-friendly-name': HOME_FRIENDLY,
      'x-root-field-name': HOME_ROOT_FIELD,
      'x-asbd-id': ASBD_ID,
      'sec-fetch-site': 'same-origin',
      'sec-fetch-mode': 'cors',
      'sec-fetch-dest': 'empty',
    },
    body,
  });
  if (!res.ok) throw new Error(`Threads GraphQL returned ${res.status}`);
  const json = await res.json();
  if (json?.errors?.length) {
    throw new Error(`Threads GraphQL error: ${json.errors[0]?.message ?? 'unknown'}`);
  }
  return json;
}

// --- normalization --------------------------------------------------------

function pickImages(node: any): ThreadImage[] {
  const out: ThreadImage[] = [];
  // For a single image, `candidates` are just resolutions of one photo, so we
  // take the largest (first). Carousels list each photo separately.
  const best = (n: any) => {
    const c = n?.image_versions2?.candidates;
    if (Array.isArray(c) && c[0]?.url) {
      out.push({ url: c[0].url, width: c[0].width, height: c[0].height });
    }
  };
  if (Array.isArray(node?.carousel_media) && node.carousel_media.length) {
    node.carousel_media.forEach(best);
  } else {
    best(node);
  }
  return out;
}

/** Map one raw Threads "post" object to our stable ThreadPost, or null. */
export function normalizePost(post: any): ThreadPost | null {
  if (!post) return null;
  const user = post.user ?? {};
  const username: string = user.username ?? 'unknown';
  const code: string | undefined = post.code;
  const info = post.text_post_app_info ?? {};
  return {
    id: String(post.pk ?? post.id ?? code ?? Math.random()),
    author: {
      username,
      displayName: user.full_name || username,
      avatarUrl: user.profile_pic_url,
      verified: Boolean(user.is_verified),
    },
    text: post.caption?.text ?? '',
    createdAt: post.taken_at
      ? new Date(post.taken_at * 1000).toISOString()
      : new Date().toISOString(),
    likeCount: Number(post.like_count ?? 0),
    replyCount: Number(info.direct_reply_count ?? 0),
    repostCount: Number(info.repost_count ?? 0),
    images: pickImages(post),
    permalink: code
      ? `https://www.threads.com/@${username}/post/${code}`
      : `https://www.threads.com/@${username}`,
  };
}

/** Threads feed shape: data.feedData.edges[].node.text_post_app_thread.thread_items[].post */
function extractFeed(json: any): FetchResult {
  const conn =
    json?.data?.feedData ??
    json?.data?.xdt_api__v1__feed__text_post_app_timeline__connection ??
    Object.values(json?.data ?? {}).find((v: any) => v?.edges);
  const edges: any[] = conn?.edges ?? [];
  const posts: ThreadPost[] = [];
  for (const edge of edges) {
    const thread =
      edge?.node?.text_post_app_thread ?? edge?.node?.thread ?? edge?.node;
    const items: any[] = thread?.thread_items ?? [];
    const top = items[0]?.post; // first item is the top-level post
    const norm = normalizePost(top);
    if (norm) posts.push(norm);
  }
  const nextCursor = conn?.page_info?.has_next_page
    ? (conn?.page_info?.end_cursor ?? null)
    : null;
  return { posts, nextCursor };
}

function buildVariables(cursor?: string): Record<string, unknown> {
  return {
    data: {
      pagination_source: 'text_post_feed_threads',
      reason: cursor ? 'pagination' : 'cold_start_fetch',
    },
    variant: 'for_you',
    ...(cursor ? { after: cursor } : {}),
    ...RELAY_PROVIDERS,
  };
}

async function fetchHome(cookie: string, cursor?: string): Promise<FetchResult> {
  const tokens = await fetchTokens(cookie);

  // The cold-start page is small (~4 posts), so on the first load we chase the
  // cursor a couple more times to fill the inbox. "Load more" (cursor present)
  // fetches a single page.
  const maxPages = cursor ? 1 : 3;
  const posts: ThreadPost[] = [];
  let after = cursor;
  let nextCursor: string | null = null;

  for (let page = 0; page < maxPages; page++) {
    const json = await graphql(cookie, tokens, buildVariables(after));
    const result = extractFeed(json);
    posts.push(...result.posts);
    nextCursor = result.nextCursor ?? null;
    if (!nextCursor) break;
    after = nextCursor;
  }
  return { posts, nextCursor };
}

// --- handler --------------------------------------------------------------
//
// GET /api/feed?kind=home&cursor=<end_cursor>
//   x-threads-cookie   full Cookie header copied from the user's session
//
// On any failure we respond 200 with { posts: [], demo: true, reason }. The
// client then fills in bundled demo posts, so the UI always renders and the
// function stays free of any cross-file imports.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const kind = (asString(req.query.kind) ?? 'home') as FolderKind;
  const query = asString(req.query.query);
  const cursor = asString(req.query.cursor);

  const cookieHeader = req.headers['x-threads-cookie'];
  const cookie = Array.isArray(cookieHeader) ? cookieHeader[0] : cookieHeader;

  if (!cookie) {
    return demo(res, 'No Threads session provided — showing demo data.');
  }

  try {
    if (kind === 'profile') {
      throw new Error(
        `Live profile feeds aren't supported yet (@${query ?? ''}) — home feed only.`,
      );
    }
    if (kind === 'search') {
      throw new Error(
        `Live search isn't supported yet ("${query ?? ''}") — home feed only.`,
      );
    }

    const result = await fetchHome(cookie, cursor);
    if (!result.posts.length) {
      throw new Error('Threads returned no posts (session may be expired).');
    }
    return send(res, {
      posts: result.posts,
      nextCursor: result.nextCursor ?? null,
      demo: false,
    });
  } catch (err) {
    return demo(
      res,
      err instanceof Error
        ? `Live Threads fetch failed: ${err.message}`
        : 'Live Threads fetch failed.',
    );
  }
}

function asString(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

function send(res: VercelResponse, body: FeedResponse) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json(body);
}

function demo(res: VercelResponse, reason: string) {
  // Empty posts + demo flag; the client substitutes bundled demo data.
  send(res, { posts: [], nextCursor: null, demo: true, reason });
}
