# msoutlookthreads

Read your **Threads** feed disguised as a boring **Outlook** inbox. A spiritual
sequel to [MSOutlookit](https://github.com/pcottle/MSOutlookit) (which reskins
Reddit) — every Threads post becomes an "email", clicking one opens a reading
pane, and photos stay hidden behind a toggle until you actually want them.

> ⚠️ Unofficial fan project. Not affiliated with Meta or Threads. See
> [Legal](#legal).

## How it works

```
Browser (Vite + React SPA, Outlook UI)
  │  your Threads cookie is stored in localStorage and sent as a request header
  ▼
/api/feed  (Vercel serverless function)
  │  replays the cookie against Threads' private endpoints, normalizes the data
  ▼
Threads / Instagram private API ──(on any failure)──▶ bundled demo feed
```

- The browser never calls `threads.net` directly — that's blocked by CORS, and
  it keeps your raw cookie off cross-origin requests. A serverless function
  proxies the request instead.
- **Threads has no public "home timeline" API.** The *For You* feed comes from
  Meta's undocumented private endpoints, which are fragile and can break at any
  time. Whenever a live fetch fails, the app **falls back to bundled demo data**
  (and shows a small banner) so the UI always works.

## Logging in (getting your Threads session)

There's no OAuth for the home feed, so you hand the app your existing browser
session. The session cookie (`sessionid`) is `httpOnly` — invisible to page
scripts — so the reliable way to capture it is from a real request:

1. Open **threads.net** in another tab (logged in).
2. Open DevTools (`F12`) → **Network** tab, then reload.
3. Click any request to `threads.net` or `instagram.com`.
4. Right-click → **Copy** → **Copy as cURL** (or "Copy as fetch").
5. Paste it into the login box. The app extracts the `Cookie` header (plus the
   CSRF token / app id) automatically.

Prefer to paste a raw `sessionid=…; ds_user_id=…; csrftoken=…` string? Use
**Advanced: paste raw cookie**. Just kicking the tires? Hit **Try demo mode**.

Your session is stored **only in your browser** (localStorage) and is sent only
to fetch your feed. It is never persisted on a server.

## Features

- 📥 **Inbox = your Threads home timeline.** Add more "folders" for any
  `@username`'s posts or a keyword **search**.
- 📧 Posts render as Outlook emails: sender, subject, preview, unread dots,
  timestamps, and a 📎 attachment indicator.
- 🖼️ **Photos hidden by default**, revealed per-message (or globally via the
  ribbon's *Images* toggle) — so the screen reads as plain email.
- 🌗 Light & dark themes (follows your OS).
- 🔒 No backend database; cookie stays client-side.

## Local development

Requires **Node ≥ 22.12** (Vite 8 / rolldown needs it).

```bash
npm install
npm run dev      # http://localhost:5173  (UI only — /api runs in demo fallback)
```

`npm run dev` serves the SPA but not the serverless function, so the feed shows
demo data. To exercise the real `/api/feed` proxy locally, use the Vercel CLI:

```bash
npm i -g vercel
vercel dev       # runs the SPA + /api together
```

Other scripts:

```bash
npm run build    # tsc typecheck + production build to dist/
npm run lint     # oxlint
npm run preview  # serve the production build
```

## Deploy to Vercel

```bash
vercel           # preview deployment
vercel --prod    # production
```

Zero config needed — Vercel auto-detects the Vite frontend and the `/api`
function. `vercel.json` only adds an SPA rewrite (everything except `/api/*`
serves `index.html`). No environment variables are required; each user supplies
their own session at runtime.

## Project layout

```
api/
  feed.ts        serverless handler: cookie → Threads → normalized posts, demo fallback
  _threads.ts    the fragile, reverse-engineered Threads endpoint + normalizer logic
src/
  App.tsx        shell: login gate vs. three-pane inbox
  types.ts       shared ThreadPost / Folder wire contract (used by app + api)
  lib/
    cookieParse.ts  parses "Copy as cURL / fetch" / raw cookie pastes
    store.tsx       app state (session, folders, prefs) via context + localStorage
    useFeed.ts      loads & paginates a folder's feed
    api.ts          client for /api/feed (+ offline demo fallback)
    demoData.ts     bundled sample feed
    format.ts       Outlook-style time / subject / count helpers
  components/    Ribbon, FolderRail, MessageList, ReadingPane, LoginGate, Avatar, Logo
  outlook.css    the "new Outlook 2026" reskin
```

## Limitations

- The Threads private endpoints are undocumented and unstable; live fetching may
  break without notice, at which point you'll see demo data. All such logic is
  isolated to `api/_threads.ts` for easy patching.
- Read-only by design (Threads' web client is read-only too). No posting,
  replying, or liking.
- Your `sessionid` eventually expires — re-copy a fresh request to reconnect.

## Legal

This is an unofficial, educational fan project, not affiliated with, endorsed
by, or connected to Meta Platforms, Inc. or Threads. Using it to access Threads
with your own session may be against Threads' Terms of Service; use it at your
own risk and only with your own account. Names and logos are property of their
respective owners.
