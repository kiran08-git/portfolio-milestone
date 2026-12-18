import { STATUS_LABELS } from "../constants/status.js";

export function statusLabel(value) {
  return STATUS_LABELS[value] || String(value || "").replaceAll("_", " ");
}

export function dateLabel(value) {
  return value ? new Date(value).toLocaleDateString() : "";
}

export function initialsFor(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "--";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function timeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
