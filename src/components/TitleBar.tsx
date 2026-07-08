import { useApp } from '../lib/store';
import { Icon, OutlookMark } from './Icons';

// Blue OWA top bar: waffle menu, Outlook wordmark, centered search, and the
// right-hand icon cluster (Teams, To Do, notifications, settings, account).
export function TitleBar() {
  const { session, isDemo } = useApp();
  const account = isDemo ? 'DE' : session?.userId ? session.userId.slice(0, 2) : 'TH';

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
        <button className="tb-icon" title="Notifications"><Icon name="bell" size={18} /></button>
        <button className="tb-icon" title="Settings"><Icon name="gear" size={18} /></button>
        <button className="tb-avatar" title={isDemo ? 'Demo mode' : 'Threads session'}>
          {account.toUpperCase()}
        </button>
      </div>
    </header>
  );
}
