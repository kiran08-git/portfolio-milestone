import { useEffect, useState } from "react";
import { PageHead } from "../../components/common/PageHead.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { createMilestone } from "../../services/milestone_service.js";
import { listPortfolios } from "../../services/portfolio_service.js";

export function NewMilestonePage() {
  const { setMessage } = useAuth();
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [portfolioId, setPortfolioId] = useState("");
  const [reviewerEmail, setReviewerEmail] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    listPortfolios()
      .then((list) => {
        if (!active) return;
        const rows = list || [];
        setPortfolios(rows);
        if (rows.length) setPortfolioId(rows[0].id);
        setLoading(false);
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
  }, [setMessage]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const milestone = await createMilestone({
        portfolio_id: portfolioId,
        reviewer_email: reviewerEmail.trim(),
        title: title.trim(),
        description: description.trim(),
      });
      setMessage("Milestone created.");
      window.location.hash = `milestone/${encodeURIComponent(milestone.id)}`;
    } catch (err) {
      setMessage(err.message, true);
      setSubmitting(false);
    }
  }

  if (loading) return <div className="loading">Loading portfolios…</div>;
  if (error) {
    return (
      <div className="empty panel">
        <strong>Unable to load portfolios.</strong>
        {error}
      </div>
    );
  }
  if (!portfolios.length) {
    return (
      <>
        <PageHead title="New milestone" subtitle="Create a portfolio before adding milestones" />
        <div className="empty panel">
          <strong>No portfolio available.</strong>
          <a className="button button-link empty-cta" href="#portfolio-new">Create portfolio</a>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHead title="New milestone" subtitle="Define a goal and assign a reviewer" />
      <form className="form-panel panel" onSubmit={handleSubmit}>
        <h2>Milestone details</h2>
        <div className="field">
          <label htmlFor="portfolioId">Portfolio</label>
          <select
            id="portfolioId"
            name="portfolio_id"
            value={portfolioId}
            onChange={(e) => setPortfolioId(e.target.value)}
            required
          >
            {portfolios.map((portfolio) => (
              <option key={portfolio.id} value={portfolio.id}>
                {portfolio.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="reviewerEmail">Reviewer email</label>
          <input
            id="reviewerEmail"
            name="reviewer_email"
            type="email"
            placeholder="reviewer@example.com"
            value={reviewerEmail}
            onChange={(e) => setReviewerEmail(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="milestoneTitle">Title</label>
          <input
            id="milestoneTitle"
            name="title"
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="milestoneDescription">Description</label>
          <textarea
            id="milestoneDescription"
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="form-actions">
          <button className="button" type="submit" disabled={submitting}>
            {submitting ? "Creating…" : "Create milestone"}
          </button>
          <a className="button secondary button-link" href="#milestones">Cancel</a>
        </div>
      </form>
    </>
  );
}
