// Small Fluent-style line icons drawn inline (no external assets). All use
// currentColor and a 20x20 viewBox so they inherit size/colour from CSS.

type P = { d: string; fill?: boolean };

// Each icon is one or more <path> specs. `fill:true` fills, else strokes.
const ICONS: Record<string, P[]> = {
  // app rail + title bar
  waffle: [{ d: 'M3 3h4v4H3zM8 3h4v4H8zM13 3h4v4h-4zM3 8h4v4H3zM8 8h4v4H8zM13 8h4v4h-4zM3 13h4v4H3zM8 13h4v4H8zM13 13h4v4h-4z', fill: true }],
  mail: [{ d: 'M2.5 5.5h15v9h-15zM3 6l7 5 7-5' }],
  calendar: [{ d: 'M3 4.5h14v13H3zM3 8h14M6.5 3v3M13.5 3v3' }],
  people: [{ d: 'M7 9a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM2.5 16c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4M13 9.5a2 2 0 100-4M14 12c2 0 3.5 1.2 3.5 3.5' }],
  todo: [{ d: 'M4 5.5h12M4 10h12M4 14.5h12M2 5.5l.01 0M2 10l.01 0M2 14.5l.01 0' }],
  files: [{ d: 'M4 3.5h6l3 3v10H4zM10 3.5v3h3' }],
  chat: [{ d: 'M3 4.5h14v9H8l-4 3v-3H3z' }],
  apps: [{ d: 'M4 4h5v5H4zM11 4h5v5h-5zM4 11h5v5H4zM11 11h5v5h-5z' }],
  search: [{ d: 'M9 3a6 6 0 104.2 10.2A6 6 0 009 3zM17 17l-3.8-3.8' }],
  bell: [{ d: 'M10 3a4.5 4.5 0 00-4.5 4.5c0 4-1.5 5-1.5 5h12s-1.5-1-1.5-5A4.5 4.5 0 0010 3zM8.5 16a1.5 1.5 0 003 0' }],
  gear: [{ d: 'M8.9 1.5a1 1 0 00-1 .8l-.3 1.6a6.5 6.5 0 00-1.3.75l-1.5-.6a1 1 0 00-1.2.45L3.2 6.06a1 1 0 00.24 1.28l1.27 1a6.6 6.6 0 000 1.52l-1.27 1a1 1 0 00-.24 1.28l1.1 1.9a1 1 0 001.2.45l1.5-.6c.4.3.84.55 1.3.75l.3 1.6a1 1 0 001 .82h2.2a1 1 0 001-.82l.3-1.6c.46-.2.9-.45 1.3-.75l1.5.6a1 1 0 001.2-.45l1.1-1.9a1 1 0 00-.24-1.28l-1.27-1a6.6 6.6 0 000-1.52l1.27-1a1 1 0 00.24-1.28l-1.1-1.9a1 1 0 00-1.2-.45l-1.5.6a6.5 6.5 0 00-1.3-.75l-.3-1.6a1 1 0 00-1-.8H8.9zM10 7a3 3 0 110 6 3 3 0 010-6z', fill: true }],
  teams: [{ d: 'M11 6.5h6.5v6a3.25 3.25 0 01-6.5 0zM13.5 5a1.75 1.75 0 100-3.5M4 6h6v7a3 3 0 01-6 0zM7 5a2 2 0 100-4 2 2 0 000 4z', fill: true }],

  // folder pane
  inbox: [{ d: 'M3 4.5h14v11H3zM3 11h4l1.5 2h3l1.5-2h4' }],
  drafts: [{ d: 'M5 3.5h7l3 3V16.5H5zM12 3.5v3h3M7.5 10h5M7.5 12.5h5' }],
  sent: [{ d: 'M3 10l14-6-6 14-2.5-5.5L3 10z' }],
  trash: [{ d: 'M4.5 5.5h11M8 5.5V4h4v1.5M6 5.5l.7 11h6.6l.7-11' }],
  junk: [{ d: 'M10 2.8l6 2.4v4c0 4-2.7 6.3-6 7.6-3.3-1.3-6-3.6-6-7.6v-4zM7.5 10l5-3.5M12.5 10l-5-3.5' }],
  notes: [{ d: 'M4.5 3.5h11v9l-3 4H4.5zM12.5 16.5v-4h3M7 7h6M7 10h4' }],
  archive: [{ d: 'M3 4.5h14v3H3zM4 7.5h12v9H4zM8 11h4' }],
  conversation: [{ d: 'M3 4.5h10v7H7l-3 2.5V11.5H3zM9 8.5h7v6l-2.5-2H9z' }],
  search_folder: [{ d: 'M3 5h5l1.5 2H17v9.5H3zM11 12.5a2 2 0 104 0 2 2 0 00-4 0zM14.5 14l1.5 1.5' }],
  star: [{ d: 'M10 3l2.2 4.5 5 .7-3.6 3.5.8 5-4.4-2.3L5.6 16.7l.8-5L2.8 8.2l5-.7z' }],
  groups: [{ d: 'M7 8a2 2 0 100-4 2 2 0 000 4zM13 8a2 2 0 100-4 2 2 0 000 4zM3 15c0-2 1.5-3.5 4-3.5s4 1.5 4 3.5M10.5 12c2 .3 3.5 1.5 3.5 3.5' }],

  // ribbon
  newmail: [{ d: 'M3 5.5h9v7H3zM3 6l4.5 3.5L12 6M13 13l3.5-3.5 1.5 1.5L14.5 14.5 12.5 15z' }],
  reply: [{ d: 'M8 5L3 9l5 4v-3c4 0 6 1 7 4 0-5-2-7-7-7z' }],
  replyall: [{ d: 'M6 5L1 9l5 4v-2.5M10 6L6 9l4 3.5v-2.5c3.5 0 5 1 6 3.5 0-4.5-2-6.5-6-6.5z' }],
  forward: [{ d: 'M12 5l5 4-5 4v-3c-4 0-6 1-7 4 0-5 2-7 7-7z' }],
  meeting: [{ d: 'M3 5.5h10v9H3zM13 8l4-2v7l-4-2' }],
  sweep: [{ d: 'M14 3l3 3-6 6-3-3zM8 9l-3.5 3.5c-1 1-1 2 0 2s1.5-.5 2.5-1.5L10.5 11' }],
  rules: [{ d: 'M4 5h12M4 9h8M4 13h5M14 11l2 2 3-3' }],
  move: [{ d: 'M3 5.5h5l1.5 2H17v7H3zM10 10v4M10 10l-1.5 1.5M10 10l1.5 1.5' }],
  categorize: [{ d: 'M10.5 3H16v5.5l-6.5 6.5L4 9.5zM13.5 6l.01 0' }],
  flag: [{ d: 'M5 3v14M5 4h9l-2 3 2 3H5' }],
  read: [{ d: 'M3 8l7-4.5L17 8v7H3zM3 8l7 4.5L17 8' }],
  snooze: [{ d: 'M10 5.5a5 5 0 100 10 5 5 0 000-10zM10 8v2.5l1.5 1.5M3 5l3-2M17 5l-3-2' }],
  quicksteps: [{ d: 'M11 2L4 11h5l-1 7 7-9h-5z', fill: true }],
  policy: [{ d: 'M10 2.8l6 2.4v4c0 4-2.7 6.3-6 7.6-3.3-1.3-6-3.6-6-7.6v-4z' }, { d: 'M7.5 10l1.8 1.8L13 8' }],
  phishing: [{ d: 'M3 5.5h10v8H3zM3 6l5 3.5L13 6' }, { d: 'M16.5 8.5v3M16.5 13.5l.01 0' }],
  print: [{ d: 'M6 7V3.5h8V7M6 14H4V8h12v6h-2M6 11.5h8V17H6z' }],
  more: [{ d: 'M5 10h.01M10 10h.01M15 10h.01' }],
  report: [{ d: 'M10 2.8l6 2.4v4c0 4-2.7 6.3-6 7.6-3.3-1.3-6-3.6-6-7.6v-4zM10 7v3.5M10 13l.01 0' }],
  block: [{ d: 'M10 3.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM5.5 5.5l9 9' }],
  ignore: [{ d: 'M10 3.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM7 10h6' }],

  // list controls
  filter: [{ d: 'M3 5h14l-5.5 6.5V16l-3 1.5v-6z' }],
  sort: [{ d: 'M5 4v12M5 16l-2-2M5 16l2-2M15 16V4M15 4l-2 2M15 4l2 2' }],
  pin: [{ d: 'M10 3.5a4 4 0 100 8 4 4 0 000-8z' }],
  attach: [{ d: 'M13 6.5L7.3 12.2a2 2 0 002.8 2.8l6-6a3.5 3.5 0 00-5-5l-6.4 6.4a5 5 0 007 7L17.5 12' }],
  chevron: [{ d: 'M7 8l3 3 3-3' }],
  chevronRight: [{ d: 'M8 6l3.5 4L8 14' }],
  sun: [{ d: 'M10 6.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM10 1.5v2.5M10 16v2.5M3.4 3.4l1.8 1.8M14.8 14.8l1.8 1.8M1.5 10h2.5M16 10h2.5M3.4 16.6l1.8-1.8M14.8 5.2l1.8-1.8' }],
  moon: [{ d: 'M15.5 11.5A6 6 0 018.5 4.5a6 6 0 103.5 10.9 6 6 0 003.5-3.9z', fill: true }],
};

export function Icon({
  name,
  size = 20,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const paths = ICONS[name] ?? ICONS.mail;
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      {paths.map((p, i) =>
        p.fill ? (
          <path key={i} d={p.d} fill="currentColor" fillRule="evenodd" clipRule="evenodd" />
        ) : (
          <path
            key={i}
            d={p.d}
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ),
      )}
    </svg>
  );
}

// Full-colour Outlook envelope logo used in the title bar / login.
export function OutlookMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M14 8h15a1.5 1.5 0 011.5 1.5v13A1.5 1.5 0 0129 24H14z" fill="#fff" />
      <path d="M14.5 10.5l7.5 5 7.5-5" stroke="#0f6cbd" strokeWidth="1.6" fill="none" />
      <rect x="1.5" y="4.5" width="17" height="23" rx="3" fill="#0f6cbd" />
      <text x="10" y="21" textAnchor="middle" fontFamily="Segoe UI, sans-serif" fontSize="14" fontWeight="700" fill="#fff">O</text>
    </svg>
  );
}
