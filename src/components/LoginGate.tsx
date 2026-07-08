import { useMemo, useState } from 'react';
import { parseSession } from '../lib/cookieParse';
import { useApp } from '../lib/store';
import { OutlookMark } from './Icons';

// First-run screen. Turns a pasted "Copy as cURL / fetch" blob (or a raw
// cookie string) into a stored Threads session, or drops the user into demo
// mode. See lib/cookieParse for why cURL/fetch is the primary path.
export function LoginGate() {
  const { connect, enterDemo } = useApp();
  const [text, setText] = useState('');
  const [rawMode, setRawMode] = useState(false);

  const parsed = useMemo(() => parseSession(text), [text]);
  const canConnect = Boolean(parsed?.hasSession) || Boolean(parsed && rawMode);

  const doConnect = () => {
    if (!parsed) return;
    connect({
      cookie: parsed.cookie,
      headers: parsed.headers,
      userId: parsed.userId,
    });
  };

  return (
    <div className="login-gate">
      <div className="login-card">
        <div className="login-brand">
          <OutlookMark size={30} />
          msoutlookthreads
        </div>
        <p className="login-sub">
          Read your Threads feed disguised as a boring Outlook inbox.
        </p>

        {!rawMode ? (
          <>
            <ol className="login-steps">
              <li>
                Open <b>threads.net</b> in another tab (make sure you're logged
                in).
              </li>
              <li>
                Open DevTools (<code>F12</code>) → <b>Network</b> tab, then
                reload.
              </li>
              <li>
                Click any request to <code>threads.net</code> or{' '}
                <code>instagram.com</code>.
              </li>
              <li>
                Right-click it → <b>Copy</b> → <b>Copy as cURL</b> (or “Copy as
                fetch”).
              </li>
              <li>Paste it below. 👇</li>
            </ol>
            <textarea
              className="paste-area"
              placeholder="Paste your 'Copy as cURL' or 'Copy as fetch' here…"
              value={text}
              onChange={(e) => setText(e.target.value)}
              spellCheck={false}
            />
          </>
        ) : (
          <>
            <p className="login-sub" style={{ marginBottom: 10 }}>
              Paste the raw <code>Cookie</code> header value (e.g.{' '}
              <code>sessionid=…; ds_user_id=…; csrftoken=…</code>).
            </p>
            <textarea
              className="paste-area"
              placeholder="sessionid=…; ds_user_id=…; csrftoken=…"
              value={text}
              onChange={(e) => setText(e.target.value)}
              spellCheck={false}
            />
          </>
        )}

        {text.trim() && (
          <div className={`parse-status ${parsed?.hasSession ? 'ok' : 'warn'}`}>
            {parsed ? (
              parsed.hasSession ? (
                <>
                  ✓ Session detected — {parsed.cookieCount} cookies
                  {parsed.userId ? ` · account ${parsed.userId}` : ''}
                  {Object.keys(parsed.headers).length
                    ? ` · ${Object.keys(parsed.headers).length} extra headers`
                    : ''}
                </>
              ) : (
                <>
                  Found {parsed.cookieCount} cookies but no{' '}
                  <code>sessionid</code>. This session likely won't authenticate
                  — you can still try it.
                </>
              )
            ) : (
              <>Couldn't find a cookie in that paste. Try “Copy as cURL”.</>
            )}
          </div>
        )}

        <div className="login-actions">
          <button
            className="btn-primary"
            onClick={doConnect}
            disabled={!canConnect}
          >
            Connect to Threads
          </button>
          <button className="btn-ghost" onClick={enterDemo}>
            Try demo mode
          </button>
          <button
            className="btn-link"
            onClick={() => {
              setRawMode((v) => !v);
              setText('');
            }}
          >
            {rawMode ? '← Back to guided paste' : 'Advanced: paste raw cookie'}
          </button>
        </div>

        <p className="login-privacy">
          🔒 Your session stays in <b>this browser</b> (localStorage) and is
          sent only to fetch your feed. It is never stored on a server. This is
          an unofficial fan project, not affiliated with Meta or Threads.
        </p>
      </div>
    </div>
  );
}
