import { statusLabel } from "../../utils/formatters.js";

export function StatusBadge({ status, label }) {
  return <span className={`status ${status || ""}`}>{label || statusLabel(status)}</span>;
}
