# Growfolio Frontend

React + Vite client for Growfolio portfolio milestone tracking and peer review.

## Structure

- `public/` — Static public assets (favicon)
- `src/assets/` — Images, icons, and fonts
- `src/components/common/` — Reusable UI primitives (`BrandMark`, `PageHead`, `StatusBadge`)
- `src/components/layout/` — App shell and collapsible sidebar
- `src/pages/` — Route pages (`auth/`, `landing/`, `dashboard/`, `portfolios/`, `milestones/`)
- `src/routes/` — Hash-based route dispatcher (`AppRoutes.jsx`)
- `src/services/` — API client and domain service modules
- `src/hooks/` & `src/context/` — Auth & workspace state management
- `src/utils/` & `src/constants/` — Formatting helpers and status metadata
- `src/styles/` — Global stylesheet

## Run locally

```bash
npm install
npm run dev
```
