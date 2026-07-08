// Shared domain types. Imported by both the React app (src) and the
// serverless functions (api/*) so the wire contract stays in one place.

export interface ThreadAuthor {
  username: string;
  displayName: string;
  avatarUrl?: string;
  verified: boolean;
}

export interface ThreadImage {
  url: string;
  alt?: string;
  width?: number;
  height?: number;
}

export interface ThreadPost {
  id: string;
  author: ThreadAuthor;
  text: string;
  createdAt: string; // ISO 8601
  likeCount: number;
  replyCount: number;
  repostCount: number;
  images: ThreadImage[];
  permalink: string;
}

export type FolderKind = 'home' | 'profile' | 'search' | 'decorative';

export interface Folder {
  id: string;
  kind: FolderKind;
  label: string;
  /** username (without @) for profile folders, query text for search folders */
  query?: string;
  /** icon key for the folder pane (see components/Icons) */
  icon?: string;
  /** small count badge, e.g. Junk Email [7] */
  badge?: number;
}

/** Response shape returned by GET /api/feed */
export interface FeedResponse {
  posts: ThreadPost[];
  nextCursor?: string | null;
  /** true when the server fell back to bundled demo data */
  demo: boolean;
  /** human-readable explanation when demo === true */
  reason?: string;
}
