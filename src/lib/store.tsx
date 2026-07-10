import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Folder } from '../types';

export interface StoredSession {
  cookie: string;
  headers: Record<string, string>;
  /** ds_user_id, for display only */
  userId?: string;
}

const LS_KEY = 'msot.state.v1';

export type Theme = 'light' | 'dark';

interface PersistedState {
  session: StoredSession | null;
  isDemo: boolean;
  folders: Folder[];
  activeFolderId: string;
  showImages: boolean;
  theme: Theme;
  /** false = Outlook-style date groups; true = flat continuous feed */
  streamMode: boolean;
}

// Inbox is the live Threads home feed. The rest are decorative "for show"
// folders (like the original MSOutlookit) that render an empty Outlook folder.
const DEFAULT_FOLDERS: Folder[] = [
  { id: 'home', kind: 'home', label: 'Inbox', icon: 'inbox' },
  { id: 'dec-drafts', kind: 'decorative', label: 'Drafts', icon: 'drafts' },
  { id: 'dec-sent', kind: 'decorative', label: 'Sent Items', icon: 'sent' },
  { id: 'dec-deleted', kind: 'decorative', label: 'Deleted Items', icon: 'trash' },
  { id: 'dec-junk', kind: 'decorative', label: 'Junk Email', icon: 'junk', badge: 7 },
  { id: 'dec-notes', kind: 'decorative', label: 'Notes', icon: 'notes' },
  { id: 'dec-archive', kind: 'decorative', label: 'Archive', icon: 'archive' },
  {
    id: 'dec-conv',
    kind: 'decorative',
    label: 'Conversation History',
    icon: 'conversation',
  },
];

const DEFAULT_STATE: PersistedState = {
  session: null,
  isDemo: false,
  folders: DEFAULT_FOLDERS,
  activeFolderId: 'home',
  showImages: false,
  theme: 'light',
  streamMode: false,
};

function load(): PersistedState {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    // Canonical Inbox + decorative folders always come from DEFAULT_FOLDERS;
    // only the user's added @profile / search feeds are preserved.
    const userFeeds = (parsed.folders ?? []).filter(
      (f) => f.kind === 'profile' || f.kind === 'search',
    );
    return {
      ...DEFAULT_STATE,
      ...parsed,
      folders: [...DEFAULT_FOLDERS, ...userFeeds],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export interface AppStore extends PersistedState {
  /** true once the user is past the login gate (live session or demo) */
  connected: boolean;
  activeFolder: Folder;
  connect: (session: StoredSession) => void;
  enterDemo: () => void;
  logout: () => void;
  addFolder: (folder: Omit<Folder, 'id'>) => void;
  removeFolder: (id: string) => void;
  setActiveFolder: (id: string) => void;
  toggleImages: () => void;
  toggleTheme: () => void;
  toggleStreamMode: () => void;
}

const Ctx = createContext<AppStore | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(load);

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
    } catch {
      /* storage full / disabled — non-fatal */
    }
  }, [state]);

  // Drive the light/dark palette explicitly from our own toggle rather than the
  // OS setting, so the chosen theme always wins.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  const connect = useCallback((session: StoredSession) => {
    setState((s) => ({ ...s, session, isDemo: false }));
  }, []);

  const enterDemo = useCallback(() => {
    setState((s) => ({ ...s, session: null, isDemo: true }));
  }, []);

  const logout = useCallback(() => {
    setState((s) => ({
      ...DEFAULT_STATE,
      // keep the user's folders & image pref, drop the session
      folders: s.folders,
      showImages: s.showImages,
    }));
  }, []);

  const addFolder = useCallback((folder: Omit<Folder, 'id'>) => {
    setState((s) => {
      const id = `${folder.kind}:${(folder.query ?? folder.label)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
      return {
        ...s,
        folders: [...s.folders, { ...folder, id }],
        activeFolderId: id,
      };
    });
  }, []);

  const removeFolder = useCallback((id: string) => {
    setState((s) => {
      // Only user-added @profile / search feeds are removable.
      const target = s.folders.find((f) => f.id === id);
      if (!target || (target.kind !== 'profile' && target.kind !== 'search')) {
        return s;
      }
      const folders = s.folders.filter((f) => f.id !== id);
      const activeFolderId =
        s.activeFolderId === id ? 'home' : s.activeFolderId;
      return { ...s, folders, activeFolderId };
    });
  }, []);

  const setActiveFolder = useCallback((id: string) => {
    setState((s) => ({ ...s, activeFolderId: id }));
  }, []);

  const toggleImages = useCallback(() => {
    setState((s) => ({ ...s, showImages: !s.showImages }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const toggleStreamMode = useCallback(() => {
    setState((s) => ({ ...s, streamMode: !s.streamMode }));
  }, []);

  const value = useMemo<AppStore>(() => {
    const activeFolder =
      state.folders.find((f) => f.id === state.activeFolderId) ??
      state.folders[0];
    return {
      ...state,
      connected: state.isDemo || state.session !== null,
      activeFolder,
      connect,
      enterDemo,
      logout,
      addFolder,
      removeFolder,
      setActiveFolder,
      toggleImages,
      toggleTheme,
      toggleStreamMode,
    };
  }, [
    state,
    connect,
    enterDemo,
    logout,
    addFolder,
    removeFolder,
    setActiveFolder,
    toggleImages,
    toggleTheme,
    toggleStreamMode,
  ]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppStore {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used within <AppProvider>');
  return ctx;
}
