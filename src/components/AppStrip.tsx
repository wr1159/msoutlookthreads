import { Icon } from './Icons';

// The far-left vertical app icon rail. Mail is active; the rest are decorative,
// matching the Outlook web shell.
const APPS = [
  { name: 'mail', title: 'Mail', active: true },
  { name: 'calendar', title: 'Calendar' },
  { name: 'people', title: 'People' },
  { name: 'todo', title: 'To Do' },
  { name: 'files', title: 'Files' },
  { name: 'chat', title: 'Chat' },
  { name: 'apps', title: 'More apps' },
];

export function AppStrip() {
  return (
    <nav className="app-strip" aria-label="Apps">
      {APPS.map((a) => (
        <button
          key={a.name}
          className={a.active ? 'active' : ''}
          title={a.title}
          aria-label={a.title}
        >
          <Icon name={a.name} size={20} />
        </button>
      ))}
    </nav>
  );
}
