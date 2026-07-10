import { useEffect, useMemo, useState } from 'react';
import type { ThreadPost } from './types';
import { useApp } from './lib/store';
import { useFeed } from './lib/useFeed';
import { LoginGate } from './components/LoginGate';
import { TitleBar } from './components/TitleBar';
import { AppStrip } from './components/AppStrip';
import { Ribbon } from './components/Ribbon';
import { FolderPane } from './components/FolderPane';
import { MessageList } from './components/MessageList';
import { ReadingPane } from './components/ReadingPane';

export default function App() {
  const { connected } = useApp();
  return connected ? <Inbox /> : <LoginGate />;
}

function Inbox() {
  const { activeFolder, session, streamMode } = useApp();
  const feed = useFeed(activeFolder, session);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set());

  // Clear the selection when switching folders.
  useEffect(() => {
    setSelectedId(null);
  }, [activeFolder.id]);

  const selectedPost = useMemo<ThreadPost | null>(
    () => feed.posts.find((p) => p.id === selectedId) ?? null,
    [feed.posts, selectedId],
  );

  const onSelect = (post: ThreadPost) => {
    setSelectedId(post.id);
    setReadIds((prev) => {
      if (prev.has(post.id)) return prev;
      const next = new Set(prev);
      next.add(post.id);
      return next;
    });
  };

  return (
    <div className="owa">
      <TitleBar onRefresh={feed.reload} refreshing={feed.loading} />
      {feed.demo && (
        <div className="demo-banner">
          <span>⚠️</span>
          <span>
            {feed.reason ?? 'Showing demo data.'} The Outlook UI works, but this
            isn't your live Threads feed.
          </span>
        </div>
      )}
      <div className="owa-lower">
        <AppStrip />
        <div className="owa-content">
          <Ribbon />
          <div className="owa-body">
            <FolderPane />
            <MessageList
              posts={feed.posts}
              loading={feed.loading}
              selectedId={selectedId}
              readIds={readIds}
              onSelect={onSelect}
              hasMore={feed.hasMore}
              loadingMore={feed.loadingMore}
              onLoadMore={feed.loadMore}
              streamMode={streamMode}
            />
            <ReadingPane post={selectedPost} />
          </div>
        </div>
      </div>
    </div>
  );
}
