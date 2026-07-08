import type { ThreadPost } from '../types';

/** Outlook-style relative timestamp: "9:41 AM", "Mon 3:12 PM", "Jul 2". */
export function outlookTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  const withinWeek = now.getTime() - d.getTime() < 7 * 864e5;

  if (sameDay) {
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  if (withinWeek) {
    return d.toLocaleDateString([], { weekday: 'short' }) +
      ' ' +
      d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

/** Full timestamp for the reading-pane header. */
export function fullTime(iso: string): string {
  return new Date(iso).toLocaleString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** The "subject line" of the email — first line / sentence of the post. */
export function subjectOf(post: ThreadPost): string {
  const firstLine = post.text.split('\n').find((l) => l.trim()) ?? '';
  const trimmed = firstLine.trim();
  if (trimmed) return trimmed.length > 120 ? trimmed.slice(0, 117) + '…' : trimmed;
  if (post.images.length) return '(photo)';
  return '(no text)';
}

/** The greyed preview snippet shown after the subject in the list. */
export function previewOf(post: ThreadPost): string {
  const oneLine = post.text.replace(/\s+/g, ' ').trim();
  return oneLine.length > 200 ? oneLine.slice(0, 197) + '…' : oneLine;
}

export function compactCount(n: number): string {
  if (n < 1000) return String(n);
  if (n < 1_000_000) return (n / 1000).toFixed(n < 10_000 ? 1 : 0) + 'K';
  return (n / 1_000_000).toFixed(1) + 'M';
}

/** Outlook-style date bucket label for list grouping. */
export function dayGroup(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor((startOfToday.getTime() - d.getTime()) / 864e5);
  if (d >= startOfToday) return 'Today';
  if (diffDays < 1) return 'Yesterday';
  if (diffDays < 7) return 'This week';
  if (diffDays < 31) return 'This month';
  return 'Older';
}

/** Bucket posts into ordered date groups, preserving input order. */
export function groupByDay<T extends { createdAt: string }>(
  items: T[],
): { label: string; items: T[] }[] {
  const order = ['Today', 'Yesterday', 'This week', 'This month', 'Older'];
  const map = new Map<string, T[]>();
  for (const it of items) {
    const g = dayGroup(it.createdAt);
    (map.get(g) ?? map.set(g, []).get(g)!).push(it);
  }
  return order
    .filter((label) => map.has(label))
    .map((label) => ({ label, items: map.get(label)! }));
}

export function initials(name: string): string {
  const parts = name.replace(/[@_.]/g, ' ').trim().split(/\s+/);
  return (parts[0]?.[0] ?? '?').toUpperCase() +
    (parts[1]?.[0]?.toUpperCase() ?? '');
}
