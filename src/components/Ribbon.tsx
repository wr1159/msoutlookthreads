import { useRef } from 'react';
import { Icon } from './Icons';

// The Outlook Home ribbon: tab strip + grouped command buttons. Like the
// original MSOutlookit, the ribbon is cosmetic — the real actions (refresh,
// images, sign out) live in the account menu on the title bar. Buttons that
// Outlook greys out when no message is selected are rendered disabled here too,
// to match the reference screenshot.
export function Ribbon() {
  const groupsRef = useRef<HTMLDivElement>(null);

  // Real Outlook collapses low-priority groups behind a ">" chevron instead
  // of ever pushing Copilot off-screen. We don't have room to reimplement
  // Fluent's overflow measurement, so the chevron scrolls the (fixed-size)
  // group strip while Copilot stays pinned outside it — same visible effect:
  // Copilot never moves or clips, and groups reveal/hide as whole units.
  const handleOverflowClick = () => {
    const el = groupsRef.current;
    if (!el) return;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    el.scrollTo({ left: atEnd ? 0 : el.scrollWidth, behavior: 'smooth' });
  };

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
      <div className="ribbon-groups" ref={groupsRef}>
        {/* New */}
        <div className="rgroup">
          <div className="rgroup-body">
            <button className="rbtn-lg">
              <span className="lg-ico"><Icon name="newmail" size={22} /></span>
              New mail
              <Icon name="chevron" size={12} className="lg-caret" />
            </button>
          </div>
          <div className="rgroup-label">New</div>
        </div>
        <div className="rsep" />

        {/* Delete */}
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

        {/* Report */}
        <div className="rgroup">
          <div className="rgroup-body">
            <button className="rbtn-lg" disabled>
              <span className="lg-ico"><Icon name="report" size={22} /></span>
              Report
              <Icon name="chevron" size={12} className="lg-caret" />
            </button>
          </div>
          <div className="rgroup-label">Report</div>
        </div>
        <div className="rsep" />

        {/* Respond */}
        <div className="rgroup">
          <div className="rgroup-body">
            <div className="rgroup-col">
              <button className="rbtn" disabled><span className="r-ico"><Icon name="reply" size={16} /></span>Reply</button>
              <button className="rbtn" disabled><span className="r-ico"><Icon name="replyall" size={16} /></span>Reply all</button>
              <button className="rbtn" disabled><span className="r-ico"><Icon name="forward" size={16} /></span>Forward</button>
            </div>
            <button className="rbtn-lg">
              <span className="lg-ico"><Icon name="meeting" size={22} /></span>
              Meeting
            </button>
          </div>
          <div className="rgroup-label">Respond</div>
        </div>
        <div className="rsep" />

        {/* Teams */}
        <div className="rgroup">
          <div className="rgroup-body">
            <button className="rbtn-lg">
              <span className="lg-ico"><Icon name="teams" size={22} /></span>
              Share to<br />Teams
            </button>
          </div>
          <div className="rgroup-label">Teams</div>
        </div>
        <div className="rsep" />

        {/* Move */}
        <div className="rgroup">
          <div className="rgroup-body">
            <button className="rbtn-lg" disabled>
              <span className="lg-ico"><Icon name="move" size={22} /></span>
              Move
              <Icon name="chevron" size={12} className="lg-caret" />
            </button>
            <div className="rgroup-col">
              <button className="rbtn"><span className="r-ico"><Icon name="sweep" size={16} /></span>Sweep</button>
              <button className="rbtn"><span className="r-ico"><Icon name="rules" size={16} /></span>Rules<Icon name="chevron" size={11} className="r-caret" /></button>
            </div>
          </div>
          <div className="rgroup-label">Move</div>
        </div>
        <div className="rsep" />

        {/* Quick steps */}
        <div className="rgroup">
          <div className="rgroup-body">
            <button className="rbtn-boxed">
              <span className="r-ico"><Icon name="quicksteps" size={16} /></span>
              Quick steps
              <Icon name="chevron" size={12} className="lg-caret" />
            </button>
          </div>
          <div className="rgroup-label">Quick steps</div>
        </div>
        <div className="rsep" />

        {/* Tags */}
        <div className="rgroup">
          <div className="rgroup-body">
            <button className="rbtn-lg">
              <span className="lg-ico"><Icon name="read" size={22} /></span>
              Mark all<br />as read
            </button>
            <div className="rgroup-col">
              <button className="rbtn" disabled><span className="r-ico"><Icon name="categorize" size={16} /></span>Categorize<Icon name="chevron" size={11} className="r-caret" /></button>
              <button className="rbtn" disabled><span className="r-ico"><Icon name="flag" size={16} /></span>Flag<Icon name="chevron" size={11} className="r-caret" /></button>
            </div>
            <div className="rgroup-col">
              <button className="rbtn" disabled><span className="r-ico"><Icon name="snooze" size={16} /></span>Snooze<Icon name="chevron" size={11} className="r-caret" /></button>
              <button className="rbtn" disabled><span className="r-ico"><Icon name="policy" size={16} /></span>Policy<Icon name="chevron" size={11} className="r-caret" /></button>
            </div>
          </div>
          <div className="rgroup-label">Tags</div>
        </div>
        <div className="rsep" />

        {/* Print */}
        <div className="rgroup">
          <div className="rgroup-body">
            <button className="rbtn-lg">
              <span className="lg-ico"><Icon name="print" size={22} /></span>
              Print
            </button>
          </div>
          <div className="rgroup-label">Print</div>
        </div>
        <div className="rsep" />

        {/* Add-ins */}
        <div className="rgroup">
          <div className="rgroup-body">
            <button className="rbtn-lg">
              <span className="lg-ico"><Icon name="apps" size={22} /></span>
              More<br />apps
            </button>
            <button className="rbtn-lg">
              <span className="lg-ico"><Icon name="phishing" size={22} /></span>
              Report<br />Phishing
            </button>
          </div>
          <div className="rgroup-label">Add-ins</div>
        </div>
        <div className="rsep" />

        {/* Find */}
        <div className="rgroup">
          <div className="rgroup-body">
            <button className="rbtn-lg">
              <span className="lg-ico"><Icon name="groups" size={22} /></span>
              Discover<br />groups
            </button>
          </div>
          <div className="rgroup-label">Find</div>
        </div>
      </div>
        {/* Pinned outside the scrollable group strip, like real Outlook's
            overflow chevron, so it's reachable even when earlier groups
            (including Find) have scrolled out of view. */}
        <div className="rsep" />
        <div className="rb-overflow">
          <button
            className="rb-ovf-btn"
            title="More commands"
            onClick={handleOverflowClick}
          >
            <Icon name="chevronRight" size={14} />
          </button>
        </div>
        <button className="copilot" title="Copilot">
          <span className="cop-badge" />
          Copilot
        </button>
      </div>
    </>
  );
}
