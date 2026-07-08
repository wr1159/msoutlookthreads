import { useApp } from '../lib/store';
import { Icon } from './Icons';

// The Outlook Home ribbon: tab strip + grouped command buttons. Most buttons
// are cosmetic (as in the original MSOutlookit); the functional ones are Sync
// (refresh the feed), Images (toggle photos) and Sign out.
export function Ribbon({
  onRefresh,
  refreshing,
}: {
  onRefresh: () => void;
  refreshing: boolean;
}) {
  const { showImages, toggleImages, logout } = useApp();

  return (
    <>
      <div className="ribbon-tabs">
        <button className="rt-menu" title="Toggle folder pane" aria-label="Menu">
          <Icon name="more" size={18} />
        </button>
        <button className="rt-tab">File</button>
        <button className="rt-tab active">Home</button>
        <button className="rt-tab">View</button>
        <button className="rt-tab">Help</button>
      </div>

      <div className="ribbon">
        <div className="rgroup">
          <div className="rgroup-body">
            <button className="rbtn-lg" disabled>
              <span className="lg-ico"><Icon name="newmail" size={22} /></span>
              New mail
            </button>
          </div>
          <div className="rgroup-label">New</div>
        </div>
        <div className="rsep" />

        <div className="rgroup">
          <div className="rgroup-body">
            <div className="rgroup-col">
              <button className="rbtn" disabled><span className="r-ico"><Icon name="ignore" size={16} /></span>Ignore</button>
              <button className="rbtn" disabled><span className="r-ico"><Icon name="block" size={16} /></span>Block</button>
            </div>
            <div className="rgroup-col">
              <button className="rbtn" disabled><span className="r-ico"><Icon name="trash" size={16} /></span>Delete</button>
              <button className="rbtn" disabled><span className="r-ico"><Icon name="archive" size={16} /></span>Archive</button>
            </div>
          </div>
          <div className="rgroup-label">Delete</div>
        </div>
        <div className="rsep" />

        <div className="rgroup">
          <div className="rgroup-body">
            <div className="rgroup-col">
              <button className="rbtn" disabled><span className="r-ico"><Icon name="reply" size={16} /></span>Reply</button>
              <button className="rbtn" disabled><span className="r-ico"><Icon name="replyall" size={16} /></span>Reply all</button>
              <button className="rbtn" disabled><span className="r-ico"><Icon name="forward" size={16} /></span>Forward</button>
            </div>
          </div>
          <div className="rgroup-label">Respond</div>
        </div>
        <div className="rsep" />

        <div className="rgroup">
          <div className="rgroup-body">
            <div className="rgroup-col">
              <button className="rbtn" disabled><span className="r-ico"><Icon name="move" size={16} /></span>Move to</button>
              <button className="rbtn" disabled><span className="r-ico"><Icon name="sweep" size={16} /></span>Sweep</button>
              <button className="rbtn" disabled><span className="r-ico"><Icon name="rules" size={16} /></span>Rules</button>
            </div>
          </div>
          <div className="rgroup-label">Move</div>
        </div>
        <div className="rsep" />

        <div className="rgroup">
          <div className="rgroup-body">
            <div className="rgroup-col">
              <button className="rbtn" disabled><span className="r-ico"><Icon name="categorize" size={16} /></span>Categorize</button>
              <button className="rbtn" disabled><span className="r-ico"><Icon name="flag" size={16} /></span>Flag</button>
            </div>
          </div>
          <div className="rgroup-label">Tags</div>
        </div>
        <div className="rsep" />

        {/* Functional group */}
        <div className="rgroup">
          <div className="rgroup-body">
            <div className="rgroup-col">
              <button className="rbtn" onClick={onRefresh} disabled={refreshing}>
                <span className="r-ico"><Icon name="read" size={16} /></span>
                {refreshing ? 'Syncing…' : 'Sync'}
              </button>
              <button
                className={`rbtn ${showImages ? 'active' : ''}`}
                onClick={toggleImages}
                title="Show or hide photos in posts"
              >
                <span className="r-ico"><Icon name="categorize" size={16} /></span>
                {showImages ? 'Images: On' : 'Images: Off'}
              </button>
              <button className="rbtn" onClick={logout} title="Clear Threads session">
                <span className="r-ico"><Icon name="block" size={16} /></span>
                Sign out
              </button>
            </div>
          </div>
          <div className="rgroup-label">Threads</div>
        </div>

        <div className="rspace" />
        <button className="copilot" title="Copilot">
          <span className="cop-badge" />
          Copilot
        </button>
      </div>
    </>
  );
}
