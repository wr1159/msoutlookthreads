// Parses whatever the user pastes into the login box into a usable Threads
// session. Supports three input flavors:
//   1. "Copy as cURL"  (DevTools → Network → right-click → Copy → Copy as cURL)
//   2. "Copy as fetch"  (…Copy → Copy as fetch / Copy as Node.js fetch)
//   3. a raw cookie string  ("sessionid=...; ds_user_id=...; csrftoken=...")
//
// The cURL / fetch paths are the important ones: the request they describe
// carries the full `Cookie` header — including the httpOnly `sessionid` that
// no page script or bookmarklet can read. We pull the cookie plus a few useful
// headers back out of that text.

export interface ParsedSession {
  /** normalized Cookie header value */
  cookie: string;
  /** whitelisted extra headers worth replaying (csrf, app id, lsd, …) */
  headers: Record<string, string>;
  /** number of cookie pairs found */
  cookieCount: number;
  /** whether an Instagram/Threads sessionid is present */
  hasSession: boolean;
  /** ds_user_id value, if present (numeric account id) */
  userId?: string;
}

// Extra request headers we bother forwarding upstream if we can find them.
const INTERESTING_HEADERS = [
  'x-csrftoken',
  'x-ig-app-id',
  'x-ig-www-claim',
  'x-fb-lsd',
  'x-asbd-id',
];

function collectHeaders(input: string): Record<string, string> {
  const headers: Record<string, string> = {};

  // cURL:  -H 'name: value'   or   --header "name: value"
  const curlHeader = /(?:-H|--header)\s+(['"])([\s\S]*?)\1/g;
  for (const m of input.matchAll(curlHeader)) {
    const idx = m[2].indexOf(':');
    if (idx === -1) continue;
    const name = m[2].slice(0, idx).trim().toLowerCase();
    const value = m[2].slice(idx + 1).trim();
    if (name) headers[name] = value;
  }

  // cURL cookie shorthand: -b 'value' / --cookie 'value'
  const curlCookie = /(?:-b|--cookie)\s+(['"])([\s\S]*?)\1/g;
  for (const m of input.matchAll(curlCookie)) {
    headers['cookie'] = m[2].trim();
  }

  // fetch:  "name": "value"   (headers object). Only override if not already set
  // by a cURL match, so cURL stays authoritative when both somehow appear.
  const fetchHeader = /["']([\w-]+)["']\s*:\s*["']([\s\S]*?)["']/g;
  for (const m of input.matchAll(fetchHeader)) {
    const name = m[1].toLowerCase();
    if (!(name in headers)) headers[name] = m[2];
  }

  return headers;
}

function readPair(cookie: string, name: string): string | undefined {
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? m[1] : undefined;
}

/** Returns a ParsedSession, or null if no cookie could be found. */
export function parseSession(inputRaw: string): ParsedSession | null {
  const input = inputRaw.trim();
  if (!input) return null;

  const headers = collectHeaders(input);
  let cookie = headers['cookie'];

  // Raw-cookie fallback: the whole paste is just the cookie string.
  if (!cookie) {
    const stripped = input.replace(/^cookie:\s*/i, '').replace(/^['"]|['"]$/g, '');
    if (/(?:^|;\s*)[\w.-]+=/.test(stripped) && !/\s-H\s|fetch\s*\(/.test(input)) {
      cookie = stripped;
    }
  }

  if (!cookie) return null;
  cookie = cookie.trim();

  // Keep only the useful extra headers (drop cookie + everything else).
  const extra: Record<string, string> = {};
  for (const name of INTERESTING_HEADERS) {
    if (headers[name]) extra[name] = headers[name];
  }

  const pairs = cookie.split(';').map((p) => p.trim()).filter(Boolean);

  return {
    cookie,
    headers: extra,
    cookieCount: pairs.length,
    hasSession: Boolean(readPair(cookie, 'sessionid')),
    userId: readPair(cookie, 'ds_user_id'),
  };
}
