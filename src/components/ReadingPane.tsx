import { useEffect, useState } from 'react';
import type { ThreadPost } from '../types';
import { compactCount, fullTime, subjectOf } from '../lib/format';
import { useApp } from '../lib/store';
import { Avatar } from './Avatar';
import { Icon } from './Icons';

export function ReadingPane({ post }: { post: ThreadPost | null }) {
  const { showImages } = useApp();

  // Per-message override on top of the global "Images" pref. Reset whenever a
  // new message opens so images stay collapsed by default — the screen reads as
  // plain email until you opt in.
  const [override, setOverride] = useState<boolean | null>(null);
  useEffect(() => setOverride(null), [post?.id]);

  if (!post) {
    return (
      <section className="reading-pane">
        <div className="rp-empty">
          <div>
            <EnvelopeArt />
            <h3>Select an item to read</h3>
            <p>Nothing is selected</p>
          </div>
        </div>
      </section>
    );
  }

  const imagesVisible = override ?? showImages;

  return (
    <section className="reading-pane" aria-label="Reading pane">
      <div className="rp-inner">
        <h1 className="rp-subject">{subjectOf(post)}</h1>

        <div className="rp-header">
          <Avatar
            name={post.author.displayName}
            username={post.author.username}
            src={post.author.avatarUrl}
            className="rp-avatar"
          />
          <div>
            <div className="rp-from-line">
              {post.author.displayName}
              {post.author.verified && (
                <span className="verified" title="Verified"><Icon name="pin" size={14} /></span>
              )}
            </div>
            <div className="rp-address">@{post.author.username}</div>
            <div className="rp-to">To: You</div>
          </div>
          <div className="rp-date">{fullTime(post.createdAt)}</div>
        </div>

        <div className="rp-actions">
          <button className="rp-action" disabled><span className="r-ico"><Icon name="reply" size={15} /></span>Reply</button>
          <button className="rp-action" disabled><span className="r-ico"><Icon name="replyall" size={15} /></span>Reply all</button>
          <button className="rp-action" disabled><span className="r-ico"><Icon name="forward" size={15} /></span>Forward</button>
        </div>

        <div className="rp-engagement">
          <span><b>{compactCount(post.likeCount)}</b> likes</span>
          <span><b>{compactCount(post.replyCount)}</b> replies</span>
          <span><b>{compactCount(post.repostCount)}</b> reposts</span>
        </div>

        <div className="rp-body">{post.text || '(no text)'}</div>

        {post.images.length > 0 && (
          <>
            <div className="rp-attach-bar">
              <span>📎</span>
              <span className="grow">
                {post.images.length} photo{post.images.length > 1 ? 's' : ''} attached
              </span>
              <button
                className="img-toggle"
                onClick={() => setOverride(!imagesVisible)}
              >
                {imagesVisible ? '🙈 Hide photos' : '🖼️ Show photos'}
              </button>
            </div>
            {imagesVisible && (
              <div className="rp-images">
                {post.images.map((im, i) => (
                  <img
                    key={i}
                    src={im.url}
                    alt={im.alt ?? `Attachment ${i + 1}`}
                    loading="lazy"
                  />
                ))}
              </div>
            )}
          </>
        )}

        <a
          className="rp-permalink"
          href={post.permalink}
          target="_blank"
          rel="noreferrer noopener"
        >
          🔗 Open original on Threads
        </a>
      </div>
    </section>
  );
}

// The open-envelope illustration Outlook shows in the empty reading pane.
// Fills are theme variables so it reads correctly in both light and dark.
function EnvelopeArt() {
  return (
    <svg className="env" width="132" height="104" viewBox="0 0 132 104" aria-hidden="true">
      {/* open back flap */}
      <path d="M20 50 L66 10 L112 50 Z" fill="var(--env-flap)" />
      {/* inside back panel */}
      <path d="M24 48h84v46h-84z" fill="var(--env-inner)" />
      {/* letter / card peeking out */}
      <rect
        x="40" y="20" width="52" height="44" rx="4"
        fill="var(--env-card)" stroke="var(--env-stroke)" strokeWidth="1.5"
      />
      <path
        d="M48 32h36M48 40h36M48 48h24"
        stroke="var(--env-stroke)" strokeWidth="2" strokeLinecap="round"
      />
      {/* front pocket with the V opening */}
      <path d="M16 54 L66 86 L116 54 L118 96 L14 96 Z" fill="var(--env-body)" />
      {/* side facets for a little depth */}
      <path d="M16 54 L66 86 L14 96 Z" fill="var(--env-body-2)" />
      <path d="M116 54 L66 86 L118 96 Z" fill="var(--env-body-2)" />
    </svg>
  );
}
