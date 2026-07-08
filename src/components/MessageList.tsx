import { useState } from 'react';
import type { ThreadPost } from '../types';
import {
  compactCount,
  groupByDay,
  outlookTime,
  previewOf,
  subjectOf,
} from '../lib/format';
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
}: {
  posts: ThreadPost[];
  loading: boolean;
  selectedId: string | null;
  readIds: Set<string>;
  onSelect: (post: ThreadPost) => void;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
}) {
  const [tab, setTab] = useState<'focused' | 'other'>('focused');
  const groups = groupByDay(posts);
  const showEmpty = !loading && (tab === 'other' || posts.length === 0);

  return (
    <section className="message-list" aria-label="Message list">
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

      {tab === 'focused' &&
        groups.map((group) => (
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
        ))}

      {tab === 'focused' && hasMore && (
        <button className="load-more" onClick={onLoadMore} disabled={loadingMore}>
          {loadingMore ? 'Loading…' : 'Load more'}
        </button>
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
        <div className="msg-badges">
          {post.images.length > 0 && (
            <span className="attach" title={`${post.images.length} photo(s)`}>
              📎 {post.images.length}
            </span>
          )}
          <span>♥ {compactCount(post.likeCount)}</span>
          <span>💬 {compactCount(post.replyCount)}</span>
        </div>
      </div>
    </article>
  );
}
