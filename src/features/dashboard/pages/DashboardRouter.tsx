import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { SuperAdminDashboard } from "./SuperAdminDashboard";
import { AgencyDashboard } from "./AgencyDashboard";

export const DashboardRouter: React.FC = () => {
  const { role } = useAuth();

  if (role === "SUPER_ADMIN" || role === "ADMIN" || role === "SUB_ADMIN") {
    return <SuperAdminDashboard />;
  }
  if (role === "AGENCY") {
    return <AgencyDashboard />;
  }

  return <SuperAdminDashboard />;
};

export default DashboardRouter;
