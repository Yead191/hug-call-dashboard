import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/routes/routePaths";
import { SuperAdminDashboard } from "./SuperAdminDashboard";
import { AgencyDashboard } from "./AgencyDashboard";

export const DashboardRouter: React.FC = () => {
  const { role } = useAuth();

  if (role === "SUPER_ADMIN" || role === "SUB_ADMIN") {
    return <SuperAdminDashboard />;
  }
  if (role === "AGENCY") {
    return <AgencyDashboard />;
  }

  return <Navigate to={ROUTES.FORBIDDEN} replace />;
};

export default DashboardRouter;
