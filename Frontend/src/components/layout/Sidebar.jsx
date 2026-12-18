import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { initialsFor } from "../../utils/formatters.js";
import { BrandMark } from "../common/BrandMark.jsx";

export function Sidebar({ activeNav }) {
  const {
    connection,
    profile,
    updateConnection,
    signOut,
    setMessage,
    sidebarCollapsed,
    toggleSidebar,
  } = useAuth();

  const [hovered, setHovered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [apiBase, setApiBase] = useState(connection.base);
  const [accessToken, setAccessToken] = useState("");
  const menuRef = useRef(null);

  useEffect(() => {
    setApiBase(connection.base);
  }, [connection.base]);

  useEffect(() => {
    function handleOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    function handleKey(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("click", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("click", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  function handleSettingsSubmit(event) {
    event.preventDefault();
    updateConnection(apiBase, accessToken);
    setAccessToken("");
    setMessage("Connection saved for this browser tab.");
  }

  return (
    <aside
      className={`sidebar${sidebarCollapsed && hovered ? " is-hovered" : ""}`}
      onMouseEnter={() => sidebarCollapsed && setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="sidebar-top">
        <a className="brand" href="#dashboard">
          <BrandMark width={36} height={36} />
          <span>Growfolio</span>
        </a>
        {connection.token && (
          <button className="mobile-signout" type="button" onClick={signOut}>
            Sign out
          </button>
        )}
      </div>

      <nav className="side-nav" aria-label="Main navigation">
        <a
          href="#dashboard"
          className={activeNav === "dashboard" ? "active" : ""}
          aria-label="Dashboard"
          title="Dashboard"
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <rect x="2" y="2" width="5" height="5" rx="1" />
            <rect x="9" y="2" width="5" height="5" rx="1" />
            <rect x="2" y="9" width="5" height="5" rx="1" />
            <rect x="9" y="9" width="5" height="5" rx="1" />
          </svg>
          <span>Dashboard</span>
        </a>
        <a
          href="#milestones"
          className={activeNav === "milestones" ? "active" : ""}
          aria-label="Milestones"
          title="Milestones"
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M3 4h10M3 8h10M3 12h6" />
          </svg>
          <span>Milestones</span>
        </a>
        <a
          href="#review"
          className={activeNav === "review" ? "active" : ""}
          aria-label="Review queue"
          title="Review queue"
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M3 8.5 6.5 12 13 4.5" />
          </svg>
          <span>Review queue</span>
        </a>
      </nav>

      <div className="sidebar-bottom">
        <div className="profile-menu" ref={menuRef}>
          <button
            className="profile-button"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="profileMenu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="avatar">{initialsFor(profile?.display_name)}</span>
            <strong>{profile?.display_name || "Workspace"}</strong>
            <svg className="profile-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="m4 6 4 4 4-4" />
            </svg>
          </button>
          <div className="profile-popover" id="profileMenu" hidden={!menuOpen}>
            <button
              className="profile-signout"
              type="button"
              onClick={() => {
                setMenuOpen(false);
                signOut();
              }}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M6.5 3H3.5A1.5 1.5 0 0 0 2 4.5v7A1.5 1.5 0 0 0 3.5 13h3" />
                <path d="M10 11l3-3-3-3M13 8H6" />
              </svg>
              <span>Sign out</span>
            </button>
          </div>
        </div>

        <button
          className="sidebar-toggle"
          type="button"
          aria-expanded={!sidebarCollapsed}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => {
            setHovered(false);
            toggleSidebar();
          }}
        >
          <svg className="sidebar-toggle-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <rect x="2.5" y="3.5" width="15" height="13" rx="2.5" />
            <path d="M7.5 3.5v13" strokeDasharray="2 2" strokeLinecap="round" />
          </svg>
          <span className="sidebar-toggle-label">
            {sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          </span>
        </button>

        <details className="connection-panel">
          <summary>Connection</summary>
          <form onSubmit={handleSettingsSubmit}>
            <label>
              API base URL
              <input
                type="url"
                value={apiBase}
                onChange={(e) => setApiBase(e.target.value)}
                required
              />
            </label>
            <label>
              Access token
              <input
                type="password"
                autoComplete="off"
                placeholder={connection.token ? "Saved access token" : ""}
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                required
              />
            </label>
            <button className="button" type="submit">Connect</button>
          </form>
        </details>
      </div>
    </aside>
  );
}
