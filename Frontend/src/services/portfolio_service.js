import { request } from "./api_client.js";

export const listPortfolios = () => request("/api/portfolios");

export const createPortfolio = (values) =>
  request("/api/portfolios", {
    method: "POST",
    body: JSON.stringify(values),
  });
