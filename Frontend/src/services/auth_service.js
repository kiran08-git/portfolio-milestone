import { request } from "./api_client.js";

export const getHealth = () => request("/api/health", { auth: false });

export const getMe = () => request("/api/me");

export const login = (email, password) =>
  request("/api/auth/login", {
    auth: false,
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

export const signup = (displayName, email, password) =>
  request("/api/auth/signup", {
    auth: false,
    method: "POST",
    body: JSON.stringify({ display_name: displayName, email, password }),
  });
