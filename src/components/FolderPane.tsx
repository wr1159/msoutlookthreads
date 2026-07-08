import { useState } from 'react';
import type { Folder, FolderKind } from '../types';
import { useApp } from '../lib/store';
import { Icon } from './Icons';

// OWA folder pane: a Favorites section (shortcuts) and the account section with
// the full decorative folder list, plus the user's added @profile / search
// feeds and the add-feed form.
export function FolderPane() {
  const {
    folders,
    activeFolderId,
    setActiveFolder,
    addFolder,
    removeFolder,
    session,
    isDemo,
  } = useApp();

  const [kind, setKind] = useState<'profile' | 'search'>('profile');
  const [value, setValue] = useState('');

  const byId = (id: string) => folders.find((f) => f.id === id);
  const userFeeds = folders.filter(
    (f) => f.kind === 'profile' || f.kind === 'search',
  );
  const decorative = folders.filter((f) => f.kind === 'decorative');
  const inbox = byId('home')!;
  const favorites = ['home', 'dec-drafts', 'dec-sent']
    .map(byId)
    .filter(Boolean) as Folder[];

  const accountLabel = isDemo
    ? 'Demo account'
    : session?.userId
      ? `Threads · ${session.userId}`
      : 'Threads';

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = value.trim().replace(/^@/, '');
    if (!q) return;
    addFolder({ kind, query: q, label: kind === 'profile' ? `@${q}` : q });
    setValue('');
  };

  const Item = ({ f }: { f: Folder }) => (
    <button
      className={`folder ${f.id === activeFolderId ? 'active' : ''}`}
      onClick={() => setActiveFolder(f.id)}
    >
      <span className="f-ico"><Icon name={f.icon ?? folderIcon(f.kind)} size={18} /></span>
      <span className="f-label">{f.label}</span>
      {typeof f.badge === 'number' && <span className="f-badge">[{f.badge}]</span>}
      {(f.kind === 'profile' || f.kind === 'search') && (
        <span
          className="f-remove"
          role="button"
          aria-label={`Remove ${f.label}`}
          onClick={(e) => {
            e.stopPropagation();
            removeFolder(f.id);
          }}
        >
          ✕
        </span>
      )}
    </button>
  );

  return (
    <aside className="folder-pane" aria-label="Folders">
      <div className="fp-group-title">
        <Icon name="chevron" size={16} className="chev" /> Favorites
      </div>
      {favorites.map((f) => (
        <Item key={`fav-${f.id}`} f={f} />
      ))}

      <div className="fp-group-title">
        <Icon name="chevron" size={16} className="chev" /> {accountLabel}
      </div>
      <Item f={inbox} />
      {decorative
        .filter((f) => f.id !== 'dec-conv')
        .map((f) => (
          <Item key={f.id} f={f} />
        ))}

      {userFeeds.length > 0 &&
        userFeeds.map((f) => <Item key={f.id} f={f} />)}

      {(() => {
        const conv = byId('dec-conv');
        return conv ? <Item f={conv} /> : null;
      })()}

      <button className="fp-link" disabled>
        <span className="f-ico"><Icon name="search_folder" size={18} /></span>
        Search Folders
      </button>
      <button className="fp-link" disabled>
        <span className="f-ico"><Icon name="groups" size={18} /></span>
        Go to Groups
      </button>

      <form className="fp-add" onSubmit={submit}>
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value as 'profile' | 'search')}
          aria-label="Feed type"
        >
          <option value="profile">@user</option>
          <option value="search">Search</option>
        </select>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={kind === 'profile' ? 'username' : 'keyword'}
          aria-label="Feed value"
        />
        <button type="submit">Add</button>
      </form>
    </aside>
  );
}

function folderIcon(kind: FolderKind): string {
  if (kind === 'profile') return 'people';
  if (kind === 'search') return 'search';
  return 'inbox';
}
