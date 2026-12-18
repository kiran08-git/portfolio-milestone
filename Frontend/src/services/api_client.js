const DEFAULT_API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:3001";

export function getConnection() {
  return {
    base: (sessionStorage.getItem("milestoneApiBase") || DEFAULT_API_BASE).replace(/\/+$/, ""),
    token: sessionStorage.getItem("milestoneAccessToken") || "",
  };
}

export function saveConnection(base, token) {
  sessionStorage.setItem("milestoneApiBase", String(base || DEFAULT_API_BASE).trim().replace(/\/+$/, ""));
  sessionStorage.setItem("milestoneAccessToken", String(token || "").trim());
}

export async function request(path, options = {}) {
  const { base, token } = getConnection();
  if (!token && options.auth !== false) throw new Error("Sign in to continue.");
  const { auth: _auth, ...fetchOptions } = options;
  const candidates = [...new Set([
    base,
    "http://127.0.0.1:3001",
    "http://localhost:3001",
  ])];

  let response = null;
  let reachedResponse = false;
  for (const candidate of candidates) {
    try {
      response = await fetch(`${candidate}${path}`, {
        ...fetchOptions,
        headers: {
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(fetchOptions.body ? { "Content-Type": "application/json" } : {}),
          ...fetchOptions.headers,
        },
      });
      reachedResponse = true;
      break;
    } catch {
      // Try the next localhost form before reporting a connection failure.
    }
  }

  if (!reachedResponse) {
    throw new Error("Could not reach the API. Keep FastAPI running on port 3001, then refresh the page.");
  }

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = typeof body?.detail === "string"
      ? body.detail
      : Array.isArray(body?.detail)
        ? body.detail.map((item) => `${item.loc?.at(-1) || "input"}: ${item.msg}`).join("; ")
        : `Request failed (${response.status})`;
    throw new Error(detail);
  }
  return body;
}
