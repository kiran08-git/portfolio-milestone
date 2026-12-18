import { createContext, useCallback, useEffect, useState } from "react";
import { getConnection, saveConnection } from "../services/api_client.js";
import { getMe } from "../services/auth_service.js";

export const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [connection, setConnection] = useState(() => getConnection());
  const [profile, setProfile] = useState(null);
  const [message, setMessageState] = useState({ text: "", isError: false });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem("growfolio.sidebarCollapsed") === "true";
    } catch {
      return false;
    }
  });

  const setMessage = useCallback((text, isError = false) => {
    setMessageState({ text: text || "", isError });
  }, []);

  useEffect(() => {
    if (!message.text) return undefined;
    const timer = setTimeout(() => setMessageState({ text: "", isError: false }), 4500);
    return () => clearTimeout(timer);
  }, [message]);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("growfolio.sidebarCollapsed", String(next));
      } catch {
        // Ignore storage restrictions.
      }
      return next;
    });
  }, []);

  const refreshProfile = useCallback(async () => {
    const current = getConnection();
    if (!current.token) {
      setProfile(null);
      return null;
    }
    try {
      const me = await getMe();
      setProfile(me);
      return me;
    } catch {
      setProfile(null);
      return null;
    }
  }, []);

  const updateConnection = useCallback((base, token) => {
    const normalizedBase = String(base || "http://127.0.0.1:3001")
      .trim()
      .replace(/\/+$/, "")
      .replace(/^http:\/\/localhost:3001$/, "http://127.0.0.1:3001");
    saveConnection(normalizedBase, token);
    setConnection(getConnection());
    setProfile(null);
  }, []);

  const signOut = useCallback(() => {
    const current = getConnection();
    if (!current.token) return;
    saveConnection(current.base, "");
    setConnection(getConnection());
    setProfile(null);
    window.location.hash = "app";
  }, []);

  return (
    <AppContext.Provider
      value={{
        connection,
        profile,
        setProfile,
        refreshProfile,
        updateConnection,
        signOut,
        message,
        setMessage,
        sidebarCollapsed,
        toggleSidebar,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
