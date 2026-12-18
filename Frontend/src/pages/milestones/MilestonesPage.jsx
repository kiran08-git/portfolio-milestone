import { useEffect, useState } from "react";
import { PageHead } from "../../components/common/PageHead.jsx";
import { StatusBadge } from "../../components/common/StatusBadge.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { listMilestones } from "../../services/milestone_service.js";
import { dateLabel, statusLabel } from "../../utils/formatters.js";

export function MilestonesPage({ queryString }) {
  const { refreshProfile, setMessage } = useAuth();
  const params = new URLSearchParams(queryString || "");
  const initialSearch = params.get("search") || "";
  const initialScope = params.get("scope") || "all";
  const initialStatus = params.get("status") || "";
  const currentPage = Number(params.get("page") || 1);

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setSearchInput(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      refreshProfile(),
      listMilestones({
        search: initialSearch,
        status: initialStatus,
        scope: initialScope,
        page: currentPage,
        page_size: 50,
      }),
    ])
      .then(([, response]) => {
        if (!active) return;
        setItems(response?.items || []);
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
  }, [initialSearch, initialStatus, initialScope, currentPage, refreshProfile, setMessage]);

  function applyFilters(nextSearch, nextScope, nextStatus) {
    const next = new URLSearchParams();
    if (nextSearch.trim()) next.set("search", nextSearch.trim());
    if (nextScope && nextScope !== "all") next.set("scope", nextScope);
    if (nextStatus) next.set("status", nextStatus);
    window.location.hash = `milestones${next.toString() ? `?${next}` : ""}`;
  }

  if (loading) return <div className="loading">Loading milestones…</div>;
  if (error) {
    return (
      <div className="empty panel">
        <strong>Unable to load milestones.</strong>
        {error}
      </div>
    );
  }

  return (
    <>
      <PageHead
        title="Milestones"
        subtitle="Track milestones you created and submissions assigned to you"
        action={<a className="button head-action" href="#milestone-new">New milestone</a>}
      />
      <div className="toolbar">
        <input
          value={searchInput}
          placeholder="Search milestones"
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") applyFilters(searchInput, initialScope, initialStatus);
          }}
          onBlur={() => {
            if (searchInput !== initialSearch) applyFilters(searchInput, initialScope, initialStatus);
          }}
        />
        <select
          aria-label="Filter by role"
          value={initialScope}
          onChange={(e) => applyFilters(searchInput, e.target.value, initialStatus)}
        >
          <option value="all">All milestones</option>
          <option value="creator">Created by me</option>
          <option value="reviewer">Assigned to review</option>
        </select>
        <select
          aria-label="Filter by status"
          value={initialStatus}
          onChange={(e) => applyFilters(searchInput, initialScope, e.target.value)}
        >
          {["", "draft", "awaiting_review", "approved", "changes_requested"].map((st) => (
            <option key={st || "all"} value={st}>
              {st ? statusLabel(st) : "All statuses"}
            </option>
          ))}
        </select>
      </div>
      <div className="cards">
        {items.length ? (
          items.map((item) => (
            <a key={item.id} className="card-link" href={`#milestone/${encodeURIComponent(item.id)}`}>
              <article className="milestone-card panel">
                <div>
                  <StatusBadge status={item.status} />
                  <h3>{item.title}</h3>
                  <p>{item.description || "No description added."}</p>
                </div>
                <div className="card-foot">
                  <span>{dateLabel(item.created_at)}</span>
                  <span>Open →</span>
                </div>
              </article>
            </a>
          ))
        ) : (
          <div className="empty panel" style={{ gridColumn: "1/-1" }}>
            <strong>No milestones found.</strong>Try another filter or create a new milestone.
          </div>
        )}
      </div>
    </>
  );
}
