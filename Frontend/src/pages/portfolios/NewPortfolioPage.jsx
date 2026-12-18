import { useState } from "react";
import { PageHead } from "../../components/common/PageHead.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { createPortfolio } from "../../services/portfolio_service.js";

export function NewPortfolioPage() {
  const { setMessage } = useAuth();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await createPortfolio({ name: name.trim(), description: description.trim() });
      setMessage("Portfolio created.");
      window.location.hash = "dashboard";
    } catch (error) {
      setMessage(error.message, true);
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHead title="New portfolio" subtitle="Organize your project milestones" />
      <form className="form-panel panel" onSubmit={handleSubmit}>
        <h2>Portfolio details</h2>
        <div className="field">
          <label htmlFor="portfolioName">Portfolio name</label>
          <input
            id="portfolioName"
            name="name"
            maxLength={200}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="portfolioDescription">Description</label>
          <textarea
            id="portfolioDescription"
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="form-actions">
          <button className="button" type="submit" disabled={submitting}>
            {submitting ? "Creating…" : "Create portfolio"}
          </button>
          <a className="button secondary button-link" href="#dashboard">Cancel</a>
        </div>
      </form>
    </>
  );
}
