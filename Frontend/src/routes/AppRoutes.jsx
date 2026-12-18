import { useEffect, useState } from "react";
import { AppShell } from "../components/layout/AppShell.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { AuthPage } from "../pages/auth/AuthPage.jsx";
import { DashboardPage } from "../pages/dashboard/DashboardPage.jsx";
import { LandingPage } from "../pages/landing/LandingPage.jsx";
import { MilestoneDetailPage } from "../pages/milestones/MilestoneDetailPage.jsx";
import { MilestonesPage } from "../pages/milestones/MilestonesPage.jsx";
import { NewMilestonePage } from "../pages/milestones/NewMilestonePage.jsx";
import { ReviewQueuePage } from "../pages/milestones/ReviewQueuePage.jsx";
import { NewPortfolioPage } from "../pages/portfolios/NewPortfolioPage.jsx";

export function AppRoutes() {
  const { connection, profile } = useAuth();
  const [hash, setHash] = useState(() => window.location.hash.slice(1));

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash.slice(1));
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  if (!hash || hash === "landing" || hash === "how-it-works") {
    return <LandingPage scrollToHowItWorks={hash === "how-it-works"} />;
  }

  if (!connection.token) {
    return (
      <AppShell activeNav="" isAuthMode>
        <AuthPage />
      </AppShell>
    );
  }

  const [pathPart, queryString = ""] = hash.split("?");
  const appRoute = pathPart === "app" ? "dashboard" : pathPart;

  if (appRoute === "milestones") {
    return (
      <AppShell activeNav="milestones">
        <MilestonesPage queryString={queryString} />
      </AppShell>
    );
  }

  if (appRoute === "review") {
    return (
      <AppShell activeNav="review">
        <ReviewQueuePage />
      </AppShell>
    );
  }

  if (appRoute === "portfolio-new") {
    return (
      <AppShell activeNav="dashboard">
        <NewPortfolioPage />
      </AppShell>
    );
  }

  if (appRoute === "milestone-new") {
    return (
      <AppShell activeNav="milestones">
        <NewMilestonePage />
      </AppShell>
    );
  }

  if (appRoute.startsWith("milestone/")) {
    const milestoneId = decodeURIComponent(appRoute.split("/")[1] || "");
    const activeNav = profile?.role === "reviewer" ? "review" : "milestones";
    return (
      <AppShell activeNav={activeNav}>
        <MilestoneDetailPage milestoneId={milestoneId} />
      </AppShell>
    );
  }

  return (
    <AppShell activeNav="dashboard">
      <DashboardPage />
    </AppShell>
  );
}
