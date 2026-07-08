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

// The pastel envelope illustration Outlook shows in the empty reading pane.
function EnvelopeArt() {
  return (
    <svg className="env" width="118" height="96" viewBox="0 0 118 96" aria-hidden="true">
      <rect x="19" y="30" width="80" height="54" rx="6" fill="#e8eef7" />
      <path d="M19 40l40 28 40-28" fill="#f4f7fc" stroke="#c7d6ec" strokeWidth="2" />
      <path d="M25 34h68a4 4 0 014 4v3L59 66 21 41v-3a4 4 0 014-4z" fill="#cfe0f5" />
      <path d="M59 20l30 20H29z" fill="#dfeafa" />
      <circle cx="88" cy="30" r="12" fill="#b9a4e3" />
      <path d="M83 30l3.5 3.5L94 26" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
