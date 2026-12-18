import { useEffect, useState } from "react";
import { PageHead } from "../../components/common/PageHead.jsx";
import { StatusBadge } from "../../components/common/StatusBadge.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { listMilestones } from "../../services/milestone_service.js";
import { dateLabel } from "../../utils/formatters.js";

export function ReviewQueuePage() {
  const { refreshProfile, setMessage } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      refreshProfile(),
      listMilestones({ status: "awaiting_review", scope: "reviewer", page_size: 50 }),
    ])
      .then(([, response]) => {
        if (!active) return;
        setItems(response?.items || []);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setMessage(err.message, true);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshProfile, setMessage]);

  if (loading) return <div className="loading">Loading review queue…</div>;

  return (
    <>
      <PageHead title="Review queue" subtitle="Submissions assigned to you" />
      <div className="cards">
        {items.length ? (
          items.map((item) => (
            <a key={item.id} className="card-link" href={`#milestone/${encodeURIComponent(item.id)}`}>
              <article className="milestone-card panel">
                <div>
                  <StatusBadge status="awaiting_review" label="Awaiting review" />
                  <h3>{item.title}</h3>
                  <p>{item.description || "No description added."}</p>
                  <small className="owner-summary">
                    Owner: {item.owner?.display_name || "Unknown"} · {item.owner?.email || "Email unavailable"}
                  </small>
                </div>
                <div className="card-foot">
                  <span>{dateLabel(item.created_at)}</span>
                  <span>Review →</span>
                </div>
              </article>
            </a>
          ))
        ) : (
          <div className="empty panel" style={{ gridColumn: "1/-1" }}>
            <strong>The queue is clear.</strong>No submissions are waiting for you.
          </div>
        )}
      </div>
    </>
  );
}
