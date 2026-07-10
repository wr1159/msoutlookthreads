import { useEffect, useRef, useState } from 'react';
import type { ThreadPost } from '../types';
import { groupByDay, outlookTime, previewOf, subjectOf } from '../lib/format';
import { Avatar } from './Avatar';
import { Icon } from './Icons';

export function MessageList({
  posts,
  loading,
  selectedId,
  readIds,
  onSelect,
  hasMore,
  loadingMore,
  onLoadMore,
  streamMode,
}: {
  posts: ThreadPost[];
  loading: boolean;
  selectedId: string | null;
  readIds: Set<string>;
  onSelect: (post: ThreadPost) => void;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
  streamMode: boolean;
}) {
  const [tab, setTab] = useState<'focused' | 'other'>('focused');
  const groups = groupByDay(posts);
  const showEmpty = !loading && (tab === 'other' || posts.length === 0);

  // Infinite scroll: auto-load the next page when a sentinel near the bottom of
  // the scroll container comes into view. The `rootMargin` prefetches a screen
  // ahead so new posts stream in before the user hits the end.
  const scrollRef = useRef<HTMLElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (tab !== 'focused' || !hasMore) return;
    const root = scrollRef.current;
    const target = sentinelRef.current;
    if (!root || !target) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !loadingMore) onLoadMore();
      },
      { root, rootMargin: '400px 0px' },
    );
    io.observe(target);
    return () => io.disconnect();
  }, [tab, hasMore, loadingMore, onLoadMore]);

  return (
    <section className="message-list" aria-label="Message list" ref={scrollRef}>
      <div className="ml-pivot">
        <button
          className={`ml-tab ${tab === 'focused' ? 'active' : ''}`}
          onClick={() => setTab('focused')}
        >
          Focused
        </button>
        <button
          className={`ml-tab ${tab === 'other' ? 'active' : ''}`}
          onClick={() => setTab('other')}
        >
          Other
        </button>
        <div className="ml-tools">
          <button className="ml-tool" title="Filter"><Icon name="filter" size={16} /></button>
          <button className="ml-tool" title="Sort"><Icon name="sort" size={16} /></button>
        </div>
      </div>

      {loading && <div className="empty-list">Loading…</div>}

      {showEmpty && (
        <div className="empty-list">
          <div className="big">📭</div>
          {tab === 'other' ? 'Nothing in Other.' : 'This folder is empty.'}
        </div>
      )}

      {/* Stream mode: one flat continuous feed (real infinite scroll, posts
          just stack below the first batch). Grouped mode: Outlook-style day
          sections (Today / Yesterday / This week …). */}
      {tab === 'focused' &&
        (streamMode
          ? posts.map((post) => (
              <Row
                key={post.id}
                post={post}
                unread={!readIds.has(post.id)}
                selected={post.id === selectedId}
                onSelect={onSelect}
              />
            ))
          : groups.map((group) => (
              <div key={group.label}>
                <div className="ml-daygroup">
                  <Icon name="chevron" size={14} className="chev" /> {group.label}
                </div>
                {group.items.map((post) => (
                  <Row
                    key={post.id}
                    post={post}
                    unread={!readIds.has(post.id)}
                    selected={post.id === selectedId}
                    onSelect={onSelect}
                  />
                ))}
              </div>
            )))}

      {tab === 'focused' && hasMore && (
        <div className="ml-sentinel" ref={sentinelRef}>
          <span className="ml-spinner" aria-hidden="true" />
          Loading more…
        </div>
      )}

      {tab === 'focused' && !hasMore && !loading && posts.length > 0 && (
        <div className="ml-end">You're all caught up</div>
      )}
    </section>
  );
}

function Row({
  post,
  unread,
  selected,
  onSelect,
}: {
  post: ThreadPost;
  unread: boolean;
  selected: boolean;
  onSelect: (post: ThreadPost) => void;
}) {
  return (
    <article
      className={`msg ${unread ? 'unread' : ''} ${selected ? 'selected' : ''}`}
      onClick={() => onSelect(post)}
    >
      <Avatar
        name={post.author.displayName}
        username={post.author.username}
        src={post.author.avatarUrl}
      />
      <div className="msg-main">
        <div className="msg-top">
          <span className="msg-sender">
            {post.author.displayName}
            {post.author.verified && (
              <span className="verified" title="Verified"> ✔</span>
            )}
          </span>
          <span className="msg-time">{outlookTime(post.createdAt)}</span>
        </div>
        <div className="msg-subject">{subjectOf(post)}</div>
        <div className="msg-preview">{previewOf(post)}</div>
      </div>
      {post.images.length > 0 && (
        <span className="msg-attach" title={`${post.images.length} photo(s)`}>
          <Icon name="attach" size={15} />
        </span>
      )}
    </article>
  );
}
