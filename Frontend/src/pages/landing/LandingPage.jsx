import { useEffect, useState } from "react";
import { getHealth } from "../../services/auth_service.js";
import { BrandMark } from "../../components/common/BrandMark.jsx";

export function LandingPage({ scrollToHowItWorks }) {
  const [apiOnline, setApiOnline] = useState(null);

  useEffect(() => {
    document.body.classList.remove("app-mode", "auth-mode", "sidebar-collapsed");
    let active = true;
    getHealth()
      .then((res) => {
        if (active) setApiOnline(res?.status === "ok");
      })
      .catch(() => {
        if (active) setApiOnline(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (scrollToHowItWorks) {
      document.querySelector("#how-it-works")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [scrollToHowItWorks]);

  const statusText =
    apiOnline === null
      ? "Checking API status"
      : apiOnline
        ? "API online · http://127.0.0.1:3001"
        : "API offline · start FastAPI on port 3001";

  return (
    <section id="landingPage" className="landing-page">
      <header className="landing-header">
        <nav className="landing-nav" aria-label="Primary">
          <a className="landing-brand" href="#landing">
            <BrandMark width={36} height={36} />
            <span>Growfolio</span>
          </a>
          <div className="landing-nav-actions">
            <a className="landing-link-quiet" href="#how-it-works">Workflow</a>
            <a className="landing-link-quiet" href="http://127.0.0.1:3001/docs" target="_blank" rel="noopener noreferrer">
              API docs
            </a>
            <a className="landing-login" href="#app">Sign in</a>
            <a className="button landing-start" href="#app">Open workspace</a>
          </div>
        </nav>
      </header>

      <main className="landing-main">
        <section className="landing-hero">
          <div className="landing-copy">
            <p className="landing-eyebrow">
              <span className={`live-dot${apiOnline ? " is-live" : ""}`} aria-hidden="true" />
              <span id="apiStatus">{statusText}</span>
            </p>
            <h1>Track milestones with verifiable proof and clear review.</h1>
            <p className="landing-lead">
              Organize project portfolios, attach evidence links to each deliverable, and record every approval or
              change request in an auditable timeline.
            </p>
            <div className="landing-actions">
              <a className="button landing-primary" href="#app">Start a portfolio</a>
              <a className="landing-link" href="#how-it-works">Read the workflow ↓</a>
            </div>
          </div>

          <aside className="workflow-ledger" aria-label="Milestone review lifecycle">
            <div className="ledger-header">
              <span>Milestone lifecycle</span>
              <span className="ledger-tag">4 states</span>
            </div>
            <ol className="ledger-steps">
              <li>
                <span className="ledger-num">01</span>
                <div>
                  <strong>Draft &amp; assign</strong>
                  <p>Bind a milestone to a portfolio and assign any registered member as reviewer.</p>
                </div>
                <span className="status draft">Draft</span>
              </li>
              <li>
                <span className="ledger-num">02</span>
                <div>
                  <strong>Attach evidence</strong>
                  <p>Add live URLs—deployments, docs, or recordings—before submitting for review.</p>
                </div>
                <span className="status awaiting_review">Awaiting review</span>
              </li>
              <li>
                <span className="ledger-num">03</span>
                <div>
                  <strong>Request changes</strong>
                  <p>Reviewers leave a required note explaining what needs revision before resubmission.</p>
                </div>
                <span className="status changes_requested">Changes requested</span>
              </li>
              <li>
                <span className="ledger-num">04</span>
                <div>
                  <strong>Approve &amp; record</strong>
                  <p>Every state transition and note is written to the milestone’s audit history.</p>
                </div>
                <span className="status approved">Approved</span>
              </li>
            </ol>
          </aside>
        </section>

        <section id="how-it-works" className="how-section" aria-labelledby="howTitle">
          <div className="how-head">
            <h2 id="howTitle">Built for founders and reviewers sharing one workspace.</h2>
          </div>
          <div className="how-grid">
            <article className="how-item">
              <span className="how-index">1</span>
              <h3>Define the deliverable</h3>
              <p>Create a portfolio, add a milestone with clear scope, and assign a reviewer by their account email.</p>
            </article>
            <article className="how-item">
              <span className="how-index">2</span>
              <h3>Submit concrete evidence</h3>
              <p>
                Attach one or more <code>http</code>/<code>https</code> links as proof of work before moving a
                milestone into review.
              </p>
            </article>
            <article className="how-item">
              <span className="how-index">3</span>
              <h3>Keep an audit trail</h3>
              <p>Reviewers approve or request changes with written feedback. Both actions are logged chronologically.</p>
            </article>
          </div>
        </section>
      </main>
    </section>
  );
}
