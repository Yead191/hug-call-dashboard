import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { PageLoader } from "@/components/common/PageLoader";
import { ROUTES } from "../routePaths";

export const PublicOnlyRoute: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#130538] flex items-center justify-center">
        <PageLoader message="Initializing application..." />
      </div>
    );
  }

  if (isAuthenticated) {
    // Redirect to state.from if safe, otherwise default to /dashboard
    const origin = (location.state as { from?: string })?.from;
    const destination = origin && origin.startsWith("/") ? origin : ROUTES.DASHBOARD;
    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
};

export default PublicOnlyRoute;
