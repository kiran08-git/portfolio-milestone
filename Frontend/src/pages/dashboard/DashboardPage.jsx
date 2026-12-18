import { useEffect, useState } from "react";
import { StatusBadge } from "../../components/common/StatusBadge.jsx";
import { PIPELINE_STATUSES } from "../../constants/status.js";
import { useAuth } from "../../hooks/useAuth.js";
import { listMilestones } from "../../services/milestone_service.js";
import { listPortfolios } from "../../services/portfolio_service.js";
import { dateLabel, timeGreeting } from "../../utils/formatters.js";

function useCountUp(target, duration = 420) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reducedMotion || !target) {
      setValue(target);
      return undefined;
    }
    let frameId;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    }
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration]);

  return value;
}

export function DashboardPage() {
  const { refreshProfile, setMessage } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [me, setMe] = useState(null);
  const [portfolios, setPortfolios] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [hoveredStatus, setHoveredStatus] = useState(null);
  const [ringAnimated, setRingAnimated] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([refreshProfile(), listPortfolios(), listMilestones({ page_size: 50 })])
      .then(([userProfile, portfolioList, milestonesResponse]) => {
        if (!active) return;
        setMe(userProfile);
        setPortfolios(portfolioList || []);
        setMilestones(milestonesResponse?.items || milestonesResponse || []);
        setLoading(false);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (active) setRingAnimated(true);
          });
        });
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
        setMessage(err.message, true);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshProfile, setMessage]);

  const counts = milestones.reduce((acc, item) => {
    acc[item.status] = (acc[item.status] || 0) + 1;
    return acc;
  }, {});
  const total = milestones.length;
  const approvedCount = counts.approved || 0;
  const completionPct = total ? Math.round((approvedCount / total) * 100) : 0;

  const animatedPct = useCountUp(loading ? 0 : completionPct);
  const animatedApproved = useCountUp(loading ? 0 : counts.approved || 0);
  const animatedReview = useCountUp(loading ? 0 : counts.awaiting_review || 0);
  const animatedChanges = useCountUp(loading ? 0 : counts.changes_requested || 0);
  const animatedDraft = useCountUp(loading ? 0 : counts.draft || 0);
  const animatedCounts = {
    approved: animatedApproved,
    awaiting_review: animatedReview,
    changes_requested: animatedChanges,
    draft: animatedDraft,
  };

  if (loading) return <div className="loading">Loading workspace…</div>;
  if (error) {
    return (
      <div className="empty panel">
        <strong>Unable to load the workspace.</strong>
        Save a valid API base and Supabase access token in Connection.
      </div>
    );
  }

  const ringCircumference = 2 * Math.PI * 22;
  const ringOffset = ringCircumference - (completionPct / 100) * ringCircumference;
  const currentOffset = ringAnimated ? ringOffset : ringCircumference;

  const reviewAssigned = milestones.filter(
    (item) => item.status === "awaiting_review" && me?.id && item.reviewer_id === me.id
  );
  const attentionQueue = (
    reviewAssigned.length
      ? reviewAssigned
      : milestones.filter((item) => item.status === "awaiting_review" || item.status === "changes_requested")
  ).slice(0, 4);

  const portfolioStats = portfolios.map((portfolio, index) => {
    const items = milestones.filter((m) => m.portfolio_id === portfolio.id);
    const done = items.filter((m) => m.status === "approved").length;
    const pct = items.length ? Math.round((done / items.length) * 100) : 0;
    return { ...portfolio, total: items.length, done, pct, tone: index % 5 };
  });

  const firstName = me?.display_name ? me.display_name.trim().split(/\s+/)[0] : "";
  const greeting = firstName ? `${timeGreeting()}, ${firstName}` : "Workspace overview";
  const pendingTotal = (counts.awaiting_review || 0) + (counts.changes_requested || 0);

  return (
    <>
      <header className="dash-hero">
        <div className="dash-hero-copy">
          <p className="dash-eyebrow">
            Workspace · {new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}
          </p>
          <h1>{greeting}</h1>
          <p className="dash-subtitle">
            {total
              ? `${approvedCount} of ${total} milestones approved across ${portfolios.length} ${portfolios.length === 1 ? "portfolio" : "portfolios"}.`
              : "Start by creating a portfolio and adding your first milestone."}
          </p>
        </div>
        <div className="dash-pills" role="navigation" aria-label="Quick actions">
          <a className="dash-pill dash-pill-accent" href="#milestone-new">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>New milestone</span>
          </a>
          <a className="dash-pill" href="#portfolio-new">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            </svg>
            <span>New portfolio</span>
          </a>
          <a className="dash-pill" href="#review">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
            <span>Review queue{pendingTotal ? ` (${pendingTotal})` : ""}</span>
          </a>
          <a className="dash-pill" href="#milestones">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h10" />
            </svg>
            <span>All milestones</span>
          </a>
        </div>
      </header>

      <section className="dash-bento" aria-label="Workspace pulse and focus queue">
        <article className="bento-card pulse-card">
          <div className="bento-head">
            <div>
              <h2>Milestone pipeline</h2>
              <p>{total ? `${total} total ${total === 1 ? "deliverable" : "deliverables"}` : "No milestones yet"}</p>
            </div>
            <div className="completion-ring" aria-label={`${completionPct}% approved`}>
              <svg viewBox="0 0 56 56" width="56" height="56">
                <circle className="ring-track" cx="28" cy="28" r="22" />
                <circle
                  className="ring-fill"
                  cx="28"
                  cy="28"
                  r="22"
                  strokeDasharray={ringCircumference.toFixed(2)}
                  strokeDashoffset={currentOffset.toFixed(2)}
                />
              </svg>
              <span>{animatedPct}%</span>
            </div>
          </div>

          <div
            className={`pipeline-bar${hoveredStatus ? " is-filtering" : ""}`}
            role="img"
            aria-label="Milestone status distribution"
          >
            {total ? (
              PIPELINE_STATUSES.map(([status, label]) => {
                const count = counts[status] || 0;
                if (!count) return null;
                const pct = (count / total) * 100;
                return (
                  <span
                    key={status}
                    className={`pipeline-seg seg-${status}${hoveredStatus === status ? " is-active" : ""}`}
                    style={{ width: `${pct.toFixed(2)}%` }}
                    title={`${label}: ${count}`}
                  />
                );
              })
            ) : (
              <span className="pipeline-seg seg-empty" style={{ width: "100%" }} />
            )}
          </div>

          <div className="status-tiles">
            {PIPELINE_STATUSES.map(([status, label]) => (
              <a
                key={status}
                className={`status-tile tile-${status}`}
                href={`#milestones?status=${status}`}
                onMouseEnter={() => setHoveredStatus(status)}
                onMouseLeave={() => setHoveredStatus(null)}
              >
                <span className="tile-top">
                  <i className="tile-dot" />
                  <span>{label}</span>
                </span>
                <strong>{animatedCounts[status]}</strong>
              </a>
            ))}
          </div>
        </article>

        <article className="bento-card focus-card">
          <div className="bento-head">
            <div>
              <h2>Needs attention</h2>
              <p>{reviewAssigned.length ? "Assigned to you for review" : "Pending review & revisions"}</p>
            </div>
            <a className="bento-link" href="#review">Open queue →</a>
          </div>
          {attentionQueue.length ? (
            <div className="focus-list">
              {attentionQueue.map((item) => (
                <a key={item.id} className="focus-item" href={`#milestone/${encodeURIComponent(item.id)}`}>
                  <div className="focus-item-main">
                    <strong>{item.title}</strong>
                    <span>{item.description || "Ready for review"}</span>
                  </div>
                  <StatusBadge status={item.status} />
                </a>
              ))}
            </div>
          ) : (
            <div className="focus-empty">
              <span className="focus-check" aria-hidden="true">✓</span>
              <strong>All caught up</strong>
              <p>No milestones are waiting on review or revisions right now.</p>
            </div>
          )}
        </article>
      </section>

      <section className="dash-portfolios" aria-labelledby="portfoliosTitle">
        <div className="section-heading">
          <div>
            <h2 id="portfoliosTitle">Portfolios</h2>
            <p>{portfolios.length} {portfolios.length === 1 ? "collection" : "collections"} in your space</p>
          </div>
          <a href="#portfolio-new">+ New portfolio</a>
        </div>
        {portfolioStats.length ? (
          <div className="portfolio-grid">
            {portfolioStats.map((portfolio) => (
              <a
                key={portfolio.id}
                className="portfolio-card"
                href={portfolio.total ? "#milestones" : "#milestone-new"}
              >
                <div className="portfolio-card-top">
                  <span className={`portfolio-badge tone-${portfolio.tone}`} aria-hidden="true">
                    {portfolio.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="portfolio-date">{dateLabel(portfolio.created_at)}</span>
                </div>
                <h3>{portfolio.name}</h3>
                <p>{portfolio.description || "Organize deliverables and review evidence in this collection."}</p>
                <div className="portfolio-progress">
                  <div className="portfolio-progress-meta">
                    <span>{portfolio.total} {portfolio.total === 1 ? "milestone" : "milestones"}</span>
                    <span>{portfolio.total ? `${portfolio.done}/${portfolio.total} approved` : "Empty"}</span>
                  </div>
                  <div className="portfolio-progress-track">
                    <span className="portfolio-progress-fill" style={{ width: `${portfolio.pct}%` }} />
                  </div>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="empty panel">
            <strong>No portfolios yet.</strong>Create a portfolio to organize milestones.
          </div>
        )}
      </section>

      <section className="dash-timeline" aria-labelledby="activityTitle">
        <div className="section-heading">
          <div>
            <h2 id="activityTitle">Recent activity</h2>
            <p>{milestones.length ? `Latest ${Math.min(milestones.length, 6)} updates` : "Your milestone record"}</p>
          </div>
          <a href="#milestones">View all →</a>
        </div>
        {milestones.length ? (
          <div className="timeline-list panel">
            {milestones.slice(0, 6).map((item) => (
              <a key={item.id} className="timeline-row" href={`#milestone/${encodeURIComponent(item.id)}`}>
                <span className={`timeline-node node-${item.status}`} aria-hidden="true" />
                <div className="timeline-body">
                  <div className="timeline-title-row">
                    <strong>{item.title}</strong>
                    <StatusBadge status={item.status} />
                  </div>
                  <p>{item.description || "No description added."}</p>
                </div>
                <span className="timeline-date">{item.created_at ? dateLabel(item.created_at) : ""}</span>
              </a>
            ))}
          </div>
        ) : (
          <div className="empty panel">No milestone activity yet.</div>
        )}
      </section>
    </>
  );
}
