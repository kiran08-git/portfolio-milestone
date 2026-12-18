import { useEffect } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { Sidebar } from "./Sidebar.jsx";

export function AppShell({ activeNav, isAuthMode, children }) {
  const { message, sidebarCollapsed } = useAuth();

  useEffect(() => {
    document.body.classList.add("app-mode");
    document.body.classList.toggle("auth-mode", Boolean(isAuthMode));
    document.body.classList.toggle("sidebar-collapsed", Boolean(sidebarCollapsed && !isAuthMode));
    return () => {
      document.body.classList.remove("app-mode", "auth-mode", "sidebar-collapsed");
    };
  }, [isAuthMode, sidebarCollapsed]);

  return (
    <>
      <Sidebar activeNav={activeNav} />
      <main className="app-main">
        {message.text && (
          <div className={`message${message.isError ? " error" : ""}`} role="status" aria-live="polite">
            {message.text}
          </div>
        )}
        <section id="view" aria-live="polite">
          {children}
        </section>
      </main>
    </>
  );
}
