import { request } from "./api_client.js";

export function listMilestones(params = {}) {
  const searchParams = new URLSearchParams();
  ["search", "status", "scope", "from_date", "to_date", "sort", "direction", "page", "page_size"]
    .forEach((key) => {
      if (params[key] !== undefined && params[key] !== null && params[key] !== "") {
        searchParams.set(key, String(params[key]));
      }
    });
  const suffix = searchParams.toString();
  return request(`/api/milestones${suffix ? `?${suffix}` : ""}`);
}

export const getMilestone = (id) => request(`/api/milestones/${encodeURIComponent(id)}`);

export const createMilestone = (values) =>
  request("/api/milestones", { method: "POST", body: JSON.stringify(values) });

export const updateMilestone = (id, values) =>
  request(`/api/milestones/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(values) });

export const listEvidence = (id) => request(`/api/milestones/${encodeURIComponent(id)}/evidence`);

export const addEvidence = (id, values) =>
  request(`/api/milestones/${encodeURIComponent(id)}/evidence`, { method: "POST", body: JSON.stringify(values) });

export const updateEvidence = (id, values) =>
  request(`/api/evidence/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(values) });

export const deleteEvidence = (id) =>
  request(`/api/evidence/${encodeURIComponent(id)}`, { method: "DELETE" });

export const transitionMilestone = (id, values) =>
  request(`/api/milestones/${encodeURIComponent(id)}/transition`, { method: "POST", body: JSON.stringify(values) });

export const getMilestoneHistory = (id) =>
  request(`/api/milestones/${encodeURIComponent(id)}/history`);
