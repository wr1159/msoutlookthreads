import { useState } from 'react';
import { useApp } from '../lib/store';
import { Icon, OutlookMark } from './Icons';

// Blue OWA top bar: waffle menu, Outlook wordmark, centered search, and the
// right-hand icon cluster (Teams, To Do, theme toggle, notifications, settings,
// account). The account avatar opens a menu with the app's real actions
// (refresh, images, sign out) — Outlook keeps account actions here, not in the
// cosmetic ribbon.
export function TitleBar({
  onRefresh,
  refreshing,
}: {
  onRefresh: () => void;
  refreshing: boolean;
}) {
  const {
    session,
    isDemo,
    theme,
    toggleTheme,
    showImages,
    toggleImages,
    streamMode,
    toggleStreamMode,
    logout,
  } = useApp();
  const account = isDemo ? 'DE' : session?.userId ? session.userId.slice(0, 2) : 'TH';
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="titlebar">
      <button className="tb-waffle" title="App launcher" aria-label="Apps">
        <Icon name="waffle" size={18} />
      </button>
      <OutlookMark size={22} />
      <span className="tb-brand">Outlook</span>

      <div className="tb-search">
        <Icon name="search" size={16} />
        <input type="text" placeholder="Search" aria-label="Search" />
      </div>

      <div className="tb-right">
        <button className="tb-icon" title="Teams"><Icon name="teams" size={18} /></button>
        <button className="tb-icon" title="To Do"><Icon name="todo" size={18} /></button>
        <button
          className="tb-icon"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          aria-label="Toggle theme"
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
        </button>
        <button className="tb-icon" title="Notifications"><Icon name="bell" size={18} /></button>
        <button className="tb-icon" title="Settings"><Icon name="gear" size={18} /></button>

        <div className="tb-account">
          <button
            className="tb-avatar"
            title={isDemo ? 'Demo mode' : 'Threads session'}
            aria-label="Account"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {account.toUpperCase()}
          </button>
          {menuOpen && (
            <>
              <div className="tb-menu-backdrop" onClick={() => setMenuOpen(false)} />
              <div className="tb-menu" role="menu">
                <div className="tb-menu-head">
                  {isDemo ? 'Demo account' : 'Threads session'}
                  {session?.userId ? <span>·&nbsp;{session.userId}</span> : null}
                </div>
                <button
                  className="tb-menu-item"
                  role="menuitem"
                  onClick={() => {
                    onRefresh();
                    setMenuOpen(false);
                  }}
                  disabled={refreshing}
                >
                  <Icon name="read" size={16} />
                  {refreshing ? 'Syncing…' : 'Refresh feed'}
                </button>
                <button
                  className="tb-menu-item"
                  role="menuitem"
                  onClick={() => {
                    toggleImages();
                  }}
                >
                  <Icon name="categorize" size={16} />
                  Show photos: {showImages ? 'On' : 'Off'}
                </button>
                <button
                  className="tb-menu-item"
                  role="menuitem"
                  onClick={() => {
                    toggleStreamMode();
                  }}
                >
                  <Icon name="sort" size={16} />
                  Infinite scroll: {streamMode ? 'On' : 'Off'}
                </button>
                <div className="tb-menu-sep" />
                <button
                  className="tb-menu-item"
                  role="menuitem"
                  onClick={() => {
                    logout();
                    setMenuOpen(false);
                  }}
                >
                  <Icon name="block" size={16} />
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
