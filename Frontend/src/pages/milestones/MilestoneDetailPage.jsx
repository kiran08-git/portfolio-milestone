import { useCallback, useEffect, useState } from "react";
import { StatusBadge } from "../../components/common/StatusBadge.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import {
  addEvidence,
  deleteEvidence,
  getMilestone,
  getMilestoneHistory,
  listEvidence,
  transitionMilestone,
} from "../../services/milestone_service.js";
import { dateLabel, statusLabel } from "../../utils/formatters.js";

export function MilestoneDetailPage({ milestoneId }) {
  const { refreshProfile, setMessage } = useAuth();
  const [me, setMe] = useState(null);
  const [milestone, setMilestone] = useState(null);
  const [evidence, setEvidence] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [evidenceLabel, setEvidenceLabel] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [changeNote, setChangeNote] = useState("");
  const [busyAction, setBusyAction] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const userProfile = await refreshProfile();
      const [m, ev, hist] = await Promise.all([
        getMilestone(milestoneId),
        listEvidence(milestoneId),
        getMilestoneHistory(milestoneId),
      ]);
      setMe(userProfile);
      setMilestone(m);
      setEvidence(ev || []);
      setHistory(hist || []);
    } catch (err) {
      setError(err.message);
      setMessage(err.message, true);
    } finally {
      setLoading(false);
    }
  }, [milestoneId, refreshProfile, setMessage]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  async function handleAddEvidence(event) {
    event.preventDefault();
    setBusyAction(true);
    try {
      await addEvidence(milestoneId, {
        label: evidenceLabel.trim(),
        url: evidenceUrl.trim(),
      });
      setEvidenceLabel("");
      setEvidenceUrl("");
      setMessage("Evidence added.");
      await loadDetail();
    } catch (err) {
      setMessage(err.message, true);
    } finally {
      setBusyAction(false);
    }
  }

  async function handleDeleteEvidence(evidenceId) {
    try {
      await deleteEvidence(evidenceId);
      setMessage("Evidence removed.");
      await loadDetail();
    } catch (err) {
      setMessage(err.message, true);
    }
  }

  async function handleSubmitReview() {
    setBusyAction(true);
    try {
      await transitionMilestone(milestoneId, {
        action: milestone.status === "changes_requested" ? "resubmit" : "submit",
      });
      setMessage("Milestone submitted for review.");
      await loadDetail();
    } catch (err) {
      setMessage(err.message, true);
    } finally {
      setBusyAction(false);
    }
  }

  async function handleApprove() {
    setBusyAction(true);
    try {
      await transitionMilestone(milestoneId, { action: "approve" });
      setMessage("Milestone approved.");
      await loadDetail();
    } catch (err) {
      setMessage(err.message, true);
    } finally {
      setBusyAction(false);
    }
  }

  async function handleRequestChanges() {
    const note = changeNote.trim();
    if (!note) {
      setMessage("Add a change-request note.", true);
      return;
    }
    setBusyAction(true);
    try {
      await transitionMilestone(milestoneId, { action: "request_changes", note });
      setChangeNote("");
      setMessage("Changes requested.");
      await loadDetail();
    } catch (err) {
      setMessage(err.message, true);
    } finally {
      setBusyAction(false);
    }
  }

  if (loading) return <div className="loading">Opening milestone…</div>;
  if (error || !milestone) {
    return (
      <>
        <a className="back" href="#milestones">← Back to milestones</a>
        <div className="empty panel" style={{ marginTop: "18px" }}>
          <strong>Milestone unavailable.</strong>
          {error || "Not found."}
        </div>
      </>
    );
  }

  const isFounder = me?.id === milestone.creator_id;
  const isReviewer = me?.id === milestone.reviewer_id;
  const canSubmit = isFounder && ["draft", "changes_requested"].includes(milestone.status);
  const roleLabel =
    isFounder && isReviewer
      ? "Founder & Reviewer"
      : isReviewer
        ? "Assigned reviewer"
        : isFounder
          ? "Founder"
          : "";

  return (
    <>
      <a className="back" href="#milestones">← Back to milestones</a>
      <div className="detail-layout">
        <article className="detail-main panel">
          <div className="detail-meta">
            <StatusBadge status={milestone.status} />
            {roleLabel && <span className="role-pill">{roleLabel}</span>}
          </div>
          <h1>{milestone.title}</h1>
          <p className="description">{milestone.description || "No description added."}</p>

          <section className="detail-section">
            <h2>Evidence</h2>
            {evidence.length ? (
              evidence.map((item) => (
                <div key={item.id} className="evidence-row">
                  <span className="evidence-icon" aria-hidden="true">↗</span>
                  <div>
                    <a href={item.url} target="_blank" rel="noopener noreferrer">
                      {item.label}
                    </a>
                    <small>{item.url}</small>
                  </div>
                  {canSubmit ? (
                    <button
                      className="button danger evidence-delete"
                      type="button"
                      onClick={() => handleDeleteEvidence(item.id)}
                    >
                      Remove
                    </button>
                  ) : (
                    <span />
                  )}
                </div>
              ))
            ) : (
              <div className="empty compact">No evidence submitted yet.</div>
            )}

            {canSubmit && (
              <form className="evidence-form" onSubmit={handleAddEvidence}>
                <div className="field">
                  <label>
                    Evidence label
                    <input
                      name="label"
                      maxLength={200}
                      placeholder="e.g. Website launch"
                      value={evidenceLabel}
                      onChange={(e) => setEvidenceLabel(e.target.value)}
                      required
                    />
                  </label>
                </div>
                <div className="field">
                  <label>
                    Evidence URL
                    <input
                      name="url"
                      type="url"
                      maxLength={2000}
                      placeholder="https://"
                      value={evidenceUrl}
                      onChange={(e) => setEvidenceUrl(e.target.value)}
                      required
                    />
                  </label>
                </div>
                <button className="button" type="submit" disabled={busyAction}>
                  Add evidence
                </button>
              </form>
            )}
          </section>
        </article>

        <aside className="detail-side panel">
          {isReviewer && (
            <div className="side-block">
              <h3>Milestone owner</h3>
              <div className="owner-profile">
                <strong>{milestone.owner?.display_name || "Unknown"}</strong>
                <a href={`mailto:${milestone.owner?.email || ""}`}>
                  {milestone.owner?.email || "Email unavailable"}
                </a>
              </div>
            </div>
          )}

          {isFounder && (
            <div className="side-block">
              <h3>Founder actions</h3>
              <div className="action-stack">
                {canSubmit ? (
                  <button
                    className="button"
                    type="button"
                    disabled={busyAction}
                    onClick={handleSubmitReview}
                  >
                    {milestone.status === "changes_requested"
                      ? "Resubmit for review"
                      : "Submit for review"}
                  </button>
                ) : (
                  <p className="row-sub">No submission action is available in the current state.</p>
                )}
              </div>
            </div>
          )}

          {isReviewer && (
            <div className="side-block">
              <h3>Review decision</h3>
              <div className="action-stack">
                {milestone.status === "awaiting_review" ? (
                  <>
                    <button
                      className="button"
                      type="button"
                      disabled={busyAction}
                      onClick={handleApprove}
                    >
                      Approve milestone
                    </button>
                    <textarea
                      className="change-note-input"
                      maxLength={2000}
                      placeholder="Explain what should change…"
                      value={changeNote}
                      onChange={(e) => setChangeNote(e.target.value)}
                    />
                    <button
                      className="button secondary"
                      type="button"
                      disabled={busyAction}
                      onClick={handleRequestChanges}
                    >
                      Request changes
                    </button>
                  </>
                ) : (
                  <p className="row-sub">No decision action is available in the current state.</p>
                )}
              </div>
            </div>
          )}

          <div className="side-block">
            <h3>Audit history</h3>
            {history.length ? (
              history.map((item) => (
                <div key={item.id} className="history-item">
                  <strong>{statusLabel(item.action.replaceAll("_", " "))}</strong>
                  {item.note && <p>{item.note}</p>}
                  <small>{dateLabel(item.created_at)}</small>
                </div>
              ))
            ) : (
              <div className="empty compact">No review activity.</div>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
