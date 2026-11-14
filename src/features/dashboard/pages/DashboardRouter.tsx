import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { SuperAdminDashboard } from "./SuperAdminDashboard";
import { AdminDashboard } from "./AdminDashboard";
import { AgencyDashboard } from "./AgencyDashboard";

export const DashboardRouter: React.FC = () => {
  const { role } = useAuth();

  if (role === "SUPER_ADMIN") {
    return <SuperAdminDashboard />;
  }
  if (role === "ADMIN") {
    return <AdminDashboard />;
  }
  if (role === "AGENCY") {
    return <AgencyDashboard />;
  }

  return <SuperAdminDashboard />;
};

export default DashboardRouter;
