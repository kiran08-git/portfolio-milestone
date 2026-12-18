import { useContext } from "react";
import { AppContext } from "../context/AppContext.jsx";

export function useAuth() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AppProvider");
  }
  return ctx;
}
